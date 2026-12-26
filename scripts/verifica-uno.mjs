// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA VERSIONE GRANDE SI PRESENTA (docs/NOTIFICHE.md, «Una versione grande»).
// Nel pannello vero, da telefono e da computer, di notte e di giorno:
//  · la finestra esce una volta, mai in diretta e mai sopra un'altra;
//  · le cifre stanno davanti al mondo, che si vede davvero;
//  · scegliere un mondo veste subito il pannello, chiudere lo rimette com'era;
//  · «Entra» tiene la scelta, passa dallo schermo del bot e non lascia niente;
//  · si chiude da tastiera, non esce dallo schermo e si rivede dalle notifiche.
//
//   node scripts/verifica-uno.mjs [--selftest | --rompi=N]
import './_dati-usa-e-getta.mjs';
import { apriBrowser, apriSito, chromiumQui } from './_sito.mjs';
import { autoprova } from './_studio.mjs';

const A = '/app.js', U = '/js/uno.js', F = '/js/film.js', C = '/uno.css';
const DIFETTI = [
  [A, "const v = CAMPANA.d.versione; CAMPANA.d.versione = '';", 'const v = CAMPANA.d.versione;', 'torna ogni volta', /la volta dopo non torna/, 3],
  [C, '.uno-cifre { position: absolute; z-index: 1;', '.uno-cifre { position: absolute; z-index: -1;', 'le cifre finiscono dietro', /davanti al mondo/, 1],
  [U, "const lascia = () => { if (scelto) rimetti();", 'const lascia = () => {', 'chiudere si tiene la prova', /rimette com’era/, 4],
  [U, 'then(() => v.remove())', 'then(() => {})', 'il tuffo resta sopra al pannello', /non resta niente/, 1],
  [A, 'if (CAMPANA.d.inOnda || STUDIO.live || occupatoPerInvito()) { CAMPANA.foglietto = setTimeout(presentaVersione', 'if (false) { CAMPANA.foglietto = setTimeout(presentaVersione', 'esce in diretta', /in diretta aspetta/, 5],
  [A, "await apriVersione(nastro).then(() => api('/api/notifiche/versione', { method: 'POST', body: { vista: v } })).catch(() => {});", 'await apriVersione(nastro).catch(() => {});', 'il server non lo sa', /il server lo sa/, 1],
  [U, "if (scelto) prova(A.completo(scelto, JSON.parse(prima))); else rimetti();", '', 'scegliere non veste niente', /veste subito/, 2],
  [U, "mondo = X.creaMondo(scena, { id: 'uno-mondo' });", "mondo = X.creaMondo(scena, { id: 'uno-mondo', area: () => ({ sinistra: 0, destra: 1, da: 0, a: 0, alto: 0 }) });", 'il mondo resta velato', /si vede davvero/, 2],
  [A, "if (ev.target.closest('[data-ntf-uno]')) { f.close(); conErrore(() => apriVersione()); return; }", '', 'non si rivede più', /si rivede dalle notifiche/, 4],
  [F, "e.preventDefault(); fine(); });\n    f.addEventListener('close', fine);", 'e.preventDefault(); });', 'Esc non ferma il filmato', /Esc chiude il filmato/, 2],
  [U, "if (cosa === 'film') {", "if (cosa === 'mai') {", 'il tasto del filmato non fa niente', /lo fa rivedere/, 4],
  [F, 'Math.min(Math.max(w / q.r, h), w / (q.r * z.largo), h / z.alto)', 'Math.max(w / q.r, h)', 'taglia il logo', /in ogni proporzione/, 1],
  [F, "f.classList.toggle('film-titolo', v.currentTime >= ATTERRA)", '0', 'sui telefoni lunghi il titolo esce dallo schermo', /il titolo sta intero/, 6],
  [F, 'Math.min(Math.max(w / q.r, h), w / (q.r * z.largo), h / z.alto)', 'Math.min(w / q.r, h)', 'resta una cornice nera', /riempie lo schermo/, 2],
  [U, "${soloTu ? `", "${false ? `", 'chi la prova prima non lo sa', /per ora la vede solo lui/, 3],
  [A, '${CAMPANA.d.uno ? `', '${true ? `', 'si riapre prima che esca', /prima che esca/, 6],
];
const rotti = autoprova(DIFETTI);
// un filmato finto di tre secondi: il vero pesa mega, e qui conta quello che gli sta intorno
const NASTRO = Buffer.from('GkXfo59ChoEBQveBAULygQRC84EIQoKEd2VibUKHgQJChYECGFOAZwEAAAAAAANREU2bdLpNu4tTq4QVSalmU6yBoU27i1OrhBZUrmtTrIHYTbuMU6uEElTDZ1OsggEeTbuMU6uEHFO7a1OsggM77AEAAAAAAABZAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVSalmsirXsYMPQkBNgI1MYXZmNjAuMTYuMTAwV0GNTGF2ZjYwLjE2LjEwMESJiECncAAAAAAAFlSua8GuAQAAAAAAADjXgQFzxYjUiysYeA19T5yBACK1nIN1bmSIgQCGhVZfVlA4g4EBI+ODhAvrwgDgibCBQLqBJJqBAhJUw2f8c3OgY8CAZ8iaRaOHRU5DT0RFUkSHjUxhdmY2MC4xNi4xMDBzc9ZjwItjxYjUiysYeA19T2fIoUWjh0VOQ09ERVJEh5RMYXZjNjAuMzEuMTAyIGxpYnZweGfIoUWjiERVUkFUSU9ORIeTMDA6MDA6MDMuMDAwMDAwMDAwAB9DtnVBlueBAKPCgQAAgJADAJ0BKkAAJAAARwiFhYiFhIgCAgJ1qgP4A/oCBzt54s8zHl4A/vYTX/+Q+1evFL/yH7/+ylNl/iY/+yMAo5aBAMgA0QEAARAQABgAGFgv9AAIjAAAo5aBAZAA0QEAARAQABgAGFgv9AAIjAAAo5aBAlgA0QEAARAQABgAGFgv9AAIjAAAo5aBAyAA0QEAARAQABgAGFgv9AAIjAAAo5aBA+gA0QEAARAQABgAGFgv9AAIjAAAo5aBBLAA0QEAARAQABgAGFgv9AAIjAAAo5WBBXgAsQEAARAQFGAAYWC/0AAiMACjloEGQADRAQABEBAAGAAYWC/0AAiMAACjloEHCADRAQABEBAAGAAYWC/0AAiMAACjloEH0ADRAQABEBAAGAAYWC/0AAiMAACjloEImADRAQABEBAAGAAYWC/0AAiMAACjloEJYADRAQABEBAAGAAYWC/0AAiMAACjloEKKADRAQABEBAAGAAYWC/0AAiMAACjloEK8ADRAQABEBAAGAAYWC/0AAiMAAAcU7trkbuPs4EAt4r3gQHxggGf8IED', 'base64');
if (!await chromiumQui()) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
let rossi = 0;
const dice = (si, cosa, perche = '') => { if (!si) rossi++; console.log(`  ${si ? '✓' : '✗'} ${cosa}${si || !perche ? '' : ` — ${perche}`}`); };
const b = await apriBrowser(), { base, chiudi } = await apriSito();
for (const [nome, w, h, tel, tema] of [['computer', 1360, 820, false, 'dark'], ['telefono', 390, 800, true, 'light']]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: tel, hasTouch: tel, colorScheme: tema, serviceWorkers: 'block' }), p = await ctx.newPage(), errori = [];
  p.on('pageerror', (e) => errori.push(e.message));
  if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  const chieste = []; await ctx.route('**/img/versione/storia-*.mp4', (r) => { chieste.push(new URL(r.request().url()).pathname); return r.fulfill({ status: 200, contentType: 'video/webm', headers: { 'accept-ranges': 'bytes' }, body: NASTRO }); });
  await p.addInitScript(() => localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })));
  await p.goto(`${base}/?demo=1&lang=it`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof CAMPANA !== 'undefined' && CAMPANA.d && document.getElementById('campana'), null, { timeout: 20_000 });
  await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); window.detto = []; const vera = api; api = (via, o) => { if (o?.method === 'POST') { detto.push(via); return Promise.resolve({ ok: true }); } return vera(via, o); }; clearTimeout(CAMPANA.foglietto); });
  const aperta = () => p.evaluate(() => !!document.querySelector('#finestra-uno[open]'));
  const presenta = (onda) => p.evaluate(async (o) => { clearTimeout(CAMPANA.foglietto); CAMPANA.d.presenta = false; CAMPANA.d.versione ||= '1.0'; CAMPANA.d.inOnda = o; await presentaVersione(); }, onda);
  await presenta(true); dice(!await aperta(), `${nome}: in diretta aspetta`);
  await p.evaluate(() => document.getElementById('finestra-uno')?.close());
  await p.evaluate(() => { const d = document.createElement('dialog'); d.id = 'altra'; document.body.append(d); d.showModal(); });
  await presenta(false); dice(!await aperta(), `${nome}: sopra un’altra finestra aspetta`);
  await p.evaluate(() => { document.getElementById('finestra-uno')?.close(); document.getElementById('altra').remove(); });
  dice(chieste.length <= 1, `${nome}: il filmato si scarica una volta sola`, chieste.join());
  const esce = presenta(false); await p.waitForSelector('#finestra-film[open]', { timeout: 6000 }).catch(() => {});
  const f1 = await p.evaluate(() => { const r = document.querySelector('.film video')?.getBoundingClientRect(); return r && { copre: r.left <= 1 && r.top <= 1 && r.right >= innerWidth - 1 && r.bottom >= innerHeight - 1, tasti: [...document.querySelectorAll('.film-tasti button')].every((b) => b.textContent && b.getBoundingClientRect().height >= 44), src: new URL(document.querySelector('.film video').src).pathname }; });
  dice(f1?.copre && f1.tasti && f1.src.includes(tel ? 'alta' : 'larga'), `${nome}: al primo accesso il filmato riempie lo schermo, col taglio giusto`, JSON.stringify(f1));
  await esce; dice(await aperta(), `${nome}: poi esce`);
  await p.waitForSelector('#finestra-film', { state: 'detached', timeout: 5000 }).catch(() => {}); dice(!await p.$('#finestra-film'), `${nome}: finito il filmato non resta sopra`);
  const tagli = await p.evaluate(async () => { const { inquadra } = await import('/js/film.js'); return [[21, 9], [18, 9], [16, 9], [16, 10], [4, 3], [1, 1], [3, 4], [9, 16], [9, 18], [9, 21]].filter(([w, h]) => { const q = inquadra(w * 100, h * 100); return q.pieno < .93 || q.l * q.largo > w * 100 + 1 || q.k * q.alto > h * 100 + 1 || q.allarga * q.l * q.titolo.largo > w * 100 + 1 || q.allarga * q.k * q.titolo.alto > h * 100 + 1; }).join(' '); });
  dice(!tagli, `${nome}: in ogni proporzione lo schermo è pieno e il centro non si taglia`, tagli);
  dice(await p.evaluate(() => detto.includes('/api/notifiche/versione')), `${nome}: il server lo sa`);
  await p.waitForSelector('#uno-mondo.pronto', { timeout: 15_000 }).catch(() => {}); await p.waitForTimeout(1200);
  const s = await p.evaluate(() => {
    const f = document.getElementById('finestra-uno'), q = (x) => f.querySelector(x).getBoundingClientRect(), z = q('.uno-cifre .uno-zero'), u = q('.uno-c1'), c = q('.uno-scena'), sotto = document.elementsFromPoint(z.left + z.width / 2, z.top + z.height * .6);
    return { sopra: sotto.findIndex((e) => e.closest('.uno-cifre')) < sotto.findIndex((e) => e.id === 'uno-mondo'), dentro: u.left >= c.left && z.right <= c.right && z.top >= c.top - 1 && u.bottom <= c.bottom, larga: f.scrollWidth <= f.clientWidth && f.getBoundingClientRect().right <= innerWidth + 1, immagini: [...f.querySelectorAll('img')].every((i) => i.complete && i.naturalWidth > 0), fuoco: document.activeElement?.dataset.uno };
  });
  dice(s.sopra && s.dentro && s.immagini, `${nome}: le cifre stanno intere davanti al mondo`, JSON.stringify(s));
  dice(s.larga && s.fuoco === 'entra', `${nome}: sta nello schermo, e il fuoco è su «Entra»`, JSON.stringify(s));
  const luce = await p.evaluate(async () => {
    const t = document.getElementById('uno-mondo'), c = document.createElement('canvas'); c.width = 80; c.height = 40; let cima = 0;
    for (let n = 0; n < 12 && cima < 150; n++) { await new Promise((f) => requestAnimationFrame(f)); window.dispatchEvent(new Event('focus')); const x = c.getContext('2d'); x.drawImage(t, 0, 0, 80, 40); const d = x.getImageData(0, 0, 80, 40).data; for (let i = 0; i < d.length; i += 4) cima = Math.max(cima, (d[i] + d[i + 1] + d[i + 2]) / 3); await new Promise((f) => setTimeout(f, 60)); }
    return cima;
  });
  // il tasto del filmato è chiaro: qui si misura il mondo, non lui
  const grande = await p.locator('.uno-scena').screenshot({ style: '.uno-guarda { visibility: hidden !important; }' }).then((f) => p.evaluate(async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = 160; c.height = 60; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 160, 60); const d = x.getImageData(0, 0, 40, 60).data; let m = 0; for (let k = 0; k < d.length; k += 4) m = Math.max(m, (d[k] + d[k + 1] + d[k + 2]) / 3); return m; }, 'data:image/png;base64,' + f.toString('base64')));
  dice(Math.max(luce, grande) > 140, `${nome}: il mondo dietro si vede davvero`, `${luce.toFixed(0)}, ${grande.toFixed(0)}`);
  const prima = await p.evaluate(() => JSON.stringify(aspettoScelte())), scegli = (id) => p.evaluate((x) => { const r = document.querySelector(`input[name="uno-mondo"][value="${x}"]`); r.click(); return new Promise((f) => setTimeout(() => f(aspettoScelte().mondo || JSON.stringify(aspettoScelte())), 150)); }, id);
  const vestito = await scegli('aurora'); dice(vestito.includes('aurora'), `${nome}: scegliere veste subito il pannello`, vestito.slice(0, 80));
  await p.keyboard.press('Escape'); await p.waitForTimeout(150);
  dice(!await aperta() && await p.evaluate(() => JSON.stringify(aspettoScelte())) === prima, `${nome}: Esc chiude e rimette com’era`);
  await p.evaluate(() => { if (CAMPANA.d.versione) return presentaVersione(); }); dice(!await aperta(), `${nome}: la volta dopo non torna`);
  await p.evaluate(() => document.getElementById('finestra-uno')?.close());
  const tasto = await p.evaluate(() => { const c = (uno) => { CAMPANA.d.uno = uno; apriNotifiche(); const si = !!document.querySelector('[data-ntf-uno]'), f = document.getElementById('finestra-notifiche'); f.close(); f.remove(); return si; }; return [c(false), c(true)]; });
  dice(!tasto[0] && tasto[1], `${nome}: prima che esca nelle notifiche non c’è`, tasto.join());
  await p.evaluate(() => { CAMPANA.d.soloTu = true; });
  await p.evaluate(() => apriNotifiche()); await p.evaluate(() => document.querySelector('[data-ntf-uno]').click()); await p.waitForSelector('#finestra-uno[open]', { timeout: 4000 }).catch(() => {}); await p.waitForSelector('#finestra-notifiche', { state: 'detached', timeout: 3000 }).catch(() => {});
  dice(await aperta() && !await p.$('#finestra-notifiche'), `${nome}: si rivede dalle notifiche`, await p.evaluate(() => [...document.querySelectorAll('dialog')].map((d) => d.id + d.className + d.open).join()));
  if (!await aperta()) await p.evaluate(() => { document.getElementById('finestra-notifiche')?.close(); return apriVersione(); });
  dice(await p.evaluate(() => { const r = document.querySelector('.uno-tasti span')?.getBoundingClientRect(); return !!r && r.width > 0 && r.right <= innerWidth; }), `${nome}: chi la prova prima legge che per ora la vede solo lui`);
  const film = () => p.evaluate(() => !!document.querySelector('#finestra-film[open]'));
  await p.locator('[data-uno="film"]').click(); await p.waitForTimeout(700); dice(await film(), `${nome}: «Guarda com’è nato» lo fa rivedere`);
  const titolo = await p.evaluate(async () => {
    const v = document.querySelector('.film video'), { inquadra } = await import('/js/film.js'), q = inquadra(innerWidth, innerHeight), prima = v.getBoundingClientRect().height;
    Object.defineProperty(v, 'currentTime', { get: () => 25, set() {}, configurable: true }); v.dispatchEvent(new Event('timeupdate')); await Promise.all(v.getAnimations().map((a) => a.finished));
    const r = v.getBoundingClientRect(); return { pieno: prima >= innerHeight * .93, largo: r.width * q.titolo.largo <= innerWidth + 1, alto: r.height * q.titolo.alto <= innerHeight + 1, segue: Math.abs(r.height / prima - q.allarga) < .01 };
  });
  dice(Object.values(titolo).every(Boolean), `${nome}: quando arriva, il titolo sta intero nello schermo`, JSON.stringify(titolo));
  // gira in tondo, così se si ferma è stato Esc e non la fine
  await p.evaluate(() => { const v = document.querySelector('.film video'); if (v) v.loop = true; });
  await p.keyboard.press('Escape'); await p.waitForSelector('#finestra-film', { state: 'detached', timeout: 4000 }).catch(() => {}); dice(!await p.$('#finestra-film') && await aperta(), `${nome}: Esc chiude il filmato e lascia la finestra`);
  await scegli('pioggia'); await p.evaluate(() => document.querySelector('[data-uno="entra"]').click()); await p.waitForTimeout(400);
  dice(await p.evaluate(() => { const t = document.querySelector('.uno-tuffo'); return !!t && t.getAnimations({ subtree: true }).length > 0; }), `${nome}: «Entra» passa dallo schermo del bot`);
  await p.waitForFunction(() => !document.querySelector('.uno-tuffo, #finestra-uno'), null, { timeout: 8000 }).catch(() => {});
  dice(await p.evaluate(() => !document.querySelector('.uno-tuffo, #finestra-uno, #uno-mondo') && !document.body.classList.contains('uno-aperto') && JSON.stringify(aspettoScelte()).includes('pioggia')), `${nome}: tiene la scelta e non resta niente sopra al pannello`);
  dice(!errori.length, `${nome}: nessun errore`, errori[0]);
  await ctx.close();
}
await b.close(); await chiudi();
console.log(rossi ? `\n${rossi} promesse non tengono. ✗` : '\nLa versione grande si presenta una volta, e bene. ✓');
process.exit(rossi ? 1 : 0);
