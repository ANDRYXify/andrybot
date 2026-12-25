// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// SOCIALBOT STUDIO PER IL COMPUTER (docs/DIRETTA.md, «L'app per il computer»).
// Una finestra con il pannello vero, e un tramite che gira qui: il video va da
// questo computer alle piattaforme senza passare dal server.
import { app, BrowserWindow, Menu, MessageChannelMain, Notification, Tray, desktopCapturer, dialog, globalShortcut, ipcMain, nativeImage, nativeTheme, net, powerSaveBlocker, safeStorage, screen, session, shell, systemPreferences } from 'electron';
import { existsSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { hostname, release } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { creaTramite, normalizzaMargine } from './tramite/features/diretta.js';
import { creaUscitaRtmp } from './tramite/features/diretta-rtmp.js';
import { creaDirettaQui } from './diretta-qui.js';
import { abbina, abbinaQui } from './abbina.js';
import { creaAggiorna } from './aggiorna.js';
import { creaAudioApp } from './audio-app.js';
import { creaOverlayNascosti } from './overlay-nascosto.js';
import { creaPermessi } from './permessi.js';
import { creaVicino } from './vicino.js';
import { posto } from './posto.js';
import { creaRegistrazione } from './registra.js';
import { normalizza as tastiBuoni } from './tramite/web/public/js/studio-tasti.js';

const SITO = (!app.isPackaged && process.env.SB_SITO) || 'https://socialbot.live';
const SISTEMA = { win32: 'windows', darwin: 'macos' }[process.platform] || '', MAC = process.platform === 'darwin';
const VERSIONE_SISTEMA = process.getSystemVersion?.() || release();
// Un gioco a tutto schermo copre questa finestra: la regia deve disegnare lo stesso.
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
if (!app.requestSingleInstanceLock()) app.quit();

let finestra = null, gettone = '', scelte = {}, diretto = true, cartella = '', con = '', mostra = { cosa: 'collega' }, veglia = 0, scelta = null, inCorso = null, chiudo = false, esco = false;
const lingua = () => { const l = app.getLocale().slice(0, 2); return ['it', 'en', 'es'].includes(l) ? l : 'en'; };
const L = (it, en, es) => ({ it, es })[lingua()] || en;
const dove = (f) => join(app.getPath('userData'), f);
const pagina = pathToFileURL(join(import.meta.dirname, 'benvenuto.html')).href;
const nostro = (u) => { try { return new URL(u).origin === new URL(SITO).origin; } catch { return false; } };

// ── QUELLO CHE RESTA SUL COMPUTER ────────────────────────────────────────
// Il gettone solo cifrato dal sistema (DPAPI, Portachiavi). Se il sistema non sa
// farlo resta in memoria, e la volta dopo si ricollega.
function leggi() {
  try { scelte = JSON.parse(readFileSync(dove('scelte.json'), 'utf8')) || {}; } catch { /* prima volta */ }
  diretto = scelte.diretto !== false; cartella = typeof scelte.cartella === 'string' ? scelte.cartella : '';
}
// Il Portachiavi puo' fermare tutto finche' non gli si risponde: prima si fa
// vedere la finestra, poi si legge.
let sbloccato = null, dipinta = () => {};
const sblocca = () => (sbloccato ||= (async () => {
  if (!existsSync(dove('collegamento'))) return;
  const vista = new Promise((ok) => { dipinta = ok; setTimeout(ok, 3000); });
  daMostrare('avvio', { chiave: MAC && scelte.chiave !== app.getVersion() });
  await vista;
  let letto = '';
  try { letto = safeStorage.decryptString(readFileSync(dove('collegamento'))); scelte.chiave = app.getVersion(); ricorda(); } catch { /* ha detto di no, o la chiave e' cambiata: si rientra */ }
  gettone ||= letto;
})());
const ricorda = () => { try { writeFileSync(dove('scelte.json'), JSON.stringify({ ...scelte, diretto, cartella })); } catch { /* disco pieno: vale per questa volta */ } };
function tieni(g) {
  gettone = g;
  if (!g) rmSync(dove('collegamento'), { force: true });
  else if (safeStorage.isEncryptionAvailable()) writeFileSync(dove('collegamento'), safeStorage.encryptString(g), { mode: 0o600 });
}

async function chiedi(via, corpo) {
  const r = await net.fetch(SITO + via, {
    method: corpo === undefined ? 'GET' : 'POST', credentials: 'omit',
    headers: { authorization: 'Bearer ' + gettone, ...(corpo === undefined ? {} : { 'content-type': 'application/json' }) },
    body: corpo === undefined ? undefined : JSON.stringify(corpo), signal: AbortSignal.timeout(15_000),
  });
  return { stato: r.status, dati: await r.json().catch(() => ({})) };
}

// ── LA DIRETTA ───────────────────────────────────────────────────────────
const qui = creaDirettaQui({
  creaTramite, creaUscita: creaUscitaRtmp, normalizzaMargine, L,
  chiavi: (b) => chiedi('/api/app/chiavi', b).catch(() => ({ stato: 503, dati: { errore: L('Non riesco a chiedere a SocialBot le chiavi per trasmettere. Controlla la connessione.', 'I can’t get the stream keys from SocialBot. Check your connection.', 'No consigo pedir a SocialBot las claves para emitir. Revisa la conexión.'), motivo: 'rete' } })),
});
let gpu = '';
app.whenReady().then(() => app.getGPUInfo('basic')).then((g) => { const d = g.gpuDevice?.find((x) => x.active) || g.gpuDevice?.[0]; gpu = d ? `vendor ${d.vendorId?.toString(16)} device ${d.deviceId?.toString(16)}` : ''; }).catch(() => {});
let raccontando = null;
async function racconta(x) {
  raccontando = x.fase === 'fine' ? null : x;
  if (x.fase === 'inizio') aggiorna?.ferma();
  if (x.fase === 'fine') setTimeout(() => aggiorna?.cerca(), 60_000);
  if (x.fase === 'inizio' && !veglia) veglia = powerSaveBlocker.start('prevent-display-sleep');
  if (x.fase === 'fine' && veglia) { powerSaveBlocker.stop(veglia); veglia = 0; }
  const tecnica = { ...x.tecnica, versione: app.getVersion() + (diretto ? ' dritta' : ' dal server'), sistema: `${SISTEMA || process.platform} ${VERSIONE_SISTEMA}`, gpu: x.tecnica?.gpu || gpu };
  await chiedi('/api/app/diretta', { ...x, tecnica }).catch(() => {});
}
const inDiretta = () => qui.inOnda() || !!raccontando;

// ── LA REGISTRAZIONE, I TASTI, LE MISURE ─────────────────────────────────
const cartellaVideo = () => cartella || join(app.getPath('videos'), 'SocialBot Studio');
const registrazione = creaRegistrazione({ cartella: cartellaVideo });
async function registra(cosa, dato) {
  if (cosa === 'scegli' && !registrazione.inCorso()) {
    const { filePaths: [nuova] } = await dialog.showOpenDialog(finestra, { defaultPath: cartellaVideo(), properties: ['openDirectory', 'createDirectory'] });
    if (nuova) { cartella = nuova; ricorda(); }
  }
  if (['scegli', 'mostra', 'dove'].includes(cosa)) {
    const pronta = await registrazione.prepara();
    if (pronta && cosa === 'mostra') await shell.openPath(cartellaVideo());
    return { cartella: cartellaVideo(), pronta };
  }
  return registrazione.chiama(cosa, dato);
}
const annuncia = (via, x) => { if (finestra && !finestra.isDestroyed() && nostro(finestra.webContents.getURL())) finestra.webContents.send(via, x); };
const comanda = (x) => annuncia('app:comando', x);
// I tasti che valgono anche dentro un gioco. Quelli gia' presi da un altro
// programma si restituiscono, cosi' la pagina lo dice accanto al tasto.
function tasti(mappa) {
  globalShortcut.unregisterAll();
  const no = [];
  for (const [azione, c] of Object.entries(tastiBuoni(mappa))) {
    let ok = false;
    try { ok = globalShortcut.register(c.replace('Ctrl', 'Control').replace('Super', process.platform === 'darwin' ? 'Command' : 'Super'), () => comanda('azione:' + azione)); } catch { /* il sistema non lo vuole */ }
    if (!ok) no.push(azione);
  }
  return no;
}
const misure = async () => ({ cpu: app.getAppMetrics().reduce((t, p) => t + p.cpu.percentCPUUsage, 0), libero: await registrazione.libero() });

// ── LA FINESTRA ──────────────────────────────────────────────────────────
const PREFERENZE = { preload: join(import.meta.dirname, 'ponte.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, disableBlinkFeatures: 'GetDisplayMediaRequiresUserActivation', partition: 'persist:socialbot' };
const overlayNascosti = creaOverlayNascosti({ BrowserWindow, MessageChannelMain, preferenze: { partition: PREFERENZE.partition }, buono: (u) => nostro(u) && /^\/overlay\/[^/]+$/.test(new URL(u).pathname) });
const daMostrare = (cosa, dati = {}) => {
  mostra = { cosa, ...dati };
  if (finestra.webContents.getURL().startsWith(pagina)) finestra.webContents.send('app:mostra', mostra); else finestra.loadURL(pagina);
};
const fuori = (u) => { if (/^https?:\/\//.test(u)) shell.openExternal(u); };

// ── ENTRARE ──────────────────────────────────────────────────────────────
// Senza gettone si apre la pagina d'accesso vera, qui dentro: passkey, password
// o codice per mail. Appena la persona e' dentro, l'app si collega da sola con
// quella sessione. Twitch, Kick, YouTube e Discord passano dal browser.
const biscotti = () => finestra.webContents.session.clearStorageData({ storages: ['cookies'] });
const allaPorta = () => { finestra.loadURL(SITO + '/ingresso').catch(() => {}); };
async function cambiaCanale() {
  if (inDiretta()) return;
  tieni(''); await biscotti(); allaPorta();
}
let collegando = false;
async function collegaDaQui() {
  if (collegando) return;
  collegando = true;
  const s = finestra.webContents.session;
  try {
    const d = await abbinaQui({ sito: SITO, nome: hostname().slice(0, 40), sistema: SISTEMA, conSessione: (u, o) => s.fetch(u, { ...o, credentials: 'include' }), manda: (u, o) => net.fetch(u, { ...o, credentials: 'omit' }) });
    tieni(d.gettone);
    await entra();
  } catch (e) {
    if (e.codice === 'sessione') { await biscotti(); allaPorta(); } else daMostrare('collega', { errore: ['iscrizione', 'conto'].includes(e.codice) ? e.codice : 'rete' });
  } finally { collegando = false; }
}

async function entra() {
  await sblocca();
  if (!gettone) return allaPorta();
  let r;
  try { r = await chiedi('/api/app/versione'); } catch { return daMostrare('rete'); }
  if (r.stato === 401) { tieni(''); await biscotti(); return daMostrare('collega', { errore: 'scollegata' }); }
  if (r.stato !== 200) return daMostrare('rete');
  finestra.loadURL(SITO + '/app/entra', { extraHeaders: `Authorization: Bearer ${gettone}\n` }).catch(() => {});
  if (AGGIORNA) aggiorna.cerca();
}
// La sessione e' scaduta: si rientra col gettone. Se il sito rimanda subito
// all'ingresso un'altra volta, ci si ferma e lo si dice.
let rientrata = 0;
function rientra() {
  const adesso = Date.now(), troppo = adesso - rientrata < 10_000;
  rientrata = adesso;
  if (troppo) daMostrare('rete'); else entra();
}

// ── AGGIORNARSI ──────────────────────────────────────────────────────────
// Dove non c'e' un pacchetto nostro non c'e' niente da aggiornare. Nelle prove
// (app/prova.mjs) il sito finto fa anche da casa dei pacchetti.
const DA_PROVA = !app.isPackaged && !!process.env.SB_SITO, AGGIORNA = SISTEMA || (DA_PROVA ? 'windows' : '');
let aggiorna = null;
function creaLAggiornatore() {
  aggiorna = creaAggiorna({ versione: app.getVersion(), sistema: AGGIORNA, cartella: dove('aggiornamento'), memoria: scelte.aggiornamento ||= {}, ricorda,
    chiedi: async () => { const r = gettone && await chiedi('/api/app/versione?sistema=' + AGGIORNA); return r?.stato === 200 ? r.dati : null; },
    scarica: (u, o) => net.fetch(u, { ...o, credentials: 'omit' }), occupata: () => inDiretta() || registrazione.inCorso(), quando: (x) => annuncia('app:aggiorna-stato', x),
    ...(DA_PROVA ? { buono: (u) => u.startsWith(SITO + '/'), prepara: async (f) => f, lancia: async () => { throw new Error('nelle prove non si installa'); }, casa: () => dove('finta.app') } : {}) });
  setInterval(() => aggiorna.cerca(), 3_600_000);
}
async function aggiornati(cosa, dato) {
  if (!AGGIORNA) return null;
  if (cosa === 'cerca') return aggiorna.cerca(true);
  if (cosa === 'scarica') return aggiorna.scarica();
  if (cosa === 'come') return aggiorna.scegli(dato);
  if (cosa === 'mano') { const f = aggiorna.file(); if (f) await shell.openPath(f); else fuori(`${SITO}/app/scarica/${SISTEMA}`); }
  if (cosa === 'riavvia' && aggiorna.stato().fase === 'pronta' && !inDiretta() && !registrazione.inCorso()) { aggiorna.voglio(); riaperta = true; esci(); }
  return aggiorna.stato();
}

async function collega(come = con) {
  con = come;
  inCorso?.annulla();
  const mio = inCorso = abbina({ sito: SITO, nome: hostname().slice(0, 40), sistema: SISTEMA, con, apri: fuori, manda: (u, o) => net.fetch(u, { ...o, credentials: 'omit' }), L });
  daMostrare('attesa');
  try { const d = await mio.esito; if (mio !== inCorso) return; inCorso = null; tieni(d.gettone); finestra.show(); finestra.focus(); await entra(); }
  catch (e) { if (mio === inCorso) daMostrare('collega', { errore: e.codice || 'rete' }); }
}

// ── COSA SI CATTURA ──────────────────────────────────────────────────────
// La pagina chiede sempre nello stesso modo (getDisplayMedia). Se prima ha detto
// cosa vuole, un'applicazione da ascoltare o lo schermo dell'altra volta, la
// risposta e' gia' pronta: vale una richiesta sola, e per poco. Se no si sceglie.
const dal = (a, b = 0) => (([x, y]) => x > a || (x === a && y >= b))(VERSIONE_SISTEMA.split('.').map(Number));
const computer = process.platform === 'win32' || (MAC && dal(14, 2));
const audioApp = creaAudioApp({ versione: VERSIONE_SISTEMA, sparita: (k) => comanda('audio-sparito:' + k) });
// Un sistema che non risponde (una domanda rimasta aperta) non ferma l'app.
const fonti = (tipo, misura = { width: 0, height: 0 }) => Promise.race([desktopCapturer.getSources({ types: [tipo], thumbnailSize: misura }).catch(() => []), new Promise((ok) => setTimeout(ok, 10_000, []))]);
let pronta = null, ultimo = null, turno = 0;
function prepara(x) {
  clearTimeout(pronta?.scade);
  pronta = x && { ...x, scade: setTimeout(() => prepara(null), 10_000) };
}
const identita = (f) => (f.id.startsWith('screen') ? { tipo: 'schermo', id: f.display_id, nome: f.name } : { tipo: 'finestra', id: f.id, nome: f.name });
const SONORO = ['tutto', 'finestra', 'niente'];
async function rispostaPer(f, come) {
  const sua = come === 'finestra' && !f.id.startsWith('screen') ? await audioApp.perFinestra(f.id) : null;
  const suono = !computer || come === 'niente' ? null : sua || 'loopback';
  return { quale: { ...identita(f), audio: come, tutto: suono === 'loopback' }, video: f, ...(suono ? { audio: suono } : {}) };
}
function chiediFonte(req, rispondi) {
  const p = pronta, mia = !!req.frame?.url.startsWith(pagina);
  const di = (x) => { try { rispondi(x ? { video: x.video || req.frame, ...(req.audioRequested && x.audio ? { audio: x.audio } : {}) } : {}); } catch { /* chi l'aveva chiesto non c'e' piu' */ } };
  if (!nostro(req.securityOrigin) && !(mia && p?.prova)) return di(null);
  if (p) { prepara(null); return di(p); }
  // Il selettore di Apple non vuole permessi, ma non dice che cosa si e' scelto:
  // si usa finche' lo schermo non e' permesso. E' la richiesta che Electron fa da
  // se' con «useSystemPicker», che pero' lascerebbe fuori l'audio.
  if (MAC && dal(15) && systemPreferences.getMediaAccessStatus('screen') !== 'granted') { ultimo = computer ? { tutto: true } : null; return di({ video: { id: `window:-4:${--turno}`, name: '' }, audio: computer && 'loopback' }); }
  // Una lista alla volta: se le finestre non si leggono, gli schermi restano.
  Promise.all(['screen', 'window'].map((t) => fonti(t, { width: 320, height: 180 }))).then((liste) => {
    const tutte = liste.flat();
    const w = new BrowserWindow({ parent: finestra, modal: true, width: 900, height: 680, autoHideMenuBar: true, title: L('Cosa mostri?', 'What do you want to show?', '¿Qué quieres mostrar?'), webPreferences: PREFERENZE });
    const suoni = !computer ? [] : SONORO.filter((x) => x !== 'finestra' || (audioApp.sa && !MAC));
    const chiudi = async (id, come) => {
      if (!scelta) return;
      scelta = null;
      const f = tutte.find((x) => x.id === id);
      if (f && suoni.includes(come)) { scelte.suono = come; ricorda(); }
      const x = f && await rispostaPer(f, suoni.includes(come) ? come : 'niente');
      ultimo = x?.quale || null;
      di(x);
      if (!w.isDestroyed()) w.close();
    };
    scelta = { w, chiudi, dati: { cosa: 'scegli', suoni, suono: suoni.includes(scelte.suono) ? scelte.suono : 'tutto', fonti: tutte.map((f) => ({ id: f.id, nome: f.name, foto: f.thumbnail.toDataURL() })) } };
    w.on('closed', () => chiudi(''));
    w.loadURL(pagina);
  }).catch(() => di(null));
}
async function audio(cosa, chiave) {
  if (cosa === 'elenco') return { computer, app: await audioApp.elenco() };
  if (cosa === 'lascia') { audioApp.lascia(chiave); return { ok: true }; }
  if (cosa !== 'prendi') return { ok: false };
  if (chiave === 'computer') { if (computer) prepara({ audio: 'loopback' }); return { ok: computer, motivo: 'sistema' }; }
  const x = await audioApp.trova(chiave);
  if (!x) return { ok: false, motivo: audioApp.sa ? 'chiusa' : 'sistema' };
  prepara({ audio: { id: x.id, name: x.nome } });
  return { ok: true, nome: x.nome };
}
// Lo stesso schermo dell'altra volta; una finestra si ritrova dal titolo, o
// dalla sua fine («documento - Programma»), che cambia meno.
async function schermo(cosa, quale) {
  if (cosa === 'ultimo') { const u = ultimo; ultimo = null; return u; }
  if (cosa !== 'riapri' || !quale || typeof quale !== 'object') return { ok: false };
  if (MAC && systemPreferences.getMediaAccessStatus('screen') !== 'granted') return { ok: false, motivo: 'permesso' };
  const aSchermo = quale.tipo === 'schermo', aperte = await fonti(aSchermo ? 'screen' : 'window');
  const coda = (n) => String(n || '').split(/ [-–—] /).pop().trim();
  const f = aSchermo ? aperte.find((x) => x.display_id && x.display_id === quale.id) || (aperte.length === 1 ? aperte[0] : null)
    : aperte.find((x) => x.id === quale.id && coda(x.name) === coda(quale.nome)) || aperte.find((x) => x.name === quale.nome) || (coda(quale.nome).length > 2 ? aperte.find((x) => coda(x.name) === coda(quale.nome)) : null);
  if (!f) return { ok: false, motivo: 'chiusa' };
  const { quale: ora, ...x } = await rispostaPer(f, SONORO.includes(quale.audio) ? quale.audio : 'tutto');
  prepara(x);
  return { ok: true, quale: ora };
}

// ── I PERMESSI ───────────────────────────────────────────────────────────
let permessi = null, finestraPermessi = null;
function creaIPermessi() {
  permessi = creaPermessi({ versione: VERSIONE_SISTEMA, pacchetto: app.isPackaged ? 'live.socialbot.studio' : '', preferenze: systemPreferences, ricorda: scelte.permessi ||= {},
    apriFuori: (u) => shell.openExternal(u), toccaSchermo: () => fonti('screen', { width: 1, height: 1 }) });
}
const daDire = () => ({ cosa: 'permessi', stati: permessi.stati(), mac: MAC, firmata: false, dopo: finestraPermessi ? 'chiudi' : 'avanti' });
// Una volta per versione: senza il certificato di Apple il Mac puo' richiederli
// da capo a ogni aggiornamento, ed e' meglio scoprirlo qui che in diretta.
const daChiedere = () => permessi.manca() && scelte.permessiVisti !== app.getVersion();
function apriPermessi() {
  if (finestraPermessi) return finestraPermessi.focus();
  if (!permessi.voci.length) return;
  finestraPermessi = new BrowserWindow({ parent: finestra, modal: !MAC, width: 640, height: 760, autoHideMenuBar: true, title: L('Permessi', 'Permissions', 'Permisos'), webPreferences: PREFERENZE });
  finestraPermessi.on('closed', () => { finestraPermessi = null; prepara(null); });
  finestraPermessi.loadURL(pagina);
}
async function permesso(cosa, dato) {
  if (cosa === 'permesso-audio') prepara({ prova: true, audio: 'loopback' });
  if (cosa === 'permesso-audio-esito') { permessi.audio(dato); ricorda(); }
  if (cosa === 'permesso') await permessi.chiedi(dato);
  if (cosa === 'permesso-impostazioni') permessi.apri(dato);
  if (cosa === 'permesso-azzera') await permessi.azzera();
  return daDire();
}

// I pannelli dello Studio staccati in una finestra loro (studio-finestre.js).
const staccati = new Map();
function apri() {
  const prima = posto(scelte.posto, screen.getAllDisplays());
  finestra = new BrowserWindow({ width: 1440, height: 900, ...prima, minWidth: 900, minHeight: 600, backgroundColor: nativeTheme.shouldUseDarkColors ? '#17181c' : '#f1efe8', title: 'SocialBot Studio', titleBarStyle: 'hidden', ...(MAC ? { trafficLightPosition: { x: 13, y: 13 } } : { titleBarOverlay: { color: nativeTheme.shouldUseDarkColors ? '#17181c' : '#f1efe8', symbolColor: nativeTheme.shouldUseDarkColors ? '#ffffff' : '#16060f', height: 39 } }), webPreferences: PREFERENZE });
  if (!MAC) finestra.setMenuBarVisibility(false);
  finestra.on('page-title-updated', (e) => e.preventDefault());
  finestra.webContents.on('dom-ready', () => { const wc = finestra?.webContents; if (wc) wc.insertCSS(TRASCINA + (nostro(wc.getURL()) && new URL(wc.getURL()).pathname === '/' ? '' : SCOSTA)).catch(() => {}); });
  if (prima?.pieno) finestra.maximize();
  let segna = 0;
  const mosso = () => { clearTimeout(segna); segna = setTimeout(() => { if (finestra && !finestra.isDestroyed() && !finestra.isMinimized() && !finestra.isFullScreen()) { scelte.posto = { ...finestra.getNormalBounds(), pieno: finestra.isMaximized() }; ricorda(); } }, 600); };
  for (const x of ['resize', 'move', 'maximize', 'unmaximize']) finestra.on(x, mosso);
  const s = finestra.webContents.session, PERMESSI = new Set(['media', 'display-capture', 'fullscreen', 'notifications', 'screen-wake-lock', 'speaker-selection', 'persistent-storage', 'clipboard-sanitized-write', 'local-fonts']);
  // La pagina dei permessi e' nostra e prova l'audio del computer: solo quello.
  const buona = (u, cosa) => (nostro(u) && PERMESSI.has(cosa)) || (/^file:/.test(u) && ['media', 'display-capture'].includes(cosa) && !!pronta?.prova);
  s.setPermissionRequestHandler((wc, cosa, ok, d) => ok(buona(d.requestingUrl || wc.getURL(), cosa)));
  s.setPermissionCheckHandler((wc, cosa, origine) => buona(origine, cosa));
  s.setDisplayMediaRequestHandler(chiediFonte);
  app.on('web-contents-created', (_e, wc) => { if (wc.getType() !== 'offscreen') recinto(wc); });
  recinto(finestra.webContents);
  finestra.webContents.on('did-create-window', (w, { frameName }) => {
    if (!frameName.startsWith('sb-pannello-')) return;
    staccati.set(frameName, w);
    w.on('closed', () => { if (staccati.get(frameName) === w) staccati.delete(frameName); });
  });
  finestra.on('app-command', (e, c) => { const d = { 'browser-backward': -1, 'browser-forward': 1 }[c]; if (d) { e.preventDefault(); comanda('storia:' + d); } });
  finestra.webContents.on('render-process-gone', () => { if (!chiudo) setTimeout(entra, 500); });
  finestra.webContents.on('did-fail-load', (_e, codice, _d, url, principale) => { if (principale && codice !== -3 && nostro(url)) daMostrare('rete'); });
  finestra.on('close', (e) => {
    if (chiudo) { e.preventDefault(); return; }
    const davvero = esco || !vicino.resta();
    esco = false;
    // In diretta si chiede sempre: una finestra che sparisce non deve lasciare
    // in onda chi crede di aver finito.
    if (!davvero && !inDiretta()) { e.preventDefault(); nascondi(); return; }
    if (!inDiretta()) { if (registrazione.inCorso() || qui.congedo() || aggiorna.pronta()) { e.preventDefault(); esci(); } return; }
    e.preventDefault();
    if (!finestra.isVisible()) davanti();
    const r = dialog.showMessageBoxSync(finestra, { type: 'warning', message: L('Sei in diretta. Chiudo tutto?', 'You are live. Close everything?', 'Estás en directo. ¿Cierro todo?'), detail: L('Chiudendo l’app la diretta finisce su tutte le piattaforme.', 'Closing the app ends the stream on every platform.', 'Al cerrar la app el directo termina en todas las plataformas.'), buttons: [L('Resta in diretta', 'Stay live', 'Seguir en directo'), L('Nascondi la finestra', 'Hide the window', 'Ocultar la ventana'), L('Chiudi e finisci', 'Close and end', 'Cerrar y terminar')], defaultId: 0, cancelId: 0 });
    if (r === 1) nascondi();
    if (r === 2) esci();
  });
  finestra.on('closed', () => { finestra = null; app.quit(); });
  if (daChiedere()) daMostrare('permessi', daDire()); else entra();
}
// Qui dentro gira solo il nostro sito. Gli accessi a Twitch, Kick e Google si
// fanno nel browser vero, dove sono gia' aperti; su un Mac anche la passkey, che
// il Portachiavi da' solo alle app firmate.
const DAL_BROWSER = /^\/accedi\/(kick|youtube|discord|passkey)$/;
// Senza barra del titolo ogni pagina deve lasciarsi trascinare: il pannello ha la
// sua cornice (`con-cornice`), le altre (accesso, permessi, errori) questa fascia,
// che ha un posto suo: sopra una fascia cosi' i tasti non si premono.
const TRASCINA = 'html:not(.con-cornice)::before { content: ""; position: fixed; z-index: 2147483647; inset: 0 0 auto; height: 32px; -webkit-app-region: drag; }';
const SCOSTA = 'html { padding-top: 32px !important; } body { min-height: calc(100vh - 32px) !important; }';
// Il tasto destro del sistema dove si scrive o si e' scelto un testo. Dove la
// pagina ha un menu suo, questo non arriva.
function menuDelTesto(wc, p) {
  const f = p.editFlags, voci = [];
  if (p.isEditable) {
    for (const x of p.dictionarySuggestions.slice(0, 5)) voci.push({ label: x, click: () => wc.replaceMisspelling(x) });
    if (p.misspelledWord) voci.push({ label: L('Aggiungi al dizionario', 'Add to dictionary', 'Añadir al diccionario'), click: () => wc.session.addWordToSpellCheckerDictionary(p.misspelledWord) }, { type: 'separator' });
    voci.push({ role: 'undo', label: L('Annulla', 'Undo', 'Deshacer'), enabled: f.canUndo }, { type: 'separator' }, { role: 'cut', label: L('Taglia', 'Cut', 'Cortar'), enabled: f.canCut });
  }
  if (p.isEditable || p.selectionText.trim()) voci.push({ role: 'copy', label: L('Copia', 'Copy', 'Copiar'), enabled: f.canCopy });
  if (p.isEditable) voci.push({ role: 'paste', label: L('Incolla', 'Paste', 'Pegar'), enabled: f.canPaste }, { role: 'selectAll', label: L('Seleziona tutto', 'Select all', 'Seleccionar todo'), enabled: f.canSelectAll });
  if (voci.length) Menu.buildFromTemplate(voci).popup({ window: BrowserWindow.fromWebContents(wc) || finestra });
}
function recinto(wc) {
  if (wc.recintata) return;
  wc.recintata = true;
  wc.on('context-menu', (_e, p) => menuDelTesto(wc, p));
  const via = (e, u) => {
    if (u.startsWith(pagina)) return;
    if (nostro(u)) {
      const p = new URL(u).pathname;
      if (p === '/auth/logout') { e.preventDefault(); cambiaCanale(); return; }
      if (gettone) {
        if (p.startsWith('/auth/')) { e.preventDefault(); fuori(u); }
        else if (/^\/(ingresso|seconda-prova)$/.test(p)) { e.preventDefault(); rientra(); }
        // Guide, novita' e le altre pagine nel browser: qui si resta nel pannello.
        else if (p !== '/' && p !== '/app/entra') { e.preventDefault(); fuori(u); }
        return;
      }
      if (p === '/') { e.preventDefault(); collegaDaQui(); }
      else if (p === '/entra' || p.startsWith('/auth/')) { e.preventDefault(); collega('twitch'); }
      else if (DAL_BROWSER.test(p)) { e.preventDefault(); collega(DAL_BROWSER.exec(p)[1]); }
      return;
    }
    e.preventDefault(); fuori(u);
  };
  wc.on('will-navigate', (e) => via(e, e.url));
  wc.on('will-redirect', (e) => via(e, e.url));
  wc.on('will-attach-webview', (e) => e.preventDefault());
  wc.setWindowOpenHandler(({ url }) => {
    if (url === 'about:blank' || (nostro(url) && /#studio$/.test(url))) return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, backgroundColor: '#17181c', minWidth: 220, minHeight: 160, webPreferences: PREFERENZE } };
    fuori(url);
    return { action: 'deny' };
  });
}
// Le finestre spariscono subito; il programma resta finche' le piattaforme
// sanno che la diretta e' finita e la registrazione e' scritta.
let riaperta = false;
async function esci() {
  if (chiudo) return;
  chiudo = true;
  for (const w of BrowserWindow.getAllWindows()) w.hide();
  globalShortcut.unregisterAll(); audioApp.chiudi(); overlayNascosti.chiudiTutto();
  const ultima = raccontando ? racconta({ ...raccontando, fase: 'fine', motivo: 'app-chiusa' }) : null;
  qui.chiudiTutto();
  await Promise.all([qui.congedo(), registrazione.chiudi().catch(() => {}), Promise.race([ultima, new Promise((ok) => setTimeout(ok, 3000))])]);
  const nuova = aggiorna.pronta() ? await aggiorna.installa({ riapri: riaperta }) : null;
  if (riaperta && !nuova?.riapre) app.relaunch();
  app.exit(0);
}
// Nascosta, l'app continua: la live, la registrazione e i tasti. La prima volta lo
// dice, perche' una finestra che sparisce sembra un'app chiusa.
function nascondi() {
  if (finestra.isFullScreen()) { finestra.once('leave-full-screen', () => finestra?.hide()); finestra.setFullScreen(false); } else finestra.hide();
  if (scelte.vistoNascosta || !Notification.isSupported()) return;
  scelte.vistoNascosta = true; ricorda();
  new Notification({ title: 'SocialBot Studio', body: MAC ? L('L’app resta aperta: la ritrovi nel Dock e in alto, nella barra dei menu.', 'The app is still open: find it in the Dock and at the top, in the menu bar.', 'La app sigue abierta: está en el Dock y arriba, en la barra de menús.') : L('L’app resta aperta: la ritrovi vicino all’orologio.', 'The app is still open: find it next to the clock.', 'La app sigue abierta: está junto al reloj.') }).show();
}
const vicino = creaVicino({ app, Menu, Tray, nativeImage, L, mac: MAC, icona: join(import.meta.dirname, 'icona.png'), finestra: () => finestra, apri: () => davanti(), esci: () => esciDavvero(), comanda, scelte: () => (scelte.abitudini ||= {}), ricorda });
const esciDavvero = () => { esco = true; if (finestra) finestra.close(); else app.quit(); };
// Chi la riapre mentre si sta chiudendo la ritrova aperta.
function davanti() {
  if (chiudo) { riaperta = true; return; }
  if (!finestra) return;
  if (finestra.isMinimized()) finestra.restore();
  finestra.show(); finestra.focus();
}

// ── LA PORTA DELLA PAGINA ────────────────────────────────────────────────
const daPannello = (e) => !!e.senderFrame && e.senderFrame === e.sender.mainFrame && nostro(e.senderFrame.url);
const daNoi = (e) => !!e.senderFrame && e.senderFrame.url.startsWith(pagina);
const SA = ['vod', 'schermo', 'overlay', ...(AGGIORNA ? ['aggiorna'] : []), ...(audioApp.sa ? ['audio-app'] : []), ...(computer ? ['audio-computer'] : []), ...(SISTEMA ? ['permessi'] : [])];
ipcMain.on('app:chi', (e) => { e.returnValue = daPannello(e) ? { pannello: true, versione: app.getVersion(), diretto, sa: SA, cornice: MAC ? 'mac' : 'win' } : { pannello: false, lingua: lingua() }; });
ipcMain.handle('app:diretto', (e, si) => {
  if (!daPannello(e) || inDiretta()) return diretto;
  diretto = si;
  ricorda();
  return diretto;
});
ipcMain.handle('app:diretta', (e, percorso, corpo) => (daPannello(e) ? qui.chiama(percorso, corpo) : { stato: 403, dati: {} }));
ipcMain.handle('app:racconta', (e, x) => (daPannello(e) && x && typeof x === 'object' ? racconta(x) : undefined));
ipcMain.handle('app:registra', (e, cosa, dato) => (daPannello(e) ? registra(cosa, dato) : { ok: false }));
ipcMain.handle('app:tasti', (e, mappa) => (daPannello(e) ? tasti(mappa) : []));
ipcMain.handle('app:sopra', (e, nome, si) => {
  const w = daPannello(e) && staccati.get(nome);
  if (!w || w.isDestroyed()) return false;
  w.setAlwaysOnTop(!!si, 'floating');
  if (process.platform === 'darwin') w.setVisibleOnAllWorkspaces(!!si, { visibleOnFullScreen: !!si });
  return w.isAlwaysOnTop();
});
ipcMain.handle('app:audio', (e, cosa, chiave) => (daPannello(e) ? audio(cosa, chiave) : { ok: false }));
ipcMain.handle('app:schermo', (e, cosa, quale) => (daPannello(e) ? schermo(cosa, quale) : { ok: false }));
ipcMain.handle('app:permessi', (e, cosa) => { if (!daPannello(e)) return null; if (cosa === 'apri') apriPermessi(); return permessi.stati(); });
ipcMain.handle('app:aggiorna', (e, cosa, dato) => (daPannello(e) ? aggiornati(cosa, dato) : null));
ipcMain.on('app:overlay', (e) => { if (daPannello(e)) overlayNascosti.porta(e.sender); });
ipcMain.handle('app:misure', (e) => (daPannello(e) ? misure() : null));
ipcMain.on('app:vivo', (e, x) => {
  if (!daPannello(e) || e.sender !== finestra?.webContents || !x || typeof x !== 'object') return;
  vicino.vivo(x);
  const colore = (c) => (/^rgba?\([\d., ]{5,40}\)$/.test(c) ? c : null);
  if (!MAC && colore(x.fondo) && colore(x.testo)) try { finestra.setTitleBarOverlay({ color: x.fondo, symbolColor: x.testo, height: 39 }); } catch { /* sistema senza cornice */ }
});
ipcMain.on('app:menu', (e, x, y) => { if (daPannello(e) && e.sender === finestra?.webContents) Menu.getApplicationMenu()?.popup({ window: finestra, x: Math.round(Number(x)) || 0, y: Math.round(Number(y)) || 0 }); });
ipcMain.handle('app:abitudini', (e, x) => (daPannello(e) ? vicino.abitudini(x) : null));
ipcMain.handle('app:benvenuto', async (e, cosa, dato) => {
  if (!daNoi(e)) return;
  if (scelta && e.sender === scelta.w.webContents) { if (cosa === 'pronta') e.sender.send('app:mostra', scelta.dati); if (cosa === 'scelto') await scelta.chiudi(String(dato?.id || ''), dato?.suono); if (cosa === 'permessi') { await scelta.chiudi(''); apriPermessi(); } return; }
  if (/^permesso/.test(cosa)) return permesso(cosa, dato);
  if (cosa === 'riavvia') { if (!inDiretta() && !registrazione.inCorso()) { riaperta = true; await esci(); } return; }
  if (finestraPermessi && e.sender === finestraPermessi.webContents) { if (cosa === 'pronta') e.sender.send('app:mostra', daDire()); if (cosa === 'avanti') finestraPermessi.close(); return; }
  if (cosa === 'avanti') { scelte.permessiVisti = app.getVersion(); ricorda(); return entra(); }
  if (cosa === 'pronta') e.sender.send('app:mostra', mostra);
  if (cosa === 'collega') collega();
  if (cosa === 'avviato') dipinta();
  if (cosa === 'riprova') entra();
  if (cosa === 'entra') { inCorso?.annulla(); inCorso = null; allaPorta(); }
  if (cosa === 'altro-conto') cambiaCanale();
  if (cosa === 'modulo') fuori(SITO + '/#studio');
});

function menu() {
  const voce = (label, x, accelerator) => ({ label, accelerator, click: () => comanda(x) });
  const PANNELLI = { scene: L('Scene', 'Scenes', 'Escenas'), fonti: L('Fonti', 'Sources', 'Fuentes'), mixer: L('Mixer audio', 'Audio mixer', 'Mezclador de audio'), trans: L('Transizioni', 'Transitions', 'Transiciones'), ctrl: L('Controlli', 'Controls', 'Controles'), prop: L('Proprietà', 'Properties', 'Propiedades'), chat: 'Chat', canale: L('Titolo e categoria', 'Title and category', 'Título y categoría'), attivita: L('Attività', 'Activity', 'Actividad'), tasti: L('Tasti', 'Buttons', 'Botones'), azioni: L('Azioni rapide', 'Quick actions', 'Acciones rápidas'), numeri: L('Come va', 'How it’s going', 'Cómo va'), obiettivi: L('Obiettivi', 'Goals', 'Objetivos'), remoti: L('Dispositivi', 'Devices', 'Dispositivos') };
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: MAC ? 'SocialBot Studio' : 'File', submenu: [
      ...(MAC ? [{ role: 'about', label: L('Informazioni su SocialBot Studio', 'About SocialBot Studio', 'Acerca de SocialBot Studio') }, { type: 'separator' }] : []),
      { label: L('Apri le registrazioni', 'Show recordings', 'Ver las grabaciones'), click: () => registra('mostra') },
      voce(L('Impostazioni…', 'Settings…', 'Ajustes…'), 'impostazioni', 'CmdOrCtrl+,'),
      ...(SISTEMA ? [{ label: L('Permessi del computer…', 'Computer permissions…', 'Permisos del ordenador…'), click: apriPermessi }] : []),
      { type: 'separator' },
      { label: L('Cambia canale…', 'Change channel…', 'Cambiar de canal…'), click: cambiaCanale },
      { label: L('Ricarica', 'Reload', 'Recargar'), accelerator: 'CmdOrCtrl+R', click: () => { if (!inDiretta() && !registrazione.inCorso()) entra(); } },
      { type: 'separator' },
      ...(MAC ? [{ role: 'hide', label: L('Nascondi SocialBot Studio', 'Hide SocialBot Studio', 'Ocultar SocialBot Studio') }, { role: 'hideOthers', label: L('Nascondi altre', 'Hide others', 'Ocultar otros') }, { role: 'unhide', label: L('Mostra tutte', 'Show all', 'Mostrar todo') }, { type: 'separator' }] : []),
      { label: L('Esci', 'Quit', 'Salir'), accelerator: 'CmdOrCtrl+Q', click: esciDavvero } ] },
    { role: 'editMenu', label: L('Modifica', 'Edit', 'Editar') },
    { label: L('Visualizza', 'View', 'Ver'), submenu: [{ role: 'zoomIn', label: L('Ingrandisci', 'Zoom in', 'Acercar') }, { role: 'zoomOut', label: L('Riduci', 'Zoom out', 'Alejar') }, { role: 'resetZoom', label: L('Dimensione normale', 'Actual size', 'Tamaño normal') }, { role: 'togglefullscreen', label: L('Schermo intero', 'Full screen', 'Pantalla completa') }, ...(app.isPackaged ? [] : [{ role: 'toggleDevTools' }])] },
    { label: L('Vai', 'Go', 'Ir'), submenu: [
      ...Object.entries({ studio: 'Studio', stato: L('Stato', 'Status', 'Estado'), regia: L('Regia', 'Control room', 'Realización'), alert: 'Overlay Studio', personalita: L('Il bot', 'The bot', 'El bot'), moduli: L('Comandi', 'Commands', 'Comandos'), monete: L('Monete', 'Coins', 'Monedas'), giochi: L('Giochi', 'Games', 'Juegos'), scudo: L('Scudo', 'Shield', 'Escudo'), pagina: L('Pagina link', 'Link page', 'Página de enlaces'), statistiche: L('Statistiche', 'Stats', 'Estadísticas') }).map(([k, n]) => voce(n, 'vai:' + k)),
      { type: 'separator' }, voce(L('Cerca o fai…', 'Search or do…', 'Busca o haz…'), 'cerca'),
      voce(L('Indietro', 'Back', 'Atrás'), 'storia:-1'), voce(L('Avanti', 'Forward', 'Adelante'), 'storia:1')] },
    { label: L('Pannelli', 'Docks', 'Paneles'), submenu: [...Object.entries(PANNELLI).map(([k, n]) => voce(n, 'dock:' + k)), { type: 'separator' }, voce(L('Rimetti tutto com’era', 'Reset the layout', 'Restablecer la disposición'), 'disposizione')] },
    { label: L('Finestra', 'Window', 'Ventana'), submenu: [{ role: 'minimize', label: L('Riduci a icona', 'Minimize', 'Minimizar') }, ...(MAC ? [{ role: 'zoom', label: L('Ingrandisci', 'Zoom', 'Ampliar') }, { type: 'separator' }, { role: 'front', label: L('Porta tutto in primo piano', 'Bring all to front', 'Traer todo al frente') }] : []), { role: 'close', label: L('Chiudi la finestra', 'Close window', 'Cerrar ventana') }] },
    { label: L('Strumenti', 'Tools', 'Herramientas'), submenu: [voce(L('Scorciatoie…', 'Hotkeys…', 'Atajos…'), 'impostazioni:studio-tasti-box'), voce(L('Registrazione…', 'Recording…', 'Grabación…'), 'impostazioni:studio-reg-box'), voce(L('Destinazioni…', 'Destinations…', 'Destinos…'), 'impostazioni:studio-dest-box'), { type: 'separator' }, { label: L('Apri SocialBot nel browser', 'Open SocialBot in the browser', 'Abrir SocialBot en el navegador'), click: () => fuori(SITO + '/') }] },
    { label: L('Aiuto', 'Help', 'Ayuda'), submenu: [{ label: L('Guida allo Studio', 'Studio guide', 'Guía del Estudio'), click: () => fuori(SITO + '/guide/diretta-dal-sito') }, { label: L('Novità', 'What’s new', 'Novedades'), click: () => fuori(SITO + '/novita') }, { type: 'separator' },
      ...(SISTEMA ? [{ label: L('Cerca aggiornamenti…', 'Check for updates…', 'Buscar actualizaciones…'), click: () => { comanda('impostazioni:studio-foglio-app'); aggiornati('cerca'); } }] : []), { label: 'SocialBot Studio ' + app.getVersion(), enabled: false }] },
  ]));
}

app.on('second-instance', davanti);
app.on('activate', davanti);
app.on('window-all-closed', () => app.quit());
app.on('before-quit', () => { esco = true; });
app.whenReady().then(() => { session.fromPartition('persist:socialbot'); leggi(); creaIPermessi(); creaLAggiornatore(); menu(); apri(); vicino.accendi(); });
