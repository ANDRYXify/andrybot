// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
window.__ax2 = '4f7b-taliento';


(function () {
  var el = document.documentElement, scuro = false;
  try {
    var t = localStorage.getItem('tema') || 'auto';
    scuro = t === 'dark' || (t === 'auto' &&
      window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
  } catch (e) {
    scuro = false;
  }
  el.setAttribute('data-theme', scuro ? 'dark' : 'light');

  var K = 'data-scrittura', B = '[data-scrittura-toggle]', N = {
    it: ['Usa un carattere più semplice', 'Torna al carattere disegnato'],
    en: ['Use a simpler font', 'Back to the hand-drawn font'],
    es: ['Usar una letra más sencilla', 'Volver a la letra dibujada'] };
  function semplice() { return el.getAttribute(K) === 'semplice'; }
  function nome() { return (N[(el.lang || '').slice(0, 2)] || N.it)[+semplice()]; }
  function aggiorna() {
    document.querySelectorAll(B).forEach(function (b) {
      b.setAttribute('aria-pressed', semplice()); b.setAttribute('aria-label', b.title = nome());
      if (b.hasAttribute('data-scritta')) b.textContent = nome();
    });
  }
  try { if (localStorage.getItem('scrittura') === 'semplice') el.setAttribute(K, 'semplice'); } catch (e) {}
  window.SB_SCRITTURA = { semplice: semplice, nome: nome };
  document.addEventListener('click', function (e) {
    if (!e.target.closest || !e.target.closest(B)) return;
    e.preventDefault();
    if (semplice()) el.removeAttribute(K); else el.setAttribute(K, 'semplice');
    try { localStorage.setItem('scrittura', semplice() ? 'semplice' : 'disegnata'); } catch (er) {}
    aggiorna();
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.querySelector(B + ', #area-utente'))
      (document.querySelector('footer') || document.body).insertAdjacentHTML('beforeend', '<button type="button" class="scrittura-tasto" data-scrittura-toggle data-scritta></button>');
    aggiorna();
  });
  try {
    if (/[?&](aspetto=serie|demo=1)(&|$)/.test(location.search)) return;
    var a = JSON.parse(localStorage.getItem('aspetto') || 'null');
    var v = a && a.v === 1 && (window.socialbotApp && /[?&]finestra=studio/.test(location.search) ? a.app || {} : a)[scuro ? 'scuro' : 'chiaro'];
    if (!v || !v.vars) return;
    for (var n in v.vars) {
      var val = String(v.vars[n]);
      if (/^--[a-z0-9-]+$/.test(n) && !/url\(|\\/i.test(val)) el.style.setProperty(n, val);
    }
    if (v.tema === 'dark' || v.tema === 'light') el.setAttribute('data-theme', v.tema);
    (v.segni || []).forEach(function (s) { el.setAttribute(s, ''); });
    if (a.grandezza >= 85 && a.grandezza <= 130 && a.grandezza !== 100) el.style.fontSize = a.grandezza + '%';
  } catch (e) {}
})();
