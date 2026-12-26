// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA TAVOLETTA (docs/GRAFICA-TAVOLO.md): un tablet inquadra il QR dell'editor e ci
// disegna sopra. Le rotte e il salotto sono quelli veri, la penna e le dita sono quelle
// del browser: pressione, palmo appoggiato, due dita per ingrandire o tornare indietro.
//
// Uso: node scripts/verifica-tavoletta.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-tavoletta.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import path from 'node:path';
import { apriSito, apriBrowser, PUB } from './_sito.mjs';
import { apriStudio, autoprova, promesse, CON_DISPOSITIVI } from './_studio.mjs';

const LEGA = 'inquadrato il QR il foglio arriva sul tablet, intero e uguale', DITO = 'col dito si disegna, e il secondo dito ritira il tratto e ingrandisce', INDIETRO = 'due dita toccano e il tratto se ne va';
const PENNA = 'la penna segna di più dove si preme, e sul computer resta un tratto solo', SUBITO = 'il tratto si vede sul tablet senza aspettare il computer, ed è lo stesso', PALMO = 'usata la penna, il palmo sposta il foglio e non lo sporca';
const COMANDI = 'strumento, grandezza e colore si scelgono dal tablet', STACCA = 'staccato dal computer, il tablet torna alla porta', LARGO = 'tutto sta nello schermo, dritto e di lato, coi tasti grandi abbastanza';
const DIFETTI = [
  ['/js/grafica-tavoletta.js', "else arnesi.penna.annulla(); segna", 'else arnesi.penna.alza(t); segna', 'il secondo dito lascia il segno', /col dito si disegna/],
  ['/tavoletta.js', "manda({ t: 'fai', v: 'annulla' }); else if", "manda({ t: 'fai', v: 'rifai' }); else if", 'due dita non tornano indietro', /due dita toccano/],
  ['/js/grafica-pennello.js', "if (tipo === 'pen') return Math.max(.02, Math.min(1, forza));", "if (tipo === 'pen') return 1;", 'la penna non sente la pressione', /la penna segna/, 2],
  ['/tavoletta.js', 'if (S.penna || dita.size > 1', 'if (dita.size > 1', 'il palmo disegna', /il palmo sposta/],
  ['/tavoletta.js', "drawImage(vivo?.v?.esito || S.foglio", 'drawImage(S.foglio', 'il tratto compare solo alla fine', /senza aspettare/],
  ['/js/grafica-tavoletta.js', "else if (m.t === 'opz') arnesi.penna.imposta(String(m.k), m.v);", '', 'grandezza e colore non arrivano', /si scelgono dal tablet/],
  ['/tavoletta.css', '.tav button { display: inline-flex; align-items: center; justify-content: center; min-width: 46px;', '.tav button { display: inline-flex; min-width: 90px;', 'i tasti escono dallo schermo', /sta nello schermo/],
  ['/js/grafica-tavoletta.js', 'Math.min(2, LATO / Math.max(d.w, d.h))', '.05', 'il foglio arriva sgranato', /inquadrato il QR/, 2],
];
const rotti = autoprova(DIFETTI);
let express; try { ({ default: express } = await import('express')); } catch { console.log('Express non c’è su questa macchina: collaudo saltato.'); process.exit(0); }
const b = await apriBrowser([...CON_DISPOSITIVI, '--disable-features=WebRtcHideLocalIpsWithMdns']);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { archivioDiPassaggio, creaSalotto } = await import('../src/features/studio-dispositivi.js'), { montaTavoletta } = await import('../src/web/rotte-tavoletta.js');
const rotte = express(); rotte.use(express.json({ limit: '2mb' }));
const { base, chiudi } = await apriSito({ rotte: (req, res, q) => { if (!/^\/(tavoletta(\/|$)|api\/(tavolo|tavoletta)\/)/.test(q) || /\.\w+$/.test(q)) return false; rotte(req, res); return true; } });
montaTavoletta(rotte, { salotto: creaSalotto({ archivio: archivioDiPassaggio() }), requireOwner: (req, res, poi) => poi(), loginDi: () => 'prova', eLoginNostro: (l) => l === 'prova', pagina: path.join(PUB, 'tavoletta.html'), baseUrl: base });

const { ok, rossi } = promesse(), errori = [], pausa = (ms) => new Promise((si) => setTimeout(si, ms));
const ctx = await b.newContext({ serviceWorkers: 'block' }), p = await apriStudio(ctx, base, { app: true, rotti, errori });
await p.waitForFunction(() => !!GUSCIO, null, { timeout: 15_000 }); await p.evaluate(() => { stato.user.login = 'prova'; vaiAScheda('tavolo'); }); await p.waitForSelector('.tv-casa', { timeout: 15_000 });
await p.click('[data-tv="vuota"]'); await p.click('.obs-menu button >> nth=0'); await p.waitForSelector('.tv-scena'); await pausa(300);
await p.click('[data-tv="tavoletta"]'); await p.waitForSelector('.tv-qr svg', { timeout: 10_000 }); const url = await p.evaluate(() => TAVOLO.prova.tavoletta.prova.invito().url);

