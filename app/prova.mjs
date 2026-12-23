// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PROVA DELL'APP VERA, dove deve girare: apre SocialBot Studio, la abbina a un
// sito finto, va in diretta con la scheda video e l'audio di questo computer
// verso due piattaforme finte, e guarda che i pacchetti arrivino. Le chiavi non
// devono mai comparire nella pagina.
//
//   node app/prova.mjs [percorso dell'app gia' impacchettata]
import http from 'node:http';
import net from 'node:net';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, readdirSync, rmSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { amf, creaLettore, leggiAmf, messaggio } from '../src/features/diretta-rtmp.js';

const QUI = dirname(fileURLToPath(import.meta.url)), PUB = join(QUI, '../src/web/public');
const chiedi = createRequire(import.meta.url);
let gioca; try { gioca = chiedi('playwright-core'); } catch { gioca = createRequire('/opt/node22/lib/node_modules/')('playwright'); }
const IMPACCHETTATA = process.argv[2] || '', ELECTRON = IMPACCHETTATA || process.env.ELECTRON || chiedi('electron');
const dormi = (ms) => new Promise((ok) => setTimeout(ok, ms));
const passo = (x) => console.log('  ✓ ' + x);

// ── una piattaforma finta ────────────────────────────────────────────────
async function piattaforma() {
  const p = { video: 0, audio: 0, prese: 0, chiave: '', intestazioni: 0 };
  const srv = net.createServer((s) => {
    let mano = 0, b = Buffer.alloc(0);
    const di = (...x) => s.write(messaggio(3, 20, 0, 0, amf(...x)));
    const leggi = creaLettore((tipo, corpo) => {
      if (tipo === 20) {
        const [nome, n, , a] = leggiAmf(corpo);
        if (nome === 'connect') di('_result', n, { fmsVer: 'finta' }, { code: 'NetConnection.Connect.Success' });
        if (nome === 'createStream') di('_result', n, null, 1);
        if (nome === 'publish') { p.prese++; p.chiave = a; di('onStatus', 0, null, { level: 'status', code: 'NetStream.Publish.Start' }); }
      }
      if (tipo === 9) { if (corpo[1] === 0) p.intestazioni++; else p.video++; }
      if (tipo === 8) { if (corpo[1] === 0) p.intestazioni++; else p.audio++; }
    });
    s.on('error', () => {});
    s.on('data', (d) => {
      if (mano === 2) return leggi(d);
      b = Buffer.concat([b, d]);
      if (mano === 0 && b.length >= 1537) { s.write(Buffer.concat([Buffer.from([3]), Buffer.alloc(1536), b.subarray(1, 1537)])); b = b.subarray(1537); mano = 1; }
      if (mano === 1 && b.length >= 1536) { mano = 2; const r = b.subarray(1536); b = Buffer.alloc(0); if (r.length) leggi(r); }
    });
  });
  await new Promise((ok) => srv.listen(0, '127.0.0.1', ok));
  return { ...p, p, porta: srv.address().port, chiudi: () => srv.close() };
}

// ── il sito finto: la beta, e una pagina che usa il codificatore vero ────
const GETTONE = 'canale.id.' + crypto.randomBytes(24).toString('base64url'), CHIAVI = ['live_segreta_uno', 'live_segreta_due'];
const storia = [];
let porte = [], sfida = '', beta = false;
const PANNELLO = '/?finestra=studio#studio';
const PAGINA = '<!doctype html><meta charset="utf-8"><title>pannello</title><canvas width="640" height="360"></canvas>';
const sito = http.createServer((req, res) => {
  const u = new URL(req.url, 'http://x'), json = (x, stato = 200) => { res.writeHead(stato, { 'content-type': 'application/json' }); res.end(JSON.stringify(x)); };
  const mio = req.headers.authorization === 'Bearer ' + GETTONE;
  let corpo = '';
  req.on('data', (d) => { corpo += d; });
  req.on('end', () => {
    const b = corpo ? JSON.parse(corpo) : {};
    if (u.pathname === '/api/app/scambia') return b.codice === 'codice-buono' && crypto.createHash('sha256').update(b.verificatore).digest('base64url') === sfida ? json({ canale: 'canale', gettone: GETTONE }) : json({ codice: 'codice' }, 403);
    if (u.pathname === '/api/app/versione') return mio ? json({ versione: '' }) : json({ codice: 'gettone' }, 401);
    if (u.pathname === '/app/entra') { if (!mio) return json({}, 401); res.writeHead(302, { location: PANNELLO, 'set-cookie': 'sessione=si; HttpOnly; SameSite=Lax' }); return res.end(); }
    // la pagina d'accesso: chi mette la password e' dentro, coi cookie, e va a casa
    if (u.pathname === '/ingresso') { res.writeHead(200, { 'content-type': 'text/html' }); return res.end('<!doctype html><meta charset="utf-8"><title>ingresso</title><button id="mail">Entra</button><a id="twitch" href="/entra">Twitch</a><script>document.getElementById("mail").onclick=async()=>{await fetch("/finto/password",{method:"POST"});location.href="/"}</script>'); }
    if (u.pathname === '/finto/password') { res.writeHead(200, { 'content-type': 'application/json', 'set-cookie': 'sessione=si; HttpOnly; SameSite=Lax; Path=/' }); return res.end('{}'); }
    if (u.pathname === '/api/app/autorizza') { if (!/sessione=si/.test(req.headers.cookie || '')) return json({ codice: 'sessione' }, 401); if (!beta) return json({ codice: 'iscrizione' }, 403); sfida = b.sfida; return json({ codice: 'codice-buono' }); }
    if (u.pathname === '/api/app/chiavi') return mio ? json({ destinazioni: porte.map((p, i) => ({ id: 'd' + i, nome: 'D' + i, url: `rtmp://127.0.0.1:${p}/live/${CHIAVI[i]}` })), chiuse: [] }) : json({}, 401);
    if (u.pathname === '/api/app/diretta') { if (mio) storia.push(b); return json({ ok: true }); }
    if (u.pathname.startsWith('/js/')) { res.writeHead(200, { 'content-type': 'text/javascript' }); return res.end(readFileSync(join(PUB, u.pathname))); }
    res.writeHead(200, { 'content-type': 'text/html' }); res.end(PAGINA);
  });
});
await new Promise((ok) => sito.listen(0, '127.0.0.1', ok));
const SITO = `http://127.0.0.1:${sito.address().port}`;
const uno = await piattaforma(), due = await piattaforma();
porte = [uno.porta, due.porta];

