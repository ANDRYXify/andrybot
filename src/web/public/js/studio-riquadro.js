// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const prendi = (o, via) => via.split('.').reduce((x, k) => x?.[k], o);
export const metti = (o, via, v) => { const k = via.split('.'), u = k.pop(); k.reduce((x, y) => (x[y] ||= {}), o)[u] = v; };

export function creaRiquadro({ L, durata, classe = '', titolo, vista, schede, pagine, svuota, regola, nomeAcceso, acceso, accendi, entrata = () => {}, giro = () => {}, indietro = () => false, uscita = () => {}, ritrova = () => null, annulla }) {
  const el = document.createElement('div'), nomi = Object.keys(schede), torna = document.activeElement;
  let scheda = nomi[0], chiuso = false, quadro = 0;
  el.className = 'bv-velo mdl-chiedi';
  el.innerHTML = `<div class="bv-carta mdl-carta fx ${classe}" role="dialog" aria-modal="true" aria-labelledby="fx-titolo">
    <header><h2 id="fx-titolo">${titolo}</h2><label class="riga-check"><input type="checkbox" data-fx-acceso> ${nomeAcceso || L('Accesi', 'On', 'Activados')}</label></header>
    <div class="fx-corpo">
      <div class="fx-vista">${vista}</div>
      <div class="fx-lato"><div class="fx-schede" role="tablist">${nomi.map((k) => `<button type="button" role="tab" id="fx-t-${k}" data-fx-scheda="${k}" aria-controls="fx-pagina">${schede[k]}</button>`).join('')}</div>
        <div id="fx-pagina" role="tabpanel" tabindex="-1"></div></div>
    </div>
    <div class="bv-azioni"><button type="button" class="btn grande" data-fx-chiudi>${L('Fatto', 'Done', 'Listo')}</button><button type="button" class="btn grande secondario" data-fx-via>${svuota.testo}</button></div>
  </div>`;
  const carta = el.firstElementChild, pagina = carta.querySelector('#fx-pagina'), spunta = carta.querySelector('[data-fx-acceso]');

  const riga = (via, nome, v = regola.valore(via)) => {
    const [a, b] = regola.misura(via), id = 'fx-' + via.replace('.', '-');
    return `<div class="fx-riga${a < 0 && b > 0 ? ' due' : ''}"><label for="${id}">${nome}</label><input type="range" id="${id}" data-fx="${via}" min="${a}" max="${b}" step="${regola.passo(via)}" value="${v}" title="${L('Doppio clic: com’era all’inizio', 'Double click: back to the start', 'Doble clic: como al principio')}"><output for="${id}">${regola.dice(via, v)}</output></div>`;
  };
  const scelta = (nome, valore, testo, sotto, ora) => `<label class="aa-voce"><input type="radio" name="fx-${nome}" value="${valore}"${ora === valore ? ' checked' : ''}><span>${testo}</span>${sotto ? `<small>${sotto}</small>` : ''}</label>`;
  const scrivi = (x, v) => { x.value = v; x.nextElementSibling.textContent = regola.dice(x.dataset.fx, v); };

  function disegna() {
    for (const b of carta.querySelectorAll('[data-fx-scheda]')) { const s = b.dataset.fxScheda === scheda; b.setAttribute('aria-selected', s); b.tabIndex = s ? 0 : -1; }
    pagina.setAttribute('aria-labelledby', 'fx-t-' + scheda);
    pagina.innerHTML = pagine[scheda]();
    spunta.checked = acceso(); pagina.inert = !acceso();
    entrata(scheda);
  }
  function vai(k) { indietro(); scheda = k; disegna(); }
  function chiudi() {
    if (chiuso) return; chiuso = true; cancelAnimationFrame(quadro); uscita();
    document.removeEventListener('keydown', tasti, true); el.classList.remove('dentro'); setTimeout(() => el.remove(), durata + 20); (torna?.isConnected && torna !== document.body ? torna : ritrova())?.focus();
  }
  function tasti(ev) {
    if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); return indietro() ? disegna() : chiudi(); }
    if (annulla && (ev.ctrlKey || ev.metaKey) && !ev.altKey && /^[zy]$/i.test(ev.key)) { ev.preventDefault(); ev.stopPropagation(); return annulla(ev.shiftKey || /y/i.test(ev.key)); }
    if (ev.key !== 'Tab') return;
    const q = [...carta.querySelectorAll('input, button, .btn:has(input[type=file])')].filter((x) => !x.disabled && !x.closest('[inert]') && x.offsetParent && x.tabIndex >= 0 && (x.type !== 'radio' || x.checked)), ora = q.indexOf(document.activeElement);
    if (!carta.contains(document.activeElement) || (ev.shiftKey ? ora <= 0 : ora === q.length - 1)) { ev.preventDefault(); q.at(ev.shiftKey ? -1 : 0)?.focus(); }
  }

  const muovi = (x, v) => { x.nextElementSibling.textContent = regola.dice(x.dataset.fx, v); regola.muovi(x.dataset.fx, v, x); };
  carta.addEventListener('input', (ev) => { const x = ev.target; if (x === spunta) { accendi(x.checked); disegna(); } else if (x.dataset.fx) muovi(x, Number(x.value)); });
  carta.addEventListener('dblclick', (ev) => { const x = ev.target; if (!x.dataset?.fx) return; const [, , serie] = regola.misura(x.dataset.fx); x.value = serie; muovi(x, serie); });
  carta.addEventListener('click', (ev) => {
    const b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.fxScheda) vai(b.dataset.fxScheda);
    if (b.dataset.fxVia !== undefined) { svuota.fai(); disegna(); }
    if (b.dataset.fxChiudi !== undefined) chiudi();
  });
  carta.querySelector('.fx-schede').addEventListener('keydown', (ev) => {
    const d = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (!d) return;
    ev.preventDefault(); vai(nomi[(nomi.indexOf(scheda) + d + nomi.length) % nomi.length]); carta.querySelector('#fx-t-' + scheda).focus();
  });
  el.addEventListener('pointerdown', (ev) => { if (ev.target === el) chiudi(); });
  document.addEventListener('keydown', tasti, true);

  return {
    carta, pagina, riga, scelta, scrivi, disegna, chiudi, aperto: () => !chiuso, scheda: () => scheda,
    apri() {
      document.body.append(el); disegna(); window.focus();
      (function passo() { if (chiuso) return; quadro = requestAnimationFrame(passo); giro(); })();
      requestAnimationFrame(() => { el.classList.add('dentro'); carta.querySelector('#fx-t-' + scheda).focus(); });
    },
  };
}
export function finchePremi(carta, quale, dico) {
  const giu = (ev) => {
    if (!ev.target.closest?.(quale) || (ev.type === 'keydown' && ev.key !== ' ' && ev.key !== 'Enter')) return;
    const fine = new AbortController(); dico(true);
    for (const e of ['pointerup', 'pointercancel', 'keyup', 'blur']) window.addEventListener(e, () => { fine.abort(); dico(false); }, { signal: fine.signal });
  };
  carta.addEventListener('pointerdown', giu); carta.addEventListener('keydown', giu);
}
