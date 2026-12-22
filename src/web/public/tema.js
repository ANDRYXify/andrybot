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

  function semplice() { return el.getAttribute('data-scrittura') === 'semplice'; }
  function dipingi(si) { if (si) el.setAttribute('data-scrittura', 'semplice'); else el.removeAttribute('data-scrittura'); }
  function nome() {
    var l = (el.lang || 'it').slice(0, 2), si = semplice();
    return l === 'en' ? (si ? 'Back to the hand-drawn font' : 'Use a simpler font')
      : l === 'es' ? (si ? 'Volver a la letra dibujada' : 'Usar una letra más sencilla')
        : (si ? 'Torna al carattere disegnato' : 'Usa un carattere più semplice');
  }
  function aggiorna() {
    var b = document.querySelectorAll('[data-scrittura-toggle]');
    for (var i = 0; i < b.length; i++) { b[i].setAttribute('aria-pressed', String(semplice())); b[i].setAttribute('aria-label', nome()); b[i].title = nome(); if (b[i].hasAttribute('data-scritta')) b[i].textContent = nome(); }
  }
  try { dipingi(localStorage.getItem('scrittura') === 'semplice'); } catch (e) {}
  window.SB_SCRITTURA = { semplice: semplice, aggiorna: aggiorna, nome: nome };
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-scrittura-toggle]');
    if (!b) return;
    e.preventDefault();
    dipingi(!semplice());
    try { localStorage.setItem('scrittura', semplice() ? 'semplice' : 'disegnata'); } catch (er) {}
    aggiorna();
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (!document.querySelector('[data-scrittura-toggle], script[src*="/app.js"]')) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'scrittura-tasto';
      b.setAttribute('data-scrittura-toggle', '');
      var lingue = document.querySelector('.lingua-sel');
      if (lingue) { b.className += ' breve'; b.textContent = 'Aa'; lingue.insertAdjacentElement('afterend', b); }
      else { b.setAttribute('data-scritta', ''); (document.querySelector('footer') || document.body).appendChild(b); }
    }
    aggiorna();
  });
  try {
    if (/[?&](aspetto=serie|demo=1)(&|$)/.test(location.search)) return;
    var a = JSON.parse(localStorage.getItem('aspetto') || 'null');
    var v = a && a.v === 1 && a[scuro ? 'scuro' : 'chiaro'];
    if (!v || !v.vars) return;
    for (var n in v.vars) {
      var val = String(v.vars[n]);
      if (/^--[a-z0-9-]+$/.test(n) && !/url\(|\\/i.test(val)) el.style.setProperty(n, val);
    }
    if (v.tema === 'dark' || v.tema === 'light') el.setAttribute('data-theme', v.tema);
    if (a.grandezza >= 85 && a.grandezza <= 130 && a.grandezza !== 100) el.style.fontSize = a.grandezza + '%';
  } catch (e) {}
})();
