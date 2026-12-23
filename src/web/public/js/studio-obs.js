// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const DOCK = { scene: 'studio-t-scene', fonti: 'studio-t-fonti', mixer: 'studio-t-mixer', trans: 'studio-t-trans', ctrl: 'studio-t-ctrl', prop: 'studio-t-prop', chat: 'studio-t-chat', remoti: 'studio-t-remoti' };
const ZONE = ['sx', 'dx', 'giu'];
const MINIMO = { sx: 200, dx: 200, giu: 150, dock: 110, centro: 240 };
export const DI_SERIE = {
  sx: [], dx: ['prop', 'chat'], giu: ['scene', 'fonti', 'mixer', 'trans', 'ctrl'], via: ['remoti'],
  mis: { sx: 280, dx: 290, giu: 300 },
  pesi: { scene: 100, fonti: 130, mixer: 170, trans: 80, ctrl: 95, prop: 100, chat: 120, remoti: 100 },
};
const numero = (x, min, max, serie) => (Number.isFinite(Number(x)) && Number(x) > 0 ? Math.min(max, Math.max(min, Math.round(Number(x)))) : serie);

export function normalizza(v) {
  const s = v && typeof v === 'object' ? v : {}, visti = new Set(), out = { sx: [], dx: [], giu: [], via: [], mis: {}, pesi: {} };
  for (const z of [...ZONE, 'via']) for (const d of Array.isArray(s[z]) ? s[z] : []) if (DOCK[d] && !visti.has(d)) { visti.add(d); out[z].push(d); }
  for (const z of [...ZONE, 'via']) for (const d of DI_SERIE[z]) if (!visti.has(d)) { visti.add(d); out[z].push(d); }
  for (const z of ZONE) out.mis[z] = numero(s.mis?.[z], MINIMO[z], 1600, DI_SERIE.mis[z]);
  for (const d of Object.keys(DOCK)) out.pesi[d] = numero(s.pesi?.[d], 10, 4000, DI_SERIE.pesi[d]);
  return out;
}
export function sposta(v, dock, zona, posto = Infinity) {
  const s = normalizza(v);
  if (!DOCK[dock] || !s[zona]) return s;
  const da = [...ZONE, 'via'].find((z) => s[z].includes(dock)), i = s[da].indexOf(dock);
  s[da].splice(i, 1);
  s[zona].splice(Math.max(0, Math.min(s[zona].length, da === zona && i < posto ? posto - 1 : posto)), 0, dock);
  return s;
}

