// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// SOCIALBOT STUDIO PER IL COMPUTER (docs/DIRETTA.md, «L'app per il computer»).
// Una finestra con il pannello vero, e un tramite che gira qui: il video va da
// questo computer alle piattaforme senza passare dal server.
import { app, BrowserWindow, Menu, desktopCapturer, dialog, globalShortcut, ipcMain, net, powerSaveBlocker, safeStorage, session, shell } from 'electron';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { hostname, release } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { creaTramite, normalizzaMargine } from './tramite/features/diretta.js';
import { creaUscitaRtmp } from './tramite/features/diretta-rtmp.js';
import { creaDirettaQui } from './diretta-qui.js';
import { abbina, abbinaQui } from './abbina.js';
import { creaRegistrazione } from './registra.js';
import { normalizza as tastiBuoni } from './tramite/web/public/js/studio-tasti.js';

const SITO = (!app.isPackaged && process.env.SB_SITO) || 'https://socialbot.live';
const SISTEMA = { win32: 'windows', darwin: 'macos' }[process.platform] || '';
// Un gioco a tutto schermo copre questa finestra: la regia deve disegnare lo stesso.
app.commandLine.appendSwitch('disable-features', 'CalculateNativeWinOcclusion');
app.commandLine.appendSwitch('disable-renderer-backgrounding');
if (!app.requestSingleInstanceLock()) app.quit();

let finestra = null, gettone = '', diretto = true, cartella = '', con = '', mostra = { cosa: 'collega' }, veglia = 0, scelta = null, inCorso = null, chiudo = false;
const lingua = () => { const l = app.getLocale().slice(0, 2); return ['it', 'en', 'es'].includes(l) ? l : 'en'; };
const L = (it, en, es) => ({ it, es })[lingua()] || en;
const dove = (f) => join(app.getPath('userData'), f);
const pagina = pathToFileURL(join(import.meta.dirname, 'benvenuto.html')).href;
const nostro = (u) => { try { return new URL(u).origin === new URL(SITO).origin; } catch { return false; } };

// ── QUELLO CHE RESTA SUL COMPUTER ────────────────────────────────────────
// Il gettone solo cifrato dal sistema (DPAPI, Portachiavi). Se il sistema non sa
// farlo resta in memoria, e la volta dopo si ricollega.
function leggi() {
  try { const s = JSON.parse(readFileSync(dove('scelte.json'), 'utf8')); diretto = s.diretto !== false; cartella = typeof s.cartella === 'string' ? s.cartella : ''; } catch { /* prima volta */ }
  try { gettone = safeStorage.decryptString(readFileSync(dove('collegamento'))); } catch { gettone = ''; }
}
const ricorda = () => writeFileSync(dove('scelte.json'), JSON.stringify({ diretto, cartella }));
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
  if (x.fase === 'inizio' && !veglia) veglia = powerSaveBlocker.start('prevent-display-sleep');
  if (x.fase === 'fine' && veglia) { powerSaveBlocker.stop(veglia); veglia = 0; }
  const tecnica = { ...x.tecnica, versione: app.getVersion() + (diretto ? ' dritta' : ' dal server'), sistema: `${SISTEMA || process.platform} ${process.getSystemVersion?.() || release()}`, gpu: x.tecnica?.gpu || gpu };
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
  if (cosa === 'mostra') { mkdirSync(cartellaVideo(), { recursive: true }); await shell.openPath(cartellaVideo()); }
  if (['scegli', 'mostra', 'dove'].includes(cosa)) return { cartella: cartellaVideo() };
  return registrazione.chiama(cosa, dato);
}
const comanda = (x) => { if (finestra && !finestra.isDestroyed() && nostro(finestra.webContents.getURL())) finestra.webContents.send('app:comando', x); };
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
const PREFERENZE = { preload: join(import.meta.dirname, 'ponte.cjs'), contextIsolation: true, sandbox: true, nodeIntegration: false, backgroundThrottling: false, partition: 'persist:socialbot' };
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
  if (!gettone) return allaPorta();
  let r;
  try { r = await chiedi('/api/app/versione'); } catch { return daMostrare('rete'); }
  if (r.stato === 401) { tieni(''); await biscotti(); return daMostrare('collega', { errore: 'scollegata' }); }
  if (r.stato !== 200) return daMostrare('rete');
  finestra.loadURL(SITO + '/app/entra', { extraHeaders: `Authorization: Bearer ${gettone}\n` }).catch(() => {});
  versioneNuova(r.dati.versione);
}
// La sessione e' scaduta: si rientra col gettone. Se il sito rimanda subito
// all'ingresso un'altra volta, ci si ferma e lo si dice.
let rientrata = 0;
function rientra() {
  const adesso = Date.now(), troppo = adesso - rientrata < 10_000;
  rientrata = adesso;
  if (troppo) daMostrare('rete'); else entra();
}
let dettaVersione = false;
async function versioneNuova(v) {
  const n = (x) => String(x || '0').split('.').reduce((t, p) => t * 1000 + (Number(p) || 0), 0);
  if (dettaVersione || n(v) <= n(app.getVersion())) return;
  dettaVersione = true;
  const { response } = await dialog.showMessageBox(finestra, { message: L(`È pronta la versione ${v}`, `Version ${v} is ready`, `Ya está la versión ${v}`), detail: L('La scarichi dal sito e la installi sopra questa: il canale resta collegato.', 'Download it from the site and install it over this one: your channel stays linked.', 'Descárgala del sitio e instálala encima de esta: el canal sigue vinculado.'), buttons: [L('Scarica', 'Download', 'Descargar'), L('Dopo', 'Later', 'Luego')], cancelId: 1 });
  if (response === 0) fuori(`${SITO}/app/scarica/${SISTEMA}`);
}

