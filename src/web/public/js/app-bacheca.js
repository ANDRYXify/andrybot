// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const PASSO = 18, DUE = 500, TRE = 640;

export function quanteColonne(largo, carte) {
  const n = largo >= 3 * TRE + 2 * PASSO ? 3 : largo >= 2 * DUE + PASSO ? 2 : 1;
  return Math.max(1, Math.min(n, carte));
}

export function disponi(pezzi, colonne, gia = []) {
  const fondo = Array(colonne).fill(0), posti = [];
  pezzi.forEach((p, i) => {
    if (!p.alto) { posti.push({ col: gia[i] || 0, y: 0 }); return; }
    if (p.intera || colonne < 2) {
      const y = Math.max(...fondo);
      posti.push({ col: 0, y }); fondo.fill(y + p.alto + PASSO); return;
    }
    const tenuta = gia[i] > 0 && gia[i] <= colonne ? gia[i] : fondo.indexOf(Math.min(...fondo)) + 1;
    posti.push({ col: tenuta, y: fondo[tenuta - 1] }); fondo[tenuta - 1] += p.alto + PASSO;
  });
  return posti;
}

export function creaBacheca({ contenuto, scheda }) {
  let toccata = false, qui = null;
  const messe = new Map(), occhio = new ResizeObserver(posa);

  const eCarta = (c) => c.classList.contains('carta') || (c.children.length === 1 && c.firstElementChild.classList.contains('carta'));
  const tavola = (s) => {
    const dentro = [...s.children].filter((c) => c.offsetHeight && !eCarta(c) && [...c.children].filter(eCarta).length > 1);
    return dentro.length === 1 && [...s.children].filter(eCarta).length < 2 ? dentro[0] : s;
  };
  function spoglia(t) {
    const m = messe.get(t); if (!m) return;
    messe.delete(t); t.classList.remove('bacheca'); t.style.removeProperty('--colonne');
    for (const c of m.pezzi) { occhio.unobserve(c); c.style.removeProperty('grid-column'); c.style.removeProperty('margin-top'); }
  }
  function posa() {
    for (const [t, m] of messe) {
      const misure = m.pezzi.map((c) => ({ alto: c.offsetHeight, intera: !eCarta(c) || 'intera' in c.dataset }));
      const carte = misure.filter((x, i) => x.alto && eCarta(m.pezzi[i])).length, colonne = quanteColonne(t.clientWidth, carte);
      contenuto.classList.toggle('con-bacheca', carte > 1);
      if (colonne !== m.colonne) { m.colonne = colonne; m.col = []; t.style.setProperty('--colonne', colonne); }
      const posti = disponi(misure, colonne, toccata || performance.now() - m.nata > 1500 ? m.col : []);
      m.pezzi.forEach((c, i) => { c.style.gridColumn = posti[i].col || '1 / -1'; c.style.marginTop = `${posti[i].y}px`; });
      m.col = posti.map((x) => x.col);
    }
  }
  function guarda() {
    const id = scheda(), s = id ? contenuto.querySelector(`.pannello-scheda.visibile[data-scheda="${id}"]`) : null;
    if (id && !s) return;
    const t = s && tavola(s), pezzi = t ? [...t.children] : [];
    if (s !== qui) { qui = s; toccata = false; }
    const m = messe.get(t); for (const x of [...messe.keys()]) if (x !== t) spoglia(x);
    if (pezzi.filter(eCarta).length < 2) { if (t) spoglia(t); contenuto.classList.remove('con-bacheca'); return; }
    if (m && m.pezzi.length === pezzi.length && m.pezzi.every((c, i) => c === pezzi[i])) return;
    const prima = new Map(m?.pezzi.map((c, i) => [c, m.col[i]]));
    if (m) spoglia(t);
    t.classList.add('bacheca'); contenuto.classList.add('con-bacheca');
    messe.set(t, { pezzi, nata: m?.nata ?? performance.now(), colonne: m?.colonne || 0, col: pezzi.map((c) => prima.get(c) || 0) });
    if (m) t.style.setProperty('--colonne', m.colonne);
    posa(); for (const c of pezzi) occhio.observe(c);
  }
  for (const x of ['pointerdown', 'keydown']) contenuto.addEventListener(x, () => { toccata = true; }, { capture: true, passive: true });
  return { guarda };
}
