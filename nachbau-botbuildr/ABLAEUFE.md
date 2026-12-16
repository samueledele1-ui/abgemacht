# Nachbau botbuildr.de – Aufbau und Abläufe

Lern-/Referenzkopie von https://botbuildr.de (Stand 16.12.2026), um Aufbau, Texte und Abläufe zu verstehen.
**Nicht zum Veröffentlichen.** Der Ordner liegt bewusst außerhalb von `public/`, damit Netlify ihn nicht ausliefert. Alle Seiten haben `noindex`.

Lokal ansehen:

```bash
cd nachbau-botbuildr && python3 -m http.server 8000
# → http://localhost:8000
```

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite, alle Abschnitte in Original-Reihenfolge |
| `daten.js` | Tarife, 67 Funktionen im Vergleich, FAQ, Branchen, Logos – alles an einer Stelle |
| `app.js` | Menüs, Preis-Umschalter, Postfach-Rechner, Vergleichstabelle, FAQ, Cookie-Banner, die 3 animierten Demos |
| `demo.html` + `demo.js` | Der Kernablauf: Website → Assistent bauen → Chat und Anruf im Browser |
| `register.html` | Registrierung in 5 Stufen |
| `login.html` | Anmeldung mit Zwei-Faktor-Code und „Passwort vergessen“ |
| `style.css`, `auth.css` | Design (Primär `#1D4ED8`, Text `#1D1D1F`, Flächen `#F5F5F7`, Headlines Sora, Text Inter) |

## Aufbau der Startseite (Verkaufslogik)

1. **Hero** – Versprechen + sofortige Handlung: *„Bau einen KI-Assistenten aus einer Website und ruf ihn sofort an.“*
   Eingabefeld für die Website, Stimmenwahl, drei Haken (kostenlos, 1 Minute, im Browser anrufen), Tour-Video.
   → Das Produkt verkauft sich über das Selbst-Ausprobieren, nicht über ein Beratungsgespräch.
2. **Anruf-Demo** – Telefon + „Hub“ nebeneinander: Während des Gesprächs füllt sich der Vorgang (Anrufer, Anliegen, Objekt, Dringlichkeit, Termin, Fotos).
3. **Am Telefon** – 4 Karten: Regeln (Termin/Rückruf/Durchstellen), nur freie Zeiten, Anrufer wiedererkennen, Bestätigung per Mail + SMS.
4. **Auf der Website** – derselbe Assistent als Chatfenster (gleicher Kalender wie das Telefon).
5. **Im Postfach** – Upsell (79 €/Postfach): Mails sortieren, Werbung verschieben, Antwort als Entwurf. Demo läuft einmal, dann „Noch einmal ansehen“.
6. **So funktioniert es** – 3 Schritte: Website eingeben → Kalender verbinden → Nummer umleiten + Code einbauen.
7. **Für wen** – zwei Zielgruppen (eigener Betrieb / Agentur, die weiterverkauft), 16 Branchen, Hinweis zu Schweigepflicht-Berufen und Ausschluss Kassen-Praxen.
8. **Anbindungen** – Kalender, E-Mail, SMS eingebaut; Rest über Make/Zapier/n8n.
9. **Preise** – Monat/Jahr-Umschalter (Jahr = 15 % günstiger), 4 Tarife, Partner hervorgehoben, Zusatz „weiterer Betrieb“, Postfach-Rechner, aufklappbarer Vergleich mit 67 Funktionen, Kleingedrucktes.
10. **FAQ** – 7 Fragen, die Einwände vorwegnehmen (Fehler der KI, Rufnummer, EU-Daten, KI-Kennzeichnung, White-Label).
11. **Abschluss-CTA** (dunkel) – nochmal das Website-Feld.
12. **Fuß** – Produkt / Konto / Rechtliches (inkl. „Verträge hier kündigen“, Pflicht seit 2022).

## Die Abläufe

### A) Kostenlose Demo (Haupt-Funnel, ohne Anmeldung)

