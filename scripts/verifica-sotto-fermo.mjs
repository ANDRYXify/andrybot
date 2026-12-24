// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PAGINA SOTTO STA FERMA (docs/NOTIFICHE.md, «Col dito»). Con un riquadro
// aperto, il dito e la rotella muovono solo quello che il riquadro ha da
// scorrere. Segnalato dal telefono: «apri le notifiche, scrolli, e scorre sotto».
// Dita vere (eventi di tocco del browser), non `scrollTo`.
//
// Uso: node scripts/verifica-sotto-fermo.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-sotto-fermo.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { autoprova, promesse } from './_studio.mjs';

const DIFETTI = [
  ['/app.js', "const STRATI = 'dialog, ", "const STRATI = '", 'le finestre di sistema non trattengono il dito', /^\s*✗ notifiche, dal titolo/],
  ['/style.css', 'overflow-y: auto; overscroll-behavior: contain; max-height: min(56vh, 28rem)', 'overflow-y: auto; max-height: min(56vh, 28rem)', 'finita la lista, si muove la pagina', /✗ notifiche, in fondo/],
  ['/app.js', '#cerca-overlay, #drawer, #backdrop, #studio-tel', '#drawer, #studio-tel', 'la ricerca e il velo del menù lasciano passare il dito', /✗ (ricerca, da fuori|menù, dal velo)/],
  ['/style.css', 'overflow-y: auto; overscroll-behavior: contain; padding: .6rem; display: none;', 'overflow-y: auto; padding: .6rem; display: none;', 'finito il menù, si muove la pagina', /✗ menù, in fondo/, 2],
  ['/app.js', "if (x && el.type === 'range') return;", '', 'i cursori non si trascinano più', /✗ un cursore/],
  ['/app.js', "(menu && !document.body.classList.contains('menu-aperto'))", 'false', 'la colonna fissa ferma la rotella', /✗ al computer, sulla colonna/],
  ['/app.js', "if (n.matches(STRATI)) fermaSotto(n);", '', 'i riquadri nati dopo restano senza guardia', /✗ notifiche, da fuori/, 2],
  ['/app.js', '(alto && /auto|scroll/.test(s.overflowY)) || ', '', 'non scorre più niente, nemmeno i riquadri alti', /✗ domanda più alta/],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser();
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];

async function pannello(opz) {
  const ctx = await b.newContext({ serviceWorkers: 'block', ...opz }), p = await ctx.newPage();
  p.setDefaultTimeout(8000); p.on('pageerror', (e) => errori.push(e.message));
  if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  await p.addInitScript(() => localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })));
  await p.goto(`${base}/?demo=1&menu=elenco&lang=it#moduli`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof CAMPANA !== 'undefined' && !!CAMPANA.d && !!window.SB_CERCA && document.documentElement.scrollHeight > 3000, null, { timeout: 30_000 });
  await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); scrollTo({ top: 600, behavior: 'instant' }); });
  return { ctx, p };
}

const { ctx, p } = await pannello({ viewport: { width: 390, height: 780 }, hasTouch: true, isMobile: true }), cdp = await ctx.newCDPSession(p);
const tocco = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
// Lo slancio continua dopo che il dito si è alzato: si misura quando pagina e lista sono ferme da otto fotogrammi.
const quieto = (sel, inFondo = false) => p.evaluate(async ([s, giu]) => {
  const l = document.querySelector(s); let v = '', n = 0;
  for (let i = 0; i < 240 && n < 8; i++) {
    if (giu) l.scrollTop = l.scrollHeight;
    await new Promise(requestAnimationFrame);
    const w = `${scrollY}|${l?.scrollTop}`; n = w === v ? n + 1 : 0; v = w;
  }
}, [sel, inFondo]);
async function dito(x, y, dx, dy, lista = 'body') {
  await tocco('touchStart', x, y);
  for (let i = 1; i <= 8; i++) { await tocco('touchMove', x + dx * i / 8, y + dy * i / 8); await p.waitForTimeout(12); }
  await tocco('touchEnd'); await quieto(lista);
}
const guarda = (sel) => p.evaluate((s) => [Math.round(scrollY), Math.round(document.querySelector(s)?.scrollTop || 0)], sel);
const riga = async (sel) => { const r = await p.locator(sel).first().boundingBox(); return { x: r.x + r.width / 2, su: r.y, mezzo: r.y + Math.min(r.height, 760 - r.y) / 2, giu: Math.min(r.y + r.height, 776) }; };
// Da un punto, in su e in giù: la pagina non si muove. `muove` è la lista che invece deve scorrere.
async function fermo(cosa, x, y, { lista = 'body', muove = false, giu = false } = {}) {
  let sotto = 0, corsa = 0;
  for (const dy of giu ? [-180] : [-180, 180]) {
    const prima = await guarda(lista); await dito(x, y, 0, dy, lista); const dopo = await guarda(lista);
    sotto = Math.max(sotto, Math.abs(dopo[0] - prima[0])); corsa = Math.max(corsa, Math.abs(dopo[1] - prima[1]));
  }
  ok(cosa, sotto === 0 && (!muove || corsa > 40), `la pagina si è mossa di ${sotto} px${muove ? `, la lista di ${corsa}` : ''}`);
}
// L'ultimo tratto lo fa il dito: `scrollTop` si ferma al pixel intero, il fondo
// vero sta a mezzo pixel, e il gesto dopo consumerebbe quello invece di passare oltre.
const inFondo = async (sel) => { await quieto(sel, true); const { x, mezzo } = await riga(sel); await dito(x, mezzo, 0, -90, sel); };
const via = async (sel) => { await p.waitForFunction((s) => !document.querySelector(s), sel).catch(() => {}); };

