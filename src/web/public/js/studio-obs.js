// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { creaMenu } from './studio-menu.js';
import { creaFinestre } from './studio-finestre.js';
const DOCK = { scene: 'studio-t-scene', fonti: 'studio-t-fonti', mixer: 'studio-t-mixer', trans: 'studio-t-trans', ctrl: 'studio-t-ctrl', prop: 'studio-t-prop', chat: 'studio-t-chat', remoti: 'studio-t-remoti', canale: 'studio-t-canale' };
const ZONE = ['sx', 'dx', 'giu'];
const MINIMO = { sx: 200, dx: 200, giu: 150, dock: 110, centro: 240 };
export const DI_SERIE = {
  sx: [], dx: ['prop', 'chat'], giu: ['scene', 'fonti', 'mixer', 'trans', 'ctrl'], via: ['remoti', 'canale'],
  mis: { sx: 280, dx: 290, giu: 300 },
  pesi: { scene: 100, fonti: 130, mixer: 170, trans: 80, ctrl: 95, prop: 100, chat: 120, remoti: 100, canale: 120 },
};
const numero = (x, min, max, serie) => (Number.isFinite(Number(x)) && Number(x) > 0 ? Math.min(max, Math.max(min, Math.round(Number(x)))) : serie);

export function normalizza(v) {
  const s = v && typeof v === 'object' ? v : {}, visti = new Set(), out = { sx: [], dx: [], giu: [], via: [], mis: {}, pesi: {}, fuori: {} };
  for (const z of [...ZONE, 'via']) for (const d of Array.isArray(s[z]) ? s[z] : []) if (DOCK[d] && !visti.has(d)) { visti.add(d); out[z].push(d); }
  for (const z of [...ZONE, 'via']) for (const d of DI_SERIE[z]) if (!visti.has(d)) { visti.add(d); out[z].push(d); }
  for (const z of ZONE) out.mis[z] = numero(s.mis?.[z], MINIMO[z], 1600, DI_SERIE.mis[z]);
  for (const d of Object.keys(DOCK)) out.pesi[d] = numero(s.pesi?.[d], 10, 4000, DI_SERIE.pesi[d]);
  for (const d of Object.keys(DOCK)) {
    const f = s.fuori?.[d]; if (!f || typeof f !== 'object' || out.via.includes(d)) continue;
    const posto = (n) => (Number.isFinite(Number(n)) ? Math.round(Number(n)) : 80);
    out.fuori[d] = { x: posto(f.x), y: posto(f.y), w: numero(f.w, 200, 4000, 340), h: numero(f.h, 140, 4000, 420), sopra: f.sopra === true };
  }
  return out;
}
export function sposta(v, dock, zona, posto = Infinity) {
  const s = normalizza(v);
  if (!DOCK[dock] || !s[zona]) return s;
  const da = [...ZONE, 'via'].find((z) => s[z].includes(dock)), i = s[da].indexOf(dock);
  s[da].splice(i, 1); delete s.fuori[dock];
  s[zona].splice(Math.max(0, Math.min(s[zona].length, da === zona && i < posto ? posto - 1 : posto)), 0, dock);
  return s;
}