const casa = mkdtempSync(join(tmpdir(), 'app-prova-'));
const apri = () => gioca._electron.launch({ executablePath: ELECTRON, args: [...(IMPACCHETTATA ? [] : [QUI]), ...(process.platform === 'linux' ? ['--no-sandbox'] : []), '--user-data-dir=' + casa], env: { ...process.env, SB_SITO: SITO } });
let app = await apri(), codice = 1;
try {
  await app.evaluate(({ shell }) => { globalThis.aperti = []; shell.openExternal = async (u) => { globalThis.aperti.push(u); }; });
  let f = await app.firstWindow();
  await f.waitForURL(SITO + '/ingresso', { timeout: 15_000 });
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
    const cod = await D.creaCodifica({ supporto: sup, canvas: tela, contestoAudio: ac, nodoAudio: v, fps: 30, kbps: 1500, riserva: tela, spedizione: sped });
    const detto = { audio: cod.config.audio.codec, scheda: sup.video.hardware, diretto: A.diretto() };
    const avvia = (audio) => A.diretta('/api/diretta/avvio', JSON.stringify({ formato: 'o', destinazioni: ['d0', 'd1'], video: cod.config.video, audio, kbps: 1500, margine: 1 }));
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
  passo(`sei secondi in onda su due piattaforme: ${uno.p.video} fotogrammi e ${uno.p.audio} pezzi d'audio ciascuna, senza cadute`);
  assert.equal(e.cambia, true);
  passo('in onda non si cambia strada');
  assert.equal(e.storto, 404);
  assert.deepEqual(storia.map((x) => x.fase), ['inizio', 'fine']);
  passo('la diretta racconta quando comincia e quando finisce');
  passo('le chiavi di trasmissione non passano dalla pagina');

  await f.evaluate(() => { const a = document.createElement('a'); a.href = 'https://example.com/'; document.body.append(a); a.click(); });
  await dormi(500);
  assert.equal(f.url(), SITO + PANNELLO);
  assert.ok((await app.evaluate(() => globalThis.aperti)).includes('https://example.com/'));
  passo('un altro sito si apre nel browser, non qui dentro');

  await app.close();
  app = await apri();
  f = await app.firstWindow();
  const sa = await app.evaluate(({ safeStorage }) => safeStorage.isEncryptionAvailable());
  if (sa) { await f.waitForURL(SITO + PANNELLO, { timeout: 15_000 }); passo('riaperta, il canale è ancora collegato'); } else { await f.waitForURL(SITO + '/ingresso', { timeout: 15_000 }); passo('senza un posto cifrato dal sistema non tiene il gettone'); }
  codice = 0;
  console.log('\nL\'app si apre, si abbina e va in onda. ✓');
} catch (e) { console.error('\n  ✗', e); } finally {
  await app.close().catch(() => {});
  uno.chiudi(); due.chiudi(); sito.close(); sito.closeAllConnections?.();
  try { rmSync(casa, { recursive: true, force: true, maxRetries: 5, retryDelay: 300 }); } catch { /* la cartella temporanea la toglie il sistema */ }
}
process.exit(codice);
