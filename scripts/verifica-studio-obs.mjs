// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LO STUDIO NELLA FINESTRA SUA, FATTO COME OBS (docs/DIRETTA.md, «Come OBS, di
// serie»). In un browser vero si misura quello che si promette: la tela e i
// pannelli stanno tutti nello schermo senza scorrere, i pannelli si spostano e
// restano dove li metti, le impostazioni si aprono e si chiudono da tastiera, i
// tasti scelti funzionano, e la registrazione e' un video che si riapre.
//
// Uso: node scripts/verifica-studio-obs.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-studio-obs.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { apriSito, chromiumQui, PUB } from './_sito.mjs';

const CHROMIUM = chromiumQui(), PLAYWRIGHT = process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright/index.mjs';
if (!CHROMIUM) { console.log('Chromium non c\'e\' su questa macchina: collaudo saltato.'); process.exit(0); }
let chromium;
try { ({ chromium } = await import(PLAYWRIGHT)); } catch { console.log('Playwright non c\'e\' su questa macchina: collaudo saltato.'); process.exit(0); }

const SELFTEST = process.argv.includes('--selftest'), ROMPI = process.argv.includes('--rompi');
// [file, testo buono, testo rotto, cosa si rompe, la promessa che deve accorgersene]
const DIFETTI = [
  ['/studio-obs.css', 'min(var(--z-giu), 100% - 200px)', '620px', 'i pannelli mangiano la tela', /tela e pannelli stanno/],
  ['/js/studio-obs.js', "e.type === 'pointerup') cambia(sposta(stato, d, meta.zona, meta.posto));", "e.type === 'pointerup') sposta(stato, d, meta.zona, meta.posto);", 'il pannello trascinato non si sposta', /trascinato/],
  ['/js/studio-obs.js', 'localStorage.setItem(chiave(), JSON.stringify(stato))', 'void 0', 'la disposizione non si ricorda', /alla riapertura/],
  ['/js/studio-obs.js', 'muove(inizio(), passo); misura(); salva();', 'misura(); salva();', 'i divisori non si muovono da tastiera', /divisore/],
  ['/js/studio-obs.js', "tornaA?.isConnected && tornaA.focus();", '', 'chiuse le impostazioni il fuoco si perde', /fuoco torna/],
  ['/js/studio-registra.js', 'nodo.connect(orologio);', '', 'la registrazione senza orologio', /quello che si salva/, 'solo-nota'],
  ['/js/studio-registra.js', '.then(() => (guasto ? null : file.scrivi(ev.data)))', '.then(() => null)', 'la registrazione e\' un file vuoto', /quello che si salva/],
  ['/js/studio-tasti.js', "if (DEL_SISTEMA.has(c)) return false;", '', 'Ctrl+C diventa una scorciatoia', /copia e incolla/],
  ['/app.js', 'if (STUDIO.audio) collegaTracce(); else studioAudioInit();', 'studioAudioInit();', 'andando in diretta la registrazione perde l\'audio', /andando in diretta/],
].filter((d) => d[5] !== 'solo-nota');
if (SELFTEST) {
  const { spawnSync } = await import('node:child_process');
  const g = spawnSync(process.execPath, [process.argv[1], '--rompi'], { encoding: 'utf8', env: process.env, timeout: 300_000 });
  const rossi = (g.stdout || '').split('\n').filter((l) => l.trim().startsWith('✗'));
  const sfuggiti = DIFETTI.filter((d) => !rossi.some((l) => d[4].test(l))).map((d) => d[3]);
  if (sfuggiti.length) { console.log(`Autoprova ROSSA: non si accorge di: ${sfuggiti.join('; ')}.\n${(g.stdout || '').slice(-1500)}${(g.stderr || '').slice(-500)}`); process.exit(1); }
  console.log(`Autoprova: tutti e ${DIFETTI.length} i difetti rimessi sono stati visti. ✓`);
  process.exit(0);
}
const rotti = new Map();
if (ROMPI) for (const [via, da, a] of DIFETTI) {
  const t = rotti.get(via) ?? fs.readFileSync(path.join(PUB, via.slice(1)), 'utf8');
  if (t.split(da).length !== 2) { console.log(`Autoprova: «${da}» non si trova una volta sola in ${via}.`); process.exit(1); }
  rotti.set(via, t.replace(da, () => a));
}

