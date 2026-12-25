// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LO STUDIO SI APRE IN FRETTA. Il pannello vero, servito dal montaggio vero
// degli statici (impronte e minifica), con ogni risposta che ci mette un po':
//  · i pezzi dello Studio partono insieme, non uno dopo l'altro;
//  · la seconda volta non se ne chiede piu' nessuno;
//  · un modulo ha un indirizzo solo, senno' il browser ne fa due copie;
//  · mentre si aspetta si vede lo Studio che si prepara, e poi sparisce;
//  · se la rete cade a meta' lo si dice, col tasto per riprovare.
//
//   node scripts/verifica-studio-parte.mjs [--selftest | --rompi=N] [--foto=DIR]
import './_dati-usa-e-getta.mjs';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import { apriBrowser, apriSito, chromiumQui, PUB } from './_sito.mjs';
import { autoprova, CON_DISPOSITIVI } from './_studio.mjs';
import { creaImpronte, montaStatici } from '../src/web/impronte.js';

const DIFETTI = [
  ['/app.js', "async function caricaStudio() {\n  studioAnticipa();\n", 'async function caricaStudio() {\n', 'i pezzi tornano in fila', /partono insieme/, 1],
  ['/app.js', "if (STUDIO_FINESTRA || location.hash === '#studio') studioAnticipa();\n", '', 'niente anticipo alla partenza', /partono insieme/, 1],
  ['/app.js', "  if (!STUDIO.doc) studioPrepara('su');\n", '', 'si aspetta davanti al vuoto', /si vede lo Studio che si prepara/, 1],
  ['/style.css', 'height: calc(100dvh - 100px); min-height: 340px; overflow: hidden;', '', 'il cartello esce dallo schermo', /tutto nello schermo/, 2],
  ['/app.js', "  renderStudioTutto();\n  studioPrepara('');\n", '  renderStudioTutto();\n', 'il cartello resta', /poi sparisce/, 2],
  ['/app.js', "studioPrepara('no'); }); }", '}); }', 'la caduta non si dice', /la rete cade/, 2],
];
const rotti = autoprova(DIFETTI);
if (!await chromiumQui()) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
let rossi = 0;
const dice = (si, cosa, perche = '') => { if (!si) rossi++; console.log(`  ${si ? '✓' : '✗'} ${cosa}${si || !perche ? '' : ` — ${perche}`}`); };
const FOTO = process.argv.find((a) => a.startsWith('--foto='))?.slice(7), RITARDO = 250;

const b = await apriBrowser(CON_DISPOSITIVI), finto = await apriSito(), imp = creaImpronte(PUB), app = express();
let giri = [], rompi = '', trattieni = null;
app.use((q, r, n) => {
  const js = q.path.startsWith('/js/');
  if (js) giri.push({ via: q.path, url: q.originalUrl, ora: Date.now() });
  if (rompi && q.path === rompi) return r.destroy();
  if (trattieni && q.path === '/js/studio-registra.js') return void trattieni.then(n);
  setTimeout(n, js ? RITARDO : 0);
});
app.get('/', (q, r) => r.type('html').send(imp.marca(fs.readFileSync(path.join(PUB, 'index.html'), 'utf8'))));
app.use((q, r, n) => (rotti.has(q.path) ? r.type(path.extname(q.path)).send(q.path.endsWith('.js') ? imp.collega(q.path, rotti.get(q.path)) : rotti.get(q.path)) : n()));
montaStatici(app, PUB, { impronte: imp });
app.use(async (q, r) => {
  const x = await fetch(finto.base + q.originalUrl).catch(() => null);
  if (!x) return r.status(502).end();
  r.status(x.status).type(x.headers.get('content-type') || 'text/plain').send(Buffer.from(await x.arrayBuffer()));
});
const srv = app.listen(0, '127.0.0.1');
await new Promise((f) => srv.once('listening', f));
const base = `http://127.0.0.1:${srv.address().port}`;

const pronto = () => typeof STUDIO !== 'undefined' && !!STUDIO.doc && !!document.querySelector('.obs-corpo');
async function apri(ctx, { width = 1440, height = 900, dove = '&finestra=studio' } = {}) {
  const p = await ctx.newPage(); giri = [];
  await p.setViewportSize({ width, height });
  await p.addInitScript(() => localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })));
  await p.goto(`${base}/?demo=1&studio=1&lang=it${dove}`, { waitUntil: 'domcontentloaded' });
  return p;
}
const cartello = (p) => p.evaluate(() => {
  const el = document.getElementById('studio-prepara'), r = el?.getBoundingClientRect(), s = r && document.elementFromPoint(r.x + r.width / 2, r.y + Math.min(r.height, innerHeight) / 3);
  return { su: !!r?.width && r.height > 300 && !!s && el.contains(s), intero: !!r && r.bottom <= innerHeight + 1 && el.scrollHeight <= el.clientHeight + 1, testo: el?.innerText.trim() || '' };
});

