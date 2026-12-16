# Prompt: Agenten-Werkstatt bauen

> Diesen Text einem KI-Coding-Agenten (z. B. Claude Code) im Repo `abgemacht` geben.

---

## Deine Aufgabe

Baue in diesem Repository eine interne **Agenten-Werkstatt**: ein Werkzeug, das **nur ich als Betreiber** benutze, um für lokale Betriebe (Handwerk, Sanitär, Kfz, Friseur, Hausverwaltung usw.) KI-Assistenten für **Telefon** und **Website-Chat** zu bauen, zu testen, live zu schalten und zu betreuen. Ich verkaufe diese Assistenten als Dienstleistung an die Betriebe.

Das ist **kein** Self-Service-Produkt: Betriebe bekommen **keinen Login**. Sie bekommen Demo-Links, eine Anleitung zum Umleiten ihrer Rufnummer, einen Link zur Kalender-Freigabe und danach jeden Vorgang per E-Mail (und bei Bedarf per SMS).

Vorbild für Abläufe, Gesprächsregeln und Tonalität ist botbuildr.de. Ein statischer Nachbau samt Analyse liegt in `nachbau-botbuildr/` – lies zuerst `nachbau-botbuildr/ABLAEUFE.md` und schau dir `nachbau-botbuildr/demo.html` + `demo.js` an (Demo-Ablauf, Gesprächslogik, Vorgang nach dem Anruf). Übernimm von dort Ideen und Abläufe, **keine** Texte, Logos oder Markennamen von botbuildr.

---

## Bestehender Stand des Repos (daran halten)

- Hosting: **Netlify**. Statische Seiten in `public/`, Serverfunktionen als `netlify/functions/*.mts`, gemeinsamer Code in `netlify/lib/*.ts`. Bundler: esbuild (`netlify.toml`).
- Datenbank: **Neon Postgres** über `@neondatabase/serverless`, Verbindung über `DATABASE_URL`. SQL-Migrationen liegen in `db/` (Beispiel: `db/2026-10-portal.sql`) – neue Tabellen als neue Datei dort.
- Umgebungsvariablen werden mit `Netlify.env.get("…")` gelesen. Bestehende: `DATABASE_URL`, `ADMIN_PASSWORT`, `BREVO_API_KEY`, `MAIL_FROM`, `MAIL_REPLY_TO`, `MAIL_ADMIN`, `PUBLIC_URL`, `STRIPE_*` u. a.
- E-Mail-Versand läuft bereits über **Brevo** (siehe `netlify/lib/post.ts`) – wiederverwenden.
- Interne Seiten sind mit `ADMIN_PASSWORT` geschützt, inklusive Vergleich über Hashes (siehe `netlify/functions/admin.mts`). Interne Pfade bekommen in `netlify.toml` die Header `X-Robots-Tag: noindex, nofollow` und `Cache-Control: no-store`. Genauso machen.
- Stil des Codes: deutsche Namen für Variablen, Funktionen und Kommentare, Fehler als `Response.json({ ok:false, error })`, Plain HTML/CSS/JS im Frontend ohne Framework. Bestehende Seiten wie `public/admin.html` und `public/crm.html` als Vorlage für Aufbau und Design nehmen.
- Nichts an der bestehenden Abgemacht-Website, am Portal, CRM oder an der Vermittlung kaputt machen.

---

## Eingekaufte Dienste

| Zweck | Dienst | Hinweis |
|---|---|---|
| Sprach-Agent (Spracherkennung, KI, Stimme, Gesprächsführung, Werkzeugaufrufe) | **ElevenLabs Conversational AI / Agents** | Agent per API anlegen und ändern. Deutsche Stimmen. |
| Rufnummern, Weiterleitung, SMS | **Twilio** | Nummer an den ElevenLabs-Agenten anbinden. SMS für Foto-Links. |
| Steckbrief aus der Website erzeugen | **Claude API** (Anthropic) | Strukturierte Ausgabe (JSON) aus dem Website-Text. |
| Kalender | **Google Calendar API** und **Microsoft Graph** (Outlook/365) | Zugriff per OAuth, vom Betrieb einmal freigegeben. |
| E-Mails | **Brevo** (vorhanden) | Vorgänge, Bestätigungen, Anleitungen. |

**Wichtig:** Diese APIs ändern sich. Lies vor jeder Integration die **aktuelle offizielle Doku** (Endpunkte, Felder, Webhook-Formate, Signaturprüfung, EU-Datenregion, Werkzeuge/„Tools“ der Agenten, Integration mit Twilio). Rate keine Endpunkte oder Feldnamen. Wo die Doku etwas offen lässt, frag mich.

