// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA CAMPANELLA SI PRESENTA (docs/NOTIFICHE.md, «La prima volta»), e lo Studio
// sta al suo posto. Nel pannello vero, da telefono e da computer:
//  · la prima volta il pannello delle novita' esce, vola nella campanella e un
//    fumetto dice dove sono finite; la volta dopo non torna;
//  · in diretta e sopra un'altra finestra aspetta il suo momento;
//  · il fumetto sta nello schermo, sotto la campanella, e aprirla lo chiude;
//  · le righe dello Studio, per chi non prova l'app, stanno in una sezione loro
//    e non accendono il numero.
//
//   node scripts/verifica-campanella.mjs [--selftest | --rompi=N]
import './_dati-usa-e-getta.mjs';
import { apriBrowser, apriSito, chromiumQui } from './_sito.mjs';
import { autoprova } from './_studio.mjs';

const DIFETTI = [
  ['/app.js', '  CAMPANA.d.presenta = false;\n', '', 'torna ogni volta', /la volta dopo non torna/, 1],
  ['/app.js', 'd.style.top = `${r.bottom + 12}px`;', 'd.style.top = `${innerHeight - 60}px`;', 'il fumetto è altrove', /sotto la campanella/, 1],
  ['/app.js', 'CAMPANA.d.inOnda || STUDIO.live || occupatoPerInvito()) { CAMPANA.foglietto = setTimeout(presentaCampanella', 'false) { CAMPANA.foglietto = setTimeout(presentaCampanella', 'esce anche in diretta', /in diretta aspetta/, 1],
  ['/app.js', "  api('/api/notifiche/presentata', { method: 'POST' }).catch(() => {});\n", '', 'il server non lo sa', /il server lo sa/, 2],
  ['/app.js', '+ (appAggVoce() ? 1 : 0);', '+ (CAMPANA.nov?.studio?.length ? 1 : 0);', 'lo Studio accende il numero', /non accende il numero/, 2],
  ['/app.js', 'Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w + 34))', 'r.left', 'il fumetto esce dallo schermo', /dentro lo schermo/, 2],
  ['/app.js', 'd.remove(); apriNotifiche(); });', 'd.remove(); });', 'il fumetto non apre niente', /apre le notifiche/, 2],
];
const rotti = autoprova(DIFETTI);
if (!await chromiumQui()) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
let rossi = 0;
const dice = (si, cosa, perche = '') => { if (!si) rossi++; console.log(`  ${si ? '✓' : '✗'} ${cosa}${si || !perche ? '' : ` — ${perche}`}`); };
const b = await apriBrowser(), { base, chiudi } = await apriSito();
for (const [nome, w, h, tel] of [['computer', 1360, 820, false], ['telefono', 390, 800, true]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: tel, hasTouch: tel, serviceWorkers: 'block' }), p = await ctx.newPage(), errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  await p.addInitScript(() => localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })));
  await p.goto(`${base}/?demo=1&lang=it`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof CAMPANA !== 'undefined' && CAMPANA.d && document.getElementById('campana'), null, { timeout: 20_000 });
  await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); window.detto = []; const vera = api; api = (via, o) => { if (o?.method === 'POST') detto.push(via); return vera(via, o); }; clearTimeout(CAMPANA.foglietto); });
  const conto = await p.evaluate(() => { const o = notificheInOrdine(); return [o.accese, o.attese.length + o.fatti.length + o.nuove.length + o.novita.length, CAMPANA.nov.studio.length]; });
  dice(conto[2] > 0 && conto[0] === conto[1], `${nome}: lo Studio non accende il numero (${conto[0]})`, `${conto[0]} accese per ${conto[1]} cose`);
  await p.evaluate(() => { CAMPANA.d.presenta = CAMPANA.d.inOnda = true; presentaCampanella(); });
  dice(!await p.$('#campana-arriva'), `${nome}: in diretta aspetta`);
  await p.evaluate(() => { document.getElementById('campana-arriva')?.remove(); clearTimeout(CAMPANA.foglietto); CAMPANA.d.inOnda = false; CAMPANA.d.presenta = true; presentaCampanella(); });
  dice(!!await p.$('#campana-arriva'), `${nome}: la prima volta il pannello esce`);
  await p.click('#campana-arriva button');
  await p.waitForSelector('#campana-dice', { timeout: 5000 }).catch(() => {});
  const m = await p.evaluate(() => { const d = document.getElementById('campana-dice')?.getBoundingClientRect(), c = document.getElementById('campana').getBoundingClientRect(); return d && { d: [d.left, d.right, d.top], c: [c.left + c.width / 2, c.bottom], w: innerWidth, resta: !!document.getElementById('campana-arriva') }; });
  dice(m && !m.resta && m.d[0] <= m.c[0] && m.d[1] >= m.c[0] && m.d[2] - m.c[1] > 0 && m.d[2] - m.c[1] < 40, `${nome}: il pannello se ne va e il fumetto sta sotto la campanella`, JSON.stringify(m));
  dice(m && m.d[0] >= 0 && m.d[1] <= m.w, `${nome}: e dentro lo schermo`, JSON.stringify(m));
  dice(await p.evaluate(() => detto.includes('/api/notifiche/presentata')), `${nome}: il server lo sa`);
  await p.evaluate(() => document.getElementById('campana-dice')?.click());
  dice(!!await p.$('#finestra-notifiche[open]') && !await p.$('#campana-dice'), `${nome}: il fumetto apre le notifiche`);
  const st = await p.evaluate(() => { const d = document.getElementById('ntf-studio'); const s = d && !d.open; d?.querySelector('summary').click(); return [s, !!d?.querySelector('[data-nov-vai="studio"]')]; });
  dice(st[0] && st[1], `${nome}: la sezione dello Studio e' chiusa, e porta li'`);
  await p.evaluate(() => { document.getElementById('finestra-notifiche')?.close(); presentaCampanella(); });
  dice(!await p.$('#campana-arriva'), `${nome}: la volta dopo non torna`);
  dice(!errori.length, `${nome}: nessun errore`, errori[0]);
  await ctx.close();
}
await b.close(); await chiudi();
console.log(rossi ? `\n${rossi} promesse non tengono. ✗` : '\nLa campanella si presenta una volta, e lo Studio sta al suo posto. ✓');
process.exit(rossi ? 1 : 0);