const { porta, chiudi } = await apriSito();
const b = await chromium.launch({ executablePath: CHROMIUM, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage', '--autoplay-policy=no-user-gesture-required'] });
let rossi = 0;
const ok = (cosa, vero, dett = '') => { if (!vero) rossi++; console.log(`  ${vero ? '✓' : '✗'} ${cosa}${!vero && dett ? ' (' + dett + ')' : ''}`); };
const errori = [];
async function apri(ctx, { width, height, app }) {
  const p = await ctx.newPage();
  await p.setViewportSize({ width, height });
  p.setDefaultTimeout(8000);
  p.on('pageerror', (e) => errori.push(e.message));
  await p.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  await p.addInitScript((conApp) => {
    localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true }));
    window.showSaveFilePicker = async (o) => { window.__pezzi = []; return { name: o.suggestedName, createWritable: async () => ({ write: async (x) => { window.__pezzi.push(x); }, close: async () => { window.__chiuso = true; } }) }; };
    if (!conApp) return;
    const disco = window.__disco = { nomi: [], byte: 0, chiusi: 0, tasti: null };
    window.socialbotApp = { versione: '9.9.9', diretto: () => true, usaDiretto: async () => true, diretta: async () => ({ stato: 404, dati: {} }), racconta: async () => {}, comando: (f) => { window.__comanda = f; }, tasti: async (m) => { disco.tasti = m; return []; }, misure: async () => ({ cpu: 12.3, libero: 50e9 }),
      registra: async (c, d) => { if (c === 'apri') { disco.nomi.push(d); return { ok: true, nome: 'prova.' + d }; } if (c === 'pezzo') disco.byte += d.length; if (c === 'chiudi') disco.chiusi++; return { ok: true, cartella: '/video' }; } };
  }, app);
  await p.goto(`http://127.0.0.1:${porta}/?demo=1&studio=1&lang=it&finestra=studio`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof STUDIO !== 'undefined' && !!STUDIO.doc && !!STUDIO.regia && !!document.querySelector('.obs-corpo'), null, { timeout: 30_000 });
  await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); document.querySelectorAll('.toast').forEach((t) => t.remove()); });
  await p.waitForTimeout(500);
  return p;
}
const quadro = (p) => p.evaluate(() => {
  const r = (e) => { const x = e.getBoundingClientRect(); return { x: x.left, y: x.top, w: x.width, h: x.height, giu: x.bottom, dx: x.right }; };
  const docks = [...document.querySelectorAll('.obs-corpo .obs-dock')].map((d) => ({ d: d.dataset.dock, z: d.parentElement.className.split('-').pop(), ...r(d) }));
  return { docks, tela: r(document.getElementById('studio-palco-prog')), barra: r(document.querySelector('.obs-barra')), scorre: Math.max(document.documentElement.scrollHeight - innerHeight, document.documentElement.scrollWidth - innerWidth), H: innerHeight, W: innerWidth };
});

for (const [width, height] of [[1440, 860], [900, 600]]) {
  const ctx = await b.newContext({ serviceWorkers: 'block' }), p = await apri(ctx, { width, height }), q = await quadro(p);
  ok(`${width}×${height}: tela e pannelli stanno tutti nello schermo, senza scorrere`, q.scorre <= 0 && q.docks.length === 7 && q.tela.h > 90 && Math.abs(q.tela.w / q.tela.h - 16 / 9) < .05 && [...q.docks, q.tela, q.barra].every((x) => x.w > 60 && x.x >= -1 && x.y >= 0 && x.dx <= q.W + 1 && x.giu <= q.H + 1), JSON.stringify({ tela: q.tela, scorre: q.scorre, n: q.docks.length }));
  await ctx.close();
}