const prima = await guarda('body'); await dito(195, 500, 0, -180);
ok('senza riquadri la pagina scorre col dito', (await guarda('body'))[0] > prima[0] + 40);

await p.evaluate(() => apriNotifiche()); await p.waitForTimeout(450);
let r = await riga('#ntf-corpo'), t = await riga('#finestra-notifiche');
await fermo('notifiche, la lista scorre e la pagina no', r.x, r.mezzo, { lista: '#ntf-corpo', muove: true });
await inFondo('#ntf-corpo');
await fermo('notifiche, in fondo alla lista', r.x, r.mezzo, { lista: '#ntf-corpo', giu: true });
await fermo('notifiche, dal titolo', t.x - 60, t.su + 24);
await fermo('notifiche, da fuori', t.x, t.su - 14);
await p.evaluate(() => { document.getElementById('ntf-corpo').innerHTML = '<p>Una cosa sola.</p>'; }); await p.waitForTimeout(120);
r = await riga('#ntf-corpo');
await fermo('notifiche, con una riga sola', r.x, r.mezzo);
await p.evaluate(() => document.getElementById('finestra-notifiche').close()); await via('#finestra-notifiche');

await p.evaluate(() => window.SB_CERCA.apri()); await p.waitForTimeout(450);
r = await riga('.cerca-corpo'); t = await riga('.cerca-box');
await fermo('ricerca, la lista scorre e la pagina no', r.x, r.mezzo, { lista: '.cerca-corpo', muove: true });
await fermo('ricerca, da fuori', t.x, t.su - 12);
await p.keyboard.press('Escape'); await p.waitForTimeout(450);

await p.evaluate(() => apriMenu()); await p.waitForTimeout(500);
r = await riga('#drawer');
await inFondo('#drawer');
await fermo('menù, in fondo', r.x, 500, { lista: '#drawer', giu: true });
await fermo('menù, dal velo', 20, 500);
await p.evaluate(() => chiudiMenuMobile()); await p.waitForTimeout(600);

await p.evaluate(() => { chiediSe({ titolo: 'Prova', testo: 'Una domanda corta.', si: 'Sì' }); }); await p.waitForTimeout(450);
r = await riga('.mdl-carta');
await fermo('domanda, da dentro', r.x, r.su + 20);
await fermo('domanda, da fuori', r.x, Math.max(20, r.su - 30));
await p.evaluate(() => { document.querySelector('.mdl-carta').insertAdjacentHTML('beforeend', '<input type="range" id="p-cur" min="0" max="100" value="10" style="width:100%">'); });
r = await p.locator('#p-cur').boundingBox();
await dito(r.x + r.width * .1 + 4, r.y + r.height / 2, 160, 0);
ok('un cursore dentro un riquadro si trascina', await p.evaluate(() => Number(document.getElementById('p-cur').value)) > 40);
await p.evaluate(() => { document.querySelector('.mdl-carta').insertAdjacentHTML('beforeend', '<div style="height:900px"></div>'); }); await p.waitForTimeout(150);
await fermo('domanda più alta dello schermo, scorre lei e la pagina no', 195, 500, { lista: '.mdl-chiedi', muove: true });
await p.keyboard.press('Escape'); await via('.mdl-chiedi');
const poi = await guarda('body'); await dito(195, 500, 0, -180);
ok('chiuso tutto, la pagina torna a scorrere', (await guarda('body'))[0] > poi[0] + 40);
await ctx.close();

const largo = await pannello({ viewport: { width: 1360, height: 800 } }), q = largo.p;
const rotella = (sel) => q.evaluate((s) => { const e = new WheelEvent('wheel', { deltaY: 120, bubbles: true, cancelable: true }); document.querySelector(s).dispatchEvent(e); return e.defaultPrevented; }, sel);
ok('al computer, sulla colonna fissa la rotella resta libera', !(await rotella('#drawer .drawer-grp, #drawer .drawer-voce')));
await q.evaluate(() => apriNotifiche()); await q.waitForTimeout(400);
const y = await q.evaluate(() => scrollY), f = await q.locator('#finestra-notifiche').boundingBox();
await q.mouse.move(f.x + 60, f.y + 20); await q.mouse.wheel(0, 400); await q.mouse.move(200, 700); await q.mouse.wheel(0, 400); await q.waitForTimeout(300);
ok('al computer, con le notifiche aperte la rotella non muove la pagina', await q.evaluate(() => scrollY) === y);

ok('nessun errore di pagina', !errori.length, errori.join(' | '));
await b.close(); await chiudi();
console.log(rossi() ? `\n${rossi()} promesse non tengono.` : '\nCon un riquadro aperto, sotto sta tutto fermo. ✓');
process.exit(rossi() ? 1 : 0);
