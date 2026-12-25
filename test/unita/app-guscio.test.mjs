// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL GUSCIO DELL'APP PER IL COMPUTER (app/, docs/DIRETTA.md). La prova intera
// la fa app/prova.mjs coi sistemi veri; qui quello che non deve cambiare.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { abbina, abbinaQui } from '../../app/abbina.js';
import { creaAudioApp, daMac, daWindows, dellaFinestra } from '../../app/audio-app.js';
import { creaPermessi } from '../../app/permessi.js';
import { posto } from '../../app/posto.js';
import { abitudiniPulite, creaVicino, pallino, titolo, vivoPulito } from '../../app/vicino.js';
import { creaRegistrazione } from '../../app/registra.js';
import { creaDirettaQui } from '../../app/diretta-qui.js';

const leggi = (f) => readFileSync(new URL('../../app/' + f, import.meta.url), 'utf8');
const L = (it) => it;

test('la porta della pagina: ventuno cose, e nessuna dà chiavi, processi o un file a scelta sua', () => {
  const p = leggi('ponte.cjs');
  const porta = p.slice(p.indexOf("exposeInMainWorld('socialbotApp'"), p.indexOf('} else {'));
  assert.deepEqual([...porta.matchAll(/^ {4}(\w+):/gm)].map((m) => m[1]), ['versione', 'sa', 'diretto', 'usaDiretto', 'diretta', 'racconta', 'registra', 'tasti', 'sopra', 'audio', 'schermo', 'permessi', 'misure', 'aggiorna', 'quandoAggiorna', 'overlay', 'cornice', 'menu', 'vivo', 'abitudini', 'comando']);
  const m = leggi('principale.js');
  for (const x of ['contextIsolation: true', 'sandbox: true', 'nodeIntegration: false']) assert.ok(m.includes(x), x);
  for (const r of m.matchAll(/ipcMain\.handle\('([^']+)', \((e[^)]*)\) => (.*)/g)) assert.ok(/daPannello\(e\)|daNoi\(e\)|\{$/.test(r[3]), r[1] + ' non guarda chi chiama');
  const cornice = [...m.matchAll(/ipcMain\.on\('app:(vivo|menu)'[\s\S]*?daPannello\(e\) (?:\|\||&&) e\.sender [!=]== finestra\?\.webContents/g)].map((x) => x[1]);
  assert.deepEqual(cornice, ['vivo', 'menu'], 'titolo e menù li comanda solo la finestra grande');
  assert.match(m, /const SITO = \(!app\.isPackaged && process\.env\.SB_SITO\) \|\| 'https:\/\/socialbot\.live';/, 'l\'app distribuita parla solo col sito vero');
});

test('chi pubblica offre solo pacchetti di questo progetto', () => {
  const { versione, scarichi } = JSON.parse(leggi('../src/app-pubblicata.json'));
  for (const [k, u] of Object.entries(scarichi)) {
    assert.ok(['windows', 'macos'].includes(k));
    assert.ok(u.startsWith(`https://github.com/ANDRYXify/andrybot/releases/download/app-v${versione}/`), u);
  }
});

test('si offre la versione piu\' alta che ha tutti e due i pacchetti, e senza GitHub resta l\'ultima buona', async () => {
  const { scegliRilascio, creaRilasci } = await import('../../src/features/app-rilasci.js');
  const r = (v, piu = {}) => ({ tag_name: 'app-v' + v, assets: ['SocialBot-Studio-windows.exe', 'SocialBot-Studio-macos.dmg'].map((name) => ({ name, state: 'uploaded' })), ...piu });
  assert.equal(scegliRilascio([r('0.9.0'), r('0.10.0'), r('0.2.1')]).versione, '0.10.0');
  assert.equal(scegliRilascio([r('0.4.0', { draft: true }), r('0.3.1', { assets: r('0.3.1').assets.slice(1) }), r('0.3.0')]).versione, '0.3.0');
  assert.equal(scegliRilascio([{ tag_name: 'v9.9.9', assets: r('1.0.0').assets }, { tag_name: 'app-v1.0.0/../../altro' }, null]), null);
  assert.equal(scegliRilascio({ message: 'troppe richieste' }), null);
  assert.equal(scegliRilascio([r('0.3.0')]).scarichi.macos, 'https://github.com/ANDRYXify/andrybot/releases/download/app-v0.3.0/SocialBot-Studio-macos.dmg');
  // il pacchetto per chi ha gia' l'app: indirizzo, peso e impronta, o niente
  const sha = 'a'.repeat(64), conPeso = r('0.5.0'); conPeso.assets.forEach((a, i) => Object.assign(a, { size: 100 + i, digest: i ? 'sha256:' + sha : null }));
  const y = creaRilasci({ partenza: { versione: '', scarichi: {} }, prendi: async () => ({ ok: true, json: async () => [conPeso] }) });
  assert.equal(y.pacchetto('macos'), null); await y.guarda();
  assert.deepEqual(y.pacchetto('macos'), { url: 'https://github.com/ANDRYXify/andrybot/releases/download/app-v0.5.0/SocialBot-Studio-macos.dmg', sha256: sha, peso: 101 });
  assert.equal(y.pacchetto('windows'), null); assert.equal(y.pacchetto('linux'), null);
  const partenza = { versione: '0.2.0', scarichi: {} }; let risposta = async () => { throw new Error('rete'); };
  const x = creaRilasci({ partenza, prendi: () => risposta() });
  assert.equal((await x.guarda()).versione, '0.2.0');
  risposta = async () => ({ ok: true, json: async () => [r('0.3.0')] });
  assert.equal((await x.guarda()).versione, '0.3.0');
  risposta = async () => ({ ok: false, status: 403 });
  assert.equal((await x.guarda()).versione, '0.3.0');
  assert.equal(x.adesso().versione, '0.3.0');
  // una versione che aspetta la sua uscita si offre solo a chi la prova prima
  let chiusa = true; const conSha = r('1.0.0'); conSha.assets.forEach((a) => Object.assign(a, { size: 9, digest: 'sha256:' + sha }));
  const z = creaRilasci({ partenza, chiusa: (v) => chiusa && v === '1.0.0', prendi: async () => ({ ok: true, json: async () => [conSha, conPeso] }) });
  assert.equal((await z.guarda()).versione, '0.5.0'); assert.equal(z.adesso(true).versione, '1.0.0');
  assert.match(z.pacchetto('macos').url, /app-v0\.5\.0/); assert.match(z.pacchetto('macos', true).url, /app-v1\.0\.0/);
  chiusa = false; assert.equal(z.adesso().versione, '1.0.0', 'aperta, vale per tutti senza richiedere niente');
  const solo = creaRilasci({ partenza, chiusa: () => true, prendi: async () => ({ ok: true, json: async () => [conSha] }) });
  assert.equal((await solo.guarda()).versione, '0.2.0', 'se c\'è solo quella chiusa resta la partenza');
});

test('l\'abbinamento: conta solo la risposta con lo stato giusto, e il segreto parte solo allo scambio', async () => {
  let via; const spedite = [];
  const a = abbina({ sito: 'https://sito.test', nome: 'PC', sistema: 'windows', L, apri: (u) => { via = new URL(u); }, manda: async (u, o) => { spedite.push([u, JSON.parse(o.body)]); return { ok: true, json: async () => ({ canale: 'c', gettone: 'g' }) }; } });
  while (!via) await new Promise((ok) => setTimeout(ok, 5));
  const q = via.searchParams, base = `http://127.0.0.1:${q.get('porta')}/`;
  assert.equal((await fetch(base + '?codice=x&stato=altro')).status, 404);
  assert.equal(spedite.length, 0);
  assert.equal((await fetch(base + '?' + new URLSearchParams({ codice: 'buono', stato: q.get('stato') }))).status, 200);
  assert.equal((await a.esito).gettone, 'g');
  const [u, corpo] = spedite[0];
  assert.equal(u, 'https://sito.test/api/app/scambia');
  assert.equal(crypto.createHash('sha256').update(corpo.verificatore).digest('base64url'), q.get('sfida'));
  assert.ok(!via.href.includes(corpo.verificatore));
  const b = abbina({ sito: 'https://sito.test', L, apri: (x) => { via = new URL(x); }, manda: fetch, attesaMs: 60 });
  await assert.rejects(b.esito, { codice: 'tempo' });
});

test('chi entra nella finestra dell\'app si abbina con la sua sessione, e il segreto va solo allo scambio', async () => {
  const chiamate = [];
  const finta = (via, risposta) => async (u, o) => { chiamate.push([via, new URL(u).pathname, JSON.parse(o.body)]); return risposta; };
  const si = (d) => ({ ok: true, json: async () => d });
  const r = await abbinaQui({ sito: 'https://sito.test', nome: 'PC', sistema: 'macos', conSessione: finta('sessione', si({ codice: 'c' })), manda: finta('senza', si({ gettone: 'g', canale: 'x' })) });
  assert.equal(r.gettone, 'g');
  const [[v1, p1, a], [v2, p2, s]] = chiamate;
  assert.deepEqual([v1, p1, v2, p2, s.codice], ['sessione', '/api/app/autorizza', 'senza', '/api/app/scambia', 'c']);
  assert.equal(crypto.createHash('sha256').update(s.verificatore).digest('base64url'), a.sfida);
  assert.ok(!JSON.stringify(a).includes(s.verificatore));
  const no = (status, d) => abbinaQui({ sito: 'https://sito.test', conSessione: async () => ({ ok: false, status, json: async () => d }), manda: () => assert.fail('niente scambio') });
  await assert.rejects(no(403, { codice: 'iscrizione' }), { codice: 'iscrizione' });
  await assert.rejects(no(401, {}), { codice: 'sessione' });
});

test('la registrazione: nome e cartella li decide l\'app, un file che c\'è non si tocca, e i pezzi stanno in fila', async () => {
  const base = mkdtempSync(join(tmpdir(), 'registra-')), dove = join(base, 'video');
  try {
    const r = creaRegistrazione({ cartella: () => dove, ora: () => new Date(2026, 0, 2, 3, 4, 5) });
    for (const x of ['exe', '../a.mp4', '', null, {}]) assert.deepEqual(await r.chiama('apri', x), { ok: false });
    assert.deepEqual(await r.chiama('pezzo', new Uint8Array(3)), { ok: false }, 'senza un file aperto non si scrive');
    const a = await r.chiama('apri', 'webm');
    await Promise.all([1, 2, 3].map((n) => r.chiama('pezzo', new Uint8Array(4).fill(n))));
    assert.deepEqual(await r.chiama('pezzo', '/etc/passwd'), { ok: false });
    assert.equal(r.inCorso(), true);
    const b = await r.chiama('apri', 'webm');
    assert.notEqual(a.nome, b.nome, 'stesso secondo, due file');
    await r.chiudi();
    assert.equal(r.inCorso(), false);
    assert.deepEqual(readdirSync(dove), [a.nome], 'quello rimasto vuoto non resta sul disco');
    assert.deepEqual([...readFileSync(join(dove, a.nome))], [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3]);
    assert.ok(await r.libero() > 0);
    assert.deepEqual(readdirSync(base), ['video']);
  } finally { rmSync(base, { recursive: true, force: true }); }
});

test('la diretta da qui: senza AAC non chiede nemmeno le chiavi, e le chiavi non tornano alla pagina', async () => {
  let chieste = 0, data = null;
  const tramite = { stato: () => ({ live: false }), attiva: () => false, avvia: (_s, x) => { data = x; return { ok: true, turno: 't', margineMs: 3000, vod: x.vod }; }, chiudiTutto() {} };
  const qui = creaDirettaQui({ creaTramite: () => tramite, creaUscita: () => {}, normalizzaMargine: () => 3000, L, chiavi: async () => { chieste++; return { stato: 200, dati: { destinazioni: [{ id: 'twitch', nome: 'Twitch', url: 'rtmp://a/b/live_segreta' }], chiuse: [] } }; } });
  const corpo = (audio) => JSON.stringify({ formato: 'o', destinazioni: ['twitch'], video: { codec: 'avc1', config: 'AQ==' }, audio: { codec: audio, config: 'EZA=', frequenza: 48000, canali: 2 }, kbps: 6000 });
  assert.equal((await qui.chiama('/api/diretta/avvio', corpo('opus'))).dati.motivo, 'audio');
  assert.equal(chieste, 0);
  const r = await qui.chiama('/api/diretta/avvio', corpo('aac'));
  assert.equal(data.destinazioni[0].url, 'rtmp://a/b/live_segreta');
  assert.ok(!JSON.stringify(r).includes('segreta'));
  assert.deepEqual([data.vod, r.dati.vod], [false, false], 'la traccia del VOD parte solo se la pagina la manda');
  assert.equal((await qui.chiama('/api/diretta/avvio', corpo('aac').replace('{', '{"vod":true,'))).dati.vod, true);
  assert.equal((await qui.chiama('/api/streamer/me')).stato, 404);
  assert.equal((await qui.chiama('/api/diretta/avvio', '{rotto')).stato, 400);
});

const PROCESSI = [
  { p: 1200, n: 'Spotify', w: '', d: 'Spotify', t: '500' }, { p: 1100, n: 'Spotify', w: '', d: 'Spotify', t: '300' },
  { p: 900, n: 'game', w: 'Il mio gioco', d: 'Un gioco', t: '900' }, { p: 901, n: 'game', w: '', d: 'Un gioco', t: '100' },
  { p: 700, n: 'explorer', w: 'Documenti', d: '', t: '1' }, { p: 701, n: 'ignoto', w: '', d: '', t: '1' }, { p: 702, n: 'SocialBot Studio', w: 'SocialBot Studio', d: '', t: '1' },
  { p: 'x; calc', n: 'furbo', w: 'Furbo', d: '', t: '1' }, { p: 3, n: 'System', w: 'x', d: '', t: '1' },
];
const MAC_APP = (nome, id, tipo, pid) => ` 3) "${nome}" ASN:0x0-0x1001:\n    bundleID="${id}"\n    bundle path="/Applications/${nome}.app"\n    pid = ${pid} type="${tipo}" flavor=3 Version="1"\n`;

test('l\'audio di un\'applicazione: si trova per nome, e la sorgente è solo un numero o un identificativo pulito', () => {
  const w = daWindows('\uFEFF' + JSON.stringify(PROCESSI), 'SocialBot Studio');
  assert.deepEqual(w.map((x) => [x.chiave, x.nome, x.sorgente]), [
    ['spotify', 'Spotify', 'applicationLoopback:1100'],   // senza finestra: il primo nato, che porta con sé i figli
    ['game', 'Un gioco', 'applicationLoopback:900'],      // con la finestra: quello
  ]);
  assert.deepEqual([daWindows('storto'), daWindows(''), daWindows(JSON.stringify(PROCESSI[0]).replace('"p":1200', '"p":1200')).length], [[], [], 1]);
  const m = daMac([MAC_APP('Spotify', 'com.spotify.client', 'Foreground', 10), MAC_APP('Finder', 'com.apple.finder', 'Foreground', 11), MAC_APP('agente', 'com.x.agente', 'UIElement', 12), MAC_APP('Furba', 'com.x:9:9', 'Foreground', 13), MAC_APP('Vuota', '', 'Foreground', 14)].join(''));
  assert.deepEqual(m.map((x) => x.sorgente), ['applicationLoopback:com.spotify.client']);
});

test('l\'audio di un\'applicazione: chiusa e riaperta si ritrova, e dove il sistema non sa farlo non si offre', async () => {
  const vivi = new Set([1100, 900]), sparite = [];
  let processi = PROCESSI;
  const a = creaAudioApp({ sistema: 'win32', versione: '10.0.22631', mio: 'SocialBot Studio', chiama: async () => JSON.stringify(processi), vivo: (p) => vivi.has(p), sparita: (k) => sparite.push(k) });
  assert.deepEqual((await a.elenco()).map((x) => Object.keys(x)), [['chiave', 'nome'], ['chiave', 'nome']], 'alla pagina nessun processo');
  assert.equal((await a.trova('spotify')).id, 'applicationLoopback:1100');
  a.guarda(); assert.deepEqual(sparite, []);
  vivi.delete(1100); a.guarda(); a.guarda();
  assert.deepEqual(sparite, ['spotify'], 'si dice una volta sola');
  processi = [{ p: 2000, n: 'Spotify', w: 'Spotify', d: '', t: '1' }];
  assert.equal((await a.trova('spotify')).id, 'applicationLoopback:2000');
  assert.equal(await a.trova('game'), null);
  a.chiudi();
  const no = (sistema, versione) => creaAudioApp({ sistema, versione, chiama: async () => { throw new Error('non si chiede niente'); } });
  for (const [s, v] of [['win32', '10.0.18363'], ['darwin', '14.1'], ['darwin', '13.6'], ['linux', '6.1']]) { const x = no(s, v); assert.equal(x.sa, false, s + v); assert.deepEqual(await x.elenco(), []); }
  for (const [s, v] of [['win32', '10.0.19041'], ['darwin', '14.2'], ['darwin', '15.0'], ['darwin', '26.1']]) assert.equal(creaAudioApp({ sistema: s, versione: v }).sa, true, s + v);
});

test('la finestra mostrata porta con sé il suo programma, e solo quello', async () => {
  const xs = [{ p: 900, n: 'Un gioco', w: 'Un gioco', h: '65932', t: '1' }, { p: 901, n: 'Altro', w: '', h: '0', t: '2' }], elenco = JSON.stringify(xs);
  assert.deepEqual(dellaFinestra(elenco, 'window:65932:0'), { id: 'applicationLoopback:900', name: 'Un gioco' });
  for (const id of ['window:0:0', 'window:1:0', 'screen:0:0', 'window:65932', '', undefined]) assert.equal(dellaFinestra(elenco, id), null, String(id));
  const su = (sistema, versione) => creaAudioApp({ sistema, versione, chiama: async () => elenco }).perFinestra('window:65932:0');
  assert.equal((await su('win32', '10.0.22631')).id, 'applicationLoopback:900');
  assert.equal(await su('win32', '10.0.17763'), null);
  assert.equal(await su('darwin', '15.0'), null, 'il Mac non dice di chi è una finestra: si prende tutto il computer');
});

test('i permessi: su macOS tutti insieme e uno per uno, su Windows solo se qualcosa è spento', async () => {
  const sistema = { camera: 'not-determined', microphone: 'granted', screen: 'not-determined' }, fatti = [];
  const mac = (piu = {}) => creaPermessi({ sistema: 'darwin', versione: '15.1', pacchetto: 'live.x', apriFuori: (u) => fatti.push(u), toccaSchermo: async () => { fatti.push('schermo'); sistema.screen = 'denied'; }, chiama: async (c, a) => fatti.push(a.join(' ')),
    preferenze: { getMediaAccessStatus: (k) => sistema[k], askForMediaAccess: async (k) => { fatti.push(k); sistema[k] = 'granted'; } }, ...piu });
  const p = mac();
  assert.deepEqual(p.stati(), { camera: 'chiedi', microfono: 'si', audio: 'chiedi', schermo: 'chiedi' });
  for (const k of ['camera', 'microfono', 'schermo', 'tutto']) await p.chiedi(k);
  assert.deepEqual(fatti, ['camera', 'schermo'], 'quello già dato non si richiede');
  assert.deepEqual(p.audio(true), { camera: 'si', microfono: 'si', audio: 'si', schermo: 'no' });
  assert.equal(p.manca(), true);
  p.apri('schermo'); p.apri('file:///etc/passwd');
  assert.match(fatti.at(-1), /^x-apple\.systempreferences:.*Privacy_ScreenCapture$/);
  fatti.length = 0;
  await p.azzera();
  assert.deepEqual([...new Set(fatti.map((x) => x.split(' ').at(-1)))], ['live.x'], 'si azzerano solo i permessi di quest\'app');
  assert.equal(p.stati().audio, 'chiedi');
  fatti.length = 0; await mac({ pacchetto: '' }).azzera(); assert.deepEqual(fatti, [], 'mentre si sviluppa l\'app non è lei');
  assert.ok(!('audio' in mac({ versione: '13.6' }).stati()), 'prima di macOS 14.2 l\'audio del computer non c\'è');
  const win = (m) => creaPermessi({ sistema: 'win32', versione: '10.0.22631', preferenze: { getMediaAccessStatus: (k) => (k === 'microphone' ? m : 'granted') } });
  assert.equal(win('granted').manca(), false); assert.equal(win('denied').manca(), true);
  assert.equal(creaPermessi({ sistema: 'linux', preferenze: {} }).manca(), false);
});

test('la finestra torna dov\'era, ma mai fuori dagli schermi che ci sono', () => {
  const uno = [{ workArea: { x: 0, y: 25, width: 1920, height: 1055 } }], due = [...uno, { workArea: { x: 1920, y: 0, width: 1280, height: 1024 } }];
  assert.equal(posto(undefined, uno), null); assert.equal(posto({ x: 1, y: 2, width: 'a', height: 3 }, uno), null);
  assert.deepEqual(posto({ x: 100, y: 80, width: 1200, height: 800, pieno: true }, uno), { x: 100, y: 80, width: 1200, height: 800, pieno: true });
  const lontana = { x: 2100, y: 60, width: 1000, height: 700 };
  assert.deepEqual(posto(lontana, due), { ...lontana, pieno: false });
  assert.deepEqual(posto(lontana, uno), { width: 1000, height: 700, pieno: false }, 'lo schermo staccato: si apre al centro, grande uguale');
  assert.deepEqual(posto({ x: 10, y: 1070, width: 300, height: 200 }, uno), { width: 900, height: 600, pieno: false });
});

test('la X fa quello che fa di solito su quel sistema, finché non si sceglie altro', () => {
  assert.deepEqual(abitudiniPulite({}, true), { resta: true, icona: true });
  assert.deepEqual(abitudiniPulite({}, false), { resta: false, icona: true });
  assert.deepEqual(abitudiniPulite({ resta: false, icona: false }, true), { resta: false, icona: false });
  assert.deepEqual(abitudiniPulite({ resta: 'si' }, false), { resta: false, icona: true }, 'solo sì e no veri');
});

test('dalla pagina passano solo un tempo e un sì o no', () => {
  assert.deepEqual(vivoPulito({ live: '1:02:03', rec: '0:05', mic: true }), { live: '1:02:03', rec: '0:05', mic: true });
  assert.deepEqual(vivoPulito({ live: '<b>1:02</b>', rec: 'x'.repeat(9999), mic: 'si' }), { live: '', rec: '', mic: false });
  assert.deepEqual(vivoPulito(null), { live: '', rec: '', mic: false });
  const L = (it) => it;
  assert.equal(titolo({ live: '1:02', rec: '' }, L), '● In diretta 1:02');
  assert.equal(titolo({ live: '', rec: '' }, L), 'SocialBot Studio');
});

test('senza un posto per l\'icona, su Windows la finestra non si nasconde: non la si ritroverebbe', () => {
  const finto = (mac, Tray) => creaVicino({ app: { isPackaged: false }, Menu: { buildFromTemplate: (x) => x }, Tray, nativeImage: { createFromPath: () => ({ resize: () => ({}) }) }, L: (it) => it, mac, icona: 'x', finestra: () => null, apri() {}, esci() {}, comanda() {}, scelte: () => ({ resta: true }), ricorda() {} });
  class Rotta { constructor() { throw new Error('niente area di notifica'); } }
  const w = finto(false, Rotta); w.accendi(); assert.equal(w.resta(), false);
  const m = finto(true, Rotta); m.accendi(); assert.equal(m.resta(), true, 'sul Mac c\'è il Dock');
});

test('il segno rosso sull\'icona è tondo e sfumato ai bordi', () => {
  const d = pallino(16, [224, 36, 94]), a = (x, y) => d[(y * 16 + x) * 4 + 3];
  assert.equal(d.length, 16 * 16 * 4);
  assert.equal(a(0, 0), 0); assert.equal(a(8, 8), 255);
  assert.deepEqual([...d.subarray((8 * 16 + 8) * 4, (8 * 16 + 8) * 4 + 3)], [94, 36, 224], 'l\'ordine è blu, verde, rosso');
});
