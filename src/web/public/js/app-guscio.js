// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { creaMenu } from './studio-menu.js';

const SEGNO = { inizio: 'stato', bot: 'personalita', pubblico: 'moduli', gioca: 'giochi', diretta: 'regia', scena: 'alert', difesa: 'scudo', numeri: 'statistiche', vetrina: 'pagina', community: 'telegram', strumenti: 'grafiche', account: 'account', admin: 'admin' };
const IN_FONDO = ['admin', 'account'];
const ICONA = 38, DITO = 44, NOMI = 48;

export function contaPassi(passi, da, a) {
  if (!da || !a || da === a) return passi;
  const r = { ...passi[da], [a]: (passi[da]?.[a] || 0) + 1 };
  if (Object.values(r).reduce((x, y) => x + y, 0) > 60) for (const k in r) if (!(r[k] >>= 1)) delete r[k];
  return { ...passi, [da]: r };
}
export function dopoDiSolito(passi, da) {
  const v = Object.entries(passi[da] || {}).sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1));
  const tot = v.reduce((x, [, n]) => x + n, 0);
  return v[0]?.[1] >= 3 && v[0][1] / tot >= .4 ? v[0][0] : '';
}
export function quanteEntrano(alto, n, alta) {
  return n * alta <= alto ? n : Math.max(0, Math.floor(alto / alta) - 1);
}

export function angoloVicino(x, y, largo, alto) {
  return (y < alto / 2 ? 'su' : 'giu') + '-' + (x < largo / 2 ? 'sx' : 'dx');
}

export function cartaDavanti(alti, riga, inFondo) {
  if (inFondo) return alti.length - 1;
  let i = 0;
  alti.forEach((y, k) => { if (y <= riga) i = k; });
  return i;
}