export function creaRegia({ L, esc, ico, chi, app, azioni }) {
  const doc = document, chiave = () => 'andrybot-studio-regia:' + chi();
  let stato = DI_SERIE, carta = null, corpo = null, zone = {}, div = {}, imp = null, scheda = '', tornaA = null, orologio = 0, sezioni = {};
  const menu = creaMenu({ esc }), apriMenu = (da, voci) => menu.apri({ da, voci, casa: da.closest('.obs-fuori') || carta });
  const el = (tag, classe, dentro = '') => { const e = doc.createElement(tag); e.className = classe; e.innerHTML = dentro; return e; };
  const nomi = () => ({ scene: L('Scene', 'Scenes', 'Escenas'), canale: L('Titolo e categoria', 'Title and category', 'Título y categoría'), fonti: L('Fonti', 'Sources', 'Fuentes'), mixer: L('Mixer audio', 'Audio mixer', 'Mezclador de audio'), trans: L('Transizioni', 'Transitions', 'Transiciones'), ctrl: L('Controlli', 'Controls', 'Controles'), prop: L('Proprietà', 'Properties', 'Propiedades'), chat: 'Chat', remoti: L('Dispositivi', 'Devices', 'Dispositivos') });
  const sezione = (d) => sezioni[d] ||= doc.getElementById(DOCK[d])?.closest('section') || null;
  const carica = () => { try { return normalizza(JSON.parse(localStorage.getItem(chiave()) || 'null')); } catch { return normalizza(null); } };
  const salva = () => { try { localStorage.setItem(chiave(), JSON.stringify(stato)); } catch {} };
  const cambia = (nuovo) => { stato = normalizza(nuovo); salva(); posa(); };

  const finestre = creaFinestre({ radice: () => carta, titolo: (d) => nomi()[d] + ' · SocialBot Studio', chiusa: (d, s) => { riposo.append(s); delete stato.fuori[d]; salva(); posa(); } });
  const conSopra = (d) => app?.sopra?.(finestre.nome(d), !!stato.fuori[d]?.sopra);
  function stacca(d) {
    const s = vesti(d); if (!s) return false;
    const v = stato.fuori[d], r = s.getBoundingClientRect();
    const dove = v || { x: Math.round(screenX + r.left), y: Math.round(screenY + r.top), w: Math.max(300, Math.round(r.width)), h: Math.max(240, Math.round(r.height)), sopra: false };
    if (!finestre.apri(d, s, dove)) return false;
    stato.fuori[d] = dove; salva(); conSopra(d); posa();
    return true;
  }
  function staccaDaMenu(d) { if (!stacca(d)) azioni.avvisa(L('Il browser ha bloccato la finestra: permetti i popup per socialbot.live e riprova.', 'The browser blocked the window: allow pop-ups for socialbot.live and try again.', 'El navegador ha bloqueado la ventana: permite las ventanas emergentes para socialbot.live y vuelve a probar.')); }
  const riattacca = (d) => { finestre.chiudi(d); };
  function mostra(d) {
    if (finestre.ha(d)) return finestre.mostra(d);
    if (stato.via.includes(d)) commuta(d);
    const s = sezione(d); s?.scrollIntoView({ block: 'nearest' });
    s?.classList.add('obs-eccolo'); setTimeout(() => s?.classList.remove('obs-eccolo'), 900);
  }

  function maniglia(classe, verticale, nome, { inizio, muove, torna }) {
    const m = el('div', 'obs-div ' + classe);
    m.setAttribute('role', 'separator'); m.tabIndex = 0;
    m.setAttribute('aria-orientation', verticale ? 'vertical' : 'horizontal'); m.setAttribute('aria-label', nome);
    const punto = (ev) => (verticale ? ev.clientX : ev.clientY);
    m.addEventListener('pointerdown', (ev) => {
      if (ev.button) return;
      ev.preventDefault(); m.setPointerCapture(ev.pointerId);
      const da = punto(ev), base = inizio();
      const su = (e) => { muove(base, punto(e) - da); misura(); };
      const fine = () => { m.removeEventListener('pointermove', su); m.removeEventListener('pointerup', fine); m.removeEventListener('pointercancel', fine); salva(); };
      m.addEventListener('pointermove', su); m.addEventListener('pointerup', fine); m.addEventListener('pointercancel', fine);
    });
    m.addEventListener('keydown', (ev) => {
      const passo = { ArrowLeft: verticale && -16, ArrowRight: verticale && 16, ArrowUp: !verticale && -16, ArrowDown: !verticale && 16 }[ev.key];
      if (!passo) return;
      ev.preventDefault(); muove(inizio(), passo); misura(); salva();
    });
    m.addEventListener('dblclick', () => { torna(); posa(); salva(); });
    return m;
  }
  function manigliaZona(z) {
    const segno = z === 'sx' ? 1 : -1, nome = { sx: L('Larghezza della colonna a sinistra', 'Left column width', 'Ancho de la columna izquierda'), dx: L('Larghezza della colonna a destra', 'Right column width', 'Ancho de la columna derecha'), giu: L('Altezza dei pannelli in basso', 'Height of the bottom docks', 'Altura de los paneles de abajo') }[z];
    return maniglia('obs-div-' + z, z !== 'giu', nome, {
      inizio: () => stato.mis[z],
      muove: (base, d) => {
        const spazio = z === 'giu' ? corpo.clientHeight - MINIMO.centro : corpo.clientWidth - MINIMO.centro * 1.6 - (stato[z === 'sx' ? 'dx' : 'sx'].length ? stato.mis[z === 'sx' ? 'dx' : 'sx'] : 0);
        stato.mis[z] = Math.max(MINIMO[z], Math.min(Math.max(MINIMO[z], spazio), base + d * segno));
        misureZone();
      },
      torna: () => { stato.mis[z] = DI_SERIE.mis[z]; },
    });
  }
  function manigliaDock(z, a, b) {
    const n = nomi(), orizzontale = z === 'giu';
    return maniglia('obs-div-dock', orizzontale, L(`Fra ${n[a]} e ${n[b]}`, `Between ${n[a]} and ${n[b]}`, `Entre ${n[a]} y ${n[b]}`), {
      inizio: () => { for (const d of stato[z]) { const s = sezione(d); if (s) { stato.pesi[d] = Math.round(orizzontale ? s.offsetWidth : s.offsetHeight) || stato.pesi[d]; } } pesi(z); return { a: stato.pesi[a], b: stato.pesi[b] }; },
      muove: (base, d) => { const k = Math.max(MINIMO.dock - base.a, Math.min(base.b - MINIMO.dock, d)); stato.pesi[a] = base.a + k; stato.pesi[b] = base.b - k; pesi(z); },
      torna: () => { for (const d of stato[z]) stato.pesi[d] = DI_SERIE.pesi[d]; },
    });
  }
  const qui = (z) => stato[z].filter((d) => !finestre.ha(d));
  const pesi = (z) => { for (const d of stato[z]) { const s = sezione(d); if (s) s.style.flexGrow = stato.pesi[d]; } };
  const misureZone = () => {
    for (const z of ZONE) corpo.style.setProperty('--z-' + z, (qui(z).length ? stato.mis[z] : 0) + 'px');
  };
  let attesaMisura = 0;
  const misura = () => { cancelAnimationFrame(attesaMisura); attesaMisura = requestAnimationFrame(azioni.misura); };

  function vesti(d) {
    const s = sezione(d); if (!s || s.dataset.dock) return s;
    s.dataset.dock = d; s.classList.add('obs-dock');
    const tit = s.querySelector('.studio-dock-tit'); tit.classList.remove('solo-lettori');
    const testa = el('div', 'obs-testa'), corpoDock = el('div', 'obs-dentro'), piede = el('div', 'obs-piede');
    const opz = el('button', 'obs-opz', ico('menu')); opz.type = 'button'; opz.dataset.obsDock = d;
    opz.setAttribute('aria-haspopup', 'menu'); opz.setAttribute('aria-label', L('Sposta, stacca o nascondi: ', 'Move, detach or hide: ', 'Mover, separar u ocultar: ') + nomi()[d]); opz.title = L('Sposta, stacca o nascondi', 'Move, detach or hide', 'Mover, separar u ocultar');
    testa.append(tit, opz);
    for (const x of [...s.children]) (x.matches('.studio-dock-piede, #studio-add-menu') ? piede : corpoDock).append(x);
    if (d === 'fonti') corpoDock.prepend(corpoDock.querySelector('#studio-fonti'));
    s.append(testa, corpoDock, ...(piede.children.length ? [piede] : []));
    testa.addEventListener('pointerdown', (ev) => trascina(ev, d));
    return s;
  }

  function trascina(ev, d) {
    if (ev.button || ev.target.closest('button') || finestre.ha(d)) return;
    const x0 = ev.clientX, y0 = ev.clientY; let segno = null, meta = null;
    const muove = (e) => {
      if (!segno && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
      if (!segno) { segno = el('div', 'obs-segno'); segno.setAttribute('aria-hidden', 'true'); carta.append(segno); doc.body.classList.add('obs-trascina'); }
      meta = bersaglio(e.clientX, e.clientY, d);
      segno.hidden = !meta;
      if (meta) Object.assign(segno.style, { left: meta.r.x + 'px', top: meta.r.y + 'px', width: meta.r.w + 'px', height: meta.r.h + 'px' });
    };
    const fine = (e) => {
      const lontano = e.clientX < -8 || e.clientY < -8 || e.clientX > innerWidth + 8 || e.clientY > innerHeight + 8;
      doc.removeEventListener('pointermove', muove); doc.removeEventListener('pointerup', fine); doc.removeEventListener('pointercancel', fine);
      doc.body.classList.remove('obs-trascina'); segno?.remove();
      if (segno && lontano && e.type === 'pointerup') { const r = sezione(d).getBoundingClientRect(); stato.fuori[d] = { x: Math.round(e.screenX - 60), y: Math.round(e.screenY - 12), w: Math.max(300, Math.round(r.width)), h: Math.max(240, Math.round(r.height)), sopra: false }; if (!stacca(d)) { delete stato.fuori[d]; staccaDaMenu(d); } return; }
      if (segno && meta && e.type === 'pointerup') cambia(sposta(stato, d, meta.zona, meta.posto));
    };
    doc.addEventListener('pointermove', muove); doc.addEventListener('pointerup', fine); doc.addEventListener('pointercancel', fine);
  }
  function bersaglio(x, y, d) {
    for (const z of ZONE) for (const [i, k] of stato[z].entries()) {
      if (finestre.ha(k)) continue;
      const r = sezione(k)?.getBoundingClientRect();
      if (!r || x < r.left || x > r.right || y < r.top || y > r.bottom) continue;
      if (k === d) return null;
      const oriz = z === 'giu', dopo = oriz ? x > r.left + r.width / 2 : y > r.top + r.height / 2;
      return { zona: z, posto: i + dopo, r: oriz ? { x: dopo ? r.right - 3 : r.left - 3, y: r.top, w: 6, h: r.height } : { x: r.left, y: dopo ? r.bottom - 3 : r.top - 3, w: r.width, h: 6 } };
    }
    const c = corpo.getBoundingClientRect();
    if (x < c.left || x > c.right || y < c.top || y > c.bottom) return null;
    const px = (x - c.left) / c.width, zona = y > c.top + c.height * .7 ? 'giu' : px < .5 ? 'sx' : 'dx', m = stato.mis[zona];
    return { zona, posto: Infinity, r: zona === 'giu' ? { x: c.left, y: c.bottom - m, w: c.width, h: m } : { x: zona === 'sx' ? c.left : c.right - m, y: c.top, w: m, h: c.height } };
  }

  function menuDock(da, d) {
    if (finestre.ha(d)) return apriMenu(da, [
      { testo: L('Rimetti nella finestra principale', 'Put back in the main window', 'Volver a la ventana principal'), fai: () => riattacca(d) },
      app?.sopra && { testo: L('Sempre in primo piano', 'Always on top', 'Siempre visible'), acceso: !!stato.fuori[d]?.sopra, fai: () => { stato.fuori[d].sopra = !stato.fuori[d].sopra; salva(); conSopra(d); } },
      '-', ...(azioni.vociDock?.(d) || []), { testo: L('Nascondi', 'Hide', 'Ocultar'), fai: () => commuta(d) },
    ]);
    const z = ZONE.find((k) => stato[k].includes(d)), i = stato[z]?.indexOf(d) ?? -1, n = stato[z]?.length || 0;
    const va = (zona, testo) => z !== zona && { testo, fai: () => cambia(sposta(stato, d, zona)) };
    apriMenu(da, [
      { testo: L('Stacca in una finestra', 'Detach into a window', 'Separar en una ventana'), fai: () => staccaDaMenu(d) }, '-',
      i > 0 && { testo: z === 'giu' ? L('Più a sinistra', 'Move left', 'Más a la izquierda') : L('Più in su', 'Move up', 'Más arriba'), fai: () => cambia(sposta(stato, d, z, i - 1)) },
      i < n - 1 && { testo: z === 'giu' ? L('Più a destra', 'Move right', 'Más a la derecha') : L('Più in giù', 'Move down', 'Más abajo'), fai: () => cambia(sposta(stato, d, z, i + 2)) },
      va('sx', L('Nella colonna a sinistra', 'To the left column', 'A la columna izquierda')), va('dx', L('Nella colonna a destra', 'To the right column', 'A la columna derecha')), va('giu', L('In basso', 'To the bottom', 'Abajo')),
      '-', ...(azioni.vociDock?.(d) || []), { testo: L('Nascondi', 'Hide', 'Ocultar'), fai: () => cambia(sposta(stato, d, 'via')) },
    ]);
  }
  function commuta(d) {
    if (!stato.via.includes(d)) { finestre.chiudi(d); return cambia(sposta(stato, d, 'via')); }
    cambia(sposta(stato, d, ZONE.find((z) => DI_SERIE[z].includes(d)) || 'dx'));
  }
  const diSerie = () => { for (const d of Object.keys(DOCK)) finestre.chiudi(d); cambia(null); };
  const daRiaprire = () => Object.keys(stato.fuori).filter((d) => !finestre.ha(d));
  const menuPannelli = (da) => apriMenu(da, [...Object.entries(nomi()).map(([d, testo]) => ({ testo, acceso: !stato.via.includes(d), fai: () => commuta(d) })), '-', daRiaprire().length > 0 && { testo: L('Riapri i pannelli staccati', 'Reopen the detached docks', 'Reabrir los paneles separados'), fai: () => daRiaprire().every(stacca) || staccaDaMenu(daRiaprire()[0]) }, { testo: L('Rimetti tutto com’era', 'Reset the layout', 'Restablecer la disposición'), fai: diSerie }]);

  function posa() {
    if (!corpo) return;
    for (const z of ZONE) {
      const pezzi = [];
      for (const d of qui(z)) { const s = vesti(d); if (!s) continue; const prima = pezzi.at(-1)?.dataset.dock; if (prima) pezzi.push(manigliaDock(z, prima, d)); pezzi.push(s); }
      zone[z].replaceChildren(...pezzi); zone[z].hidden = div[z].hidden = !pezzi.length;
      pesi(z);
    }
    for (const d of stato.via) { if (finestre.ha(d)) continue; const s = vesti(d); if (s) riposo.append(s); }
    misureZone(); misura();
  }
  const riposo = el('div', 'obs-riposo'); riposo.hidden = true;

  function monta() {
    const c = doc.getElementById('studio-carta'); if (!c) return;
    if (c === carta && corpo?.isConnected) return;
    carta = c; stato = carica(); scheda = ''; sezioni = {};
    corpo = el('div', 'obs-corpo');
    for (const z of ZONE) { zone[z] = el('div', 'obs-zona obs-zona-' + z); div[z] = manigliaZona(z); }
    const centro = el('div', 'obs-centro'); centro.append(doc.getElementById('studio-tele'));
    corpo.append(zone.sx, div.sx, centro, div.dx, zone.dx, div.giu, zone.giu);
    const regia = doc.getElementById('studio-regia'), testa = carta.querySelector('.studio-testa');
    testa.after(corpo); carta.append(riposo);
    const barra = el('div', 'obs-barra', '<span class="obs-dati" id="obs-dati"></span>');
    barra.prepend(doc.getElementById('studio-stato'), doc.getElementById('studio-ripresa'));
    barra.append(doc.getElementById('studio-salute'));
    if (azioni.stato) azioni.stato(barra); else corpo.after(barra);
    testa.prepend(el('div', 'obs-comandi', `<button type="button" class="btn testo mini" data-obs="pannelli" aria-haspopup="menu" aria-expanded="false">${esc(L('Pannelli', 'Docks', 'Paneles'))}</button><button type="button" class="btn testo mini" data-obs="impostazioni">${esc(L('Impostazioni', 'Settings', 'Ajustes'))}</button>${azioni.sito ? `<button type="button" class="btn testo mini" data-obs="sito">${esc(L('Apri SocialBot', 'Open SocialBot', 'Abrir SocialBot'))}</button>` : ''}`));
    montaImpostazioni();
    regia.hidden = true;
    carta.addEventListener('click', clic);
    new ResizeObserver(misura).observe(centro);
    posa();
    if (app) for (const d of daRiaprire()) if (!stacca(d)) break;
    clearInterval(orologio); orologio = setInterval(dati, 1000); dati();
  }
  function clic(ev) {
    const t = ev.target.closest('[data-obs], [data-obs-dock]'); if (!t) return;
    ev.stopPropagation();
    if (t.dataset.obsDock) return menuDock(t, t.dataset.obsDock);
    if (t.dataset.obs === 'pannelli') return menuPannelli(t);
    if (t.dataset.obs === 'impostazioni') return azioni.impostazioni(true);
    if (t.dataset.obs === 'sito') return azioni.sito();
    if (t.dataset.obs === 'chiudi') return azioni.impostazioni(false);
    if (t.dataset.obs === 'serie') return diSerie();
    if (t.dataset.obs === 'personalizza') { azioni.impostazioni(false); return azioni.personalizza(); }
    if (t.dataset.obs === 'scheda') vai(t.dataset.k, true);
  }

  function montaImpostazioni() {
    imp = doc.getElementById('studio-impostazioni'); carta.append(imp);
    imp.classList.add('obs-imp'); imp.setAttribute('role', 'dialog'); imp.setAttribute('aria-modal', 'true'); imp.setAttribute('aria-label', L('Impostazioni dello Studio', 'Studio settings', 'Ajustes del Estudio'));
    const fogli = [...imp.children], casa = el('div', 'obs-fogli');
    const aspetto = el('section', 'studio-dock', `<h3 class="studio-dock-tit">${ico('tavolozza')}${esc(L('Aspetto', 'Appearance', 'Aspecto'))}</h3>
      <p>${esc(L('Trascina un pannello dal titolo per spostarlo, o fuori dalla finestra per staccarlo: puoi metterlo su un altro schermo. I bordi lo allargano, e i tre puntini fanno tutto da tastiera.', 'Drag a dock by its title to move it, or out of the window to detach it: you can put it on another screen. Edges resize it, and the three dots do it all from the keyboard.', 'Arrastra un panel por el título para moverlo, o fuera de la ventana para separarlo: puedes ponerlo en otra pantalla. Los bordes lo ensanchan y los tres puntos lo hacen todo desde el teclado.'))}</p>
      <div class="obs-spunte"></div><p><button type="button" class="btn secondario mini" data-obs="serie">${esc(L('Rimetti tutto com’era', 'Reset the layout', 'Restablecer la disposición'))}</button></p>
      <label class="campo" for="obs-tema">${esc(L('Colori', 'Colours', 'Colores'))}</label><select id="obs-tema" class="campo-largo">${[['auto', L('Come il computer', 'Same as the computer', 'Como el ordenador')], ['dark', L('Scuri', 'Dark', 'Oscuros')], ['light', L('Chiari', 'Light', 'Claros')]].map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</select>
      ${azioni.vesti ? `<label class="campo" for="obs-veste">${esc(L('Tema', 'Theme', 'Tema'))}</label><select id="obs-veste" class="campo-largo"></select>
      <p><button type="button" class="btn secondario mini" data-obs="personalizza">${esc(L('Personalizza tutto', 'Customise everything', 'Personalizarlo todo'))}</button></p>` : ''}
      ${azioni.aspetto ? `<label class="campo" for="obs-aspetto">${esc(L('Le altre sezioni', 'The other sections', 'Las otras secciones'))}</label><select id="obs-aspetto" class="campo-largo"><option value="sobrio">${esc(L('Semplici, come lo Studio', 'Plain, like the Studio', 'Sencillas, como el Estudio'))}</option><option value="sito">${esc(L('Disegnate a mano, come sul sito', 'Hand-drawn, like the site', 'Dibujadas a mano, como en la web'))}</option></select>` : ''}`);
    fogli.push(aspetto);
    const cartaApp = doc.getElementById('studio-app');
    if (cartaApp) { const s = el('section', 'studio-dock', `<h3 class="studio-dock-tit">${ico('monitor')}App</h3>`); s.id = 'studio-foglio-app'; s.append(cartaApp); fogli.push(s); }
    const nav = el('div', 'obs-schede'); nav.setAttribute('role', 'tablist'); nav.setAttribute('aria-orientation', 'vertical');
    fogli.forEach((s, i) => {
      s.id ||= 'obs-foglio-' + i; s.setAttribute('role', 'tabpanel');
      const t = s.querySelector('.studio-dock-tit'), b = el('button', '', t.innerHTML);
      b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'obs-tab-' + i; b.dataset.obs = 'scheda'; b.dataset.k = s.id; b.setAttribute('aria-controls', s.id);
      s.setAttribute('aria-labelledby', b.id); nav.append(b); casa.append(s);
    });
    const x = el('button', 'btn obs-fatto', esc(L('Fatto', 'Done', 'Listo'))); x.type = 'button'; x.dataset.obs = 'chiudi';
    const piede = el('div', 'obs-imp-piede'); piede.append(x);
    const box = el('div', 'obs-imp-box'); box.append(nav, casa, piede); imp.append(box);
    nav.addEventListener('keydown', (ev) => {
      const passo = { ArrowDown: 1, ArrowUp: -1 }[ev.key]; if (!passo) return;
      ev.preventDefault(); const b = [...nav.children]; const n = b[(b.findIndex((q) => q.dataset.k === scheda) + passo + b.length) % b.length]; vai(n.dataset.k, true);
    });
    imp.addEventListener('pointerdown', (ev) => { if (ev.target === imp) azioni.impostazioni(false); });
    imp.addEventListener('keydown', (ev) => {
      if (ev.key === 'Escape' && !ev.defaultPrevented) { ev.stopPropagation(); azioni.impostazioni(false); return; }
      if (ev.key !== 'Tab') return;
      const f = [...imp.querySelectorAll('button, input, select, textarea, a[href], summary')].filter((q) => !q.disabled && q.tabIndex >= 0 && q.offsetParent), qui = f.indexOf(doc.activeElement);
      if (ev.shiftKey ? qui <= 0 : qui === f.length - 1) { ev.preventDefault(); f.at(ev.shiftKey ? -1 : 0)?.focus(); }
    });
    imp.addEventListener('change', (ev) => {
      if (ev.target.id === 'obs-tema') azioni.tema(ev.target.value);
      if (ev.target.id === 'obs-aspetto') azioni.aspetto(ev.target.value);
      if (ev.target.id === 'obs-veste') { azioni.vestiCon(ev.target.value); elencoVesti(); }
      if (ev.target.dataset.obsVedi) commuta(ev.target.dataset.obsVedi);
    });
    vai(fogli[0].id);
  }
  function vai(k, fuoco) {
    scheda = k;
    for (const b of imp.querySelectorAll('.obs-schede button')) { const si = b.dataset.k === k; b.setAttribute('aria-selected', String(si)); b.tabIndex = si ? 0 : -1; doc.getElementById(b.dataset.k).classList.toggle('qui', si); if (si && fuoco) b.focus(); }
  }
  function elencoVesti() {
    const s = doc.getElementById('obs-veste'); if (!s) return;
    const { qui, elenco } = azioni.vesti();
    s.innerHTML = elenco.map(([k, t]) => `<option value="${k}"${k === qui ? ' selected' : ''}>${esc(t)}</option>`).join('');
  }
  function impostazioni(aperte) {
    if (!imp) return;
    if (!aperte) { tornaA?.isConnected && tornaA.focus(); tornaA = null; return; }
    if (!imp.contains(doc.activeElement)) tornaA = doc.activeElement;
    imp.querySelector('.obs-spunte').innerHTML = Object.entries(nomi()).map(([d, t]) => `<label class="riga-check"><input type="checkbox" data-obs-vedi="${d}"${stato.via.includes(d) ? '' : ' checked'}> ${esc(t)}</label>`).join('');
    try { doc.getElementById('obs-tema').value = localStorage.getItem('tema') || 'auto'; if (azioni.aspetto) doc.getElementById('obs-aspetto').value = localStorage.getItem('andrybot-app-aspetto') || 'sobrio'; } catch {}
    elencoVesti();
    imp.querySelector('.obs-schede [aria-selected="true"]')?.focus();
  }

  let carico = null, giri = 0;
  async function dati() {
    const e = doc.getElementById('obs-dati'); if (!e) return;
    if (app?.misure && giri++ % 3 === 0) { try { carico = await app.misure(); } catch { carico = null; } }
    for (const [d, m] of finestre.misure()) if (stato.fuori[d] && ['x', 'y', 'w', 'h'].some((k) => stato.fuori[d][k] !== m[k])) { Object.assign(stato.fuori[d], m); salva(); }
    const d = azioni.dati(), gb = typeof carico?.libero === 'number' ? carico.libero / 1073741824 : NaN;
    e.innerHTML = [
      d.registro && `<span class="obs-rec"><i></i>REC ${esc(d.registro)}</span>`,
      `<span>${esc(d.qualita)}</span>`,
      carico && `<span class="${carico.cpu > 85 ? 'male' : ''}">CPU ${Math.round(carico.cpu)}%</span>`,
      gb >= 0 && `<span class="${gb < 5 ? 'male' : ''}">${esc(L('liberi ', 'free ', 'libres '))}${gb < 10 ? gb.toFixed(1) : Math.round(gb)} GB</span>`,
    ].filter(Boolean).join('');
  }

  return { monta, impostazioni, commuta, diSerie, mostra, stacca, riattacca, dati, foglio: (id) => vai(id, true), vista: () => stato, viva: () => finestre.viva(), staccati: () => finestre.misure().length };
}
