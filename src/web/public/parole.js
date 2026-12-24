// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
(() => {
  const calma = matchMedia('(prefers-reduced-motion: reduce)');
  const ferma = () => calma.matches || document.body.classList.contains('leggero');
  const fra = (v, a, b) => Math.min(b, Math.max(a, v));
  const vive = new Map();
  const CADE = 85, PASSO = 52, VOLA = 560, TETTO = 3;
  const VOCI = {
    salva: { kana: 'ドン!', nostra: 'TUM!', dice: 'don', resta: 380 },
    acceso: { kana: 'カチッ', nostra: 'CLIC', dice: 'kachi', resta: 150, corpo: 0.62 },
    avviso: { kana: 'リンリン', nostra: 'DIN DIN', dice: 'rin rin', resta: 520 },
    volume: { kana: 'ドーン', nostra: 'BOOM', dice: 'dōn' },
    copia: { kana: 'ペタッ', nostra: 'STICK!', dice: 'peta', resta: 320 },
    stelle: { kana: 'キラッ', nostra: 'BLING', dice: 'kira', resta: 420 },
  };
  let scelte = { parole: 'serie', scritte: 'serie', dette: {} };

  const inApp = () => document.body.classList.contains('app-sobria') || document.body.classList.contains('studio-obs');
  const forza = () => (scelte.parole === 'spente' || (scelte.parole === 'serie' && inApp()) ? 0 : { piano: 0.35, forte: 1 }[scelte.parole] || 0.7);
  const parola = (m) => scelte.dette?.[m] || (scelte.scritte === 'nostre' ? VOCI[m].nostra : VOCI[m].kana);
  const casa = (el) => el.closest('dialog[open], [popover]') || document.body;
  const posa = (box, x, y) => {
    box.style.left = `${x}px`; box.style.top = `${y}px`;
    const q = box.getBoundingClientRect(), z = q.width / (box.offsetWidth || 1) || 1;
    if (Math.abs(q.left - x) > 0.5 || Math.abs(q.top - y) > 0.5) { box.style.left = `${x + (x - q.left) / z}px`; box.style.top = `${y + (y - q.top) / z}px`; }
  };
  const foglio = (classe) => {
    const box = document.createElement('span');
    box.className = `parola-viva${classe}`; box.setAttribute('aria-hidden', 'true'); box.setAttribute('data-dg-no', '');
    return box;
  };

  function spinta(el, dove, px, delay) {
    const giro = fra(Math.atan((dove * px * 0.9) / Math.max(24, el.offsetWidth / 2)) * 57.3, -4, 4);
    const a = (k) => ({ transform: `translateY(${px * k}px) rotate(${giro * k}deg)` });
    return el.animate([{ ...a(0), easing: 'ease-out' }, { ...a(1), offset: 0.16 }, { ...a(-0.36), offset: 0.42 }, { ...a(0.13), offset: 0.68 }, a(0)],
      { duration: 420, delay, composite: 'add', easing: 'ease-in-out' });
  }

  function cade(el, testo, { quanto = 0.4, resta = 420, corpo: ridotto = 1 } = {}) {
    const vol = forza(), lettere = Array.from(testo || '');
    if (!vol || !lettere.length || !el?.isConnected || document.hidden) return null;
    const r = el.getBoundingClientRect();
    if (!r.width || r.bottom < 0 || r.top > innerHeight) return null;
    vive.get(el)?.via();
    if (vive.size >= TETTO) vive.values().next().value.via();
    const v = vol / 0.7, f = fra(quanto, 0, 1), corpo = fra((25 + 30 * f) * (0.5 + 0.5 * v) * ridotto, 14, 76);
    const box = foglio('');
    box.style.fontSize = `${corpo}px`;
    box.append(...lettere.map((c) => Object.assign(document.createElement('span'), { textContent: c })));
    casa(el).append(box);
    const w = box.offsetWidth, h = box.offsetHeight, sopra = r.top > corpo * 1.25, su = sopra ? 1 : -1;
    const x = fra(r.left + r.width / 2 - w / 2, 8, Math.max(8, innerWidth - w - 8));
    posa(box, x, sopra ? r.top - h * 0.86 : r.bottom - h * 0.14);
    const tutte = [], lancio = CADE + PASSO * (lettere.length - 1) + resta, dura = lancio + VOLA, quieta = ferma();
    [...box.children].forEach((s, i) => {
      if (quieta) { tutte.push(s.animate([{ opacity: 1 }, { opacity: 1, offset: 0.85 }, { opacity: 0 }], { duration: 900 })); return; }
      const k = lettere.length < 2 ? 0 : (i / (lettere.length - 1)) * 2 - 1, giro = ((i * 37) % 17) - 8, nasce = i * PASSO;
      const t = (ms) => ms / dura, a = (dx, dy, g, z = 1) => `translate(${dx}px, ${dy * su}px) rotate(${g}deg) scale(${z})`;
      tutte.push(s.animate([
        { transform: a(0, -corpo * 3.2, giro * 3, 1.5), opacity: 0 },
        { transform: a(0, -corpo * 3.2, giro * 3, 1.5), opacity: 0, offset: t(nasce), easing: 'cubic-bezier(.6,0,1,1)' },
        { transform: a(0, 0, giro), opacity: 1, offset: t(nasce + CADE) },
        { transform: a(0, 0, giro), opacity: 1, offset: t(lancio + i * 12), easing: 'cubic-bezier(.1,.7,.4,1)' },
        { transform: a(k * corpo * 1.5, -corpo * (1.7 + (i % 3) * 0.5), giro + k * 70), opacity: 1, offset: t(lancio + VOLA * 0.5), easing: 'cubic-bezier(.6,0,.9,.6)' },
        { transform: a(k * corpo * 2.6, corpo * 0.5, giro + k * 210, 0.35), opacity: 0 },
      ], { duration: dura, fill: 'both' }));
      if (!s.textContent.trim()) return;
      const dove = fra((x + w / 2 + k * w * 0.42 - r.left - r.width / 2) / (r.width / 2), -1, 1);
      tutte.push(spinta(el, dove, (1.2 + 3.6 * f) * v * su * (i === lettere.length - 1 ? 1.5 : 1), nasce + CADE));
    });
    const una = {
      lancio,
      via() { for (const n of tutte) if (n.playState === 'running' && Number(n.currentTime) < lancio) n.currentTime = quieta ? 900 : lancio; vive.delete(el); },
    };
    vive.set(el, una);
    Promise.allSettled(tutte.map((n) => n.finished)).then(() => { box.remove(); if (vive.get(el) === una) vive.delete(el); });
    return una;
  }

  function spezza(testo) {
    const c = Array.from(testo);
    let i = c.indexOf('ー');
    if (i < 0) i = c.findIndex((x) => /[aeiouàèéìòù]/i.test(x));
    if (i < 0) i = c.length - 1;
    return [c.slice(0, i).join(''), c[i], c.slice(i + 1).join('')];
  }

  const cursori = new WeakMap();
  function allunga(cursore) {
    let box = null, larghe = null, ultimo = '', detto = '', coda = 0;
    const togli = () => {
      clearTimeout(coda);
      const b = box;
      box = null;
      if (!b) return;
      if (ferma()) { b.remove(); return; }
      b.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(-26px) rotate(-3deg)', opacity: 0 }], { duration: 260, easing: 'ease-out', fill: 'forwards' })
        .finished.then(() => b.remove(), () => b.remove());
    };
    const scrivi = () => {
      const vol = forza();
      if (!vol || cursore.disabled) return;
      const min = Number(cursore.min || 0), max = Number(cursore.max || 100), k = fra((cursore.valueAsNumber - min) / (max - min || 1), 0, 1);
      const r = cursore.getBoundingClientRect(), corpo = Math.min(13 + 19 * k, Math.max(11, r.width * (0.09 + 0.07 * k))) * (0.5 + 0.5 * vol / 0.7), [prima, lunga, dopo] = spezza(parola('volume'));
      if (!box) { box = foglio(' parola-lunga'); casa(cursore).append(box); ultimo = ''; }
      box.style.fontSize = `${corpo}px`;
      if (detto !== prima + lunga + dopo) {
        detto = prima + lunga + dopo;
        const m = (t) => { box.textContent = t; return box.offsetWidth / corpo; }, una = m(detto), o = m(lunga + lunga) - m(lunga);
        larghe = { resto: una - o, o, punto: m('!!') - m('!') }; ultimo = '';
      }
      const quante = Math.max(1, Math.floor(((r.width * k + corpo * 0.3) / corpo - larghe.resto - (k === 1 ? larghe.punto : 0)) / larghe.o));
      const testo = k ? prima + lunga.repeat(quante) + dopo + (k === 1 ? '!' : '') : '';
      if (testo !== ultimo) box.textContent = ultimo = testo;
      posa(box, Math.max(6, Math.min(r.left, innerWidth - box.offsetWidth - 6)), r.top + r.height / 2 - box.offsetHeight * 0.52);
      clearTimeout(coda);
      coda = setTimeout(togli, 900);
    };
    for (const e of ['change', 'pointerup', 'blur']) cursore.addEventListener(e, togli);
    return scrivi;
  }

  const di = (momento, el, quanto, resta) => {
    const v = VOCI[momento];
    return v ? cade(el, parola(momento), { quanto, resta: resta || v.resta, corpo: v.corpo }) : null;
  };

  let premuto = null;
  document.addEventListener('click', (ev) => { premuto = ev.target.closest?.('button, a, [role="button"]') || null; }, true);
  document.addEventListener('change', (ev) => {
    const t = ev.target;
    if (!ev.isTrusted || !(t instanceof HTMLInputElement)) return;
    if (t.type === 'checkbox' && t.checked) { const l = t.closest('.interruttore')?.querySelector('.levetta'); if (l) di('acceso', l, 0.2); }
    if (t.type === 'radio' && t.value >= 4 && t.closest('.voto-scelta')) di('stelle', t.closest('.voto-scelta'), t.value === '5' ? 0.8 : 0.35);
  });
  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (!ev.isTrusted || !t.matches?.('input[type="range"].al-vol, input[type="range"][data-parola-volume]')) return;
    if (!cursori.has(t)) cursori.set(t, allunga(t));
    cursori.get(t)();
  });
  addEventListener('scroll', () => { for (const u of [...vive.values()]) u.via(); }, { passive: true, capture: true });

  addEventListener('pointerdown', () => { if (forza()) document.fonts.load('800 20px Parole', 'ドン').catch(() => {}); }, { once: true, passive: true });

  window.SB_PAROLE = {
    di, parola, VOCI,
    imposta: (s) => { scelte = { parole: s?.parole || 'serie', scritte: s?.scritte || 'serie', dette: s?.dette || {} }; },
    premuto: () => (premuto?.isConnected ? premuto : null),
    accese: () => forza() > 0,
  };
})();
