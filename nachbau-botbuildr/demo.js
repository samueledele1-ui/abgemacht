/* Demo-Ablauf: Website → Assistent bauen → im Chat schreiben oder im Browser anrufen.
   Im Original liest ein Crawler die echte Website und ein Sprachmodell antwortet.
   Im Nachbau wird der Betrieb aus der Domain abgeleitet und eine regelbasierte
   Gesprächslogik spielt dieselben Abläufe durch (Termin, Rückrufnotiz, Notdienst). */
(() => {
  const $ = s => document.querySelector(s);
  const warte = ms => new Promise(r => setTimeout(r, ms));
  const q = new URLSearchParams(location.search);
  const url = (q.get('url') || 'sanitaer-brinkmann.de').toLowerCase();
  const stimme = q.get('stimme') === 'm' ? 'm' : 'w';

  /* ---------- 1) Betrieb aus der Domain ableiten ---------- */
  const UML = { sanitaer: 'sanitär', baeckerei: 'bäckerei', gaertnerei: 'gärtnerei', kueche: 'küche', friseursalon: 'friseursalon', kfz: 'Kfz', zahnaerztin: 'zahnärztin' };
  const name = url.replace(/\.[a-z]{2,}$/, '').split(/[-.]/).filter(Boolean)
    .map(w => UML[w] || w).map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
  const kuerzel = name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase();

  const PROFILE = [
    [/sanit|heiz|bad|install/, 'Sanitär und Heizung', ['Heizungswartung', 'Badsanierung', 'Rohrreinigung', 'Notdienst'], 'Mo–Fr 7:30–17:00 Uhr', 'Eine Heizungswartung liegt meist zwischen 120 und 180 €. Genaue Preise nennt der Betrieb im Angebot.'],
    [/kfz|auto|werkstatt|reifen|car/, 'Kfz-Werkstatt', ['Inspektion', 'HU/AU', 'Reifenwechsel', 'Klimaservice'], 'Mo–Fr 8:00–18:00, Sa 9:00–13:00 Uhr', 'Ein Reifenwechsel kostet ab 30 €, die Inspektion richtet sich nach Modell und Plan.'],
    [/fris|hair|salon|beauty|kosmetik|nail/, 'Friseur und Kosmetik', ['Schneiden', 'Färben', 'Strähnen', 'Kosmetik'], 'Di–Fr 9:00–18:30, Sa 8:00–14:00 Uhr', 'Damenhaarschnitt ab 45 €, Herrenhaarschnitt ab 28 €.'],
    [/elektr|solar|pv|strom/, 'Elektro und Solar', ['Elektroinstallation', 'PV-Anlagen', 'Wallbox', 'E-Check'], 'Mo–Fr 7:00–16:30 Uhr', 'Für PV-Anlagen und Wallboxen gibt es ein Angebot nach einem Vor-Ort-Termin.'],
    [/garten|gaertn|landschaft|gruen/, 'Garten und Landschaft', ['Gartenpflege', 'Baumschnitt', 'Pflasterarbeiten', 'Neuanlage'], 'Mo–Fr 7:00–17:00 Uhr', 'Gartenpflege wird nach Stunden abgerechnet, das Angebot kommt nach einer Besichtigung.'],
    [/restaurant|pizza|cafe|bistro|gastro|trattoria|kueche/, 'Gastronomie', ['Tischreservierung', 'Mittagstisch', 'Catering', 'Feiern'], 'Di–So 11:30–22:00 Uhr', 'Die aktuelle Speisekarte mit Preisen steht auf der Website.'],
    [/physio|massage|wellness|spa/, 'Massage und Wellness', ['Klassische Massage', 'Hot Stone', 'Gutscheine'], 'Mo–Sa 9:00–20:00 Uhr', 'Eine 60-Minuten-Massage kostet 69 €.'],
    [/kanzlei|steuer|anwalt|recht|notar/, 'Kanzlei und Steuerberatung', ['Erstberatung', 'Steuererklärung', 'Lohnbuchhaltung'], 'Mo–Do 8:30–17:00, Fr 8:30–13:00 Uhr', 'Die Kosten richten sich nach der Gebührenordnung, im Erstgespräch gibt es eine Einschätzung.'],
    [/tier|hund|vet|katz/, 'Tierarzt und Hundesalon', ['Sprechstunde', 'Impfung', 'Hundepflege'], 'Mo–Fr 8:00–12:00 und 15:00–18:30 Uhr', 'Die Preise richten sich nach der Gebührenordnung für Tierärzte.'],
    [/fit|yoga|gym|sport/, 'Fitness und Yoga', ['Probetraining', 'Kurse', 'Personal Training'], 'Mo–Fr 6:00–22:00, Sa–So 8:00–20:00 Uhr', 'Die Mitgliedschaft gibt es ab 29 € im Monat, das Probetraining ist kostenlos.'],
    [/fahrschul|nachhilfe|schule|akademie/, 'Fahrschule und Nachhilfe', ['Anmeldung', 'Probestunde', 'Theorieunterricht'], 'Mo–Fr 14:00–19:00 Uhr', 'Die Grundgebühr und Preise je Fahrstunde stehen auf der Website.'],
    [/reinig|clean|putz|gebaeude/, 'Gebäudereinigung', ['Unterhaltsreinigung', 'Glasreinigung', 'Grundreinigung'], 'Mo–Fr 7:00–17:00 Uhr', 'Das Angebot hängt von Fläche und Turnus ab und kommt nach einer Besichtigung.'],
    [/immobil|verwalt|hausverw/, 'Hausverwaltung', ['Schadensmeldung', 'Mieteranfragen', 'Notfallkontakt'], 'Mo–Fr 9:00–16:00 Uhr', 'Dazu kann ich keine Preise nennen, ich notiere aber gern Ihr Anliegen.']
  ];
  const p = PROFILE.find(([re]) => re.test(url)) || [null, 'Handwerk und Dienstleistung', ['Beratung', 'Angebote', 'Termine vor Ort'], 'Mo–Fr 8:00–17:00 Uhr', 'Genaue Preise nennt der Betrieb im Angebot. Ich kann gern einen Rückruf notieren.'];
  const B = { name, kuerzel, branche: p[1], leistungen: p[2], zeiten: p[3], preise: p[4], tel: '+49 30 ' + (1000000 + (url.length * 7919) % 8999999), mail: 'info@' + url, ort: 'aus dem Impressum' };

  /* ---------- 2) Freie Zeiten (im Original: aus Google/Microsoft-Kalender) ---------- */
  const TAGE = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  // Die nächsten zwei Werktage, drei freie Zeiten. Morgen heißt "Morgen".
  function freieZeiten() {
    const tage = []; const d = new Date();
    for (let i = 1; tage.length < 2; i++) {
      const x = new Date(d); x.setDate(d.getDate() + i);
      if (x.getDay() % 6 !== 0) tage.push(i === 1 ? 'Morgen' : TAGE[x.getDay()]);
    }
    return [`${tage[0]}, 10:00 Uhr`, `${tage[0]}, 14:30 Uhr`, `${tage[1]}, 08:00 Uhr`];
  }
  // Welche angebotene Zeit meint die Antwort? Uhrzeit ("14:30", "10 Uhr") oder Position ("die erste").
  function waehleZeit(t, zeiten) {
    const exakt = zeiten.find(z => t.includes(z.toLowerCase()));
    if (exakt) return exakt;
    const std = (t.match(/\b(\d{1,2})(?::(\d{2}))?\b/) || []);
    if (std[1]) return zeiten.find(z => z.includes(`${std[1].padStart(2, '0')}:${std[2] || ''}`)) || null;
    const pos = [/erst|früh/, /zweit|nachmittag/, /dritt|letzt|später/].findIndex(re => re.test(t));
    return pos >= 0 ? zeiten[pos] : null;
  }

  /* ---------- 3) Gesprächslogik ---------- */
  function neuesGespraech() {
    const s = { schritt: null, daten: {} };
    const hatName = () => s.daten.name;
    antworte.daten = s.daten; // gesammelte Angaben = späterer Vorgang
    return antworte;
    function antworte(text) {
      const t = text.toLowerCase().trim();
      const r = (txt, extra = {}) => ({ text: txt, ...extra });

      // laufende Abläufe zuerst
      if (s.schritt === 'termin_slot' && !/notfall|notdienst|dringend/.test(t)) {
        const z = waehleZeit(t, s.zeiten);
        if (!z) return r(`Frei sind ${s.zeiten.join(', ')}. Welcher Termin passt Ihnen?`, { slots: s.zeiten });
        s.daten.termin = z; s.schritt = hatName() ? 'termin_tel' : 'termin_name';
        return r(hatName() ? `${z} ist für Sie reserviert. Unter welcher Nummer erreichen wir Sie?` : `${z} ist für Sie reserviert. Auf welchen Namen darf ich buchen?`);
      }
      if (s.schritt === 'termin_name' || s.schritt === 'rueckruf_name') {
        s.daten.name = text.replace(/^(ich bin|mein name ist|hier ist)\s+/i, '').trim();
        s.schritt = s.schritt === 'termin_name' ? 'termin_tel' : 'rueckruf_tel';
        return r(`Danke, ${s.daten.name}. Unter welcher Nummer erreichen wir Sie?`);
      }
      if (s.schritt === 'termin_tel' || s.schritt === 'rueckruf_tel') {
        s.daten.telefon = text.trim();
        if (s.schritt === 'termin_tel') {
          s.schritt = null;
          return r(`Erledigt: ${s.daten.termin}, ${s.daten.anliegen || 'Termin'}. Sie bekommen gleich eine Bestätigung per Mail. Kann ich sonst noch etwas tun?`, { gebucht: true });
        }
        s.schritt = null;
        return r(`Notiert. ${B.name} ruft Sie zurück, meist noch am selben Tag. Noch etwas?`, { notiz: true });
      }

      // Absichten erkennen
      if (/notdienst|notfall|rohrbruch|überschwemm|dringend|sofort|läuft aus|kein warmwasser|heizung (ist )?(aus|kalt)/.test(t)) {
        s.daten.anliegen = 'Notdienst'; s.daten.dringend = true;
        return r(`Das klingt dringend. Ich stelle Sie zur Bereitschaft von ${B.name} durch und schicke dem Betrieb gleichzeitig eine SMS. Einen Moment bitte.`, { durchstellen: true });
      }
      if (/mensch|mitarbeiter|chef|durchstell|persönlich|jemand(en)? sprechen/.test(t))
        return r(`Gern. Ich stelle Sie durch. Falls gerade niemand frei ist, notiere ich einen Rückruf.`, { durchstellen: true });
      if (/bist du|sind sie.*(ki|mensch|echt|roboter)|ki\?|roboter/.test(t))
        return r(`Ich bin ein KI-Assistent von ${B.name}, kein Mensch. Ich kann Termine vergeben, Fragen beantworten oder einen Rückruf notieren.`);
      if (/termin|vereinbar|buchen|vorbeikommen|besichtig|reserv|wartung|zeit für/.test(t)) {
        s.daten.anliegen = s.daten.anliegen || (B.leistungen.find(l => t.includes(l.toLowerCase().split(/[ /-]/)[0])) || 'Termin');
        s.zeiten = freieZeiten(); s.schritt = 'termin_slot';
        return r(`Gern. Im Kalender sind noch frei: ${s.zeiten.join(', ')}. Welcher passt Ihnen?`, { slots: s.zeiten });
      }
      if (/öffnungs|geöffnet|offen|erreichbar|wann (haben|sind)/.test(t)) return r(`${B.name} ist ${B.zeiten} für Sie da. Soll ich gleich einen Termin eintragen?`);
      if (/preis|kost|teuer|€|euro|angebot/.test(t)) return r(`${B.preise}`);
      if (/leistung|was (machen|bieten)|angebot/.test(t)) return r(`${B.name} bietet unter anderem: ${B.leistungen.join(', ')}.`);
      if (/adresse|wo (sind|finde)|anfahrt|mail|telefonnummer|nummer/.test(t)) return r(`Sie erreichen ${B.name} unter ${B.tel} oder per Mail an ${B.mail}.`);
      if (/rückruf|zurückrufen|ruf.*zurück/.test(t)) { s.schritt = hatName() ? 'rueckruf_tel' : 'rueckruf_name'; return r(hatName() ? 'Gern. Unter welcher Nummer?' : 'Gern. Wie ist Ihr Name?'); }
      if (/danke|tschüss|auf wiederhören|das wars|nein danke|nichts mehr/.test(t)) return r(`Gern geschehen. Einen schönen Tag noch!`, { ende: true });
      if (/^(hallo|hi|guten (tag|morgen|abend)|moin|servus)/.test(t)) return r(`Hallo! Was kann ich für Sie tun?`);
      if (/foto|bild|pdf/.test(t)) return r('Schicken Sie das Foto gern hier im Chat. Es geht mit Ihrer Anfrage an den Betrieb und wird nach sieben Tagen gelöscht.');

      // Nicht sicher → nichts erfinden, sondern Rückrufnotiz
      s.daten.anliegen = s.daten.anliegen || text.slice(0, 60);
      s.schritt = hatName() ? 'rueckruf_tel' : 'rueckruf_name';
      return r(`Das kann ich nicht sicher beantworten, und raten möchte ich nicht. Ich notiere es für einen Rückruf. ${hatName() ? 'Unter welcher Nummer?' : 'Wie ist Ihr Name?'}`);
    };
  }
  const begruessung = `${B.name}, guten Tag. Hier ist der KI-Assistent. Was kann ich für Sie tun?`;

  /* ---------- Phase 1: Bauen ---------- */
  document.title = `Assistent für ${url} · botbuildr (Nachbau)`;
  $('#kopf-url').textContent = url; $('#bau-dom').textContent = url;
  const STUFEN = [
    ['Website wird abgerufen', url],
    ['Seiten gelesen', `${8 + url.length % 9} Seiten`],
    ['Leistungen erkannt', `${B.leistungen.length} Leistungen`],
    ['Öffnungszeiten und Kontakt erkannt', ''],
    ['Begrüßung und Stimme eingerichtet', stimme === 'm' ? 'männlich' : 'weiblich'],
    ['Assistent ist bereit', '']
  ];
  $('#stufen').innerHTML = STUFEN.map(([t]) => `<li><span class="k"></span>${t}<em></em></li>`).join('');
  (async () => {
    const lis = [...document.querySelectorAll('#stufen li')];
    for (let i = 0; i < lis.length; i++) {
      lis[i].className = 'lauf';
      await warte(i === 0 ? 1200 : 900 + Math.random() * 700);
      lis[i].className = 'ok'; lis[i].querySelector('.k').innerHTML = '<svg><use href="#i-check"/></svg>';
      lis[i].querySelector('em').textContent = STUFEN[i][1];
      $('#balken').style.width = `${((i + 1) / lis.length) * 100}%`;
    }
    await warte(600);
    zeigeErgebnis();
  })();

  /* ---------- Phase 2: Ergebnis ---------- */
  function zeigeErgebnis() {
    $('#bau').style.display = 'none';
    $('#erg').classList.add('zeig');
    for (const id of ['#e-av', '#cw-av', '#c-av']) $(id).textContent = B.kuerzel;
    for (const id of ['#e-name', '#cw-name', '#c-name', '#v-titel']) $(id).textContent = B.name;
    $('#e-stimme').textContent = stimme === 'm' ? 'männlich' : 'weiblich';
    $('#v-url').textContent = url;
    $('#steck').innerHTML = [['Branche', B.branche], ['Öffnungszeiten', B.zeiten], ['Telefon', B.tel], ['E-Mail', B.mail]].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
    $('#leist').innerHTML = B.leistungen.map(l => `<span>${l}</span>`).join('');
    chatStart();
  }
  $('#teilen').addEventListener('click', async e => {
    try { await navigator.clipboard.writeText(location.href); e.target.textContent = 'Link kopiert ✓'; } catch { prompt('Demo-Link:', location.href); }
  });

  /* ---------- Chat ---------- */
  const msgs = $('#cw-msgs');
  let chat;
  function blase(wo, art, html) {
    const m = document.createElement('div'); m.className = 'm ' + art; m.innerHTML = html; wo.append(m); wo.scrollTop = wo.scrollHeight; return m;
  }
  async function kiSchreibt(antw) {
    const t = document.createElement('div'); t.className = 'tippt'; t.innerHTML = '<i></i><i></i><i></i>'; msgs.append(t); msgs.scrollTop = msgs.scrollHeight;
    await warte(600 + Math.min(1400, antw.text.length * 12)); t.remove();
    const m = blase(msgs, antw.gebucht ? 'termin' : 'ki', antw.gebucht ? '✓ ' + antw.text : antw.text);
    if (antw.slots) {
      const s = document.createElement('div'); s.className = 'slots';
      s.innerHTML = antw.slots.map(z => `<button type="button">${z}</button>`).join('');
      s.addEventListener('click', ev => { if (ev.target.tagName === 'BUTTON') { s.remove(); sendeChat(ev.target.textContent); } });
      m.append(s);
    }
    if (antw.durchstellen) blase(msgs, 'ki', '<i>Im Chat: Der Betrieb bekommt die Anfrage sofort per Mail. Am Telefon würde hier durchgestellt.</i>');
  }
  function sendeChat(text) {
    if (!text.trim()) return;
    blase(msgs, 'ich', text.replace(/</g, '&lt;'));
    kiSchreibt(chat(text));
  }
  function chatStart() {
    chat = neuesGespraech();
    setTimeout(() => kiSchreibt({ text: begruessung }), 400);
  }
  $('#cw-form').addEventListener('submit', e => { e.preventDefault(); const i = $('#cw-in'); sendeChat(i.value); i.value = ''; });
  document.querySelectorAll('#cw-qr [data-q]').forEach(s => s.addEventListener('click', () => sendeChat(s.dataset.q)));

  /* ---------- Anruf im Browser ---------- */
  const ov = $('#call'), verlauf = $('#c-verlauf');
  let anruf, uhr, sek, aktiv = false, protokoll;
  $('#anrufen').addEventListener('click', anrufStart);
  $('#cw-call').addEventListener('click', anrufStart);

  async function anrufStart() {
    ov.classList.add('zeig'); $('#tel').style.display = ''; $('#notiz').classList.remove('zeig');
    verlauf.innerHTML = ''; $('#c-antw').innerHTML = ''; aktiv = true; sek = 0; protokoll = {};
    anruf = neuesGespraech();
    $('#c-st').textContent = 'Klingelt …';
    await warte(1500); if (!aktiv) return;
    blase(verlauf, 'sys', 'Verbunden · der Anruf wird nicht aufgezeichnet');
    uhr = setInterval(() => { sek++; $('#c-st').textContent = `Verbunden · ${String(Math.floor(sek / 60)).padStart(2, '0')}:${String(sek % 60).padStart(2, '0')}`; }, 1000);
    await kiSagt({ text: begruessung });
    vorschlaege(['Ich möchte einen Termin', 'Wann haben Sie geöffnet?', 'Es ist ein Notfall', 'Bist du eine KI?']);
    $('#c-in').focus();
  }
  async function kiSagt(antw) {
    if (!aktiv) return;
    const av = $('#c-av'); av.classList.add('spricht');
    blase(verlauf, 'ki', antw.text);
    await sprich(antw.text);
    av.classList.remove('spricht');
    if (antw.slots) vorschlaege(antw.slots);
    else if (/Name/.test(antw.text)) vorschlaege(['Petra Wendt']);
    else if (/Nummer/.test(antw.text)) vorschlaege(['0151 23456789']);
    else vorschlaege(['Ich möchte einen Termin', 'Was kostet das?', 'Rückruf bitte', 'Danke, tschüss']);
    if (antw.gebucht) protokoll.ergebnis = 'Termin gebucht';
    if (antw.notiz) protokoll.ergebnis = 'Rückrufnotiz';
    if (antw.durchstellen) { protokoll.ergebnis = 'Durchgestellt'; blase(verlauf, 'sys', 'Im echten Betrieb klingelt jetzt die hinterlegte Nummer.'); }
    if (antw.ende) setTimeout(anrufEnde, 1200);
  }
  function vorschlaege(liste) {
    const a = $('#c-antw'); a.innerHTML = liste.map(x => `<button type="button">${x}</button>`).join('');
    a.querySelectorAll('button').forEach(b => b.addEventListener('click', () => sagIch(b.textContent)));
  }
  function sagIch(text) {
    if (!text.trim() || !aktiv) return;
    speechSynthesis?.cancel();
    $('#c-antw').innerHTML = '';
    blase(verlauf, 'ich', text.replace(/</g, '&lt;'));
    const antw = anruf(text);
    setTimeout(() => kiSagt(antw), 500);
  }
  $('#c-form').addEventListener('submit', e => { e.preventDefault(); const i = $('#c-in'); sagIch(i.value); i.value = ''; });
  $('#c-auf').addEventListener('click', anrufEnde);
  $('#notiz-zu').addEventListener('click', () => ov.classList.remove('zeig'));
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && ov.classList.contains('zeig')) aktiv ? anrufEnde() : ov.classList.remove('zeig'); });

  function anrufEnde() {
    if (!aktiv) return;
    aktiv = false; clearInterval(uhr); speechSynthesis?.cancel(); erkennung?.stop();
    // Vorgang wie im Hub: was während des Gesprächs zusammengekommen ist
    const d = anruf.daten;
    $('#notiz-felder').innerHTML = [['Anrufer', d.name || 'Unbekannt'], ['Rückrufnummer', d.telefon || '—'], ['Anliegen', d.anliegen || '—'], ['Termin', d.termin || '—'], ['Ergebnis', protokoll.ergebnis || 'Aufgelegt'], ['Dauer', `${Math.floor(sek / 60)}:${String(sek % 60).padStart(2, '0')} Min.`]]
      .map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');
    $('#tel').style.display = 'none'; $('#notiz').classList.add('zeig');
  }
  /* Stimme: Browser-Sprachausgabe als Ersatz für die echten Telefonstimmen */
  function sprich(text) {
    return new Promise(res => {
      if (!('speechSynthesis' in window)) return setTimeout(res, 400 + text.length * 25);
      const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE'; u.rate = 1.05;
      const de = speechSynthesis.getVoices().filter(v => v.lang.startsWith('de'));
      const m = v => /\bmale|stefan|markus|conrad|hans|yannick|killian/i.test(v.name) && !/female/i.test(v.name);
      const v = de.find(v => m(v) === (stimme === 'm')) || de[0]; if (v) u.voice = v;
      u.pitch = stimme === 'm' ? .85 : 1.05;
      const notfall = setTimeout(res, 1500 + text.length * 80);
      u.onend = u.onerror = () => { clearTimeout(notfall); res(); };
      speechSynthesis.speak(u);
    });
  }
  /* Spracheingabe, wenn der Browser sie kann (Chrome/Edge) */
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  let erkennung = null;
  $('#c-mic').addEventListener('click', () => {
    if (!SR) { alert('Spracheingabe kann dieser Browser nicht. Tippe die Antwort einfach ein oder nimm einen Vorschlag.'); return; }
    if (erkennung) { erkennung.stop(); return; }
    erkennung = new SR(); erkennung.lang = 'de-DE'; erkennung.interimResults = false;
    $('#c-mic').classList.add('hoert');
    erkennung.onresult = e => sagIch(e.results[0][0].transcript);
    erkennung.onend = () => { $('#c-mic').classList.remove('hoert'); erkennung = null; };
    erkennung.start();
  });
})();
