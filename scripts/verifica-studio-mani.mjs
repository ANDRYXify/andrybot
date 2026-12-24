// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LO STUDIO CON LE MANI (docs/DIRETTA.md, «Con il mouse, come ti viene»). In un
// browser vero: tasto destro, doppio clic, file trascinati, annulla e rifai, e i
// pannelli staccati, che da un'altra finestra comandano lo stesso Studio.
//
// Uso: node scripts/verifica-studio-mani.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-studio-mani.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { apriStudio, autoprova, avvisi, promesse } from './_studio.mjs';

const DIFETTI = [
  ['/app.js', "panel.addEventListener('contextmenu', (ev) => conErrore(() => onStudioDestro(ev)));", '', 'il tasto destro non fa niente', /tasto destro su una fonte/, 2],
  ['/app.js', "panel.addEventListener('dblclick', onStudioDoppio);", '', 'il doppio clic non fa niente', /doppio clic su un file che manca/, 2],
  ['/app.js', "panel.addEventListener('drop', onStudioLascia);", '', 'i file trascinati si perdono', /due file trascinati/, 2],
  ['/app.js', '!(ritocco && STORIA.ritocco && performance.now() - STORIA.quando < 700)', '!(performance.now() - STORIA.quando < 700)', 'due azioni in fretta diventano un passo solo', /Annulla rimette tutto/, 3],
  ['/js/studio-finestre.js', 'casa.dispatchEvent(copia);', '', 'dalla finestra staccata i comandi non arrivano', /comanda lo stesso Studio/],
  ['/js/studio-finestre.js', 'if (!uscita) chiusa(d, a.sezione);', '', 'chiusa la finestra, il pannello sparisce', /torna al suo posto/],
  ['/js/studio-finestre.js', "casa.style.visibility = 'hidden';", '', 'il pannello staccato si vede prima nudo', /finché non è vestito/],
  ['/js/studio-menu.js', "if (ev.key === 'Escape' || ev.key === 'Tab') {", "if (ev.key === 'Tab') {", 'Esc non chiude il menu', /Esc lo chiude/],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser();
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];
const ctx = await b.newContext({ serviceWorkers: 'block' }), p = await apriStudio(ctx, base, { height: 860, rotti, errori });
const menu = (dove = p) => dove.evaluate(() => [...document.querySelectorAll('.obs-menu button')].map((x) => x.textContent.replace('✓', '')));
const fonti = () => p.evaluate(() => studioSceneAttiva().fonti.map((f) => f.nome).join());
let scelta = null; p.on('filechooser', (c) => { scelta = c; }); // sempre in ascolto: acceso al momento, a volte arriva tardi
const aspetta = (ms) => p.waitForTimeout(ms), finche = (fai, arg) => p.waitForFunction(fai, arg, { timeout: 8000 }).catch(() => {});

await p.evaluate(() => { const s = studioSceneAttiva(); s.fonti = s.fonti.filter((x) => x.tipo === 'overlay'); s.fonti.unshift(STUDIO.M.nuovaFonte('immagine', { nome: 'sfondo.png', media: { impronta: 'ab'.repeat(32), nome: 'sfondo.png', mime: 'image/png', byte: 9, w: 1920, h: 1080 } })); renderStudioTutto(); });
await aspetta(300);
const tasto = await p.locator('.studio-manca [data-ricollega]').boundingBox(), punto = [tasto.x + 10, tasto.y - 40];
ok('il tasto che ritrova un file si può premere: niente gli sta sopra', await p.evaluate(({ x, y }) => !!document.elementFromPoint(x, y)?.closest('[data-ricollega]'), { x: tasto.x + tasto.width / 2, y: tasto.y + tasto.height / 2 }));
await p.mouse.click(...punto, { button: 'right' }); await aspetta(150);
const m = await menu();
ok('il tasto destro su una fonte apre il suo menu', m.length > 6 && /sfondo|Ritrova|Scegli/i.test(m.join()) && m.some((x) => /Elimina|Togli/.test(x)), m.join(' | '));
await p.keyboard.press('Escape');
ok('Esc lo chiude', !(await menu()).length);
await p.locator('#studio-scene [data-scena]').first().click({ button: 'right' }); await aspetta(150);
const ms = await menu();
ok('anche le scene hanno il loro menu', ms.some((x) => /Rinomina/.test(x)) && ms.some((x) => /Duplica/.test(x)), ms.join(' | '));
if (ms.length) await p.keyboard.press('Escape');

await p.mouse.dblclick(...punto); for (let i = 0; i < 40 && !scelta; i++) await aspetta(100);
if (scelta) { await scelta.setFiles(new URL('../src/web/public/icons/logo-barra.png', import.meta.url).pathname); await finche(() => !document.querySelector('.studio-manca')); }
ok('il doppio clic su un file che manca lo fa scegliere, e la fonte torna piena', !!scelta && !(await p.locator('.studio-manca').count()) && (await fonti()).split(',').length === 2, await fonti() + ' ' + await avvisi(p));

