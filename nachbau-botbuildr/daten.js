/* Alle Inhalte, die mehrfach vorkommen oder gerechnet werden – zentral an einer Stelle.
   Preise: Monat und Jahr (Jahrespreis aus dem JSON-LD des Originals, = 15 % günstiger). */
window.BB = {
  tarife: [
    { id:'chat', name:'Chat', wofuer:'Zum Ausprobieren, ohne Telefon', monat:49, jahr:492, info:'Ohne Telefonassistent', infoAus:true,
      basis:null, punkte:['Antworten im Chat inklusive','Chatassistent auf der Website','1 Betrieb','Unbegrenzte Agenten und Demos','Ohne Hinweis auf botbuildr','Eigene Website mit eigener Domain','Kalender und Terminbuchung','Eine Anmeldung fürs Konto'],
      cta:'Chat starten', betriebe:1, minuten:0 },
    { id:'start', name:'Start', wofuer:'Für einen Betrieb, mit Telefon', monat:99, jahr:1008, info:'Für etwa 20 Anrufe am Tag', flag:'Der Einstieg mit Telefon',
      basis:'Chat', punkte:['Telefonassistent, die Rufnummer bleibt wie sie ist','1.000 Telefonminuten im Monat','*1 Anruf gleichzeitig','Weitere Betriebe je 99 €, mit 500 Minuten','Rückrufnotizen und Weiterleitung'],
      cta:'Jetzt starten', betriebe:1, minuten:1000 },
    { id:'partner', name:'Partner', wofuer:'Für mehrere Betriebe, eigene oder fremde', monat:299, jahr:3048, info:'Für etwa 55 Anrufe am Tag', flag:'3 Anrufe gleichzeitig statt einem', hl:true,
      basis:'Start', punkte:['5 Betriebe','*3 Anrufe gleichzeitig statt einem','Zugänge für dein Team und deine Kunden, unbegrenzt viele','3.000 statt 1.000 Telefonminuten im Monat','Priorisierter Support'],
      cta:'Partner starten', betriebe:5, minuten:3000 },
    { id:'agentur', name:'Agentur', wofuer:'Für zehn Betriebe und zehn Leitungen', monat:499, jahr:5088, info:'Für etwa 145 Anrufe am Tag',
      basis:'Partner', punkte:['10 Betriebe','8.000 Telefonminuten im Monat','*10 Anrufe gleichzeitig','Persönlicher Ansprechpartner'],
      cta:'Agentur starten', betriebe:10, minuten:8000 }
  ],
  postfach: { monat:79, jahr:804 },

  branchen: [
    ['handwerk','Handwerk','🧰','Anfragen zu Reparaturen und Angeboten aufnehmen, Besichtigungstermine vergeben, Fotos vom Schaden per SMS anfordern.'],
    ['sanitaer','Sanitär und Heizung','🔧','Notdienst durchstellen, Wartungstermine für die Therme buchen, Adresse und Gerät gleich mit aufnehmen.'],
    ['kfz','Kfz-Werkstatt','🚗','TÜV, Inspektion und Reifenwechsel mit eigener Dauer buchen, Kennzeichen und Modell abfragen.'],
    ['elektro','Elektro und Solar','⚡','Störungen von Angebotsanfragen trennen, Vor-Ort-Termine für PV-Beratung vergeben.'],
    ['friseur','Friseur und Kosmetik','✂️','Termine nach Leistung und Mitarbeiterin vergeben, verschieben und absagen, ohne dass jemand die Schere weglegt.'],
    ['wellness','Massage und Wellness','💆','Behandlungen mit fester Dauer buchen, Gutscheinfragen beantworten.'],
    ['garten','Garten und Landschaft','🌳','Pflegeaufträge und Besichtigungen aufnehmen, Fotos vom Grundstück anfordern.'],
    ['gastro','Gastronomie','🍽️','Tische reservieren mit mehreren Plätzen gleichzeitig, Öffnungszeiten und Allergene beantworten.'],
    ['hausverwaltung','Hausverwaltung','🏢','Schadensmeldungen mit Objekt und Wohnung aufnehmen, Notfälle sofort durchstellen.'],
    ['kanzlei','Kanzlei und Steuerberatung','⚖️','Erstgespräche buchen, im Schweigepflicht-Modus ohne Mitschrift des Inhalts.'],
    ['tier','Tierarzt und Hundesalon','🐾','Termine nach Tierart und Anliegen vergeben, Notfälle durchstellen.'],
    ['fitness','Fitness und Yoga','🧘','Probetrainings und Kursplätze buchen, Fragen zu Tarifen beantworten.'],
    ['bildung','Fahrschule und Nachhilfe','🎓','Anmeldungen und Probestunden aufnehmen, Fragen zu Preisen und Ablauf beantworten.'],
    ['reinigung','Gebäudereinigung','🧽','Angebotsanfragen mit Fläche und Turnus aufnehmen, Besichtigungen vergeben.'],
    ['handel','Einzelhandel','🛍️','Öffnungszeiten, Verfügbarkeit und Abholung beantworten, Rückrufe notieren.'],
    ['buero','Büro und Beratung','💼','Erstgespräche mit Google Meet oder Teams buchen, Anliegen vorab erfassen.']
  ],

  logos: [['Google Sheets','#16a34a','▦'],['Notion','#111','N'],['HubSpot','#ff7a59','H'],['Trello','#0079bf','T'],['Asana','#f06a6a','A'],['ClickUp','#7b68ee','C'],['Airtable','#18bfff','A'],['Stripe','#635bff','S'],['Shopify','#5e8e3e','S'],['Telegram','#229ed9','✈'],['Discord','#5865f2','D'],['Dropbox','#0061ff','◆'],['WordPress','#21759b','W'],['Zoom','#2d8cff','Z']],
  ziele: [['Google Sheets','in die Tabelle','#16a34a','▦'],['HubSpot','ins CRM','#ff7a59','H'],['Slack','in den Team-Chat','#4a154b','#'],['Trello','als Karte aufs Board','#0079bf','T']],

  faq: [
    ['Wie schnell ist der Assistent einsatzbereit?','Der erste Entwurf steht in einer Minute: Du gibst die Website ein, er liest Leistungen, Öffnungszeiten und Kontakt selbst heraus. Danach verbindest du den Kalender, richtest bei deinem Telefonanbieter eine Umleitung ein und setzt eine Zeile auf die Website. An einem Vormittag ist das erledigt, auch ohne technische Hilfe.'],
    ['Was ist, wenn die KI etwas falsch macht?','Termine kann sie nicht erfinden. Sie nennt nur Zeiten, die im Kalender wirklich frei sind, und bucht nichts, was nicht wirklich gebucht wurde. Bei allem anderen gilt: Was sie nicht sicher weiß, gibt sie als Rückrufnotiz weiter, statt sich etwas auszudenken. Gespräche kannst du nachlesen, außer bei Berufen mit Schweigepflicht wie Kanzleien und Privatpraxen, und den Assistenten mit einem Satz nachschärfen.'],
    ['Braucht der Betrieb eine neue Rufnummer?','Nein, die Nummer bleibt. Der Betrieb richtet bei seinem Anbieter eine Umleitung ein, entweder sofort oder erst nach ein paar Klingelzeichen. Wer selbst rangeht, ist schneller als die Umleitung, und der Assistent bleibt außen vor.'],
    ['Nimmt er jeden Anruf an oder nur die, bei denen keiner rangeht?','Das legst du fest. Leitest du sofort um, nimmt er jeden Anruf an, und im Betrieb muss niemand mehr die Arbeit dafür unterbrechen. Leitest du erst nach ein paar Klingelzeichen um, springt er nur ein, wenn gerade keiner kann: in der Mittagspause, nach Feierabend, beim Kunden vor Ort. Umgestellt wird beim Telefonanbieter, jederzeit und ohne dass sich am Assistenten etwas ändert.'],
    ['Liegen die Daten in der EU?','Gespeichert wird in Deutschland, und die Antworten im Chat erzeugt ein Sprachmodell in der EU. Am Telefon arbeiten Spracherkennung, Stimme und KI ebenfalls in Rechenzentren in der EU. Einzelne Dienste, etwa für Kalender und SMS, arbeiten auch außerhalb der EU. Die KI im Chat und am Telefon wird mit den Gesprächen nicht trainiert, und es entstehen keine Stimmprofile. Den Auftragsverarbeitungsvertrag kannst du vorab unter botbuildr.de/avv lesen. Er kostet nichts extra, und darin steht namentlich, wer beteiligt ist und auf welcher Grundlage.'],
    ['Merken Anrufer, dass sie mit einer KI sprechen?','Ja, und das ist Absicht. Am Telefon steht es in der Begrüßung, im Chatfenster steht es über dem ersten Satz. Fragt jemand nach, sagt der Assistent es offen und gibt sich nie als Mensch aus. Das verlangt die KI-Verordnung, und es ist auch die bessere Wahl: Wer sich hinterher hereingelegt fühlt, ruft kein zweites Mal an.'],
    ['Sieht man dem Assistenten an, dass botbuildr dahintersteckt?','Im Chatfenster, am Telefon und auf Demos nicht, und zwar in jedem Tarif, auch im kleinsten. Demo-Links und die Links in den Terminbestätigungen laufen unter deiner eigenen Domain, sobald du als Partner eine verbindest, vorher über unsere Adresse. Der Link, über den jemand Fotos nachreicht, läuft immer über unsere Adresse. Baust du für andere Betriebe, heißt das: Die Rechnung schreibst du, und wir sprechen sie nicht an.']
  ],

  /* Vergleichstabelle: [Kategorie, [[Funktion, Erklärung, Chat, Start, Partner, Agentur], ...]]
     true = Haken, false = Strich, Text = Wert. */
  vergleich: [
    ['Mengen',[
      ['Betriebe','Ein Betrieb ist ein Kunde, bei dem der Assistent live auf der Website oder am Telefon läuft.','1','1','5','10'],
      ['Weitere Betriebe dazubuchen','Je zusätzlichem Betrieb, im Rhythmus deines Tarifs. Bringt 500 zusätzliche Telefonminuten im Monat in den gemeinsamen Topf deines Kontos. Ab dem vierten Betrieb lohnt der Wechsel in den nächsten Tarif.',false,'99 € im Monat','99 € im Monat','99 € im Monat'],
      ['Postfach-Assistent dazubuchen','Für Outlook und Microsoft 365. Er ordnet neue Mails ein und legt Antworten als Entwurf ab. Raus geht nur, was ein Mensch freigibt. Monatlich kündbar.','79 € je Postfach im Monat','79 € je Postfach im Monat','79 € je Postfach im Monat','79 € je Postfach im Monat'],
      ['Antworten im Chat','Ohne Credits und ohne Nachkaufen. Zum Schutz vor Missbrauch höchstens 500 Antworten je Assistent und Tag.','inklusive','inklusive','inklusive','inklusive'],
      ['Assistenten','Wie viele Assistenten du anlegen und bearbeiten kannst.','unbegrenzt','unbegrenzt','unbegrenzt','unbegrenzt'],
      ['Demos zum Verschicken','','unbegrenzt','unbegrenzt','unbegrenzt','unbegrenzt'],
      ['Anmeldungen im Konto','Wie viele Menschen sich einloggen dürfen, dich eingerechnet. Ein Mitarbeiter hat eine eigene Sicht, ohne Zugriff auf Konto und Abrechnung.','1','1','unbegrenzt','unbegrenzt']]],
    ['Chatassistent',[
      ['Chatfenster auf der Website','',true,true,true,true],
      ['Demo-Link mit erfundener Beispielwebsite','Zum Verschicken an Betriebe: Der Assistent läuft vor einer Website in deren Branche.',true,true,true,true],
      ['Eigene Farben, Logo und Avatar','',true,true,true,true],
      ['Hell und dunkel, zwei Fensterformen','',true,true,true,true],
      ['Begrüßung, Schnellantworten, Platzhalter','',true,true,true,true],
      ['Popup und automatisches Öffnen','Das Fenster meldet sich von selbst, nach einer einstellbaren Wartezeit.',true,true,true,true],
      ['Erinnerung bei Untätigkeit','',true,true,true,true],
      ['Datenschutzhinweis im Fenster','Eigener Text und Link auf die Datenschutzerklärung des Betriebs.',true,true,true,true],
      ['Anfragelimit und Ablaufdatum je Demo','',true,true,true,true],
      ['Fotos und PDFs annehmen','Besucher hängen ein Bild vom Schaden oder ein PDF an, es geht mit der Anfrage an den Betrieb und wird nach sieben Tagen automatisch gelöscht. Je Betrieb einschaltbar.',true,true,true,true]]],
    ['Telefonassistent',[
      ['Anrufe gleichzeitig','Wie viele Anrufer gleichzeitig mit einem Assistenten sprechen können. Wer darüber hinaus anruft, hört eine kurze Ansage, dass gerade besetzt ist.',false,'1','3','10'],
      ['Anrufe am Tag, Richtwert','Grob gerechnet mit zweieinhalb Minuten je Anruf an zweiundzwanzig Arbeitstagen.',false,'etwa 20','etwa 55','etwa 145'],
      ['Telefonminuten im Monat','Reichen sie nicht, kaufst du Minutenpakete dazu. Sind alle Minuten aufgebraucht, nimmt das Telefon bis zum Kauf eines Pakets oder bis zum Monatswechsel keine Anrufe an, und vorher bekommst du Bescheid.',false,'1.000','3.000','8.000'],
      ['Telefonminuten nachkaufen','Einmalzahlung, kein Abo: 500 Minuten für 75 €, 1.500 Minuten für 210 €, 5.000 Minuten für 650 €, inkl. MwSt. Gekaufte Minuten verfallen nicht.',false,'ab 75 € einmalig','ab 75 € einmalig','ab 75 € einmalig'],
      ['Bestehende Nummer weiter nutzen','Dein Kunde behält seine Rufnummer und leitet sie zu uns um. Kein Vertrag bei einem Telefonanbieter, keine Portierung.',false,true,true,true],
      ['Anleitung zum Umleiten, Handy und Festnetz','Fürs Handy ein Code zum Anrufen, gültig in allen Mobilfunknetzen. Für FRITZ!Box, Telekom-Anschluss und Telefonanlage die Schritte im Menü.',false,true,true,true],
      ['Deutsche Stimmen','Alle in echten Anrufen geprüft, 5 weibliche und 3 männliche. Je Assistent eine, mit Hörprobe vor der Auswahl.',false,'8','8','8'],
      ['Eigene Begrüßung am Telefon','',false,true,true,true],
      ['Anruf an einen Menschen durchstellen','Mehrere Ziele je Betrieb möglich.',false,true,true,true],
      ['Notdienst außerhalb der Zeiten','Durchstellen an die Bereitschaft, gleichzeitig SMS und E-Mail an den Betrieb. Ein Notfall wird nicht als Termin behandelt.',false,true,true,true],
      ['Rückrufnotizen','Wenn der Assistent nicht weiterhelfen kann, notiert er Rückrufwunsch und Anliegen.',true,true,true,true],
      ['Fotos per SMS anfordern','Der Assistent schickt dem Anrufer im Gespräch einen Link, über den er Fotos hochlädt: Lackschaden, Wasserfleck, Typenschild.',false,true,true,true]]],
    ['Termine und Kalender',[
      ['Google Kalender und Microsoft 365','Einmal verbinden, danach kann jeder Assistent Termine vergeben.',true,true,true,true],
      ['Freie Zeiten prüfen und buchen','Gebucht wird nur, was im Kalender wirklich frei ist, und der Assistent kann keine Termine erfinden.',true,true,true,true],
      ['Verschieben und absagen','',true,true,true,true],
      ['Leistungen mit eigener Dauer','TÜV eine Stunde, Inspektion zwei, Nachkontrolle zwanzig Minuten.',true,true,true,true],
      ['Vorlaufzeit, Puffer und Tageslimit','Wie kurzfristig gebucht werden darf, wie viel Zeit für Anfahrt bleibt und wie viele Termine ein Tag verträgt.',true,true,true,true],
      ['Mehrere Termine gleichzeitig','Für Betriebe mit Plätzen statt Terminen, etwa Tische im Restaurant.',true,true,true,true],
      ['Pflichtangaben festlegen','Welche Angaben der Assistent haben muss, bevor er bucht. Dazu eigene Felder.',true,true,true,true],
      ['Öffnungszeiten und Pausen','',true,true,true,true],
      ['Bestätigungsmail an den Kunden','Mit Termin und Kalendereinladung. Verschieben oder absagen bestätigt der Kunde über einen Link per Mail.',true,true,true,true],
      ['Google Meet und Teams','Videolink wird beim Buchen automatisch erzeugt.',true,true,true,true]]],
    ['Wissen und Verhalten',[
      ['Wissen aus der Website einlesen','Die Seiten des Betriebs werden gelesen und stehen dem Assistenten zur Verfügung.',true,true,true,true],
      ['Eigene Dateien als Wissen','PDF und Text. Der Assistent sucht darin, statt alles auswendig zu lernen.',true,true,true,true],
      ['Nachschlagen im Gespräch','Auch am Telefon.',true,true,true,true],
      ['Zwei Sprachmodelle zur Wahl','Beide sind im Tarif enthalten. Das kleinere ruft Werkzeuge zuverlässiger auf.',true,true,true,true],
      ['Tonfall und Gesprächsziel','',true,true,true,true],
      ['Kreativität und Einwandbehandlung','',true,true,true,true],
      ['Eigener Systemprompt','',true,true,true,true],
      ['Steckbrief des Betriebs','Die Eckdaten, die der Assistent immer parat hat.',true,true,true,true]]],
    ['Anbindung an andere Systeme',[
      ['Anbindungen','Erfasste Angaben gehen direkt an dein System, mit eigenen Feldern und Platzhaltern.',true,true,true,true],
      ['Fertige Make-Szenarien','',true,true,true,true],
      ['Eigene Domain für Demo-Links','',true,true,true,true],
      ['Eigene Domain für Kalender- und Terminlinks','Auch die Links, die der Kunde deines Betriebs in der Mail bekommt.',true,true,true,true]]],
    ['Deine Marke',[
      ['Ohne Hinweis auf botbuildr','Weder im Chatfenster noch auf den Demos, die du verschickst.',true,true,true,true],
      ['Eigene Website mit eigener Domain','Eine Seite für deine Agentur, fertig gestaltet.',true,true,true,true],
      ['Eigenes Logo im Konto deiner Kunden','',true,true,true,true],
      ['Affiliate-Programm','30 Prozent vom Nettobetrag, wiederkehrend auf Tarife, solange das geworbene Abo zahlt. Telefonminuten zählen nicht.',true,true,true,true]]],
    ['Konto und Sicherheit',[
      ['Zugänge für dein Team und deine Kunden, mit Protokoll','Eigener Login, eigene Sicht, und du siehst, wer was getan hat. Deine Kunden sehen nur ihren eigenen Betrieb.',false,false,true,true],
      ['Eingegangene Dateien einsehen und löschen','Du siehst, was Besucher geschickt haben, mit Restlaufzeit, und kannst jede Datei sofort löschen.',true,true,true,true],
      ['Zwei-Faktor-Anmeldung','Code per E-Mail.',true,true,true,true],
      ['Support-Zugang auf Einladung','Für eine begleitete Sitzung gibst du unserem Support dein Konto befristet frei. Jeder Zugriff wird protokolliert.',true,true,true,true],
      ['Meldungen per E-Mail oder Telegram','Wenn der Kalender abreißt, ein Assistent seine Tagesgrenze erreicht oder jemand deine Demo getestet hat.',true,true,true,true],
      ['Auftragsverarbeitungsvertrag','Nach Art. 28 DSGVO, im Konto abrufbar.',true,true,true,true],
      ['Chat: Sprachmodell in der EU','Das Sprachmodell für den Chat läuft in der EU, Hosting und Datenbank liegen in Deutschland.',true,true,true,true],
      ['Telefon: Sprachverarbeitung in der EU','Spracherkennung, Stimme und KI arbeiten in Rechenzentren in der EU, SMS gehen über einen Dienst außerhalb der EU.',false,true,true,true],
      ['Automatisches Löschen nach Fristen','',true,true,true,true],
      ['Modus für Schweigepflichtberufe','Bei Privatpraxen und Kanzleien ist das Mitschreiben von vornherein aus. Name, Rückrufnummer und Anliegen bekommt der Betrieb per Mail.',true,true,true,true]]],
    ['Betreuung',[
      ['Support','','E-Mail','E-Mail','bevorzugt','persönlicher Ansprechpartner'],
      ['Anleitungen und Hilfebereich','',true,true,true,true]]]
  ]
};