const ctx = await b.newContext({ serviceWorkers: 'block' });
let p = await apri(ctx, { width: 1440, height: 860 });
const zona = async (d) => (await quadro(p)).docks.find((x) => x.d === d)?.z;
{
  const a = await p.locator('[data-dock="scene"] .obs-testa').boundingBox(), c = await p.locator('[data-dock="chat"]').boundingBox();
  await p.mouse.move(a.x + 60, a.y + 10); await p.mouse.down(); await p.mouse.move(a.x + 200, a.y - 80, { steps: 4 }); await p.mouse.move(c.x + 80, c.y + c.height - 10, { steps: 6 }); await p.mouse.up();
  const dopo = await p.evaluate(() => STUDIO.regia.vista().dx);
  ok('un pannello trascinato per il titolo va dove lo lasci', dopo.join() === 'prop,chat,scene' && await zona('scene') === 'dx', dopo.join());
  await p.click('[data-obs-dock="trans"]'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter');
  ok('dal menu del pannello, da tastiera, si nasconde', await zona('trans') === undefined);
  const prima = await quadro(p);
  await p.focus('.obs-div-giu'); for (let i = 0; i < 4; i++) await p.keyboard.press('ArrowDown');
  await p.waitForTimeout(150);
  const poi = await quadro(p);
  ok('il divisore si muove anche da tastiera, e la tela prende lo spazio', poi.tela.h > prima.tela.h + 30, `${Math.round(prima.tela.h)} → ${Math.round(poi.tela.h)}`);
  await p.close(); p = await apri(ctx, { width: 1440, height: 860 });
  const q = await quadro(p);
  ok('alla riapertura i pannelli sono dove li avevi lasciati', await zona('scene') === 'dx' && await zona('trans') === undefined && Math.abs(q.tela.h - poi.tela.h) < 3);
  await p.click('[data-obs="pannelli"]'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter');
  ok('«Rimetti tutto com’era» li riporta al loro posto', await zona('scene') === 'giu' && await zona('trans') === 'giu', JSON.stringify(await p.evaluate(() => STUDIO.regia.vista())));
}
{
  await p.click('[data-obs="impostazioni"]');
  const su = await p.evaluate(() => { const i = document.getElementById('studio-impostazioni'); return !i.hidden && i.contains(document.activeElement) && i.contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2)); });
  await p.keyboard.press('ArrowDown');
  const uno = await p.evaluate(() => ({ aperti: [...document.querySelectorAll('.obs-fogli > section')].filter((s) => !s.hidden).map((s) => s.querySelector('h3').textContent), scelta: document.querySelector('.obs-schede [aria-selected="true"]').textContent }));
  ok('le impostazioni si aprono sopra allo Studio, una scheda per volta', su && uno.aperti.length === 1 && uno.aperti[0] === uno.scelta, JSON.stringify(uno));
  await p.keyboard.press('Escape');
  ok('Esc le chiude, e il fuoco torna dov’era', await p.evaluate(() => document.getElementById('studio-impostazioni').hidden && document.activeElement?.dataset.obs === 'impostazioni'));
}
{
  await p.evaluate(() => { studioApriImpostazioni(true); STUDIO.regia.foglio('studio-tasti-box'); });
  await p.focus('[data-tasto="scena2"]'); await p.keyboard.press('Control+c');
  const no = await p.evaluate(() => STUDIO.tasti.scena2 || '');
  await p.keyboard.press('F8');
  await p.evaluate(() => { studioApriImpostazioni(false); if (STUDIO.doc.scene.length < 2) studioNuovaScena('Seconda'); studioVaiInOnda(STUDIO.doc.scene[0].id); document.activeElement?.blur(); });
  await p.waitForTimeout(500); await p.keyboard.press('F8'); await p.waitForTimeout(500);
  const r = await p.evaluate(() => ({ t: STUDIO.tasti.scena2, onda: STUDIO.doc.inOnda === STUDIO.doc.scene[1].id }));
  ok('un tasto scelto manda in onda la sua scena', r.t === 'F8' && r.onda, JSON.stringify(r));
  ok('copia e incolla restano al computer', no === '', no);
}
{
  await p.evaluate(() => { document.querySelector('[data-add="testo"]').click(); studioVaiInOnda(STUDIO.doc.scene[1].id); });
  await p.click('#studio-registra');
  await p.waitForFunction(() => STUDIO.reg && !STUDIO.regInizia, null, { timeout: 15_000 });
  await p.evaluate(async () => {
    const A = STUDIO.audio, o = A.ac.createOscillator(); o.connect(A.gMaster); o.start(); window.__osc = o;
    await new Promise((ok) => setTimeout(ok, 3000));
  });
  const rec = await p.evaluate(() => document.getElementById('obs-dati').textContent);
  // Andare in diretta mentre si registra: l'audio e' lo stesso, il file continua.
  const stesso = await p.evaluate(async () => {
    const prima = STUDIO.audio, avvia = studioAvviaFormato;
    studioAvviaFormato = async () => { throw new Error('prova'); };
    STUDIO.dir = { ...(STUDIO.dir || {}), twitch: { su: true, keyOk: true }, server: { pronta: true, manca: [], rtmps: true } };
    studioDirettePerFormato = () => ({ o: ['twitch'], v: [] });
    try { await avviaLive({ ripresa: true }); } finally { studioAvviaFormato = avvia; }
    return { audio: STUDIO.audio === prima && prima.ac.state === 'running', reg: !!STUDIO.reg };
  });
  ok('andando in diretta la registrazione continua con lo stesso audio', stesso.audio && stesso.reg, JSON.stringify(stesso));
  await p.click('#studio-registra');
  await p.waitForFunction(() => !STUDIO.reg, null, { timeout: 15_000 });
  const v = await p.evaluate(async () => {
    const blob = new Blob(window.__pezzi, { type: 'video/webm' }), el = document.createElement('video');
    if (!blob.size) return { byte: 0 };
    el.src = URL.createObjectURL(blob); el.muted = true;
    await new Promise((ok, no) => { el.onloadeddata = ok; el.onerror = () => no(new Error('non si apre')); });
    const suono = await new OfflineAudioContext(2, 48000, 48000).decodeAudioData(await blob.arrayBuffer()).catch(() => null);
    let picco = 0; for (const x of suono?.getChannelData(0) || []) picco = Math.max(picco, Math.abs(x));
    await el.play(); await new Promise((ok) => setTimeout(ok, 1200));
    const c = document.createElement('canvas'); c.width = 320; c.height = 180; const x = c.getContext('2d'); x.drawImage(el, 0, 0, 320, 180);
    let pieni = 0; const d = x.getImageData(0, 0, 320, 180).data; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 200) pieni++;
    return { byte: blob.size, w: el.videoWidth, h: el.videoHeight, secondi: suono?.duration || 0, picco, pieni, chiuso: window.__chiuso, audioSpento: !STUDIO.audio };
  }).catch((e) => ({ errore: e.message }));
  ok('quello che si salva è un video che si riapre, con la scena e l’audio', v.w === 1280 && v.h === 720 && v.secondi > 2 && v.picco > .1 && v.pieni > 20 && v.chiuso, JSON.stringify(v));
  ok('la barra in basso lo dice, e a fine registrazione il mixer si spegne', /REC 0/.test(rec) && v.audioSpento !== false, rec);
}
await ctx.close();
{
  const cx = await b.newContext({ serviceWorkers: 'block' }), a = await apri(cx, { width: 1280, height: 760, app: true });
  await a.evaluate(() => window.__comanda('dock:remoti'));
  const dopo = await quadro(a);
  await a.evaluate(() => window.__comanda('azione:registra'));
  await a.waitForFunction(() => STUDIO.reg && !STUDIO.regInizia, null, { timeout: 15_000 }); await a.waitForTimeout(1600);
  await a.evaluate(() => window.__comanda('azione:registra'));
  await a.waitForFunction(() => !STUDIO.reg && window.__disco.chiusi, null, { timeout: 15_000 });
  const d = await a.evaluate(() => ({ ...window.__disco, dati: document.getElementById('obs-dati').textContent, torna: !!document.querySelector('[data-fin="torna"]'), carta: !!document.querySelector('.obs-fogli #studio-app') }));
  ok('nell’app il menu comanda lo Studio, e la registrazione va sul disco a pezzi', dopo.docks.some((x) => x.d === 'remoti') && d.nomi.length === 1 && d.byte > 5000 && d.chiusi === 1, JSON.stringify(d));
  ok('nell’app si vedono carico e spazio sul disco, e niente «Rimettilo nel sito»', /CPU 12%/.test(d.dati) && /47 GB/.test(d.dati) && !d.torna && d.carta, d.dati);
  await cx.close();
}
ok('nessun errore di pagina', !errori.length, errori.join(' | '));
await b.close(); await chiudi();
console.log(rossi ? `\n${rossi} promesse non tengono.` : '\nLo Studio nella sua finestra tiene. ✓');
process.exit(rossi ? 1 : 0);