async function collega(come = con) {
  con = come;
  inCorso?.annulla();
  const mio = inCorso = abbina({ sito: SITO, nome: hostname().slice(0, 40), sistema: SISTEMA, con, apri: fuori, manda: (u, o) => net.fetch(u, { ...o, credentials: 'omit' }), L });
  daMostrare('attesa');
  try { const d = await mio.esito; if (mio !== inCorso) return; inCorso = null; tieni(d.gettone); finestra.show(); finestra.focus(); await entra(); }
  catch (e) { if (mio === inCorso) daMostrare('collega', { errore: e.codice || 'rete' }); }
}

// Lo schermo o la finestra da mandare in onda. Su Windows anche l'audio del computer.
function chiediFonte(req, rispondi) {
  if (!nostro(req.securityOrigin)) return rispondi({});
  desktopCapturer.getSources({ types: ['screen', 'window'], thumbnailSize: { width: 320, height: 180 } }).then((fonti) => {
    const w = new BrowserWindow({ parent: finestra, modal: true, width: 900, height: 640, autoHideMenuBar: true, title: L('Cosa mostri?', 'What do you want to show?', '¿Qué quieres mostrar?'), webPreferences: { ...PREFERENZE, partition: undefined } });
    let detto = false;
    const di = (id) => { if (detto) return; detto = true; scelta = null; const f = fonti.find((x) => x.id === id); try { rispondi(f ? { video: f, ...(req.audioRequested && process.platform === 'win32' ? { audio: 'loopback' } : {}) } : {}); } catch { /* la pagina riceve un no */ } if (!w.isDestroyed()) w.close(); };
    scelta = { w, di, fonti: fonti.map((f) => ({ id: f.id, nome: f.name, foto: f.thumbnail.toDataURL() })) };
    w.on('closed', () => di(''));
    w.loadURL(pagina);
  }).catch(() => { try { rispondi({}); } catch { /* gia' risposto */ } });
}