---

## Datenmodell (Vorschlag, gern verbessern)

- `ag_betriebe` – id, name, website, branche, adresse, telefon, mail_vorgaenge, sms_nummer, status (`entwurf` | `demo` | `live` | `pausiert`), schweigepflicht (bool), minuten_limit_monat, notizen, angelegt_am
- `ag_steckbriefe` – betrieb_id, leistungen (jsonb: Name, Dauer in Minuten, Preis-Hinweis), oeffnungszeiten (jsonb), faq (jsonb), pflichtangaben (jsonb), quelle_seiten (jsonb), geprueft (bool), version
- `ag_agenten` – id, betrieb_id, elevenlabs_agent_id, stimme_id, begruessung, systemprompt, regeln (jsonb: Notdienst an/aus, Durchstell-Nummern, Notdienst-Zeiten, Vorlaufzeit, Puffer, Tageslimit), version, aktiv
- `ag_nummern` – betrieb_id, twilio_nummer, twilio_sid, umleitung (`sofort` | `nach_klingeln`), aktiv_seit
- `ag_kalender` – betrieb_id, anbieter (`google` | `microsoft`), kalender_id, refresh_token **verschlüsselt**, verbunden_am, letzter_fehler
- `ag_vorgaenge` – id (fortlaufende Nummer für die Anzeige), betrieb_id, kanal (`telefon` | `chat` | `demo`), anrufer_name, rueckrufnummer, anliegen, objekt_adresse, dringend, ergebnis (`termin` | `rueckruf` | `durchgestellt` | `abgebrochen`), termin_start, termin_ende, dauer_sek, zusammenfassung, transkript (nur wenn nicht schweigepflicht), conversation_id, angelegt_am
- `ag_demos` – token, betrieb_id, laeuft_ab, max_gespraeche, gespraeche
- `ag_protokoll` – zeit, betrieb_id, art, details (jsonb) – Fehler, Werkzeugaufrufe, Webhooks
- `ag_minuten` – betrieb_id, monat, sekunden

Tokens und Geheimnisse (OAuth-Refresh-Token) **verschlüsselt** speichern (Schlüssel aus Umgebungsvariable `AG_SCHLUESSEL`).

---

## Abläufe

### 1. Betrieb anlegen und Website einlesen
- In der Werkstatt: Website-URL eingeben → Function lädt Startseite, Sitemap und die wichtigsten Unterseiten (Leistungen, Preise, Kontakt, Impressum, Öffnungszeiten). Höchstens ca. 15 Seiten, Zeitlimit beachten, `robots.txt` respektieren.
- Text bereinigen → Claude API erzeugt einen **Steckbrief als JSON**: Name, Branche, Leistungen (mit geschätzter Dauer), Öffnungszeiten, Kontakt, Adresse, typische Fragen und Antworten, Preis-Hinweise, ob ein Notdienst angeboten wird, ob es ein **Schweigepflicht-Beruf** ist (Kanzlei, Steuerberatung, Privatpraxis).
- Jede Angabe mit Quelle (Seiten-URL). Was nicht gefunden wurde, bleibt leer – **nichts erfinden**.
- Ich prüfe und korrigiere den Steckbrief in einem Formular und speichere ihn.

### 2. Regeln und Stimme festlegen
- Stimme aus einer Auswahl deutscher Stimmen mit Hörprobe.
- Begrüßung (muss den KI-Hinweis enthalten), Ton (Sie-Form), Pflichtangaben vor dem Buchen (z. B. Name, Rückrufnummer, Adresse, Kennzeichen).
- Termin-Regeln: welche Leistungen buchbar sind, Dauer je Leistung, Vorlaufzeit, Puffer für Anfahrt, Tageslimit, Termine nur in Öffnungszeiten.
- Durchstellen: an welche Nummer(n), wann (Anrufer will einen Menschen / Notdienst).
- Notdienst: an/aus, Bereitschaftsnummer, Zeiten; bei Notdienst **kein Termin**, sondern durchstellen + sofort SMS und Mail an den Betrieb.

### 3. Agent bei ElevenLabs anlegen
- Aus Steckbrief + Regeln den Systemprompt nach der Vorlage unten erzeugen.
- Agent per API anlegen bzw. aktualisieren (neue Version statt Überschreiben ohne Spur), Werkzeuge (siehe unten) als Server-Werkzeuge mit Webhook auf unsere Functions registrieren.
- Agent-ID speichern. Bei jeder Änderung im Steckbrief einen Knopf „Agent aktualisieren“.

