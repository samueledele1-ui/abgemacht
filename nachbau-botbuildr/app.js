/* Startseite: Rendern aus daten.js, Interaktionen und die drei Demo-Animationen. */
(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const B = window.BB;
  const ic = id => `<svg><use href="#i-${id}"/></svg>`;
  const eur = n => n.toLocaleString('de-DE') + ' €';
  const warte = ms => new Promise(r => setTimeout(r, ms));
  const sanft = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Kopf: Schatten beim Scrollen, Dropdowns, Mobilmenü ---------- */
  const kopf = $('#kopf');
  addEventListener('scroll', () => kopf.classList.toggle('gescrollt', scrollY > 8), { passive: true });
  $$('[data-dd]').forEach(dd => {
    const btn = $('button', dd);
    let t;
    const auf = () => { clearTimeout(t); $$('[data-dd]').forEach(d => d !== dd && d.classList.remove('offen')); dd.classList.add('offen'); btn.setAttribute('aria-expanded', 'true'); };
    const zu = () => { t = setTimeout(() => { dd.classList.remove('offen'); btn.setAttribute('aria-expanded', 'false'); }, 120); };
    dd.addEventListener('mouseenter', auf); dd.addEventListener('mouseleave', zu);
    btn.addEventListener('click', () => dd.classList.contains('offen') ? zu() : auf());
    $$('a', dd).forEach(a => a.addEventListener('click', () => dd.classList.remove('offen')));
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') { $$('[data-dd]').forEach(d => d.classList.remove('offen')); schliesseModal(); } });
  const mobil = $('#mobil');
  $('#burger').addEventListener('click', () => mobil.classList.toggle('offen'));
  $$('a', mobil).forEach(a => a.addEventListener('click', () => mobil.classList.remove('offen')));
  $$('[data-hinweis]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); alert(a.dataset.hinweis); }));

  /* ---------- Hero: Stimme wählen + Formular → Demo-Seite ---------- */
  let stimme = 'w';
  $$('#stimme [data-stimme]').forEach(b => b.addEventListener('click', () => {
    stimme = b.dataset.stimme;
    $$('#stimme [data-stimme]').forEach(x => x.classList.toggle('akt', x === b));
    sprich(stimme === 'w' ? 'Hallo, hier ist der digitale Assistent. Wie kann ich helfen?' : 'Guten Tag, Sie sprechen mit dem KI-Assistenten. Was kann ich für Sie tun?', stimme);
  }));
  $$('[data-bauen]').forEach(f => f.addEventListener('submit', e => {
    e.preventDefault();
    const inp = $('input', f);
    const url = normUrl(inp.value);
    if (!url) { f.classList.remove('fehler'); void f.offsetWidth; f.classList.add('fehler'); inp.focus(); inp.placeholder = 'Bitte eine Website eingeben, z. B. betrieb.de'; return; }
    location.href = `demo.html?url=${encodeURIComponent(url)}&stimme=${stimme}`;
  }));
  function normUrl(v) {
    v = (v || '').trim().replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/.*$/, '');
    return /^[a-z0-9äöüß-]+(\.[a-z0-9äöüß-]+)+$/i.test(v) ? v.toLowerCase() : '';
  }

  /* ---------- Branchen (Navigation + Raster) ---------- */
  $('#nav-branchen').innerHTML = B.branchen.map(([id, n, e]) => `<a href="#fuer-wen" data-bra="${id}"><span>${e}</span>${n}</a>`).join('');
  $('#branchen').innerHTML = B.branchen.map(([id, n, e], i) => `<button type="button" data-bra="${id}" class="${i === 0 ? 'a' : ''}"><span class="av">${e}</span>${n}</button>`).join('');
  const zeigeBranche = id => {
    const b = B.branchen.find(x => x[0] === id); if (!b) return;
    $$('#branchen button').forEach(x => x.classList.toggle('a', x.dataset.bra === id));
    $('#bra-text').innerHTML = `<b>${b[1]}:</b> ${b[3]}`;
    $('#bra-info').classList.add('zeig');
  };
  $$('[data-bra]').forEach(el => el.addEventListener('click', () => zeigeBranche(el.dataset.bra)));
  $('#bra-go').addEventListener('click', e => { e.preventDefault(); scrollTo({ top: 0, behavior: 'smooth' }); setTimeout(() => $('#url1').focus(), 500); });

  /* ---------- Logos ---------- */
  $('#logos').innerHTML = B.logos.map(([n, c, z]) => `<div><i style="background:${c}">${z}</i>${n}</div>`).join('');

  /* ---------- Preise ---------- */
  let takt = 'monat';
  let rTarif = 'partner';
  let rAnzahl = 0;
  const monatlich = t => takt === 'monat' ? t.monat : Math.round(t.jahr / 12);
  function renderTarife() {
    $('#tarife').innerHTML = B.tarife.map(t => `
      <div class="tarif ${t.hl ? 'hl' : ''}">
        ${t.flag ? `<span class="flag">${t.flag}</span>` : ''}
        <h3>${t.name}</h3><p class="wof">${t.wofuer}</p>
        <div class="pr">${monatlich(t)} € <span>/ Monat</span></div>
        <div class="kb">${takt === 'monat' ? 'Monatlich kündbar' : `${eur(t.jahr)} jährlich abgerechnet`}</div>
        <div class="info ${t.infoAus ? 'aus' : ''}">${ic(t.infoAus ? 'telaus' : 'tel')}${t.info}</div>
        <hr>
        <ul>
          <li><i>${ic('check')}</i>Antworten im Chat inklusive</li>
          ${t.basis ? `<li class="zw">Alles aus ${t.basis}, plus:</li>` : ''}
          ${t.punkte.filter((p, i) => !(t.id === 'chat' && i === 0)).map(p => `<li class="${p[0] === '*' ? 'st' : ''}"><i>${ic('check')}</i>${p.replace(/^\*/, '')}</li>`).join('')}
        </ul>
        <a class="btn ${t.hl ? 'p' : 's'}" href="register.html?plan=${t.id}&takt=${takt}">${t.cta}</a>
      </div>`).join('');
    $$('[data-min]').forEach(s => s.textContent = monatlich(B.tarife.find(t => t.id === s.dataset.min)));
    $('[data-pf-preis]').textContent = takt === 'monat' ? B.postfach.monat : Math.round(B.postfach.jahr / 12);
    renderRechner();
  }
  $$('[data-takt]').forEach(b => b.addEventListener('click', () => {
    takt = b.dataset.takt;
    $$('[data-takt]').forEach(x => x.classList.toggle('a', x === b));
    renderTarife();
  }));

  // Postfach-Rechner: Tarif + n Postfächer = Summe
  $('#r-tarif').innerHTML = B.tarife.map(t => `<button type="button" data-rt="${t.id}">${t.name}</button>`).join('');
  $$('[data-rt]').forEach(b => b.addEventListener('click', () => { rTarif = b.dataset.rt; renderRechner(); }));
  $('#r-plus').addEventListener('click', () => { rAnzahl = Math.min(20, rAnzahl + 1); renderRechner(); });
  $('#r-minus').addEventListener('click', () => { rAnzahl = Math.max(0, rAnzahl - 1); renderRechner(); });
  function renderRechner() {
    const t = B.tarife.find(x => x.id === rTarif);
    const pf = takt === 'monat' ? B.postfach.monat : Math.round(B.postfach.jahr / 12);
    $$('[data-rt]').forEach(b => b.classList.toggle('a', b.dataset.rt === rTarif));
    $('#r-n').textContent = rAnzahl;
    $('#r-minus').disabled = rAnzahl === 0;
    $('#r-lbl').textContent = rAnzahl === 0 ? 'Ohne Postfach-Assistent' : rAnzahl === 1 ? 'Postfach' : 'Postfächer';
    $('#r-t1').textContent = `Tarif ${t.name}`;
    $('#r-p1').textContent = eur(monatlich(t));
    $('#r-t2').textContent = rAnzahl === 0 ? 'Kein Postfach' : `${rAnzahl} × Postfach-Assistent`;
    $('#r-p2').textContent = eur(rAnzahl * pf);
    $('#r-sum').textContent = eur(monatlich(t) + rAnzahl * pf);
    $('#r-takt').textContent = takt === 'monat' ? 'Monatlich abgerechnet' : 'Jährlich abgerechnet, als Monatswert';
  }
  renderTarife();

  // Vergleichstabelle (aufklappbar)
  const zellen = v => v === true ? `<span class="j">✓</span>` : v === false ? `<span class="n">—</span>` : v;
  let n = 0;
  $('#vgl').innerHTML = `<table><thead><tr><th>${''}Funktionen im Vergleich</th>${B.tarife.map(t => `<th>${t.name}<small>${t.monat} € / Monat</small></th>`).join('')}</tr></thead><tbody>${
    B.vergleich.map(([kat, rows]) => `<tr class="kat"><td colspan="5">${kat}</td></tr>` + rows.map(r => { n++; return `<tr><td><b>${r[0]}</b>${r[1] ? `<small>${r[1]}</small>` : ''}</td>${r.slice(2).map(v => `<td>${zellen(v)}</td>`).join('')}</tr>`; }).join('')).join('')
  }</tbody></table><button type="button" class="zu" id="vgl-zu">Vergleich schließen</button>`;
  $('#vgl-n').textContent = n;
  const vglBtn = $('#vgl-btn');
  const vglToggle = () => { const o = $('#vgl').classList.toggle('offen'); vglBtn.classList.toggle('offen', o); vglBtn.setAttribute('aria-expanded', o); if (!o) vglBtn.scrollIntoView({ block: 'center' }); };
  vglBtn.addEventListener('click', vglToggle);
  $('#vgl-zu').addEventListener('click', vglToggle);

  /* ---------- FAQ: nur eine Frage gleichzeitig offen ---------- */
  $('#faq').innerHTML = B.faq.map(([q, a]) => `<details><summary>${q}<i>${ic('plus')}</i></summary><p>${a}</p></details>`).join('');
  $$('#faq details').forEach(d => d.addEventListener('toggle', () => { if (d.open) $$('#faq details').forEach(x => x !== d && (x.open = false)); }));

  /* ---------- Cookie-Banner ---------- */
  const ck = $('#cookie');
  const speichern = wert => { localStorage.setItem('bb_cookies', JSON.stringify(wert)); ck.classList.remove('zeig'); };
  if (!localStorage.getItem('bb_cookies')) ck.classList.add('zeig');
  $$('[data-ck]', ck).forEach(b => b.addEventListener('click', () => {
    const mehr = $('#cookie-einstellungen').classList.contains('zeig');
    if (b.dataset.ck === 'ja') speichern({ statistik: true, marketing: true });
    else speichern(mehr ? { statistik: $('#ck-stat').checked, marketing: $('#ck-mkt').checked } : { statistik: false, marketing: false });
  }));
  $('#ck-mehr').addEventListener('click', e => {
    e.preventDefault();
    const box = $('#cookie-einstellungen'); box.classList.add('zeig');
    $('[data-ck="nein"]', ck).textContent = 'Auswahl speichern';
  });
  $('#cookie-einst').addEventListener('click', e => { e.preventDefault(); ck.classList.add('zeig'); });

  /* ---------- Modal (Tour / Videos) ---------- */
  const modal = $('#modal');
  function oeffneModal(t) { $('#modal-t').textContent = t; modal.classList.add('zeig'); }
  function schliesseModal() { modal.classList.remove('zeig'); }
  $('#tour-btn').addEventListener('click', () => oeffneModal('Tour: Ein Assistent, eine Adresse'));
  $$('[data-video]').forEach(b => b.addEventListener('click', () => oeffneModal(b.dataset.video === 'partner' ? 'Dein KI-Business' : 'Ein Assistent. Eine Adresse.')));
  $('#modal-zu').addEventListener('click', schliesseModal);
  modal.addEventListener('click', e => { if (e.target === modal) schliesseModal(); });

  /* ---------- Einblenden beim Scrollen + Demos starten, wenn sichtbar ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('da'); io.unobserve(e.target); } }), { threshold: .15 });
  $$('.rein').forEach(el => io.observe(el));
  const startWennSichtbar = (el, fn) => {
    let laeuft = false;
    new IntersectionObserver(es => { if (es[0].isIntersecting && !laeuft) { laeuft = true; fn(); } }, { threshold: .3 }).observe(el);
  };

  /* ================= DEMO 1: Anruf füllt den Vorgang ================= */
  const ANRUF = [
    ['ki', 'Sanitär Brinkmann, hier ist der KI-Assistent. Wie kann ich helfen?'],
    ['ich', 'Hallo, Petra Wendt hier. Meine Heizung ist komplett aus.', { anrufer: 'Petra Wendt', av: 'PW', wer: 'Petra Wendt' }],
    ['ki', 'Das klingt dringend. Wo steht die Heizung?', { anliegen: 'Heizung · Notdienst' }],
    ['ich', 'Lindenstraße 12 in Berlin, im Keller.', { objekt: 'Lindenstr. 12, Berlin', dring: 'Dringend' }],
    ['ki', 'Heute ist um 14 oder um 16 Uhr frei. Was passt besser?', { kal: true }],
    ['ich', '14 Uhr, bitte.', { termin: 'Heute, 14:00 Uhr' }],
    ['ki', 'Eingetragen. Ich schicke Ihnen per SMS einen Link für Fotos.', { fotos: 'SMS-Link gesendet' }]
  ];
  async function anrufSchleife() {
    const ph = $('#ph'), tr = $('#ph-tr'), zeit = $('#ph-zeit');
    for (;;) {
      // Zurücksetzen
      ph.className = 'phone klingelt'; tr.innerHTML = '';
      $('#ph-av').innerHTML = ic('tel'); $('#ph-lbl').textContent = 'Eingehender Anruf'; $('#ph-wer').textContent = 'Sanitär Brinkmann';
      $$('.hub [data-f]').forEach(w => { w.className = 'w'; w.innerHTML = '<i class="ph"></i>'; });
      $('#hub-dr').style.display = 'none'; $('#hub-sub').style.display = '';
      setStatus('Wartet auf den Anruf', false);
      await warte(2200);
      // Abheben
      ph.className = 'phone aktiv'; $('#ph-lbl').textContent = 'Unbekannter Anrufer';
      setStatus('Gespräch läuft', true);
      let s = 0; const uhr = setInterval(() => { s++; zeit.textContent = `00:${String(s).padStart(2, '0')}`; }, 1000);
      for (const [wer, text, felder] of ANRUF) {
        await warte(wer === 'ki' ? 1300 : 1600);
        const m = document.createElement('div'); m.className = 'm ' + wer; m.textContent = text; tr.append(m);
        while (tr.children.length > 4) tr.firstChild.remove();
        if (felder) await warte(500), fuelle(felder);
      }
      await warte(1800);
      clearInterval(uhr);
      ph.className = 'phone'; $('#ph-lbl').textContent = 'Aufgelegt';
      setStatus('Vorgang angelegt', true);
      await warte(4000);
    }
  }
  function setStatus(t, ok) { const st = $('#hub-st'); st.classList.toggle('ok', ok); $('span', st).textContent = t; }
  function fuelle(f) {
    const setze = (k, html) => { const w = $(`.hub [data-f="${k}"]`); w.innerHTML = html; w.className = 'w neu'; };
    if (f.av) { $('#ph-av').textContent = f.av; $('#ph-wer').textContent = f.wer; $('#ph-lbl').textContent = 'Erkannt aus dem Chat'; }
    if (f.anrufer) setze('anrufer', f.anrufer);
    if (f.anliegen) { setze('anliegen', f.anliegen); $('#hub-sub').style.display = 'none'; }
    if (f.objekt) setze('objekt', f.objekt);
    if (f.dring) { setze('dring', '<span style="color:#b91c1c">Dringend</span>'); $('#hub-dr').style.display = 'inline-block'; }
    if (f.kal) setze('termin', '<span class="kal"><i></i><i></i><i></i><i class="frei"></i><i></i><i class="frei"></i></span>');
    if (f.termin) setze('termin', f.termin);
    if (f.fotos) setze('fotos', f.fotos);
  }

  /* ================= DEMO 2: Chatfenster auf der Website ================= */
  const CHAT = [
    ['ki', 'Sanitär Brinkmann, guten Tag. Was kann ich für Sie tun?'],
    ['ich', 'Meine Therme tropft. Hier ein Foto:'],
    ['foto'],
    ['ki', 'Danke für das Foto. Das sollte sich ein Monteur ansehen. Morgen sind 10:00 und 14:30 Uhr frei.'],
    ['ich', '14:30 passt.'],
    ['termin', '✓ Termin eingetragen: morgen, 14:30 Uhr'],
    ['ich', 'Kann ich kurz anrufen?'],
    ['ki', 'Gern, tippen Sie auf „Assistent anrufen“. Ich nehme sofort ab.']
  ];
  async function chatSchleife() {
    const cw = $('#cw'), msgs = $('#cw-msgs'), qr = $('#cw-qr');
    for (;;) {
      cw.classList.remove('offen'); msgs.innerHTML = ''; qr.style.display = 'none';
      await warte(1500);
      cw.classList.add('offen'); // öffnet sich von selbst
      for (const [art, text] of CHAT) {
        if (art !== 'ich' && art !== 'foto') { const t = document.createElement('div'); t.className = 'tippt'; t.innerHTML = '<i></i><i></i><i></i>'; msgs.append(t); await warte(900); t.remove(); }
        else await warte(1200);
        const m = document.createElement('div');
        m.className = 'm ' + (art === 'foto' ? 'ich foto' : art === 'termin' ? 'termin' : art);
        m.innerHTML = art === 'foto' ? '<div>📷 therme.jpg</div>' : text;
        msgs.append(m);
        while (msgs.children.length > 6) msgs.firstChild.remove();
        if (msgs.children.length === 1) { await warte(500); qr.style.display = ''; }
      }
      await warte(1200);
      const c = $('.call', qr); c.style.transform = 'scale(1.08)'; await warte(400); c.style.transform = '';
      const m = document.createElement('div'); m.className = 'm termin'; m.style.cssText = 'background:#eef2ff;border-color:#c7d2fe;color:#1d4ed8'; m.textContent = '☎ Anruf verbunden · Assistent hat abgenommen'; msgs.append(m);
      await warte(4500);
    }
  }

  /* ================= DEMO 3: Postfach sortiert und schreibt vor ================= */
  const MAILS = [
    { von: 'Anna Albers', zeit: '09:47', betreff: 'Wartung der Therme', lab: 'Termin', text: 'Hallo, wann hätten Sie Zeit für die jährliche Wartung?' },
    { von: 'Jonas Weber', zeit: '09:38', betreff: 'Wasser unter der Spüle', lab: 'Anfrage', dr: true, text: 'Seit heute früh tropft es. Können Sie sich das ansehen?' },
    { von: 'Haustechnik Lorenz', zeit: '09:20', betreff: 'Rechnung 2026-4471', lab: 'Rechnung', text: 'Anbei die Rechnung zur Lieferung vom Montag.' },
    { von: 'Großhandel Nord', zeit: '08:55', betreff: 'Herbstaktion: 20 % auf Armaturen', lab: 'Werbung', text: 'Nur diese Woche im Onlineshop.' }
  ];
  const ALT = [
    { von: 'Mia Schröder', zeit: 'Gestern', betreff: 'Danke für die schnelle Hilfe', text: 'Die Heizung läuft wieder, vielen Dank an Ihren Monteur.' },
    { von: 'Klaus Berger', zeit: 'Gestern', betreff: 'Angebot Heizungstausch', text: 'Wir haben uns entschieden und nehmen das Angebot an.' }
  ];
  const ENTWURF = 'Guten Tag Frau Albers, gern übernehmen wir die Wartung Ihrer Therme. Folgende Termine sind noch frei: [Dienstag, 08:00 Uhr] [Dienstag, 15:30 Uhr] Antworten Sie einfach kurz, welcher Ihnen passt. Viele Grüße Sanitär Brinkmann';
  const mailHtml = (m, neu) => `<div class="mi ${neu ? 'neu' : ''}"><div class="z1"><b>${m.von}</b>${m.lab ? `<span class="lab dr" ${m.dr ? '' : 'hidden'}>Dringend</span>` : ''}<em>${m.zeit}</em></div><div class="z2">${m.betreff}${m.lab ? `<span class="lab ${m.lab}">${m.lab}</span>` : ''}</div><div class="z3">${m.text}</div></div>`;
  let mailRun = 0;
  async function mailSchleife() {
    const box = $('#mails'), ent = $('#entwurf'), txt = $('#entw-txt');
    const lauf = ++mailRun;
    const aktiv = () => lauf === mailRun;
    for (; aktiv();) {
      box.innerHTML = ALT.map(m => mailHtml(m)).join(''); ent.classList.remove('zeig'); txt.innerHTML = '';
      $('#entw-st').textContent = 'Wird vorbereitet …'; $('#ord-entw em').style.display = 'none'; $('#ord-werb em').style.display = 'none';
      await warte(1500);
      // vier neue Mails kommen an
      for (const m of [...MAILS].reverse()) { if (!aktiv()) return; box.insertAdjacentHTML('afterbegin', mailHtml(m, true)); await warte(650); }
      await warte(700);
      // einordnen
      const els = $$('.mi', box).slice(0, 4);
      for (const el of els) { $$('.lab', el).forEach(l => { if (!l.hidden) l.classList.add('zeig'); }); await warte(450); }
      await warte(700);
      // Werbung verschieben
      els[3].classList.add('weg'); $('#ord-werb em').style.display = 'inline';
      await warte(900);
      // Entwurf schreiben, Wort für Wort
      ent.classList.add('zeig');
      for (const teil of ENTWURF.split(/(\[[^\]]+\])/)) {
        if (!aktiv()) return;
        if (teil.startsWith('[')) { txt.insertAdjacentHTML('beforeend', `<br><span class="slot">${teil.slice(1, -1)}</span>`); await warte(250); continue; }
        for (const w of teil.trim().split(' ').filter(Boolean)) { txt.insertAdjacentHTML('beforeend', (txt.textContent.endsWith(' ') || !txt.textContent ? '' : ' ') + w); await warte(sanft ? 0 : 55); }
        txt.insertAdjacentHTML('beforeend', '<br>');
      }
      $('#entw-st').textContent = 'Liegt auch in Outlook unter Entwürfe'; $('#ord-entw em').style.display = 'inline';
      return; // einmal abspielen, danach "Noch einmal ansehen"
    }
  }
  $('#entw-nochmal').addEventListener('click', () => mailSchleife());

  if (!sanft) {
    startWennSichtbar($('#anruf-demo'), anrufSchleife);
    startWennSichtbar($('#chat-demo'), chatSchleife);
    startWennSichtbar($('#mail-demo'), mailSchleife);
  }

  /* Anbindungen: Werkzeug und Ziel wechseln */
  let zi = 0;
  setInterval(() => {
    zi = (zi + 1) % B.ziele.length;
    const [n, t, c, z] = B.ziele[zi];
    $('#ziel-name').textContent = n; $('#ziel-text').textContent = t; const lg = $('#ziel-lg'); lg.textContent = z; lg.style.color = c;
    $$('#werkz span').forEach((s, i) => s.classList.toggle('a', i === zi % 3));
  }, 2600);

  /* Sprachausgabe für die Stimmenprobe (Browser-TTS als Ersatz für die echten Stimmen) */
  function sprich(text, art) {
    if (!('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text); u.lang = 'de-DE';
    const de = speechSynthesis.getVoices().filter(v => v.lang.startsWith('de'));
    const maennlich = v => /\bmale|stefan|markus|conrad|hans|yannick|killian/i.test(v.name) && !/female/i.test(v.name);
    const v = de.find(v => maennlich(v) === (art === 'm')) || de[0];
    if (v) u.voice = v; u.pitch = art === 'm' ? .8 : 1.05;
    speechSynthesis.speak(u);
  }
})();
