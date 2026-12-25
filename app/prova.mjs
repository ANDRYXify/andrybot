// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PROVA DELL'APP VERA, dove deve girare: apre SocialBot Studio, la abbina a un
// sito finto, va in diretta con la scheda video e l'audio di questo computer
// verso due piattaforme finte, e guarda che i pacchetti arrivino. Le chiavi non
// devono mai comparire nella pagina.
//
//   node app/prova.mjs [percorso dell'app gia' impacchettata]
import { spawn, spawnSync } from 'node:child_process';
import http from 'node:http';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { piattaforma } from '../test/aiuto-rtmp.mjs';

const QUI = dirname(fileURLToPath(import.meta.url)), PUB = join(QUI, '../src/web/public');
const chiedi = createRequire(import.meta.url);
let gioca; try { gioca = chiedi('playwright-core'); } catch { gioca = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const IMPACCHETTATA = process.argv[2] || '', ELECTRON = IMPACCHETTATA || process.env.ELECTRON || chiedi('electron');
const dormi = (ms) => new Promise((ok) => setTimeout(ok, ms));
let ultimo = 'l\'avvio';
const passo = (x) => { ultimo = x; console.log('  ✓ ' + x); };

// ── il sito finto: la beta, e una pagina che usa il codificatore vero ────
const GETTONE = 'canale.id.' + crypto.randomBytes(24).toString('base64url'), CHIAVI = ['live_segreta_uno', 'live_segreta_due'];
const storia = [];
let porte = [], sfida = '', beta = false, nuova = false;
const PACCO = crypto.randomBytes(2_000_000);
const PANNELLO = '/?finestra=studio#studio';
// Un overlay che si riconosce dai punti: rosso in alto a sinistra, blu in basso a
// destra, verde a meta' trasparenza al centro, che dopo un po' diventa giallo.
const OVERLAY = '<!doctype html><meta charset="utf-8"><style>html,body{margin:0;height:100%;overflow:hidden;background:transparent}div{position:absolute;width:20vw;height:20vh}</style><div style="left:0;top:0;background:#f00"></div><div style="right:0;bottom:0;background:#00f"></div><div id="c" style="left:40vw;top:40vh;background:rgba(0,255,0,.5)"></div><script>setTimeout(() => { c.style.background = "#ff0"; }, 2500)</script>';
const PAGINA = '<!doctype html><meta charset="utf-8"><title>pannello</title><canvas width="640" height="360"></canvas>';
const sito = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), json = (x, stato = 200) => { res.writeHead(stato, { 'content-type': 'application/json' }); res.end(JSON.stringify(x)); };
  const mio = req.headers.authorization === 'Bearer ' + GETTONE;
  let corpo = '';
  req.on('data', (d) => { corpo += d; });
  req.on('end', () => {
    const b = corpo ? JSON.parse(corpo) : {};
    if (u.pathname === '/api/app/scambia') return b.codice === 'codice-buono' && crypto.createHash('sha256').update(b.verificatore).digest('base64url') === sfida ? json({ canale: 'canale', gettone: GETTONE }) : json({ codice: 'codice' }, 403);
    if (u.pathname === '/api/app/versione') return mio ? json(nuova ? { versione: '99.0.0', pacchetto: { url: SITO + '/pacchetto', sha256: crypto.createHash('sha256').update(PACCO).digest('hex'), peso: PACCO.length } } : { versione: '' }) : json({ codice: 'gettone' }, 401);
    if (u.pathname === '/pacchetto') { res.writeHead(200); return res.end(PACCO); }
    if (u.pathname === '/app/entra') { if (!mio) return json({}, 401); res.writeHead(302, { location: PANNELLO, 'set-cookie': 'sessione=si; HttpOnly; SameSite=Lax' }); return res.end(); }
    // la pagina d'accesso: chi mette la password e' dentro, coi cookie, e va a casa
    if (u.pathname === '/ingresso') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end('<!doctype html><meta charset="utf-8"><title>ingresso</title><button id="mail">Entra</button><a id="twitch" href="/entra">Twitch</a><script>document.getElementById("mail").onclick=async()=>{await fetch("/finto/password",{method:"POST"});location.href="/"}</script>'); }
    if (u.pathname === '/finto/password') { res.writeHead(200, { 'content-type': 'application/json', 'set-cookie': 'sessione=si; HttpOnly; SameSite=Lax; Path=/' }); return res.end('{}'); }
    if (u.pathname === '/api/app/autorizza') { if (!/sessione=si/.test(req.headers.cookie || '')) return json({ codice: 'sessione' }, 401); if (!beta) return json({ codice: 'iscrizione' }, 403); sfida = b.sfida; return json({ codice: 'codice-buono' }); }
    if (u.pathname === '/api/app/chiavi') return mio ? json({ destinazioni: porte.map((p, i) => ({ id: i ? 'd1' : 'twitch', nome: 'D' + i, url: `rtmp://127.0.0.1:${p}/live/${CHIAVI[i]}` })), chiuse: [] }) : json({}, 401);
    if (u.pathname === '/api/app/diretta') { if (mio) storia.push(b); return json({ ok: true }); }
    if (u.pathname === '/overlay/canale') { res.writeHead(u.searchParams.get('key') === 'k' ? 200 : 500, { 'content-type': 'text/html' }); return res.end(OVERLAY); }
    if (u.pathname.startsWith('/js/')) { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(readFileSync(join(PUB, u.pathname))); }
    res.writeHead(200, { 'content-type': 'text/html' }); res.end(PAGINA);
  });
});
await new Promise((ok) => sito.listen(0, '127.0.0.1', ok));
const SITO = `http://127.0.0.1:${sito.address().port}`;
const uno = await piattaforma(), due = await piattaforma();
porte = [uno.porta, due.porta];