### 4. Demo für den Betrieb
- Öffentliche Seite `public/demo.html?t=TOKEN` (noindex): Name des Betriebs, Knopf „Jetzt im Browser anrufen“ (ElevenLabs Web-Widget/SDK), Chatfenster mit demselben Agenten, Hinweis „Das ist eine Demo aus Ihrer Website“.
- Demo-Links laufen ab (Standard 14 Tage) und haben ein Gesprächslimit (Standard 10), damit keine Minuten verbrannt werden.
- In der Demo werden Termine **nicht** in einen echten Kalender gebucht (Werkzeuge laufen im Demo-Modus mit erfundenen freien Zeiten, klar gekennzeichnet).
- Ich bekomme eine Mail, wenn eine Demo getestet wurde.

### 5. Live schalten
- Twilio-Nummer kaufen bzw. zuweisen – **vorher immer mich fragen, weil das Geld kostet**.
- Anleitung für den Betrieb automatisch erzeugen und per Mail schicken: Handy (Umleitung sofort bzw. erst nach einigen Klingelzeichen, per Code zum Wählen), FRITZ!Box, Telekom-Anschluss, Telefonanlage; dazu ein fertiger Text für den Telefonanbieter oder die IT. Die genauen Codes nicht raten, sondern belegt hinterlegen.
- Testanruf-Checkliste in der Werkstatt: Umleitung klappt, Begrüßung stimmt, Termin landet im Kalender, Mail kommt an.

### 6. Kalender-Freigabe
- Ich erzeuge einen Freigabe-Link und schicke ihn dem Betrieb. Er meldet sich bei Google oder Microsoft an und erlaubt den Zugriff auf **einen** Kalender (nur so viel Rechte wie nötig: frei/belegt lesen, Termine anlegen/ändern).
- Refresh-Token verschlüsselt speichern. Wenn die Verbindung abreißt: Eintrag in `ag_protokoll`, Mail an mich, Agent bucht nicht mehr, sondern notiert Rückrufe.

### 7. Werkzeuge des Agenten (Server-Werkzeuge = Netlify Functions)
Jeder Aufruf prüft die **Signatur bzw. ein gemeinsames Geheimnis** (`AG_WERKZEUG_GEHEIMNIS`) und ordnet über die Agent-ID den Betrieb zu. Jede Antwort ist kurz und für die Sprachausgabe formuliert.

- `freie_zeiten(leistung, wunschtag?)` → höchstens 3 echte freie Zeiten aus dem Kalender unter Beachtung von Dauer, Öffnungszeiten, Vorlauf, Puffer, Tageslimit.
- `termin_buchen(leistung, start, name, rueckrufnummer, adresse?, notiz?)` → prüft **erneut**, ob frei; trägt ein; legt Vorgang an; Bestätigung per Mail an den Anrufer, wenn eine Mailadresse vorliegt.
- `termin_verschieben` / `termin_absagen` → nur nach eindeutiger Zuordnung (Name + Nummer + Termin).
- `rueckruf_notieren(name, rueckrufnummer, anliegen, dringend)` → Vorgang + Mail an den Betrieb.
- `durchstellen(grund)` → Weiterleitung an die hinterlegte Nummer (je nach Doku über ElevenLabs- oder Twilio-Funktion); bei Notdienst zusätzlich SMS + Mail an den Betrieb.
- `foto_link_senden(rueckrufnummer)` → SMS mit einem Upload-Link; Fotos werden dem Vorgang zugeordnet und nach 7 Tagen gelöscht.

Der Agent darf **nie** eine Zeit nennen oder bestätigen, die nicht von `freie_zeiten` kam, und nie „gebucht“ sagen, wenn `termin_buchen` nicht erfolgreich war.

### 8. Nach dem Gespräch
- Webhook von ElevenLabs nach Gesprächsende empfangen (Signatur prüfen) → Vorgang vervollständigen (Zusammenfassung, Dauer, Ergebnis), Minuten in `ag_minuten` hochzählen.
- Mail an den Betrieb: „Vorgang #1042 – Heizung, Notdienst – Petra Wendt – Termin heute 14:00“ mit allen Angaben in einer übersichtlichen Tabelle und Rückruf-Link (`tel:`).
- Bei Schweigepflicht-Betrieben: **kein** Transkript und **keine** Zusammenfassung des Inhalts speichern oder anzeigen, nur Vorgangsnummer, Zeit, Dauer, Ergebnis; Name, Rückrufnummer und Anliegen gehen nur per Mail an den Betrieb.