await p.evaluate(async () => {
  const file = async (c) => { const t = document.createElement('canvas'); t.width = 320; t.height = 200; const x = t.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, 320, 200); return new File([await new Promise((fatto) => t.toBlob(fatto))], c + '.png', { type: 'image/png' }); };
  const dt = new DataTransfer(); dt.items.add(await file('red')); dt.items.add(await file('green'));
  for (const t of ['dragover', 'drop']) document.getElementById('studio-palco-prog').dispatchEvent(new DragEvent(t, { bubbles: true, cancelable: true, dataTransfer: dt }));
});
await finche(() => studioSceneAttiva().fonti.length === 4);
const con = await fonti();
ok('due file trascinati sulla tela diventano due fonti', /red/.test(con) && /green/.test(con), con);
const id = await p.evaluate(() => { const f = studioSceneAttiva().fonti.find((x) => x.nome.startsWith('green')) || studioSceneAttiva().fonti[0]; STUDIO.sel = f.id; renderStudioTutto(); return f.id; });
await p.focus('#studio-palco-prog'); await p.keyboard.press('Delete'); await aspetta(150);
const senza = await fonti(); await p.keyboard.press('Control+z'); await aspetta(150);
const tornata = await fonti(); await p.keyboard.press('Control+Shift+z'); await aspetta(150);
const rifatta = await fonti(); await p.keyboard.press('Control+z'); await aspetta(150);
ok('Canc toglie una fonte, Annulla rimette tutto com\'era e Rifai lo ripete', senza !== con && tornata === con && rifatta === senza, [senza, tornata, rifatta].join(' / '));
const x = () => p.evaluate((i) => studioTrovaFonte(i)?.pos.o.x ?? NaN, id);
await aspetta(750);
const prima = await x(), q = await p.locator(`.studio-fonte-box[data-box="${id}"]`).boundingBox({ timeout: 3000 }).catch(() => null);
if (q) { await p.mouse.move(q.x + q.width / 2, q.y + q.height / 2); await p.mouse.down(); await p.mouse.move(q.x + q.width / 2 + 90, q.y + q.height / 2 + 20, { steps: 6 }); await p.mouse.up(); await aspetta(200); }
const mossa = await x(); await p.focus('#studio-palco-prog'); await p.keyboard.press('Control+z'); await aspetta(200);
ok('Annulla rimette anche una fonte spostata', mossa > prima + 20 && await x() === prima, [prima, mossa, await x()].join(' '));

// Un pannello in una finestra sua.
const vestito = await p.evaluate(() => (({ fontFamily, color }) => fontFamily + color)(getComputedStyle(document.querySelector('#studio-fonti [data-fonte]'))));
await p.click('[data-obs-dock="fonti"]'); await aspetta(100);
const [pop] = await Promise.all([ctx.waitForEvent('page', { timeout: 4000 }).catch(() => null), p.locator('.obs-menu button', { hasText: 'Stacca' }).click()]);
if (pop) {
  pop.on('pageerror', (e) => errori.push('staccato: ' + e.message)); await pop.waitForFunction(() => { const m = document.querySelector('main'); return m && !m.style.visibility; }, null, { timeout: 8000 }).catch(() => {}); await pop.setViewportSize({ width: 380, height: 460 });
  const veste = await pop.evaluate(() => ({ righe: document.querySelectorAll('#studio-fonti [data-fonte]').length, veste: (({ fontFamily, color }) => fontFamily + color)(getComputedStyle(document.querySelector('#studio-fonti [data-fonte]'))), largo: document.documentElement.scrollWidth <= innerWidth }));
  ok('staccato, il pannello è vestito come lo Studio e sta nella sua finestra', veste.righe === (await fonti()).split(',').length && veste.largo && veste.veste === vestito, JSON.stringify({ ...veste, vestito }));
  const vis = () => p.evaluate((i) => studioTrovaFonte(i).pos.o.vis, id), era = await vis();
  await pop.locator(`#studio-fonti [data-fonte="${id}"] .sf-azioni button`).first().click(); await pop.waitForTimeout(200);
  await pop.locator(`#studio-fonti [data-fonte="${id}"]`).click({ button: 'right', position: { x: 30, y: 10 } }); await pop.waitForTimeout(200);
  const la = (await menu(pop)).length, qui = await p.evaluate(() => document.body.querySelectorAll('.obs-menu').length);
  ok('dalla finestra staccata si comanda lo stesso Studio, e il menu si apre lì', await vis() !== era && la > 6 && !qui, JSON.stringify({ era, ora: await vis(), la, qui }));
  await pop.close(); await aspetta(400);
  // subito: staccarne e riattaccarne un altro rimette in ordine anche questo
  ok('chiusa la finestra, il pannello torna al suo posto', await p.evaluate(() => !!document.querySelector('.obs-corpo [data-dock="fonti"] #studio-fonti [data-fonte]')));
  const nudo = await p.evaluate(() => {
    const apri = window.open; let f; window.open = (...a) => (f = apri.apply(window, a));
    STUDIO.regia.stacca('scene'); window.open = apri;
    const D = f.document, r = D.querySelector('main').style.visibility !== 'hidden' && [...D.querySelectorAll('link')].some((l) => !l.sheet);
    STUDIO.regia.riattacca('scene'); return r;
  });
  ok('un pannello staccato non si mostra finché non è vestito', !nudo);
} else ok('un pannello si stacca in una finestra sua', false);
ok('nessun errore di pagina', !errori.length, errori.join(' | '));
await b.close(); await chiudi();
console.log(rossi() ? `\n${rossi()} promesse non tengono.` : '\nLo Studio si usa con le mani, come viene. ✓');
process.exit(rossi() ? 1 : 0);