const tab = await b.newContext({ viewport: { width: 820, height: 1180 }, hasTouch: true, isMobile: true, serviceWorkers: 'block', locale: 'it-IT' });
for (const [via, corpo] of rotti) await tab.route((u) => u.pathname === via, (r) => r.fulfill({ body: corpo, contentType: via.endsWith('.css') ? 'text/css' : 'text/javascript' }));
const t = await tab.newPage(); t.on('pageerror', (e) => errori.push('tablet: ' + e.message));
await t.goto(url); await t.evaluate(async () => { window.PROVA = (await import('/tavoletta.js')).prova; }); await t.click('#collega');
const arrivato = await t.waitForFunction(() => PROVA.S.foglio && PROVA.S.stato, null, { timeout: 25_000 }).then(() => true, () => false), cdp = await tab.newCDPSession(t);
const doc = () => p.evaluate(() => TAVOLO.prova.doc()), fermi = async () => { await pausa(150); await t.waitForFunction(() => !PROVA.S.attese.length && !PROVA.S.nuovo, null, { timeout: 8000 }).catch(() => {}); await pausa(150); };
const pixel = (x, y) => p.evaluate(async ([x, y]) => { const { disegna } = await import('/js/grafica-disegno.js'), d = TAVOLO.prova.doc(), c = document.createElement('canvas'); c.width = d.w; c.height = d.h; disegna(c.getContext('2d'), d, { immagine: TAVOLO.prova.immagine }); return [...c.getContext('2d').getImageData(x, y, 1, 1).data].slice(0, 3); }, [x, y]);
const sulTablet = (x, y) => t.evaluate(([x, y]) => { const { S } = PROVA; return [...S.foglio.getContext('2d').getImageData(Math.round(x * S.k), Math.round(y * S.k), 1, 1).data].slice(0, 3); }, [x, y]);
const schermo = (x, y) => t.evaluate(([x, y]) => { const { S } = PROVA, r = document.getElementById('quadro').getBoundingClientRect(); return [r.left + S.vista.x + x * S.vista.z, r.top + S.vista.y + y * S.vista.z]; }, [x, y]);
const pulito = (c) => c.every((n) => n > 250), dito = (type, ...punti) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: punti.map(([x, y], id) => ({ x, y, id, radiusX: 8, radiusY: 8, force: .5 })) });
const penna = async (type, x, y, force) => { const [a, c] = await schermo(x, y); await cdp.send('Input.dispatchMouseEvent', { type, x: a, y: c, button: type === 'mouseMoved' ? 'none' : 'left', buttons: type === 'mouseReleased' ? 0 : 1, clickCount: 1, pointerType: 'pen', force }); };