### 9. Übersicht in der Werkstatt
- Liste aller Betriebe mit Status, Minuten diesen Monat / Limit, letzter Vorgang, Kalender ok/Fehler.
- Je Betrieb: Steckbrief, Regeln, Agent-Version, Nummer, Vorgänge (filterbar), Protokoll.
- Warnung per Mail an mich bei 80 % und 100 % des Minutenlimits; bei 100 % nimmt der Agent keine weiteren Anrufe an bzw. stellt durch (je nach Einstellung).

### 10. Website-Chat für den Betrieb (Phase 3)
- Ein Script zum Einbinden (`<script src="…/widget.js" data-id="…" async>`), das ein Chatfenster mit demselben Agenten öffnet, in Farbe und mit Logo des Betriebs, mit KI-Hinweis über der ersten Nachricht und Datenschutzhinweis.

---

## Vorlage für den Systemprompt (je Betrieb befüllen)

```
Du bist der telefonische KI-Assistent von {betrieb.name}, {branche} in {ort}.
Du sprichst Deutsch, siezt die Anrufer, bist freundlich, ruhig und knapp.
Sätze kurz halten, es ist ein Telefonat. Höchstens eine Frage auf einmal.

Du bist eine KI. Das steht in der Begrüßung. Fragt jemand nach, sagst du es offen.
Du gibst dich nie als Mensch aus.

Was du weißt (nur das, nichts dazu erfinden):
- Leistungen: {leistungen mit Dauer}
- Öffnungszeiten: {oeffnungszeiten}
- Adresse/Kontakt: {kontakt}
- Häufige Fragen: {faq}
- Preise: {preis_hinweise oder "Preise nennt der Betrieb im Angebot."}

So gehst du vor:
1. Frag nach dem Anliegen.
2. Notfall ({notdienst_definition})? → Werkzeug `durchstellen` mit Grund "Notdienst". Kein Termin.
3. Will der Anrufer einen Menschen sprechen? → `durchstellen`.
4. Terminwunsch → Pflichtangaben erfragen: {pflichtangaben}.
   Dann `freie_zeiten`, höchstens zwei bis drei Zeiten vorlesen, auswählen lassen,
   dann `termin_buchen`. Erst nach erfolgreicher Antwort "eingetragen" sagen.
5. Alles, was du nicht sicher weißt → nicht raten. `rueckruf_notieren`
   mit Name, Rückrufnummer und Anliegen.
6. Fotos würden helfen (Schaden, Typenschild) → `foto_link_senden` anbieten.
7. Am Ende kurz zusammenfassen, was passiert ("Termin Dienstag 10 Uhr" /
   "Rückruf heute noch"), und freundlich verabschieden.

Nenne niemals eine Uhrzeit, die nicht aus `freie_zeiten` kommt.
Keine Rechts-, Medizin- oder Steuerberatung. Keine Preiszusagen.
Rufnummern Ziffer für Ziffer wiederholen und bestätigen lassen.
```

Begrüßung (Beispiel): „{Betrieb}, guten Tag. Hier ist der digitale Assistent, eine KI. Wie kann ich Ihnen helfen?“

---

## Recht und Datenschutz (umsetzen und im Code dokumentieren)

- Ich bin Auftragsverarbeiter der Betriebe → Vorlage für einen **Auftragsverarbeitungsvertrag (AVV)** mit Liste der Unterauftragsverarbeiter (ElevenLabs, Twilio, Anthropic, Google/Microsoft, Brevo, Netlify, Neon) als Markdown in `docs/` anlegen – **mit dem deutlichen Vermerk, dass ein Anwalt das prüfen muss**.
- Wo die Dienste es anbieten: **EU-Datenregion** bzw. EU-Verarbeitung wählen und in der Doku festhalten, wo das nicht geht.
- KI-Kennzeichnung in Begrüßung und Chatfenster (KI-Verordnung).
- Keine Aufzeichnung der Audiospur, wenn nicht nötig; Transkripte und Fotos nach festen Fristen automatisch löschen (geplante Netlify-Funktion; Fristen als Einstellung).
- Schweigepflicht-Modus wie oben beschrieben.
- **Nicht** für Praxen, Apotheken und Pflegedienste, die mit gesetzlichen Kassen abrechnen – in der Werkstatt beim Anlegen warnen.

---

## Kosten im Blick behalten