const casa = mkdtempSync(join(tmpdir(), 'app-prova-'));
// Sul Mac la scheda simulata non c'e': l'overlay si prova con quella della macchina.
const SCHEDA = process.platform === 'darwin' ? [] : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];
// CIFRATA=1: su Linux si fa come se il sistema avesse un posto cifrato, cioe' il
// percorso di Mac e Windows, che qui altrimenti non si proverebbe mai.
const cifra = process.env.CIFRATA ? join(casa, 'cifra.cjs') : '';
if (cifra) writeFileSync(cifra, "const { app, safeStorage, BrowserWindow } = require('electron'); app.whenReady().then(() => safeStorage.setUsePlainTextEncryption(true)); const apre = safeStorage.decryptString.bind(safeStorage); safeStorage.decryptString = (b) => { globalThis.davantiAllaChiave = BrowserWindow.getAllWindows().some((w) => w.isVisible() && w.webContents.getURL().startsWith('file:')); return apre(b); };");
const apri = (altri = []) => gioca._electron.launch({ executablePath: ELECTRON, args: [...(cifra ? ['-r', cifra, '--password-store=basic'] : []), ...(IMPACCHETTATA ? [] : [QUI]), ...altri, ...(process.platform === 'linux' ? ['--no-sandbox'] : []), '--user-data-dir=' + casa], env: { ...process.env, SB_SITO: SITO } });
let app = await apri(), codice = 1;
// Una finestra del sistema che aspetta una risposta terrebbe fermo tutto: si
// dice dov'eravamo e si chiude.
setTimeout(() => { console.error(`\n  ✗ ferma da troppo, dopo «${ultimo}»`); try { app.process().kill('SIGKILL'); } catch { /* gia' chiusa */ } process.exit(1); }, 5 * 60_000).unref();
try {
  await app.evaluate(({ shell }) => { globalThis.aperti = []; shell.openExternal = async (u) => { globalThis.aperti.push(u); }; });
  let f = await app.firstWindow();
  await f.waitForURL((u) => u.href === SITO + '/ingresso' || u.protocol === 'file:', { timeout: 15_000 });
  if (f.url().startsWith('file:')) {
    await f.waitForSelector('ul.permessi li');
    console.log('  · permessi: ' + (await f.locator('ul.permessi li').evaluateAll((x) => x.map((y) => y.querySelector('strong').textContent + ' ' + y.className))).join(', '));
    await f.locator('main > button').last().click();
    await f.waitForURL(SITO + '/ingresso', { timeout: 15_000 });
    passo('al primo avvio chiede i permessi del computer, e si può dire più tardi');
  }
  passo('senza canale apre la pagina d\'accesso, qui dentro');

  await f.click('#mail');
  await f.waitForSelector('button.primo');
  assert.match(await f.textContent('h1'), /beta/i);
  assert.equal(await f.evaluate(() => typeof window.socialbotApp), 'undefined');
  beta = true;
  await f.click('button:not(.primo)');
  await f.waitForSelector('#mail');
  await f.click('#mail');
  await f.waitForURL(SITO + PANNELLO, { timeout: 15_000 });
  assert.deepEqual(await app.evaluate(() => globalThis.aperti), []);
  passo('chi entra con mail e password è collegato senza passare dal browser; chi non è nella beta lo legge');

  await f.evaluate(() => { location.href = '/auth/logout'; });
  await f.waitForSelector('#twitch');
  await f.click('#twitch');
  let via;
  for (let i = 0; i < 50 && !via; i++) { await dormi(100); via = (await app.evaluate(() => globalThis.aperti))[0]; }
  assert.equal(new URL(via).searchParams.get('con'), 'twitch');
  const q = new URL(via).searchParams;
  sfida = q.get('sfida');
  assert.equal((await fetch(`http://127.0.0.1:${q.get('porta')}/?stato=storto&codice=x`)).status, 404);
  assert.equal((await fetch(`http://127.0.0.1:${q.get('porta')}/?${new URLSearchParams({ stato: q.get('stato'), codice: 'codice-buono' })}`)).status, 200);
  await f.waitForURL(SITO + PANNELLO, { timeout: 15_000 });
  passo('uscire cambia canale; con Twitch il codice del browser la abbina, ed entra nel pannello');

  const cartella = mkdtempSync(join(tmpdir(), 'app-video-'));
  await app.evaluate(({ app: a }, d) => a.setPath('videos', d), cartella);
  const reg = await f.evaluate(async () => {
    const A = window.socialbotApp, comandi = []; A.comando((x) => comandi.push(x)); window.comandi = comandi;
    const giu = await A.registra('apri', '../fuori.exe'), su = await A.registra('apri', 'webm');
    for (const n of [1, 2, 3]) await A.registra('pezzo', new Uint8Array(1000).fill(n));
    return { giu, su, chiuso: await A.registra('chiudi'), dopo: await A.registra('pezzo', new Uint8Array(1)), misure: await A.misure(), tasti: await A.tasti({ mic: 'Ctrl+Shift+F9', trans: 'Ctrl+C', altro: 'F3' }) };
  });
  assert.equal(reg.giu.ok, false); assert.equal(reg.dopo.ok, false); assert.ok(reg.misure.libero > 0 && reg.misure.cpu >= 0, JSON.stringify(reg.misure));
  assert.equal(statSync(join(cartella, 'SocialBot Studio', reg.su.nome)).size, 3000);
  assert.deepEqual(readdirSync(join(cartella, 'SocialBot Studio')), [reg.su.nome]);
  passo('la registrazione scrive solo nella sua cartella, col nome che decide l\'app');
  assert.deepEqual(await app.evaluate(({ globalShortcut }) => [globalShortcut.isRegistered('Control+Shift+F9'), globalShortcut.isRegistered('Control+C'), globalShortcut.isRegistered('F3')]), [!reg.tasti.includes('mic'), false, false]);
  await app.evaluate(({ Menu }) => { const v = Menu.getApplicationMenu().items.flatMap((x) => x.submenu?.items || []); v.find((x) => x.accelerator === 'CmdOrCtrl+,').click(); });
  await dormi(200);
  assert.deepEqual(await f.evaluate(() => window.comandi), ['impostazioni']);
  rmSync(cartella, { recursive: true, force: true });
  passo('i tasti globali sono solo quelli permessi, e il menu comanda la pagina');

  // L'audio di una sola applicazione, e la cattura senza premere niente.
  let finta = null;
  if (process.platform === 'win32') finta = spawn('notepad.exe', { detached: true, stdio: 'ignore' });
  if (process.platform === 'darwin') spawn('open', ['-g', '-a', 'TextEdit'], { stdio: 'ignore' });
  // La prima volta che si prende l'audio del computer un Mac chiede il permesso,
  // e ferma tutto l'audio finche' qualcuno risponde: qui non c'e' nessuno.
  const SENZA_AUDIO = process.platform === 'darwin';
  const cattura = await f.evaluate(async (senzaAudio) => {
    const A = window.socialbotApp;
    // il programma appena aperto ci mette il suo tempo a comparire
    let chi = await A.audio('elenco');
    for (let i = 0; i < 20 && A.sa.includes('audio-app') && !chi.app.some((x) => /notepad|blocco note|textedit/i.test(x.nome + x.chiave)); i++) { await new Promise((ok) => setTimeout(ok, 1000)); chi = await A.audio('elenco'); }
    const prova = async () => { try { const s = await Promise.race([navigator.mediaDevices.getDisplayMedia({ video: true, audio: senzaAudio ? false : { restrictOwnAudio: true } }), new Promise((_, no) => setTimeout(() => no(new Error('nessuna risposta')), 20_000))]); await new Promise((ok) => setTimeout(ok, 400)); const t = s.getAudioTracks()[0], r = [s.getVideoTracks().length, t?.readyState || 'niente audio']; s.getTracks().forEach((x) => x.stop()); return r; } catch (e) { return [e.name, e.message]; } };
    // Aspetta che il gesto di prima sia scaduto: all'avvio non ce n'e' nessuno.
    for (let i = 0; i < 80 && navigator.userActivation.isActive; i++) await new Promise((ok) => setTimeout(ok, 100));
    const riaperto = await A.schermo('riapri', { tipo: 'schermo', id: '', nome: '' });
    return { sa: A.sa, chi, riaperto: riaperto.ok ? [navigator.userActivation.isActive, ...await prova()] : riaperto.motivo, chiusa: await A.audio('prendi', 'non.esiste'), storto: await A.audio('prendi', '123:456'), computer: !senzaAudio && (await A.audio('prendi', 'computer')).ok && await prova(), schermo: await A.schermo('riapri', { tipo: 'finestra', id: 'x', nome: 'Una finestra che non c\'è' }) };
  }, SENZA_AUDIO);
  console.log(`  · audio del computer: ${JSON.stringify(cattura.computer)}; applicazioni: ${cattura.chi.app.map((x) => x.nome).join(', ') || 'nessuna'}`);
  assert.ok(cattura.sa.includes('vod') && cattura.sa.includes('schermo'), JSON.stringify(cattura.sa));
  assert.deepEqual([cattura.chiusa.ok, cattura.storto.ok, cattura.schermo.ok], [false, false, false]);
  if (cattura.sa.includes('audio-app')) assert.ok(cattura.chi.app.some((x) => /notepad|blocco note|textedit/i.test(x.nome + x.chiave)), 'l\'applicazione aperta non è nell\'elenco: ' + JSON.stringify(cattura.chi) + (process.platform === 'darwin' ? '\n' + spawnSync('/usr/bin/lsappinfo', ['list'], { encoding: 'utf8', timeout: 8000 }).stdout?.slice(0, 3000) : ''));
  console.log(`  · schermo riaperto da solo: ${JSON.stringify(cattura.riaperto)}`);
  if (process.platform !== 'darwin') assert.deepEqual(cattura.riaperto.slice(0, 2), [false, 1], 'lo schermo dell\'altra volta non si riapre da solo');
  if (cattura.chi.computer && !SENZA_AUDIO) assert.equal(cattura.computer[0], 1, 'la cattura non parte senza un gesto: ' + JSON.stringify(cattura.computer));
  // Senza una risposta pronta si sceglie: la pagina sa poi che cosa, una volta.
  if (process.platform !== 'darwin') {
    const arriva = app.waitForEvent('window');
    const scelto = f.evaluate(async () => { const s = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true }), A = window.socialbotApp, r = { video: s.getVideoTracks().length, quale: await A.schermo('ultimo'), dopo: await A.schermo('ultimo') }; s.getTracks().forEach((x) => x.stop()); return r; });
    const w = await arriva;
    await w.waitForSelector('.griglia button');
    // la finestra si chiude con la scelta: il gesto parte dopo che la chiamata è tornata
    await w.evaluate(() => { setTimeout(() => document.querySelector('.griglia button').click(), 0); });
    const r = await scelto;
    assert.equal(r.video, 1); assert.ok(['schermo', 'finestra'].includes(r.quale?.tipo), JSON.stringify(r)); assert.equal(r.dopo, null);
    passo('mostrare lo schermo: si sceglie da una finestra, e la pagina sa che cosa');
  }
  finta?.kill();
  passo('trova le applicazioni aperte e cattura senza chiedere due volte');

  const pagina = () => f.evaluate(async () => {
    const A = window.socialbotApp, D = await import('/js/diretta-codifica.js');
    const sup = await D.supporto({ larghezza: 640, altezza: 360, fps: 30, kbps: 1500 });
    const manda = async (u, o = {}) => { const r = await A.diretta(u, o.body ?? null); return { ok: r.stato < 400, status: r.stato, json: async () => r.dati }; };
    const tela = document.querySelector('canvas'), c = tela.getContext('2d');
    let n = 0; const giro = setInterval(() => { c.fillStyle = `hsl(${n++ % 360} 80% 50%)`; c.fillRect(0, 0, 640, 360); }, 33);
    const ac = new AudioContext({ sampleRate: 48000 }); await ac.resume();
    const o = ac.createOscillator(), v = ac.createGain(); v.gain.value = .05; o.connect(v); o.start();
    let finita = null;
    const sped = D.creaSpedizione({ fetch: manda, quandoFinisce: (x) => { finita = x; } });
    const cod = await D.creaCodifica({ supporto: sup, canvas: tela, contestoAudio: ac, nodoAudio: v, nodoVod: v, fps: 30, kbps: 1500, riserva: tela, spedizione: sped });
    const detto = { audio: cod.config.audio.codec, scheda: sup.video.hardware, diretto: A.diretto() };
    const avvia = (audio) => A.diretta('/api/diretta/avvio', JSON.stringify({ formato: 'o', destinazioni: ['twitch', 'd1'], video: cod.config.video, audio, kbps: 1500, margine: 1, vod: true }));
    let r = await avvia(cod.config.audio);
    // Electron su Linux non ha l'AAC: si vede che lo dice, poi si passano gli
    // stessi pacchetti con un'etichetta AAC, che alla piattaforma finta basta.
    if (r.dati.motivo === 'audio') { detto.senzaAac = true; r = await avvia({ codec: 'aac', config: 'EZA=', frequenza: 48000, canali: 2 }); }
    if (r.stato !== 200) { clearInterval(giro); await cod.ferma(); sped.ferma(); return { ...detto, avvio: r }; }
    sped.usaTurno(r.dati.turno);
    const riserva = (await manda('/api/diretta/riserva?f=o&t=' + r.dati.turno, { body: cod.riserva })).status;
    await A.racconta({ id: '0123456789abcdef', fase: 'inizio', tecnica: { kbps: 1500 } });
    await cod.parti();
    await new Promise((ok) => setTimeout(ok, 6000));
    const stato = (await A.diretta('/api/diretta/stato?f=o')).dati, cambia = await A.usaDiretto(false);
    await cod.ferma(); await sped.ferma(); clearInterval(giro);
    await A.diretta('/api/diretta/fine', JSON.stringify({ formato: 'o', turno: r.dati.turno }));
    await A.racconta({ id: '0123456789abcdef', fase: 'fine', motivo: 'fermata', tecnica: {} });
    return { ...detto, avvio: r, riserva, stato, cambia, finita, storto: (await A.diretta('/api/streamer/me')).stato };
  });
  const e = await pagina();
  console.log(`  · ${process.platform} ${process.arch}: audio ${e.audio}, video ${e.scheda ? 'con la scheda video' : 'col processore'}`);
  assert.equal(e.diretto, true);
  assert.ok(!CHIAVI.some((k) => JSON.stringify(e).includes(k)), 'una chiave è arrivata alla pagina');
  if (e.senzaAac) { assert.equal(process.platform, 'linux', 'qui l\'AAC ci deve essere'); passo('senza AAC lo dice, e consiglia di passare dal server'); }
  assert.equal(e.avvio.stato, 200, JSON.stringify(e.avvio));
  assert.equal(e.riserva, 200);
  assert.equal(e.finita, null);
  assert.deepEqual(e.stato.stati.map((x) => x.ok), [true, true]);
  for (const [i, x] of [uno, due].entries()) {
    assert.equal(x.p.chiave, CHIAVI[i]);
    assert.ok(x.p.video > 60 && x.p.audio > 100 && x.p.intestazioni === 2 && x.p.prese === 1, JSON.stringify(x.p));
  }
  assert.equal(e.avvio.dati.vod, true);
  assert.ok(uno.p.vod > 100 && uno.p.traccia?.codec === 'mp4a' && uno.p.traccia.numero === 1, 'manca la traccia del VOD: ' + JSON.stringify(uno.p));
  assert.equal(due.p.vod, 0, 'la traccia del VOD è arrivata a chi non la capisce');
  passo('la traccia del VOD va a Twitch, e solo a Twitch');
  passo(`sei secondi in onda su due piattaforme: ${uno.p.video} fotogrammi e ${uno.p.audio} pezzi d'audio ciascuna, senza cadute`);
  assert.equal(e.cambia, true);
  passo('in onda non si cambia strada');
  const saluti = () => [uno, due].map((x) => x.p.chiuse), saluto = (i) => `chiave:${CHIAVI[i]} flusso:1`;
  for (let i = 0; i < 50 && !saluti().every((x) => x.length); i++) await dormi(100);
  assert.deepEqual(saluti(), [[saluto(0)], [saluto(1)]], 'una piattaforma non ha sentito la fine');
  passo('fermata la diretta, le piattaforme sentono che è finita');
  assert.equal(e.storto, 404);
  assert.deepEqual(storia.map((x) => x.fase), ['inizio', 'fine']);
  passo('la diretta racconta quando comincia e quando finisce');
  passo('le chiavi di trasmissione non passano dalla pagina');

  await f.evaluate(() => { const a = document.createElement('a'); a.href = 'https://example.com/'; document.body.append(a); a.click(); });
  await dormi(500);
  assert.equal(f.url(), SITO + PANNELLO);
  assert.ok((await app.evaluate(() => globalThis.aperti)).includes('https://example.com/'));
  passo('un altro sito si apre nel browser, non qui dentro');

  await f.evaluate(() => { location.href = '/guide'; });
  await dormi(500);
  assert.equal(f.url(), SITO + PANNELLO);
  assert.ok((await app.evaluate(() => globalThis.aperti)).includes(SITO + '/guide'));
  passo('le guide e le altre pagine del sito si aprono nel browser');

  await f.evaluate(() => { window.detti = []; window.socialbotApp.comando((c) => window.detti.push(c)); });
  const quante = await app.evaluate(({ Menu }) => { const v = Menu.getApplicationMenu().items.find((m) => ['Vai', 'Go', 'Ir'].includes(m.label)).submenu.items.filter((x) => x.type === 'normal'); v.forEach((x) => x.click()); return v.length; });
  await dormi(300);
  const detti = await f.evaluate(() => window.detti);
  assert.equal(detti.length, quante); assert.ok(detti.includes('vai:studio') && detti.includes('cerca') && detti.includes('storia:-1'), detti.join());
  passo('dal menù «Vai» si arriva alle sezioni');

  // La cornice, lo stato sull'icona, e la finestra che si chiude senza chiudere l'app.
  const vista = () => app.evaluate(({ BrowserWindow }) => { const w = BrowserWindow.getAllWindows().find((x) => /finestra=studio/.test(x.webContents.getURL())); return { visibile: w?.isVisible(), titolo: w?.getTitle() }; });
  const chiudiFinestra = () => app.evaluate(({ BrowserWindow }) => { BrowserWindow.getAllWindows().find((x) => /finestra=studio/.test(x.webContents.getURL())).close(); });
  assert.equal(await f.evaluate(() => window.socialbotApp.cornice), process.platform === 'darwin' ? 'mac' : 'win');
  await f.evaluate(() => window.socialbotApp.vivo({ live: '1:02:03', rec: '', mic: true, fondo: 'rgb(20, 20, 30)', testo: 'url(x)' }));
  await dormi(200);
  assert.match((await vista()).titolo, /^● .* 1:02:03$/);
  await f.evaluate(() => window.socialbotApp.vivo({ live: '<b>', rec: '', mic: false }));
  await dormi(200);
  assert.equal((await vista()).titolo, 'SocialBot Studio');
  const ab = await f.evaluate(() => window.socialbotApp.abitudini({ resta: true, avvio: 'x', altro: 1 }));
  assert.deepEqual([ab.resta, ab.icona, ab.avvio, 'altro' in ab], [true, true, false, false], JSON.stringify(ab));
  await chiudiFinestra(); await dormi(400);
  assert.equal((await vista()).visibile, false, 'la finestra è ancora lì');
  const giri = await f.evaluate(() => new Promise((ok) => { let n = 0; const g = () => { n++; requestAnimationFrame(g); }; g(); setTimeout(() => ok([n, document.visibilityState]), 1000); }));
  assert.ok(giri[0] > 10 && giri[1] === 'visible', `nascosta si ferma: ${giri}`);
  await app.evaluate(({ app: a }) => { a.emit('second-instance'); }); await dormi(300);
  assert.equal((await vista()).visibile, true, 'riaprendola non torna');
  passo('la X nasconde e l\'app continua a disegnare; il titolo dice se sei in diretta, e accetta solo un tempo');

  // Chiudere l'app in diretta, con una piattaforma lenta a chiudere la sua parte.
  uno.p.chiudeDopo = 1500;
  const seconda = await f.evaluate(() => window.socialbotApp.diretta('/api/diretta/avvio', JSON.stringify({ formato: 'o', destinazioni: ['twitch', 'd1'], kbps: 1500, margine: 1, video: { codec: 'avc1', config: 'AU0AHw==', larghezza: 640, altezza: 360, fps: 30 }, audio: { codec: 'aac', config: 'EZA=', frequenza: 48000, canali: 2 } })));
  assert.equal(seconda.stato, 200, JSON.stringify(seconda));
  for (let i = 0; i < 50 && uno.p.prese + due.p.prese < 4; i++) await dormi(100);
  await app.evaluate(({ dialog }) => { dialog.showMessageBoxSync = () => 1; });
  const primaVia = uno.p.prese; await chiudiFinestra(); await dormi(300);
  assert.equal((await vista()).visibile, false); assert.ok(uno.p.prese >= primaVia, 'nascondendo la finestra la diretta è caduta');
  passo('in diretta chiede sempre: si può nascondere la finestra e restare in onda');
  const uscita = new Promise((ok) => app.process().once('exit', () => ok(Date.now()))), da = Date.now();
  await app.evaluate(({ dialog, BrowserWindow }) => { dialog.showMessageBoxSync = () => 2; setTimeout(() => BrowserWindow.getAllWindows()[0].close(), 0); });
  await dormi(400);
  assert.deepEqual(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().filter((w) => w.isVisible()).length), 0, 'la finestra è ancora lì');
  const ci = await uscita - da;
  assert.ok(ci > 1400 && ci < 8000, `l'app è uscita dopo ${ci} ms`);
  assert.deepEqual(saluti(), [[saluto(0), saluto(0)], [saluto(1), saluto(1)]], 'chiudendo l\'app una piattaforma non ha sentito la fine');
  passo('chiusa in diretta: la finestra sparisce subito, e il programma esce quando le piattaforme sanno che è finita');
  app = await apri(SCHEDA);
  f = await app.firstWindow();
  if (process.platform === 'darwin') assert.equal(await f.locator('ul.permessi').count().catch(() => 0), 0, 'i permessi rimandati non si richiedono a ogni avvio');
  const sa = await app.evaluate(({ safeStorage }) => safeStorage.isEncryptionAvailable());
  if (sa) { await f.waitForURL(SITO + PANNELLO, { timeout: 15_000 }); if (cifra) assert.equal(await app.evaluate(() => globalThis.davantiAllaChiave), true, 'la finestra c\'è prima che si legga il Portachiavi'); passo('riaperta, il canale è ancora collegato'); } else { await f.waitForURL(SITO + '/ingresso', { timeout: 15_000 }); passo('senza un posto cifrato dal sistema non tiene il gettone'); }

  // L'overlay disegnato a parte: una finestra che non si vede, i colori e i
  // punti giusti, anche se e' piu' alta dello schermo.
  const overlay = () => f.evaluate(async () => {
    const gl = new OffscreenCanvas(8, 8).getContext('webgl');
    if (!gl) return { perche: 'scheda' };
    const scheda = gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL || gl.RENDERER);
    const { creaPonte, creaOverlayFuori } = await import('/js/studio-overlay-fuori.js');
    const dormi = (ms) => new Promise((ok) => setTimeout(ok, ms)), finche = async (vero, ms = 10_000) => { for (const t = performance.now(); performance.now() - t < ms;) { if (vero()) return true; await dormi(30); } return false; };
    const ponte = window.ponte ||= creaPonte(() => window.socialbotApp.overlay()), foto = { apri() {}, tic() {}, disegna: () => false, vivo: () => false, cornice: () => null, stato: () => ({}), chiudi() {} };
    const crea = (W, H, scala, key = 'k') => { const o = creaOverlayFuori({ ponte, k: [W, H, key].join(), foto, W, H, scala }); o.apri('/overlay/canale?key=' + key); return o; };
    const guarda = (o, W, H) => { const t = document.createElement('canvas'); t.width = W; t.height = H; const c = t.getContext('2d'); if (!o.disegna(c, 0, 0, W, H)) return null; return [[.1, .1], [.9, .9], [.5, .5], [.9, .1], [.19, .19], [.81, .81]].map(([x, y]) => [...c.getImageData(Math.round(x * W), Math.round(y * H), 1, 1).data].join()); };
    const giallo = (x) => { const [r, g, b, a] = (x || '').split(',').map(Number); return r > 250 && g > 250 && b < 5 && a === 255; };
    const esito = { scheda };
    for (const [nome, W, H, scala] of [['o', 1920, 1080, 1], ['v', 1080, 1920, 1.5]]) {
      const o = crea(W, H, scala);
      await finche(() => o.stato().fuori); const prima = guarda(o, W, H);
      await finche(() => o.stato().foto > 1 && giallo(guarda(o, W, H)?.[2]), 6000);
      esito[nome] = { ...o.stato(), prima, dopo: guarda(o, W, H)?.[2] };
      if (nome === 'v') o.chiudi(); else window.OV = o;
    }
    const storto = crea(640, 360, 1, 'no'); await dormi(1500); esito.storto = [storto.stato().fuori, storto.stato().foto ?? 0]; storto.chiudi();
    return esito;
  });
  const ov = await overlay(), finestre = () => app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().map((w) => [w.webContents.getType(), w.isVisible(), ...w.getContentSize()]));
  if (ov.perche) console.log('  · niente WebGL su questa macchina: l\'overlay a parte non si è potuto guardare, resta la fotografia');
  else {
    console.log('  · scheda video: ' + ov.scheda);
    for (const x of ['o', 'v']) {
      // il colore passa dal profilo dello schermo: qualche unità non si vede
      const vale = (a, b) => !!a && a.split(',').every((n, i) => Math.abs(n - b.split(',')[i]) <= 4);
      for (const [i, atteso] of [[0, '255,0,0,255'], [1, '0,0,255,255'], [3, '0,0,0,0'], [4, '255,0,0,255'], [5, '0,0,255,255']]) assert.ok(vale(ov[x].prima?.[i], atteso), `${x}, punto ${i}: ` + JSON.stringify(ov[x]));
      assert.ok(['0,255,0,128', '255,255,0,255'].some((b) => vale(ov[x].prima[2], b)), 'la trasparenza: ' + ov[x].prima[2]);
      assert.ok(vale(ov[x].dopo, '255,255,0,255'), x + ': il cambio non è arrivato: ' + JSON.stringify(ov[x]));
    }
    assert.deepEqual(ov.storto, [false, 0], 'una pagina d\'errore è finita nel quadro');
    // chi chiude un overlay passa dal suo lavoratore: la finestra se ne va un attimo dopo
    let nascoste; for (let i = 0; i < 50 && nascoste?.length !== 1; i++) { await dormi(100); nascoste = (await finestre()).filter((w) => w[0] === 'offscreen'); }
    assert.deepEqual(nascoste, [['offscreen', false, 1920, 1080]]);
    await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().find((w) => w.webContents.getType() === 'offscreen').webContents.forcefullyCrashRenderer());
    await f.waitForFunction(() => !window.OV.stato().fuori, null, { timeout: 5000 });
    await f.waitForFunction(() => window.OV.stato().fuori, null, { timeout: 15_000 });
    await f.evaluate(() => { location.href = '/?un-altro-giro'; }).catch(() => {});
    for (let i = 0; i < 50 && (await finestre()).length > 1; i++) await dormi(100);
    assert.equal((await finestre()).length, 1, 'le finestre nascoste restano aperte');
    passo(`l'overlay si disegna a parte (${ov.o.ms} ms a pezzo per la pagina), torna da solo se cade, e si chiude con la pagina`);
  }
  // L'aggiornamento: lo trova, lo scarica, lo dice alla pagina, e alla chiusura
  // prova a installarlo. Il pacchetto e' finto: lo scambio non riesce, e la volta
  // dopo non ci riprova da sola. Quello vero lo fa app/prova-aggiorna.mjs.
  // Dove la sessione resta (Mac, Windows) la pagina di prova e' ancora aperta: si torna allo Studio.
  if (sa) await f.evaluate((via) => { location.href = via; }, PANNELLO).catch(() => {});
  else { await f.waitForURL(SITO + '/ingresso'); await f.click('#mail'); }
  await f.waitForURL(SITO + PANNELLO);
  await f.evaluate(() => { window.dette = []; window.socialbotApp.quandoAggiorna((x) => window.dette.push(x.fase)); });
  assert.equal(await f.evaluate(async () => (await window.socialbotApp.aggiorna('cerca')).fase), 'pari');
  nuova = true;
  const agg = await f.evaluate(() => window.socialbotApp.aggiorna('cerca'));
  assert.deepEqual([agg.fase, agg.nuova, agg.allaChiusura], ['pronta', '99.0.0', true], JSON.stringify(agg));
  assert.ok((await f.evaluate(() => window.dette)).includes('scarico'));
  const spenta = new Promise((ok) => app.process().once('exit', ok));
  await app.evaluate(({ app: a }) => { setTimeout(() => a.quit(), 0); });
  await spenta;
  assert.equal(JSON.parse(readFileSync(join(casa, 'scelte.json'), 'utf8')).aggiornamento.tentata, '99.0.0');
  if (sa) {
    app = await apri(SCHEDA); f = await app.firstWindow();
    await f.waitForURL(SITO + PANNELLO, { timeout: 15_000 });
    let s; for (let i = 0; i < 50 && s?.fase !== 'mano'; i++) { await dormi(100); s = await f.evaluate(() => window.socialbotApp.aggiorna('stato')); }
    assert.deepEqual([s.fase, s.perche], ['mano', 'tentata'], JSON.stringify(s));
  }
  passo('la versione nuova si scarica da sola e si installa alla chiusura; se non riesce non ci riprova all\'infinito');
  codice = 0;
  console.log('\nL\'app si apre, si abbina e va in onda. ✓');
} catch (e) { console.error('\n  ✗', e); } finally {
  await app.close().catch(() => {});
  uno.chiudi(); due.chiudi(); sito.close(); sito.closeAllConnections?.();
  try { rmSync(casa, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* la cartella temporanea la toglie il sistema */ }
}
process.exit(codice);