function apri() {
  finestra = new BrowserWindow({ width: 1440, height: 900, minWidth: 900, minHeight: 600, backgroundColor: '#17181c', title: 'SocialBot Studio', webPreferences: PREFERENZE });
  const s = finestra.webContents.session, PERMESSI = new Set(['media', 'display-capture', 'fullscreen', 'notifications', 'screen-wake-lock', 'speaker-selection', 'persistent-storage', 'clipboard-sanitized-write', 'local-fonts']);
  s.setPermissionRequestHandler((wc, cosa, ok, d) => ok(nostro(d.requestingUrl || wc.getURL()) && PERMESSI.has(cosa)));
  s.setPermissionCheckHandler((wc, cosa, origine) => nostro(origine) && PERMESSI.has(cosa));
  s.setDisplayMediaRequestHandler(chiediFonte, { useSystemPicker: process.platform === 'darwin' });
  app.on('web-contents-created', (_e, wc) => recinto(wc));
  recinto(finestra.webContents);
  finestra.webContents.on('render-process-gone', () => { if (!chiudo) setTimeout(entra, 500); });
  finestra.webContents.on('did-fail-load', (_e, codice, _d, url, principale) => { if (principale && codice !== -3 && nostro(url)) daMostrare('rete'); });
  finestra.on('close', (e) => {
    if (chiudo) return;
    if (!inDiretta()) { if (registrazione.inCorso()) { e.preventDefault(); esci(); } return; }
    e.preventDefault();
    const r = dialog.showMessageBoxSync(finestra, { type: 'warning', message: L('Sei in diretta. Chiudo tutto?', 'You are live. Close everything?', 'Estás en directo. ¿Cierro todo?'), detail: L('Chiudendo l’app la diretta finisce su tutte le piattaforme.', 'Closing the app ends the stream on every platform.', 'Al cerrar la app el directo termina en todas las plataformas.'), buttons: [L('Resta in diretta', 'Stay live', 'Seguir en directo'), L('Chiudi e finisci', 'Close and end', 'Cerrar y terminar')], defaultId: 0, cancelId: 0 });
    if (r === 1) esci();
  });
  finestra.on('closed', () => { finestra = null; app.quit(); });
  entra();
}
// Qui dentro gira solo il nostro sito. Gli accessi a Twitch, Kick e Google si
// fanno nel browser vero, dove sono gia' aperti; su un Mac anche la passkey, che
// il Portachiavi da' solo alle app firmate.
const DAL_BROWSER = /^\/accedi\/(kick|youtube|discord|passkey)$/;
function recinto(wc) {
  if (wc.recintata) return;
  wc.recintata = true;
  const via = (e, u) => {
    if (u.startsWith(pagina)) return;
    if (nostro(u)) {
      const p = new URL(u).pathname;
      if (p === '/auth/logout') { e.preventDefault(); cambiaCanale(); return; }
      if (gettone) {
        if (p.startsWith('/auth/')) { e.preventDefault(); fuori(u); }
        if (/^\/(ingresso|seconda-prova)$/.test(p)) { e.preventDefault(); rientra(); }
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
    if (url === 'about:blank' || (nostro(url) && /#studio$/.test(url))) return { action: 'allow', overrideBrowserWindowOptions: { autoHideMenuBar: true, webPreferences: PREFERENZE } };
    fuori(url);
    return { action: 'deny' };
  });
}
async function esci() {
  chiudo = true;
  globalShortcut.unregisterAll();
  await registrazione.chiudi().catch(() => {});
  const ultima = raccontando ? racconta({ ...raccontando, fase: 'fine', motivo: 'app-chiusa' }) : null;
  qui.chiudiTutto();
  await Promise.race([Promise.all([ultima, new Promise((ok) => setTimeout(ok, 700))]), new Promise((ok) => setTimeout(ok, 3000))]);
  app.exit(0);
}

// ── LA PORTA DELLA PAGINA ────────────────────────────────────────────────
const daPannello = (e) => !!e.senderFrame && e.senderFrame === e.sender.mainFrame && nostro(e.senderFrame.url);
const daNoi = (e) => !!e.senderFrame && e.senderFrame.url.startsWith(pagina);
ipcMain.on('app:chi', (e) => { e.returnValue = daPannello(e) ? { pannello: true, versione: app.getVersion(), diretto } : { pannello: false, lingua: lingua() }; });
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
ipcMain.handle('app:misure', (e) => (daPannello(e) ? misure() : null));
ipcMain.handle('app:benvenuto', (e, cosa, dato) => {
  if (!daNoi(e)) return;
  if (scelta && e.sender === scelta.w.webContents) { if (cosa === 'pronta') e.sender.send('app:mostra', { cosa: 'scegli', fonti: scelta.fonti }); if (cosa === 'scelto') scelta.di(String(dato || '')); return; }
  if (cosa === 'pronta') e.sender.send('app:mostra', mostra);
  if (cosa === 'collega') collega();
  if (cosa === 'riprova') entra();
  if (cosa === 'entra') { inCorso?.annulla(); inCorso = null; allaPorta(); }
  if (cosa === 'altro-conto') cambiaCanale();
  if (cosa === 'modulo') fuori(SITO + '/#studio');
});

function menu() {
  const voce = (label, x, accelerator) => ({ label, accelerator, click: () => comanda(x) });
  const PANNELLI = { scene: L('Scene', 'Scenes', 'Escenas'), fonti: L('Fonti', 'Sources', 'Fuentes'), mixer: L('Mixer audio', 'Audio mixer', 'Mezclador de audio'), trans: L('Transizioni', 'Transitions', 'Transiciones'), ctrl: L('Controlli', 'Controls', 'Controles'), prop: L('Proprietà', 'Properties', 'Propiedades'), chat: 'Chat', remoti: L('Dispositivi', 'Devices', 'Dispositivos') };
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: process.platform === 'darwin' ? 'SocialBot Studio' : 'File', submenu: [
      { label: L('Apri le registrazioni', 'Show recordings', 'Ver las grabaciones'), click: () => registra('mostra') },
      voce(L('Impostazioni…', 'Settings…', 'Ajustes…'), 'impostazioni', 'CmdOrCtrl+,'),
      { type: 'separator' },
      { label: L('Cambia canale…', 'Change channel…', 'Cambiar de canal…'), click: cambiaCanale },
      { label: L('Ricarica', 'Reload', 'Recargar'), accelerator: 'CmdOrCtrl+R', click: () => { if (!inDiretta() && !registrazione.inCorso()) entra(); } },
      { type: 'separator' }, { label: L('Esci', 'Quit', 'Salir'), accelerator: 'CmdOrCtrl+Q', click: () => finestra?.close() } ] },
    { role: 'editMenu', label: L('Modifica', 'Edit', 'Editar') },
    { label: L('Visualizza', 'View', 'Ver'), submenu: [{ role: 'zoomIn', label: L('Ingrandisci', 'Zoom in', 'Acercar') }, { role: 'zoomOut', label: L('Riduci', 'Zoom out', 'Alejar') }, { role: 'resetZoom', label: L('Dimensione normale', 'Actual size', 'Tamaño normal') }, { role: 'togglefullscreen', label: L('Schermo intero', 'Full screen', 'Pantalla completa') }, ...(app.isPackaged ? [] : [{ role: 'toggleDevTools' }])] },
    { label: L('Pannelli', 'Docks', 'Paneles'), submenu: [...Object.entries(PANNELLI).map(([k, n]) => voce(n, 'dock:' + k)), { type: 'separator' }, voce(L('Rimetti tutto com’era', 'Reset the layout', 'Restablecer la disposición'), 'disposizione')] },
    { label: L('Strumenti', 'Tools', 'Herramientas'), submenu: [voce(L('Scorciatoie…', 'Hotkeys…', 'Atajos…'), 'impostazioni:studio-tasti-box'), voce(L('Registrazione…', 'Recording…', 'Grabación…'), 'impostazioni:studio-reg-box'), voce(L('Destinazioni…', 'Destinations…', 'Destinos…'), 'impostazioni:studio-dest-box'), { type: 'separator' }, { label: L('Apri SocialBot nel browser', 'Open SocialBot in the browser', 'Abrir SocialBot en el navegador'), click: () => fuori(SITO + '/') }] },
    { label: L('Aiuto', 'Help', 'Ayuda'), submenu: [{ label: L('Guida allo Studio', 'Studio guide', 'Guía del Estudio'), click: () => fuori(SITO + '/guide/diretta-dal-sito') }, { label: L('Novità', 'What’s new', 'Novedades'), click: () => fuori(SITO + '/novita') }, { type: 'separator' }, { label: 'SocialBot Studio ' + app.getVersion(), enabled: false }] },
  ]));
}

app.on('second-instance', () => { if (finestra) { if (finestra.isMinimized()) finestra.restore(); finestra.focus(); } });
app.on('window-all-closed', () => app.quit());
app.whenReady().then(() => { session.fromPartition('persist:socialbot'); leggi(); menu(); apri(); });
