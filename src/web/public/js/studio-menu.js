// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export function creaMenu({ esc }) {
  let ora = null;
  const fuori = (ev) => { if (!ora.e.contains(ev.target) && !ora.da?.contains?.(ev.target)) chiudi(); };
  const tasti = (ev) => {
    if (ev.key === 'Escape' || ev.key === 'Tab') { ev.preventDefault(); ev.stopPropagation(); chiudi(true); return; }
    const passo = { ArrowDown: 1, ArrowUp: -1 }[ev.key]; if (!passo) return;
    ev.preventDefault(); ev.stopPropagation();
    const b = [...ora.e.querySelectorAll('button:not(:disabled)')];
    b[(b.indexOf(ora.doc.activeElement) + passo + b.length) % b.length]?.focus();
  };
  function chiudi(fuoco) {
    if (!ora) return;
    const { e, da, doc, torna, ritrova } = ora; ora = null;
    e.remove(); da?.setAttribute('aria-expanded', 'false');
    doc.removeEventListener('pointerdown', fuori, true); doc.removeEventListener('keydown', tasti, true); doc.defaultView?.removeEventListener('blur', viaSubito);
    if (fuoco) (ritrova?.() || da || torna)?.focus?.();
  }
  const viaSubito = () => chiudi();
  function apri({ da = null, x, y, voci, casa, ritrova, titolo = '' }) {
    if (da && ora?.da === da) return chiudi(true);
    chiudi();
    const doc = (da || casa).ownerDocument, vista = doc.defaultView, e = doc.createElement('div');
    e.className = 'obs-menu'; e.setAttribute('role', 'menu');
    if (titolo) { e.setAttribute('aria-label', titolo); e.innerHTML = `<p class="obs-menu-chi" aria-hidden="true">${esc(titolo)}</p>`; }
    const buone = voci.filter(Boolean).filter((v, i, t) => v !== '-' || (i && i < t.length - 1 && t[i - 1] !== '-'));
    for (const v of buone) {
      if (v === '-') { e.append(doc.createElement('hr')); continue; }
      const b = doc.createElement('button'); b.type = 'button'; b.disabled = !!v.spenta;
      const segna = () => { const si = typeof v.acceso === 'function' ? v.acceso() : v.acceso; b.firstChild.textContent = si ? '✓' : ''; b.setAttribute('aria-checked', String(!!si)); };
      b.innerHTML = `<span aria-hidden="true"></span>${esc(v.testo)}${v.tasto ? `<kbd>${esc(v.tasto)}</kbd>` : ''}`;
      b.setAttribute('role', v.acceso === undefined ? 'menuitem' : 'menuitemcheckbox'); if (v.acceso !== undefined) segna();
      b.addEventListener('click', (ev) => { ev.stopPropagation(); if (!v.resta) chiudi(true); v.fai(); if (v.resta) segna(); });
      e.append(b);
    }
    e.addEventListener('contextmenu', (ev) => ev.preventDefault());
    (casa || doc.body).append(e);
    ora = { e, da, doc, torna: doc.activeElement, ritrova };
    da?.setAttribute('aria-expanded', 'true');
    const r = da?.getBoundingClientRect(), W = vista.innerWidth, H = vista.innerHeight;
    if (r) { x = r.left; y = r.bottom + e.offsetHeight + 6 > H ? r.top - e.offsetHeight - 4 : r.bottom + 4; } else if (y + e.offsetHeight + 6 > H) y -= e.offsetHeight;
    e.style.left = Math.max(6, Math.min(W - e.offsetWidth - 6, x)) + 'px';
    e.style.top = Math.max(6, Math.min(H - e.offsetHeight - 6, y)) + 'px';
    doc.addEventListener('pointerdown', fuori, true); doc.addEventListener('keydown', tasti, true); vista.addEventListener('blur', viaSubito);
    e.querySelector('button:not(:disabled)')?.focus();
  }
  return { apri, chiudi };
}
