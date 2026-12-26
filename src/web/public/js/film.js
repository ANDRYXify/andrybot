// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const FILM = [
  { r: 16 / 9, largo: .7, alto: .72, titolo: { largo: .7, alto: .96 }, src: '/img/versione/storia-larga.mp4' },
  { r: 9 / 16, largo: .78, alto: .6, titolo: { largo: .92, alto: .72 }, src: '/img/versione/storia-alta.mp4' },
];

const ATTERRA = 24.2;
const alta = (q, z, w, h) => Math.min(Math.max(w / q.r, h), w / (q.r * z.largo), h / z.alto);
const taglia = (q, w, h) => { const k = alta(q, q, w, h); return { ...q, l: q.r * k, k, allarga: Math.min(1, alta(q, q.titolo, w, h) / k) }; };
export function inquadra(w, h) {
  return FILM.map((f) => {
    const q = taglia(f, w, h), { l, k } = q;
    return { ...q, pieno: Math.min(w, l) * Math.min(h, k) / (w * h), visto: Math.min(w, l) * Math.min(h, k) / (l * k) };
  }).sort((a, b) => Math.round((b.pieno - a.pieno) * 100) || b.visto - a.visto)[0];
}

const monta = (L) => {
  const v = document.createElement('video');
  v.playsInline = true; v.preload = 'auto'; v.volume = .8; v.src = inquadra(innerWidth, innerHeight).src;
  v.setAttribute('aria-label', L('Da AndryBot alla 1.0, in ventotto secondi', 'From AndryBot to 1.0, in twenty-eight seconds', 'De AndryBot a la 1.0, en veintiocho segundos'));
  return v;
};

export const prepara = (L, ms = 9000) => new Promise((si) => {
  const v = monta(L), via = () => { clearTimeout(o); v.removeAttribute('src'); v.load(); si(null); }, o = setTimeout(via, ms);
  v.addEventListener('canplaythrough', () => { clearTimeout(o); si(v); }, { once: true });
  v.addEventListener('error', () => { if (v.hasAttribute('src')) via(); }, { once: true });
});

export async function proietta(L, pronto) {
  const v = pronto || monta(L), f = document.createElement('dialog'), q = inquadra(innerWidth, innerHeight);
  if (!v.src.endsWith(q.src)) v.src = q.src;
  f.id = 'finestra-film'; f.className = q.r < 1 ? 'film film-alto' : 'film'; f.setAttribute('aria-label', v.getAttribute('aria-label'));
  f.innerHTML = `<p class="film-tasti"><button type="button" data-film="audio"></button><button type="button" data-film="salta" autofocus>${L('Salta', 'Skip', 'Saltar')}</button></p>`;
  f.prepend(v);
  const scrivi = () => { f.querySelector('[data-film="audio"]').textContent = v.muted ? L('Attiva l’audio', 'Turn sound on', 'Activar el sonido') : L('Togli l’audio', 'Turn sound off', 'Quitar el sonido'); };
  const misura = () => { const { l, k, allarga } = taglia(q, innerWidth, innerHeight); v.style.width = `${l}px`; v.style.height = `${k}px`; f.style.setProperty('--allarga', allarga); };
  misura(); scrivi(); addEventListener('resize', misura);
  document.body.append(f); document.body.classList.add('uno-aperto'); f.showModal();
  await new Promise((fine) => {
    f.addEventListener('cancel', (e) => { e.preventDefault(); fine(); });
    f.addEventListener('close', fine);
    v.addEventListener('ended', fine); v.addEventListener('error', fine);
    v.addEventListener('volumechange', scrivi);
    v.addEventListener('timeupdate', () => f.classList.toggle('film-titolo', v.currentTime >= ATTERRA));
    f.addEventListener('click', (e) => { const c = e.target.closest('[data-film]')?.dataset.film; if (c === 'salta') fine(); if (c === 'audio') v.muted = !v.muted; });
    v.play().catch(() => { v.muted = true; return v.play(); }).catch(fine);
  });
  return async () => {
    v.pause(); f.querySelector('.film-tasti').remove();
    if (f.open) await f.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {});
    removeEventListener('resize', misura); f.remove();
    if (!document.getElementById('finestra-uno')) document.body.classList.remove('uno-aperto');
  };
}