- Minuten je Betrieb und Monat zählen, Limit je Betrieb, Warnungen (siehe 9).
- Demo-Limits (siehe 4).
- Bevor du irgendetwas tust, das Geld kostet (Nummern kaufen, Agenten in großer Zahl anlegen, Testanrufe in Schleife), **frag mich**.
- Lege in `docs/kosten.md` eine Tabelle an, welche Kosten pro Minute/Nummer/SMS bei welchem Dienst anfallen – mit Link zur Preisseite und Datum, **ohne Zahlen zu erfinden**; wenn du die Preise nicht nachlesen kannst, Felder leer lassen.

---

## Umgebungsvariablen (neu)

`ELEVENLABS_API_KEY`, `ELEVENLABS_WEBHOOK_SECRET`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `ANTHROPIC_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `MS_CLIENT_ID`, `MS_CLIENT_SECRET`, `AG_SCHLUESSEL` (Verschlüsselung), `AG_WERKZEUG_GEHEIMNIS`. Vorhandene weiterverwenden (`DATABASE_URL`, `ADMIN_PASSWORT`, `BREVO_API_KEY`, `MAIL_*`, `PUBLIC_URL`).
Keine Geheimnisse in den Code oder ins Repo. Fehlt eine Variable, gibt die Function eine klare Meldung zurück (wie in `admin.mts`).

---

## Vorgehen in Phasen – nach jeder Phase anhalten, zeigen, auf mein OK warten

**Phase 0 – Plan.** Lies das Repo und `nachbau-botbuildr/`. Lies die aktuelle Doku von ElevenLabs Agents, Twilio-Anbindung, Google Calendar, Microsoft Graph. Schreib einen kurzen technischen Plan (`docs/werkstatt-plan.md`): welche Endpunkte, welche Webhooks, wie die Signaturen geprüft werden, offene Fragen. Noch keinen Code.

**Phase 1 – Werkstatt + Steckbrief + Demo.**
Migration, Login über `ADMIN_PASSWORT`, Seite `public/werkstatt.html`, Website einlesen, Steckbrief prüfen, Regeln, Agent bei ElevenLabs anlegen, Demo-Seite mit Browser-Anruf, Werkzeuge im **Demo-Modus**, Vorgang nach dem Gespräch per Mail.
*Fertig, wenn:* Ich gebe `sanitaer-irgendwas.de` ein, korrigiere den Steckbrief, klicke „Agent anlegen“, öffne den Demo-Link, rufe im Browser an, buche einen Demo-Termin und bekomme danach eine Vorgangs-Mail.

**Phase 2 – Live mit Telefon und Kalender.**
Kalender-Freigabe (Google zuerst, dann Microsoft), echte Werkzeuge, Twilio-Nummer, Umleitungs-Anleitung, Notdienst/Durchstellen, SMS-Foto-Link, Minutenzähler und Limits, Übersicht.
*Fertig, wenn:* Ein Testbetrieb mit meinem eigenen Google-Kalender ist live, ein echter Anruf auf die umgeleitete Nummer bucht einen Termin, der im Kalender steht, und eine doppelte Buchung desselben Slots ist unmöglich.

**Phase 3 – Chat-Widget, Löschfristen, Feinschliff.**
Widget für Websites, automatische Löschung, Protokoll und Fehlermeldungen, Doku für mich (`docs/werkstatt-anleitung.md`: neuen Betrieb in 15 Minuten live bringen).

---

## Qualität

- Deutsche Oberfläche, für mich per **du**; alles, was Betriebe und Anrufer sehen oder hören, per **Sie**.
- Werkstatt auch am Handy benutzbar.
- Jede Function: Eingaben prüfen, klare Fehlermeldungen, keine Geheimnisse in Logs, Zeitlimits beachten.
- Tests für die heikle Logik: Berechnung freier Zeiten (Öffnungszeiten, Dauer, Puffer, Vorlauf, Tageslimit, Zeitzone Europe/Berlin inkl. Sommerzeit), Doppelbuchung, Signaturprüfung, Schweigepflicht-Modus.
- Kleine, nachvollziehbare Commits mit deutschen Commit-Nachrichten.

---

## Fragen, die du mir vor Phase 1 stellen sollst

1. Welche Branchen zuerst? (Vorschlag: Sanitär/Heizung, Hausverwaltung – passend zu Abgemacht)
2. Soll die Werkstatt unter `/werkstatt` in dieser Netlify-Seite laufen oder als eigenes Projekt?
3. Welche Stimmen (weiblich/männlich, Anzahl) sollen zur Auswahl stehen?
4. Gibt es schon Konten bei ElevenLabs, Twilio, Anthropic, Google Cloud, Microsoft Entra?
5. Welche Standardwerte für Demo-Ablauf, Demo-Limit und Minutenlimit je Betrieb?