const d = await doc(), v = arrivato && await t.evaluate(() => ({ w: PROVA.S.foglio.width, h: PROVA.S.foglio.height, sicuro: PROVA.S.camera.stato().sicuro, nome: PROVA.S.stato.nome }));
ok(LEGA, arrivato && Math.abs(v.w / v.h - d.w / d.h) < .01 && Math.max(v.w, v.h) >= 1024 && v.sicuro && v.nome === d.nome, JSON.stringify(v || await t.evaluate(() => PROVA.S.rete)));
if (arrivato) {
  await fermi(); const n0 = d.livelli.length;
  const A = await schermo(200, 200), Z = await schermo(700, 200); await dito('touchStart', A); for (let i = 1; i <= 8; i++) { await dito('touchMove', [A[0] + (Z[0] - A[0]) * i / 8, A[1]]); await pausa(20); } await dito('touchEnd'); await fermi();
  const segnato = !pulito(await pixel(450, 200)), n1 = (await doc()).livelli.length, z0 = await t.evaluate(() => PROVA.S.vista.z);
  const B = await schermo(200, 500), C = [B[0] + 120, B[1] + 160]; await dito('touchStart', B); for (let i = 1; i <= 4; i++) { await dito('touchMove', [B[0] + i * 12, B[1]]); await pausa(25); }
  await dito('touchStart', [B[0] + 48, B[1]], C); for (let i = 1; i <= 6; i++) { await dito('touchMove', [B[0] + 48 - i * 8, B[1]], [C[0] + i * 14, C[1] + i * 14]); await pausa(20); } await dito('touchEnd'); await fermi();
  const zoom = await t.evaluate(() => PROVA.S.vista.z) / z0; ok(DITO, segnato && n1 === n0 + 1 && pulito(await pixel(230, 500)) && zoom > 1.3, JSON.stringify({ segnato, n0, n1, zoom, sotto: await pixel(230, 500) }));

  await t.click('[data-qui="adatta"]'); await pausa(100); await dito('touchStart', A, [A[0] + 90, A[1] + 60]); await pausa(60); await dito('touchEnd'); await fermi();
  ok(INDIETRO, pulito(await pixel(450, 200)) && (await doc()).livelli.length === n0, JSON.stringify(await pixel(450, 200)));

  await t.click('[data-arnese="pennello"]'); await t.click('[data-voce="penna"]'); await t.locator('[data-opz="misura"]').evaluate((e) => { e.value = 62; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); });
  await t.click('[data-qui="colore"]'); await t.locator('.tav-altro input').evaluate((e) => { e.value = '#1166cc'; e.dispatchEvent(new Event('input', { bubbles: true })); e.dispatchEvent(new Event('change', { bubbles: true })); }); await t.click('[data-qui="colore"]'); await pausa(250);
  const con = await p.evaluate(() => TAVOLO.prova.arnesi.penna.stato()); ok(COMANDI, con.pennello === 'penna' && con.misura === 62 && con.colore === '#1166cc', JSON.stringify(con));

  await penna('mousePressed', 150, 350, .08); for (let i = 1; i <= 20; i++) await penna('mouseMoved', 150 + i * 32, 350, .08 + i * .045); await pausa(120);
  const vede = await t.evaluate(([x, y]) => { const { S } = PROVA, q = document.getElementById('quadro'), r = devicePixelRatio, c = q.getContext('2d').getImageData(Math.round((S.vista.x + x * S.vista.z) * r), Math.round((S.vista.y + y * S.vista.z) * r), 1, 1).data; return [...c].slice(0, 3); }, [500, 350]);
  await penna('mouseReleased', 790, 350, 0); const locale = await sulTablet(500, 350); await fermi();
  const spesso = async (x) => { let s = 0; for (let y = 290; y < 410; y += 2) if (!pulito(await pixel(x, y))) s += 2; return s; }, stretto = await spesso(230), largo = await spesso(700), d2 = await doc();
  ok(PENNA, stretto > 0 && largo > stretto * 2 && d2.livelli.length === n0 + 1, JSON.stringify({ stretto, largo, livelli: d2.livelli.length - n0 }));
  const vero = await pixel(500, 350), simile = (c) => c.every((n, i) => Math.abs(n - vero[i]) < 14); ok(SUBITO, !pulito(vede) && simile(vede) && simile(locale), JSON.stringify({ vede, locale, vero }));

  const x0 = await t.evaluate(() => PROVA.S.vista.x), P = await schermo(300, 550); await dito('touchStart', P); for (let i = 1; i <= 6; i++) { await dito('touchMove', [P[0] + i * 12, P[1]]); await pausa(20); } await dito('touchEnd'); await fermi();
  const x1 = await t.evaluate(() => PROVA.S.vista.x), d3 = await doc(); ok(PALMO, x1 - x0 > 40 && JSON.stringify(d3) === JSON.stringify(d2) && pulito(await pixel(320, 550)), JSON.stringify({ spostato: x1 - x0 }));

  const storti = []; for (const [w, h] of [[820, 1180], [1180, 820], [390, 780], [780, 360], [320, 568]]) {
    await t.setViewportSize({ width: w, height: h }); await pausa(200);
    storti.push(...await t.evaluate(([w, h]) => [...document.querySelectorAll('#tav button, #tav input, #quadro')].filter((e) => e.offsetParent).map((e) => { const r = e.getBoundingClientRect(), m = e.tagName === 'BUTTON' ? 44 : 0; return r.left < -1 || r.top < -1 || r.right > w + 1 || r.bottom > h + 1 || r.width < m || r.height < m ? `${w}×${h} ${e.id || e.dataset.arnese || e.dataset.fai || e.dataset.qui || e.dataset.opz}` : ''; }).filter(Boolean), [w, h]));
  }
  ok(LARGO, !storti.length, storti.slice(0, 5).join(' | '));

  if (!await p.locator('[data-stacca]').count()) await p.click('[data-tv="tavoletta"]'); await p.click('[data-stacca]'); const porta = await t.waitForSelector('#entra:not([hidden])', { timeout: 8000 }).then(() => true, () => false);
  ok(STACCA, porta && await t.isVisible('#codice') && !await p.evaluate(() => TAVOLO.prova.tavoletta.collegati()), String(porta));
}
ok('nessun errore di pagina', !errori.length, errori.slice(0, 3).join(' | '));
await b.close(); await chiudi?.();
console.log(rossi() ? `\n${rossi()} promesse non tengono. ✗` : '\nLa tavoletta mantiene quel che promette. ✓');
process.exit(rossi() ? 1 : 0);