```
Startseite: Website eingeben + Stimme wählen
   └─ demo.html?url=…&stimme=w|m
        1. Bauen: Fortschritt mit 6 Stufen (abrufen, Seiten lesen, Leistungen,
           Öffnungszeiten/Kontakt, Begrüßung/Stimme, bereit)
        2. Ergebnis: Steckbrief („Das hat er gelesen“) + Leistungen
           + Chat-Vorschau auf der Website + Button „Jetzt im Browser anrufen“
        3. Anruf: Klingeln → verbunden → Begrüßung mit KI-Hinweis
           → Termin / Rückrufnotiz / Durchstellen
        4. Nach dem Auflegen: fertiger Vorgang (Anrufer, Nummer, Anliegen, Termin, Ergebnis, Dauer)
        5. CTA „Für den Betrieb einrichten“ → register.html?plan=start&quelle=demo
           oder „Demo-Link kopieren“ (Agenturen schicken das an Betriebe)
```

Gesprächsregeln, die überall gleich sind (Chat und Telefon):
- Termine nur aus wirklich freien Zeiten, nichts erfinden.
- Was nicht sicher beantwortbar ist → Rückrufnotiz (Name, Nummer, Anliegen).
- Notfall → durchstellen an Bereitschaft + SMS/Mail an den Betrieb, kein Termin.
- Fragt jemand „Bist du eine KI?“ → offen bestätigen (KI-Verordnung).

Im Original: Crawler liest die echte Website, ein Sprachmodell antwortet, echte Telefonstimme (5 weiblich, 3 männlich).
Im Nachbau: Betrieb wird aus der Domain abgeleitet (Branche per Stichwort), regelbasierte Antworten, Browser-Sprachausgabe, optional Spracheingabe (Chrome/Edge).

### B) Registrierung (`register.html?plan=…&takt=monat|jahr`)

1. Tarif-Chip oben („Dein Tarif: Partner, 299 € im Monat“, ändern → #preise)
2. **„Wofür nutzt du botbuildr?“** – Zum Weiterverkaufen / Für meine eigene Firma (steuert Beschriftung und spätere Oberfläche)
3. Name, Firma/Agentur, E-Mail, Passwort (≥ 10 Zeichen), AGB + AVV bestätigen
4. E-Mail bestätigen mit 6-stelligem Code
5. Tarif bestätigen → im Original Zahlungsseite (Karte/SEPA)
6. Fertig + erste Schritte (Assistent bauen, Kalender verbinden, Nummer umleiten)

### C) Anmeldung (`login.html`)

E-Mail + Passwort → Zwei-Faktor-Code per Mail → Konto. Daneben „Passwort vergessen“ mit neutraler Bestätigung (verrät nicht, ob es das Konto gibt).

### D) Kleinere Abläufe auf der Startseite

- **Cookie-Banner** blockiert die Seite bis zur Entscheidung; „Einstellungen“ zeigt Statistik/Marketing einzeln; im Fuß wieder aufrufbar.
- **Preise**: Umschalter Monat/Jahr ändert alle Preise inkl. Überschrift; **Postfach-Rechner**: Tarif wählen + Anzahl Postfächer → Summe.
- **Vergleichstabelle** klappt auf/zu, Kopfzeile bleibt beim Scrollen stehen.
- **Branchen**: Klick zeigt, was der Assistent in dieser Branche typischerweise tut, + Sprung zum Website-Feld.
- **FAQ**: immer nur eine Antwort offen.

## Geschäftsmodell (aus Preisen und Vergleich abgeleitet)

- Einstieg ohne Telefon (Chat 49 €), Telefon ab 99 € → Telefon ist das eigentliche Produkt.
- Skaliert über **Anzahl Betriebe** und **gleichzeitige Anrufe**, nicht über Funktionen: fast alle 67 Funktionen sind in jedem Tarif drin.
- Zielgruppe 2 sind **Agenturen/Wiederverkäufer** (Partner 299 €, Agentur 499 €): White-Label in jedem Tarif, eigene Domain, Kunden-Zugänge, 30 % Affiliate.
- Zusatzumsatz: weiterer Betrieb 99 €, Postfach 79 €, Minutenpakete ab 75 €.
- Vertrauen: Hosting in DE, AVV inklusive, EU-Sprachmodell, Schweigepflicht-Modus, keine Einrichtungsgebühr, monatlich kündbar.

## Was bewusst fehlt / anders ist

- Keine echten Bilder, Videos und Logos des Originals (Platzhalter, Emojis, Buchstaben-Icons).
- Kein Backend: keine echte Website-Analyse, kein Sprachmodell, keine Telefonie, kein Konto.
- Academy, Branchen-Unterseiten und Rechtstexte sind nicht nachgebaut.