{
  const ctx = await b.newContext();
  // Un pezzo resta per strada finche' non si e' guardato: cosi' l'attesa dura
  // quanto serve, su qualunque macchina.
  let libera; trattieni = new Promise((f) => { libera = f; });
  let p = await apri(ctx);
  const visto = await p.waitForFunction(() => document.getElementById('studio-prepara')?.offsetHeight > 300, null, { timeout: 6000 }).then(() => true, () => false);
  await p.waitForTimeout(900);
  const c = visto ? await cartello(p) : { su: false, testo: '' };
  if (FOTO && visto) await p.screenshot({ path: path.join(FOTO, 'studio-si-prepara.png') });
  if (FOTO && visto) for (const [w, h, t] of [[1440, 900, 'dark'], [390, 844, 'light']]) { await p.setViewportSize({ width: w, height: h }); await p.evaluate((x) => { TEMA = x; applicaTema(); }, t); await p.waitForTimeout(300); await p.screenshot({ path: path.join(FOTO, `studio-si-prepara-${w}-${t}.png`) }); }
  if (FOTO) await p.setViewportSize({ width: 1440, height: 900 });
  dice(c.su && c.intero && /Preparo lo Studio/.test(c.testo), 'mentre si aspetta si vede lo Studio che si prepara, tutto nello schermo', JSON.stringify(c));
  libera(); trattieni = null;
  await p.waitForFunction(pronto, null, { timeout: 30_000 });
  await p.waitForTimeout(400);
  dice(!(await cartello(p)).su, 'poi sparisce');
  const studio = giri.filter((g) => /\/(studio-|app-guscio)/.test(g.via));
  // Quando la pagina li chiede, non quando arrivano: qui il browser ha sei fili,
  // sul sito vero (HTTP/2) ne ha quanti ne servono.
  const chiesti = await p.evaluate(() => performance.getEntriesByType('resource').map((e) => ({ via: new URL(e.name).pathname, ora: e.startTime })).filter((e) => /^\/js\/(studio-|app-guscio)/.test(e.via)));
  const da = Math.min(...chiesti.map((g) => g.ora)), tardi = chiesti.filter((g) => g.ora - da > RITARDO * .8).map((g) => g.via);
  dice(chiesti.length > 10 && !tardi.length, 'i pezzi dello Studio partono insieme', `${chiesti.length} pezzi, in ritardo: ${tardi.join(' ')}`);
  const doppi = Object.entries(Object.groupBy(giri, (g) => g.via)).filter(([, v]) => new Set(v.map((x) => x.url)).size > 1).map(([k]) => k);
  dice(!doppi.length, 'ogni modulo ha un indirizzo solo', doppi.join(' '));
  const nudi = studio.filter((g) => !/\?v=[0-9a-f]{8}$/.test(g.url)).map((g) => g.url);
  dice(!nudi.length, 'e porta la sua impronta', nudi.join(' '));
  await p.close();
  if (rotti.serve(/seconda volta/)) {
    p = await apri(ctx);
    await p.waitForFunction(pronto, null, { timeout: 30_000 });
    const ancora = giri.filter((g) => /\/(studio-|app-guscio)/.test(g.via)).map((g) => g.via);
    dice(!ancora.length, 'la seconda volta non se ne chiede piu’ nessuno', ancora.join(' '));
    await p.close();
  }
  await ctx.close();
}
if (rotti.serve(/la rete cade/)) {
  const ctx = await b.newContext({ serviceWorkers: 'block' });
  rompi = '/js/studio-media.js';
  const p = await apri(ctx, { width: 1280, height: 800 });
  const detto = await p.waitForFunction(() => document.querySelector('#studio-prepara.no:not([hidden]) [data-fin="ricarica"]')?.offsetHeight > 0, null, { timeout: 9000 }).then(() => true, () => false);
  if (FOTO) await p.screenshot({ path: path.join(FOTO, 'studio-non-parte.png') });
  dice(detto, 'se la rete cade a metà lo si dice, col tasto per riprovare');
  rompi = '';
  if (detto) {
    await p.click('#studio-prepara [data-fin="ricarica"]');
    dice(await p.waitForFunction(pronto, null, { timeout: 30_000 }).then(() => true, () => false), 'e «Riprova» lo apre davvero');
  }
  await ctx.close();
}
await b.close(); srv.close(); await finto.chiudi();
console.log(rossi ? `\n${rossi} promesse non tengono. ✗` : '\nLo Studio si apre in un colpo solo, e mentre si apre si vede. ✓');
process.exit(rossi ? 1 : 0);