export function creaGuscio({ L, esc, ico, icona, chi, azioni, sito = false, cornice = null }) {
  const doc = document, corpo = doc.body, menu = creaMenu({ esc });
  const breve = () => ({ bot: L('Bot', 'Bot', 'Bot'), gioca: L('Giochi', 'Games', 'Juegos'), diretta: L('Diretta', 'Live', 'Directo'), scena: 'Overlay', difesa: L('Scudo', 'Shield', 'Escudo') });
  const tieni = (k, v) => { try { localStorage.setItem(`andrybot-app-${k}:${chi()}`, JSON.stringify(v)); } catch {} };
  const prendi = (k) => { try { return JSON.parse(localStorage.getItem(`andrybot-app-${k}:${chi()}`)) || {}; } catch { return {}; } };
  const el = (tag, id, classe) => Object.assign(doc.createElement(tag), { id, className: classe });

  const barra = el('nav', 'app-barra', 'ga ga-barra'), testa = el('nav', 'app-schede', 'ga ga-testa'), giu = el('div', 'app-stato', 'ga ga-stato'), mini = el('section', 'app-mini', 'ga ga-mini'), nome = el('div', 'app-nome', 'ga ga-nome'), indice = el('nav', 'app-indice', 'ga ga-indice'), cima = cornice ? el('header', 'app-cornice', 'ga ga-cornice') : null;
  const io = sito ? el('div', 'app-io', 'ga-io') : null; if (io) io.popover = 'auto';
  let acceso = !sito;
  mini.hidden = nome.hidden = true; nome.setAttribute('aria-hidden', 'true');
  let qui = '', voci = [], ultime = prendi('ultime'), passi = prendi('passi'), gusti = prendi('gusti'), storia = [], punto = -1, verso = null, miniVia = false, giro = 0, carte = [], guarda = 0, corre = 0;

  function elenco() {
    const m = azioni.menu(), corti = breve();
    const mie = m.mie.filter((id) => id !== 'studio').map((id) => ({ k: 'm-' + id, nome: azioni.nomeVoce(id), icona: icona(id), schede: [id] }));
    const gruppi = m.gruppi.map((g) => ({ k: 'g-' + g.id, id: g.id, momento: g.momento, nome: corti[g.id] || azioni.nomeGruppo(g.id, g.nome), intero: azioni.nomeGruppo(g.id, g.nome), icona: icona(SEGNO[g.id]) || icona(g.schede[0][0]), schede: g.schede.map(([id]) => id).filter((id) => id !== 'studio') })).filter((g) => g.schede.length);
    return { mie, su: gruppi.filter((g) => !IN_FONDO.includes(g.id)), fondo: IN_FONDO.map((id) => gruppi.find((g) => g.id === id)).filter(Boolean) };
  }
  const gruppoDi = (id) => { const v = azioni.voceDi(id); return voci.find((x) => x.id && x.schede.includes(v)); };
  const casa = (g) => (g.schede.includes(ultime[g.id]) ? ultime[g.id] : g.schede.find((s) => !azioni.bloccata(s)) || g.schede[0]);
  const vai = (v) => { if (!v.schede.includes(azioni.voceDi(qui)) || !v.id) azioni.vai(v.id ? casa(v) : v.schede[0]); };

  const tasto = (n) => (!sito && n < 9 ? azioni.tasto(String(n + 1)) : '');
  const bottone = (v, i) => `<button type="button" class="ga-voce" data-ga="${esc(v.k)}" data-nome="${esc(v.intero || v.nome)}" data-tasto="${esc(tasto(i))}"${v.schede.length > 1 ? ' aria-haspopup="menu"' : ''}>${v.icona}<span>${esc(v.nome)}</span>${v.schede.some(azioni.nuovo) ? `<i class="ga-punto" role="img" aria-label="${esc(L('c’è qualcosa di nuovo', 'something new', 'hay algo nuevo'))}"></i>` : ''}</button>`;
  const servizio = (k, nomeV, disegno, scorc = '') => `<button type="button" class="ga-voce" data-ga="${k}" data-nome="${esc(nomeV)}" data-tasto="${esc(scorc)}">${disegno}<span>${esc(nomeV)}</span></button>`;

  const chiSono = () => { const n = azioni.nome(); return `<button type="button" class="ga-voce ga-tu" data-ga="io" data-nome="${esc(n)}" popovertarget="app-io"><b aria-hidden="true">${esc(n.slice(0, 1).toUpperCase())}</b><span>${esc(L('Tu', 'You', 'Tú'))}</span></button>`; };

  function disegna() {
    if (!acceso) return;
    const e = elenco(), studio = { k: 'studio', nome: 'Studio', icona: icona('studio'), schede: ['studio'] };
    voci = [studio, ...e.mie, ...e.su, ...e.fondo];
    const conStudio = azioni.puoStudio(), conto = sito && e.fondo.find((v) => v.id === 'account');
    const fuoco = barra.contains(doc.activeElement) ? doc.activeElement.dataset.ga : '';
    const campana = doc.getElementById('campana'), dove = barra.querySelector('.ga-mezzo')?.scrollTop || 0;
    barra.innerHTML = `<div class="ga-capo">${conStudio ? bottone(studio, 0) : ''}</div><div class="ga-mezzo">${[...e.mie, ...e.su].map((v, i, tutte) => (i && v.momento !== tutte[i - 1].momento ? '<hr>' : '') + bottone(v, i + 1)).join('')}${servizio('altro', L('Altro', 'More', 'Más'), ico('altri'))}</div>`
      + `<div class="ga-fondo">${cima ? '' : servizio('cerca', L('Cerca', 'Search', 'Buscar'), ico('lente'), azioni.tasto('K'))}<span id="app-campana"></span>${e.fondo.filter((v) => v !== conto).map((v) => bottone(v, voci.indexOf(v))).join('')}${sito ? chiSono() : ''}</div>`;
    if (sito) io.querySelector('.ga-conto').innerHTML = (conto?.schede || []).map((id) => `<button type="button" class="drawer-voce" data-ga-scheda="${esc(id)}">${icona(id)}<span>${esc(azioni.nomeVoce(id))}</span></button>`).join('');
    barra.setAttribute('aria-label', L('Sezioni', 'Sections', 'Secciones'));
    if (campana) doc.getElementById('app-campana').append(campana); else azioni.campana();
    misura(); barra.querySelector('.ga-mezzo').scrollTop = dove; segna();
    if (fuoco) barra.querySelector(`[data-ga="${fuoco}"]`)?.focus();
  }

  function misura() {
    const mezzo = barra.querySelector('.ga-mezzo'); if (!mezzo) return;
    const tutte = [...mezzo.querySelectorAll('.ga-voce')], altro = tutte.pop(), righe = mezzo.querySelectorAll('hr').length * 9;
    const mano = azioni.mano(), scorre = mano === 'dito', icona = mano === 'mouse' ? ICONA : DITO, intera = corpo.classList.contains('menu-fitto') ? (mano === 'mouse' ? 42 : DITO) : NOMI;
    const servizi = barra.querySelectorAll('.ga-capo .ga-voce, .ga-fondo .ga-voce').length, campana = barra.querySelector('.campana') ? icona : 0;
    const posto = (alta) => quanteEntrano(barra.clientHeight - righe - servizi * alta - campana - 28, tutte.length, alta);
    const nomi = !gusti.icone && (mano !== 'mouse' || posto(intera) === tutte.length), n = scorre ? tutte.length : posto(nomi ? intera : icona);
    corpo.classList.toggle('ga-icone', !nomi); corpo.classList.toggle('ga-scorre', scorre);
    tutte.forEach((b, i) => { b.hidden = i >= n; });
    altro.hidden = n >= tutte.length;
  }

  function segna() {
    const v = azioni.voceDi(qui), g = gruppoDi(qui);
    const suo = voci.find((x) => !x.id && x.schede[0] === v) || g;
    for (const b of barra.querySelectorAll('[data-ga]')) {
      const si = b.dataset.ga === (sito && suo?.id === 'account' ? 'io' : suo?.k);
      b.classList.toggle('on', si);
      if (si) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    }
    const altro = barra.querySelector('[data-ga="altro"]'), mezzo = barra.querySelector('.ga-mezzo'), scelta = mezzo?.querySelector('.on:not([hidden])');
    if (scelta) mezzo.scrollTop = Math.min(Math.max(mezzo.scrollTop, scelta.offsetTop + scelta.offsetHeight + 20 - mezzo.clientHeight), scelta.offsetTop - 4);
    altro?.classList.toggle('on', !!barra.querySelector('.ga-mezzo .ga-voce.on[hidden]'));
    testa.setAttribute('aria-label', g?.intero || '');
    testa.innerHTML = (sito ? '<button type="button" class="ga-marchio" data-ga-scheda="stato" aria-label="SocialBot"><img src="/icons/logo-barra.png?v=10" alt="" width="64" height="24"></button>' : '') + (!g ? (sito && v === 'studio' ? `<b class="ga-titolo">${esc(azioni.nomeVoce(v))}</b>` : '') : `<div class="ga-schede">${g.schede.map((id) => `<button type="button" class="ga-scheda${id === v ? ' on' : ''}${azioni.bloccata(id) ? ' bloccata' : ''}" data-ga-scheda="${esc(id)}"${id === v ? ' aria-current="page"' : ''}>${esc(azioni.nomeVoce(id))}${azioni.nuovo(id) ? '<i class="ga-punto"></i>' : ''}</button>`).join('')}</div>
      <button type="button" class="ga-stella" id="pt-mia" aria-pressed="false">${ico('stella')}</button>`);
    testa.querySelector('.on')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    azioni.stella();
  }

  function cambia(id) {
    if (id === qui) return;
    passi = contaPassi(passi, azioni.voceDi(qui), azioni.voceDi(id)); tieni('passi', passi);
    qui = id;
    const g = gruppoDi(id);
    if (g) { ultime[g.id] = azioni.voceDi(id); tieni('ultime', ultime); }
    if (verso?.id === id) punto = verso.punto;
    else { storia = [...storia.slice(0, punto + 1), id].slice(-30); punto = storia.length - 1; }
    verso = null;
    menu.chiudi(); nome.hidden = true;
    segna(); frecceSu(); rifaiIndice();
  }
  function accendi(si) {
    if (si === acceso) return;
    acceso = si;
    corpo.classList.toggle('app-sezioni', si); corpo.classList.toggle('sito-app', si);
    const conto = doc.getElementById('area-utente-mob'), campana = doc.getElementById('campana'), alto = doc.getElementById('barra-top');
    if (si) { io.append(conto); disegna(); rifaiIndice(); return; }
    if (io.matches(':popover-open')) io.hidePopover();
    doc.getElementById('drawer').append(conto);
    if (campana) alto.insertBefore(campana, doc.getElementById('apri-menu'));
    mini.hidden = nome.hidden = true; delete corpo.dataset.mini;
    corpo.classList.remove('ga-larga', 'ga-icone', 'studio-obs'); faiIndice();
  }
  function veste(id) {
    if (!acceso) return;
    corpo.classList.toggle('ga-larga', azioni.larga(id));
    corpo.classList.toggle('studio-obs', azioni.inRegia(id));
    vedi();
  }
  function frecceSu() {
    if (!cima) return;
    cima.querySelector('[data-ga-su="-1"]').disabled = punto < 1;
    cima.querySelector('[data-ga-su="1"]').disabled = punto >= storia.length - 1;
  }

  const titoloDi = (c) => {
    const t = c.querySelector(':scope > h2, :scope > summary > h3, :scope > .carta-testa h2'); if (!t) return '';
    const k = t.cloneNode(true); for (const x of k.querySelectorAll('button, svg, .badge, [hidden]')) x.remove();
    return k.textContent.replace(/\s+/g, ' ').trim();
  };
  function rifaiIndice() { clearTimeout(guarda); guarda = setTimeout(faiIndice, 60); }
  function faiIndice() {
    const via = !acceso || gusti.indice === 'no' || azioni.inRegia(qui) || azioni.larga(qui);
    const nuove = via ? [] : [...doc.querySelectorAll('#contenuto .pannello-scheda.visibile .carta')].filter((c) => !c.parentElement.closest('.carta') && c.checkVisibility()).map((c) => ({ c, t: titoloDi(c) })).filter((x) => x.t);
    const si = nuove.length > 2;
    corpo.classList.toggle('ga-con-indice', si);
    const uguali = si && carte.length === nuove.length && carte.every((x, i) => x.t === nuove[i].t);
    carte = si ? nuove : [];
    if (!si) { indice.replaceChildren(); return; }
    if (!uguali) { indice.setAttribute('aria-label', L('In questa sezione', 'In this section', 'En esta sección')); indice.innerHTML = carte.map((x, i) => `<button type="button" data-ga-carta="${i}">${esc(x.t)}</button>`).join(''); }
    segnaCarta();
  }
  function segnaCarta() {
    corre = 0; if (!carte.length) return;
    const pagina = doc.documentElement, i = cartaDavanti(carte.map((x) => x.c.getBoundingClientRect().top), innerHeight * .3, pagina.scrollHeight - innerHeight - pagina.scrollTop < 4 && pagina.scrollTop > 0);
    for (const b of indice.querySelectorAll('button')) {
      const si = Number(b.dataset.gaCarta) === i;
      if (si !== b.classList.contains('on')) { b.classList.toggle('on', si); if (si) { b.setAttribute('aria-current', 'true'); b.scrollIntoView({ block: 'nearest' }); } else b.removeAttribute('aria-current'); }
    }
  }
  function apriCarta(i) {
    const c = carte[i]?.c; if (!c?.isConnected) return rifaiIndice();
    if (c.tagName === 'DETAILS') c.open = true;
    const t = c.querySelector('h2, summary');
    c.scrollIntoView({ block: 'start', behavior: azioni.fermo() ? 'auto' : 'smooth' });
    if (t.tagName !== 'SUMMARY') t.tabIndex = -1;
    t.focus({ preventScroll: true });
  }

  function sposta(d) {
    const id = storia[punto + d]; if (!id) return;
    verso = { id, punto: punto + d };
    azioni.vai(id); frecceSu();
  }

  const menuDi = (v, da, xy) => menu.apri({ da, ...xy, casa: corpo, voci: [
    ...v.schede.map((id) => ({ testo: azioni.nomeVoce(id), acceso: id === azioni.voceDi(qui), fai: () => azioni.vai(id) })), '-',
    !v.id && v.k !== 'studio' && { testo: L('Togli dalle tue', 'Remove from yours', 'Quitar de las tuyas'), fai: () => azioni.mia(v.schede[0]) },
    { testo: L('Solo le icone', 'Icons only', 'Solo los iconos'), acceso: !!gusti.icone, fai: () => { gusti.icone = !gusti.icone; tieni('gusti', gusti); misura(); } },
    { testo: L('Indice della sezione', 'Section index', 'Índice de la sección'), acceso: gusti.indice !== 'no', fai: () => { gusti.indice = gusti.indice === 'no' ? 'si' : 'no'; tieni('gusti', gusti); faiIndice(); } },
    { testo: L('Sistema il menù…', 'Arrange the menu…', 'Ordena el menú…'), fai: azioni.sistema },
  ] });
  function menuAltro(da) {
    const nascoste = [...barra.querySelectorAll('.ga-mezzo .ga-voce[hidden]')].map((b) => voci.find((v) => v.k === b.dataset.ga)).filter(Boolean);
    menu.apri({ da, casa: corpo, voci: nascoste.map((v) => ({ testo: v.intero || v.nome, acceso: v.schede.includes(azioni.voceDi(qui)), fai: () => vai(v) })) });
  }
  function menuScene(da) {
    menu.apri({ da, casa: corpo, voci: azioni.scene().map((s) => ({ testo: s.nome, acceso: s.inOnda, fai: () => azioni.scena(s.id) })) });
  }

  function premi(ev) {
    const b = ev.target.closest('[data-ga], [data-ga-scheda], [data-ga-mini], [data-ga-carta], [data-ga-su]'); if (!b) return;
    if (b.dataset.gaCarta) return apriCarta(Number(b.dataset.gaCarta));
    if (b.dataset.gaSu) return sposta(Number(b.dataset.gaSu));
    if (b.dataset.gaScheda) { io?.hidePopover(); return azioni.vai(b.dataset.gaScheda); }
    if (b.dataset.gaMini === 'scene') return menuScene(b);
    if (b.dataset.gaMini === 'mic') { azioni.studio('mic'); return void setTimeout(vedi, 60); }
    if (b.dataset.gaMini === 'via') { miniVia = true; return vedi(); }
    const k = b.dataset.ga;
    if (k === 'cerca') return azioni.cerca();
    if (k === 'altro') return menuAltro(b);
    if (k === 'menu') { const r = b.getBoundingClientRect(); return cornice.menu(Math.round(r.left), Math.round(r.bottom)); }
    const v = voci.find((x) => x.k === k); if (v) vai(v);
  }
  function destro(ev) {
    const b = ev.target.closest('.ga-barra [data-ga]'), v = voci.find((x) => x.k === b?.dataset.ga); if (!v) return;
    ev.preventDefault(); menuDi(v, null, { x: ev.clientX, y: ev.clientY });
  }
  function mostraNome(ev) {
    const b = ev.pointerType === 'touch' ? null : ev.target.closest?.('.ga-barra .ga-voce, .ga-barra .campana'); if (!b) { nome.hidden = true; return; }
    const r = b.getBoundingClientRect(), t = b.dataset.nome || b.title;
    if (!corpo.classList.contains('ga-icone') && !b.dataset.tasto && !b.classList.contains('campana')) { nome.hidden = true; return; }
    nome.innerHTML = esc(t) + (b.dataset.tasto ? `<kbd>${esc(b.dataset.tasto)}</kbd>` : '');
    nome.hidden = false; nome.style.left = (corpo.classList.contains('menu-destra') ? r.left - 6 : r.right + 6) + 'px'; nome.style.top = r.top + r.height / 2 + 'px';
  }

  function vedi() {
    if (!acceso) return;
    const d = azioni.dati(), si = !!(d.live || d.rec) && qui !== 'studio' && !miniVia;
    if (!d.live && !d.rec) miniVia = false;
    vediSu(d);
    barra.querySelector('[data-ga="studio"]')?.classList.toggle('in-onda', !!(d.live || d.altrove));
    if (!si) { delete corpo.dataset.mini; mini.hidden = true; clearInterval(giro); giro = 0; return; }
    corpo.dataset.mini = gusti.mini || (corpo.classList.contains('menu-destra') ? 'giu-sx' : 'giu-dx');
    if (mini.hidden) {
      mini.hidden = false; mini.setAttribute('aria-label', L('In onda', 'On air', 'En el aire'));
      mini.innerHTML = `<button type="button" class="ga-mini-tela" data-ga="studio" aria-label="${esc(L('Torna allo Studio', 'Back to the Studio', 'Volver al Estudio'))}"><canvas width="320" height="180"></canvas><span class="ga-mini-tempo"></span></button><div class="ga-mini-riga"><button type="button" class="ga-mini-scene" data-ga-mini="scene" aria-haspopup="menu" aria-expanded="false"></button><button type="button" data-ga-mini="mic"></button><button type="button" data-ga-mini="via" aria-label="${esc(L('Nascondi l’anteprima', 'Hide the preview', 'Ocultar la vista previa'))}">${ico('chiudi')}</button></div>`;
      giro = setInterval(ritrai, 125);
    }
    mini.querySelector('.ga-mini-tempo').textContent = (d.live ? '● LIVE ' : '● REC ') + (d.live || d.rec);
    const sc = mini.querySelector('.ga-mini-scene'); if (sc.textContent !== d.scena) sc.textContent = d.scena;
    const m = mini.querySelector('[data-ga-mini="mic"]'); m.classList.toggle('muto', d.mic !== 'si');
    m.innerHTML = ico('voce'); m.setAttribute('aria-pressed', String(d.mic === 'si')); m.setAttribute('aria-label', L('Microfono', 'Microphone', 'Micrófono'));
  }
  let detto = '';
  function vediSu(d) {
    if (!cima) return;
    const v = cima.querySelector('.ga-vivo'), t = d.live ? '● LIVE ' + d.live : d.rec ? '● REC ' + d.rec : '';
    if (v.textContent !== t) v.textContent = t;
    v.hidden = !t;
    const c = getComputedStyle(cima), x = { live: d.live, rec: d.rec, mic: d.mic === 'si', fondo: c.backgroundColor, testo: c.color }, k = JSON.stringify(x);
    if (k !== detto) { detto = k; cornice.vivo(x); }
  }
  function ritrai() {
    const t = azioni.programma(), c = mini.querySelector('canvas'); if (!t?.width || !c || doc.hidden) return;
    const alto = Math.round(320 * t.height / t.width); if (c.height !== Math.min(alto, 320)) c.height = Math.min(alto, 320);
    const g = c.getContext('2d'), k = Math.min(c.width / t.width, c.height / t.height), w = t.width * k, h = t.height * k;
    g.clearRect(0, 0, c.width, c.height); g.drawImage(t, (c.width - w) / 2, (c.height - h) / 2, w, h);
  }

  function trascina(ev) {
    if (ev.button || !ev.target.closest('.ga-mini-tela')) return;
    const r = mini.getBoundingClientRect(), x0 = ev.clientX, y0 = ev.clientY; let mosso = false;
    const va = (e) => {
      const dx = e.clientX - x0, dy = e.clientY - y0;
      if (!mosso && Math.hypot(dx, dy) < 6) return;
      if (!mosso) { mosso = true; mini.setPointerCapture(ev.pointerId); mini.classList.add('presa'); }
      mini.style.translate = `${dx}px ${dy}px`;
    };
    const fine = (e) => {
      mini.removeEventListener('pointermove', va);
      for (const n of ['pointerup', 'pointercancel']) mini.removeEventListener(n, fine);
      mini.classList.remove('presa'); mini.style.translate = '';
      if (!mosso || e.type === 'pointercancel') return;
      gusti.mini = angoloVicino(r.left + r.width / 2 + e.clientX - x0, r.top + r.height / 2 + e.clientY - y0, innerWidth, innerHeight);
      tieni('gusti', gusti); vedi();
    };
    mini.addEventListener('pointermove', va);
    for (const n of ['pointerup', 'pointercancel']) mini.addEventListener(n, fine);
  }

  function tasti(ev) {
    if (ev.defaultPrevented || ev.repeat || doc.querySelector('[aria-modal="true"]:not([hidden]) :focus')) return;
    const cmd = azioni.mela ? ev.metaKey && !ev.ctrlKey : ev.ctrlKey && !ev.metaKey;
    if (cmd && !ev.altKey && !ev.shiftKey && /^[1-9]$/.test(ev.key) && voci[ev.key - 1]) { ev.preventDefault(); return vai(voci[ev.key - 1]); }
    const d = azioni.mela ? cmd && !ev.altKey && { '[': -1, ']': 1 }[ev.key] : ev.altKey && !ev.ctrlKey && !ev.metaKey && { ArrowLeft: -1, ArrowRight: 1 }[ev.key];
    if (d) { ev.preventDefault(); sposta(d); }
  }
  function frecce(ev) {
    const d = { ArrowDown: 1, ArrowUp: -1 }[ev.key]; if (!d) return;
    ev.preventDefault(); const b = [...barra.querySelectorAll('button')].filter((x) => x.offsetParent); b[(b.indexOf(doc.activeElement) + d + b.length) % b.length]?.focus();
  }

  function monta() {
    if (!sito) corpo.classList.add('app-sezioni');
    corpo.prepend(barra); doc.querySelector('.area-principale').before(testa); corpo.append(mini, giu, nome); testa.after(indice);
    if (cima) {
      doc.documentElement.classList.add('con-cornice'); doc.documentElement.classList.toggle('cornice-mac', !!cornice.mac);
      cima.innerHTML = `<div class="ga-cima-sx">${cornice.mac ? '' : `<button type="button" data-ga="menu" aria-haspopup="menu" aria-label="${esc(L('Menu dell’app', 'App menu', 'Menú de la app'))}">${ico('menu')}</button>`}<button type="button" data-ga-su="-1" aria-label="${esc(L('Indietro', 'Back', 'Atrás'))}">${ico('indietro')}</button><button type="button" data-ga-su="1" aria-label="${esc(L('Avanti', 'Forward', 'Adelante'))}">${ico('indietro')}</button></div>`
        + `<button type="button" class="ga-cerca" data-ga="cerca">${ico('lente')}<span>${esc(L('Cerca o fai…', 'Search or do…', 'Busca o haz…'))}</span><kbd>${esc(azioni.tasto('K'))}</kbd></button><button type="button" class="ga-vivo" data-ga="studio" hidden></button>`;
      corpo.prepend(cima); cima.addEventListener('click', premi); frecceSu();
    }
    new MutationObserver((m) => { if (m.some((x) => (x.type === 'attributes' && (x.attributeName === 'hidden' || x.target.matches('.pannello-scheda'))) || [...x.addedNodes, ...x.removedNodes].some((n) => n.nodeType === 1 && (n.matches('.carta, .pannello-scheda, h2') || n.querySelector('.carta'))))) rifaiIndice(); }).observe(doc.getElementById('contenuto'), { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'class'] });
    addEventListener('scroll', () => { corre ||= requestAnimationFrame(segnaCarta); }, { passive: true });
    if (sito) {
      io.innerHTML = '<div class="ga-conto"></div>'; corpo.append(io);
      io.addEventListener('click', (ev) => { if (ev.target.closest('[data-canale], [data-rifai-giro], a[href]')) io.hidePopover(); });
    }
    for (const x of [barra, testa, mini, indice, ...(sito ? [io] : [])]) x.addEventListener('click', premi);
    barra.addEventListener('contextmenu', destro); barra.addEventListener('keydown', frecce);
    for (const x of ['pointerover', 'focusin']) barra.addEventListener(x, mostraNome);
    for (const x of ['pointerleave', 'focusout', 'pointerdown']) barra.addEventListener(x, () => { nome.hidden = true; });
    mini.addEventListener('pointerdown', trascina);
    testa.addEventListener('wheel', (ev) => { const s = testa.querySelector('.ga-schede'); if (s && !ev.deltaX && s.scrollWidth > s.clientWidth) s.scrollLeft += ev.deltaY; }, { passive: true });
    if (!sito) {
      doc.addEventListener('keydown', tasti);
      addEventListener('mouseup', (ev) => { if (ev.button === 3 || ev.button === 4) { ev.preventDefault(); sposta(ev.button === 3 ? -1 : 1); } });
    }
    new ResizeObserver(misura).observe(barra);
    setInterval(vedi, 1000);
    disegna();
  }

  return {
    monta, disegna, cambia, veste, vedi, sposta, accendi, stato: (b) => giu.replaceChildren(b),
    suggerito: () => { const id = dopoDiSolito(passi, azioni.voceDi(qui)); return id && !azioni.bloccata(id) ? id : ''; },
  };
}