export function creaRegia({ L, esc, ico, chi, app, azioni }) {
  const doc = document, chiave = () => 'andrybot-studio-regia:' + chi();
  let stato = DI_SERIE, carta = null, corpo = null, zone = {}, div = {}, imp = null, menu = null, scheda = '', tornaA = null, orologio = 0, sezioni = {};
  const el = (tag, classe, dentro = '') => { const e = doc.createElement(tag); e.className = classe; e.innerHTML = dentro; return e; };
  const nomi = () => ({ scene: L('Scene', 'Scenes', 'Escenas'), fonti: L('Fonti', 'Sources', 'Fuentes'), mixer: L('Mixer audio', 'Audio mixer', 'Mezclador de audio'), trans: L('Transizioni', 'Transitions', 'Transiciones'), ctrl: L('Controlli', 'Controls', 'Controles'), prop: L('Proprietà', 'Properties', 'Propiedades'), chat: 'Chat', remoti: L('Dispositivi', 'Devices', 'Dispositivos') });
  const sezione = (d) => sezioni[d] ||= doc.getElementById(DOCK[d])?.closest('section') || null;
  const carica = () => { try { return normalizza(JSON.parse(localStorage.getItem(chiave()) || 'null')); } catch { return normalizza(null); } };
  const salva = () => { try { localStorage.setItem(chiave(), JSON.stringify(stato)); } catch {} };
  const cambia = (nuovo) => { stato = normalizza(nuovo); salva(); posa(); };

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
  const pesi = (z) => { for (const d of stato[z]) { const s = sezione(d); if (s) s.style.flexGrow = stato.pesi[d]; } };
  const misureZone = () => {
    for (const z of ZONE) corpo.style.setProperty('--z-' + z, (stato[z].length ? stato.mis[z] : 0) + 'px');
  };
  let attesaMisura = 0;
  const misura = () => { cancelAnimationFrame(attesaMisura); attesaMisura = requestAnimationFrame(azioni.misura); };

  function vesti(d) {
    const s = sezione(d); if (!s || s.dataset.dock) return s;
    s.dataset.dock = d; s.classList.add('obs-dock');
    const tit = s.querySelector('.studio-dock-tit'); tit.classList.remove('solo-lettori');
    const testa = el('div', 'obs-testa'), corpoDock = el('div', 'obs-dentro'), piede = el('div', 'obs-piede');
    const opz = el('button', 'obs-opz', ico('menu')); opz.type = 'button'; opz.dataset.obsDock = d;
    opz.setAttribute('aria-haspopup', 'menu'); opz.setAttribute('aria-label', L('Sposta o nascondi: ', 'Move or hide: ', 'Mover u ocultar: ') + nomi()[d]); opz.title = L('Sposta o nascondi', 'Move or hide', 'Mover u ocultar');
    testa.append(tit, opz);
    for (const x of [...s.children]) (x.matches('.studio-dock-piede, #studio-add-menu') ? piede : corpoDock).append(x);
    if (d === 'fonti') corpoDock.prepend(corpoDock.querySelector('#studio-fonti'));
    s.append(testa, corpoDock, ...(piede.children.length ? [piede] : []));
    testa.addEventListener('pointerdown', (ev) => trascina(ev, d));
    return s;
  }

  function trascina(ev, d) {
    if (ev.button || ev.target.closest('button')) return;
    const x0 = ev.clientX, y0 = ev.clientY; let segno = null, meta = null;
    const muove = (e) => {
      if (!segno && Math.hypot(e.clientX - x0, e.clientY - y0) < 6) return;
      if (!segno) { segno = el('div', 'obs-segno'); segno.setAttribute('aria-hidden', 'true'); carta.append(segno); doc.body.classList.add('obs-trascina'); }
      meta = bersaglio(e.clientX, e.clientY, d);
      segno.hidden = !meta;
      if (meta) Object.assign(segno.style, { left: meta.r.x + 'px', top: meta.r.y + 'px', width: meta.r.w + 'px', height: meta.r.h + 'px' });
    };
    const fine = (e) => {
      doc.removeEventListener('pointermove', muove); doc.removeEventListener('pointerup', fine); doc.removeEventListener('pointercancel', fine);
      doc.body.classList.remove('obs-trascina'); segno?.remove();
      if (segno && meta && e.type === 'pointerup') cambia(sposta(stato, d, meta.zona, meta.posto));
    };
    doc.addEventListener('pointermove', muove); doc.addEventListener('pointerup', fine); doc.addEventListener('pointercancel', fine);
  }
  function bersaglio(x, y, d) {
    for (const z of ZONE) for (const [i, k] of stato[z].entries()) {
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

  function chiudiMenu(fuoco) { if (!menu) return; const da = menu.da; menu.e.remove(); menu = null; da.setAttribute('aria-expanded', 'false'); if (fuoco) da.focus(); }
  function apriMenu(da, voci) {
    if (menu?.da === da) return chiudiMenu(true);
    chiudiMenu();
    const e = el('div', 'obs-menu'); e.setAttribute('role', 'menu');
    for (const v of voci.filter(Boolean)) {
      if (v === '-') { e.append(el('hr', '')); continue; }
      const b = el('button', '', `<span aria-hidden="true">${v.acceso ? '✓' : ''}</span>${esc(v.testo)}`); b.type = 'button';
      b.setAttribute('role', v.acceso === undefined ? 'menuitem' : 'menuitemcheckbox'); if (v.acceso !== undefined) b.setAttribute('aria-checked', String(v.acceso));
      b.addEventListener('click', () => { chiudiMenu(true); v.fai(); });
      e.append(b);
    }
    carta.append(e); menu = { e, da }; da.setAttribute('aria-expanded', 'true');
    const r = da.getBoundingClientRect();
    e.style.left = Math.max(6, Math.min(innerWidth - e.offsetWidth - 6, r.left)) + 'px';
    e.style.top = (r.bottom + e.offsetHeight + 6 > innerHeight ? Math.max(6, r.top - e.offsetHeight - 4) : r.bottom + 4) + 'px';
    e.querySelector('button')?.focus();
  }
  function menuDock(da, d) {
    const z = ZONE.find((k) => stato[k].includes(d)), i = stato[z]?.indexOf(d) ?? -1, n = stato[z]?.length || 0;
    const va = (zona, testo) => z !== zona && { testo, fai: () => cambia(sposta(stato, d, zona)) };
    apriMenu(da, [
      i > 0 && { testo: z === 'giu' ? L('Più a sinistra', 'Move left', 'Más a la izquierda') : L('Più in su', 'Move up', 'Más arriba'), fai: () => cambia(sposta(stato, d, z, i - 1)) },
      i < n - 1 && { testo: z === 'giu' ? L('Più a destra', 'Move right', 'Más a la derecha') : L('Più in giù', 'Move down', 'Más abajo'), fai: () => cambia(sposta(stato, d, z, i + 2)) },
      va('sx', L('Nella colonna a sinistra', 'To the left column', 'A la columna izquierda')), va('dx', L('Nella colonna a destra', 'To the right column', 'A la columna derecha')), va('giu', L('In basso', 'To the bottom', 'Abajo')),
      '-', { testo: L('Nascondi', 'Hide', 'Ocultar'), fai: () => cambia(sposta(stato, d, 'via')) },
    ]);
  }
  function commuta(d) {
    if (!stato.via.includes(d)) return cambia(sposta(stato, d, 'via'));
    cambia(sposta(stato, d, ZONE.find((z) => DI_SERIE[z].includes(d)) || 'dx'));
  }
  const diSerie = () => cambia(null);
  const menuPannelli = (da) => apriMenu(da, [...Object.entries(nomi()).map(([d, testo]) => ({ testo, acceso: !stato.via.includes(d), fai: () => commuta(d) })), '-', { testo: L('Rimetti tutto com’era', 'Reset the layout', 'Restablecer la disposición'), fai: diSerie }]);

  function posa() {
    if (!corpo) return;
    for (const z of ZONE) {
      const pezzi = [];
      for (const d of stato[z]) { const s = vesti(d); if (!s) continue; const prima = pezzi.at(-1)?.dataset.dock; if (prima) pezzi.push(manigliaDock(z, prima, d)); pezzi.push(s); }
      zone[z].replaceChildren(...pezzi); zone[z].hidden = div[z].hidden = !pezzi.length;
      pesi(z);
    }
    for (const d of stato.via) { const s = vesti(d); if (s) riposo.append(s); }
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
    corpo.after(barra);
    testa.prepend(el('div', 'obs-comandi', `<button type="button" class="btn testo mini" data-obs="pannelli" aria-haspopup="menu" aria-expanded="false">${esc(L('Pannelli', 'Docks', 'Paneles'))}</button><button type="button" class="btn testo mini" data-obs="impostazioni">${esc(L('Impostazioni', 'Settings', 'Ajustes'))}</button><button type="button" class="btn testo mini" data-obs="sito">${esc(L('Apri SocialBot', 'Open SocialBot', 'Abrir SocialBot'))}</button>`));
    montaImpostazioni();
    regia.hidden = true;
    carta.addEventListener('click', clic);
    new ResizeObserver(misura).observe(centro);
    posa();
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
    if (t.dataset.obs === 'scheda') vai(t.dataset.k, true);
  }

  function montaImpostazioni() {
    imp = doc.getElementById('studio-impostazioni'); carta.append(imp);
    imp.classList.add('obs-imp'); imp.setAttribute('role', 'dialog'); imp.setAttribute('aria-modal', 'true'); imp.setAttribute('aria-label', L('Impostazioni dello Studio', 'Studio settings', 'Ajustes del Estudio'));
    const fogli = [...imp.children], casa = el('div', 'obs-fogli');
    const aspetto = el('section', 'studio-dock', `<h3 class="studio-dock-tit">${ico('tavolozza')}${esc(L('Aspetto', 'Appearance', 'Aspecto'))}</h3>
      <p>${esc(L('Trascina un pannello dal suo titolo per spostarlo, e i bordi per allargarlo. I tre puntini fanno lo stesso da tastiera.', 'Drag a dock by its title to move it, and its edges to resize it. The three dots do the same from the keyboard.', 'Arrastra un panel por su título para moverlo y sus bordes para cambiar el tamaño. Los tres puntos hacen lo mismo desde el teclado.'))}</p>
      <div class="obs-spunte"></div><p><button type="button" class="btn secondario mini" data-obs="serie">${esc(L('Rimetti tutto com’era', 'Reset the layout', 'Restablecer la disposición'))}</button></p>
      <label class="campo" for="obs-tema">${esc(L('Colori', 'Colours', 'Colores'))}</label><select id="obs-tema" class="campo-largo">${[['auto', L('Come il computer', 'Same as the computer', 'Como el ordenador')], ['dark', L('Scuri', 'Dark', 'Oscuros')], ['light', L('Chiari', 'Light', 'Claros')]].map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}</select>`);
    fogli.push(aspetto);
    const cartaApp = doc.getElementById('studio-app');
    if (cartaApp) { const s = el('section', 'studio-dock', `<h3 class="studio-dock-tit">${ico('monitor')}App</h3>`); s.append(cartaApp); fogli.push(s); }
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
      if (ev.target.dataset.obsVedi) commuta(ev.target.dataset.obsVedi);
    });
    vai(fogli[0].id);
  }
  function vai(k, fuoco) {
    scheda = k;
    for (const b of imp.querySelectorAll('.obs-schede button')) { const si = b.dataset.k === k; b.setAttribute('aria-selected', String(si)); b.tabIndex = si ? 0 : -1; doc.getElementById(b.dataset.k).hidden = !si; if (si && fuoco) b.focus(); }
  }
  function impostazioni(aperte) {
    if (!imp) return;
    if (!aperte) { tornaA?.isConnected && tornaA.focus(); tornaA = null; return; }
    if (!imp.contains(doc.activeElement)) tornaA = doc.activeElement;
    imp.querySelector('.obs-spunte').innerHTML = Object.entries(nomi()).map(([d, t]) => `<label class="riga-check"><input type="checkbox" data-obs-vedi="${d}"${stato.via.includes(d) ? '' : ' checked'}> ${esc(t)}</label>`).join('');
    try { doc.getElementById('obs-tema').value = localStorage.getItem('tema') || 'auto'; } catch {}
    imp.querySelector('.obs-schede [aria-selected="true"]')?.focus();
  }

  let carico = null, giri = 0;
  async function dati() {
    const e = doc.getElementById('obs-dati'); if (!e) return;
    if (app?.misure && giri++ % 3 === 0) { try { carico = await app.misure(); } catch { carico = null; } }
    const d = azioni.dati(), gb = carico?.libero / 1073741824;
    e.innerHTML = [
      d.registro && `<span class="obs-rec"><i></i>REC ${esc(d.registro)}</span>`,
      `<span>${esc(d.qualita)}</span>`,
      carico && `<span class="${carico.cpu > 85 ? 'male' : ''}">CPU ${Math.round(carico.cpu)}%</span>`,
      gb >= 0 && `<span class="${gb < 5 ? 'male' : ''}">${esc(L('liberi ', 'free ', 'libres '))}${gb < 10 ? gb.toFixed(1) : Math.round(gb)} GB</span>`,
    ].filter(Boolean).join('');
  }

  doc.addEventListener('pointerdown', (ev) => { if (menu && !menu.e.contains(ev.target) && !menu.da.contains(ev.target)) chiudiMenu(); });
  doc.addEventListener('keydown', (ev) => {
    if (!menu) return;
    if (ev.key === 'Escape') { ev.preventDefault(); chiudiMenu(true); return; }
    const passo = { ArrowDown: 1, ArrowUp: -1 }[ev.key]; if (!passo) return;
    ev.preventDefault(); const b = [...menu.e.querySelectorAll('button')]; b[(b.indexOf(doc.activeElement) + passo + b.length) % b.length]?.focus();
  }, true);

  return { monta, impostazioni, commuta, diSerie, dati, foglio: (id) => vai(id, true), vista: () => stato };
}
