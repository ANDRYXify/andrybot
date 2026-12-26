// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'EDITOR GRAFICO (docs/GRAFICA-TAVOLO.md). Sta solo nell'app: sul sito non c'è
// voce, risultato di ricerca né indirizzo. Nell'app si lavora davvero: si apre un
// modello, si sposta, si scrive, si annulla, si cambia formato, si scarica alla
// misura giusta, e riaprendo si ritrova tutto senza che niente sia uscito dal computer.
//
// Uso: node scripts/verifica-tavolo.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-tavolo.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import zlib from 'node:zlib';
import fs from 'node:fs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { apriStudio, autoprova, promesse } from './_studio.mjs';

const SITO = 'sul sito l’editor non c’è: né voce, né ricerca, né indirizzo', PRIMO = 'nell’app è la prima voce di Grafica, e si trova cercando', MARCA = 'i modelli hanno già nome e colori del canale';
const INTERO = 'sta tutto nella finestra, senza scorrere', SPOSTA = 'si trascina dove si vuole, e un solo Annulla torna indietro', SCRIVE = 'doppio clic e si scrive; il testo finisce nel disegno';
const TAGLIO = 'tirando il lato di una foto cambia il taglio, non le proporzioni', SCARICA = 'si scarica alla misura esatta, e l’emote esce trasparente', RITROVA = 'riaprendo l’app si ritrova il lavoro com’era', CASA = 'niente esce dal computer', FILE = 'un file .socialbot si riapre intero, e di uno storto non entra niente di strano';
const DIFETTI = [
  ['/app.js', 'if (APP_PC) GRUPPI.find', 'if (true) GRUPPI.find', 'l’editor compare anche sul sito', /sul sito l’editor/],
  ['/js/grafica-modelli.js', 'nome: String(m.nome ||', 'nome: String("" ||', 'i modelli non sanno di chi sono', /nome e colori/],
  ['/grafica.css', 'max-width: none; flex: none; height', 'max-width: none; height', 'l’editor esce dalla finestra', /nella finestra/],
  ['/js/grafica-modello.js', "if (!chi || chi !== gesto)", 'if (true)', 'ogni pixel di trascinamento è un Annulla', /un solo Annulla/],
  ['/js/grafica-casa.js', 'doc: o.doc, mini', 'doc: { ...o.doc, livelli: [] }, mini', 'il lavoro salvato è vuoto', /riaprendo/],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser();
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [], uscite = [];

// Un png quadrato a due colori: la faccia del canale.
const png = (lato) => {
  const righe = Buffer.concat(Array.from({ length: lato }, (_, y) => Buffer.concat([Buffer.from([0]), Buffer.alloc(lato * 3, y < lato / 2 ? 60 : 190)])));
  const pezzo = (t, d) => { const c = Buffer.concat([Buffer.from(t), d]), l = Buffer.alloc(4), k = Buffer.alloc(4); l.writeUInt32BE(d.length); k.writeUInt32BE(zlib.crc32(c)); return Buffer.concat([l, c, k]); };
  const testa = Buffer.alloc(13); testa.writeUInt32BE(lato, 0); testa.writeUInt32BE(lato, 4); testa.set([8, 2, 0, 0, 0], 8);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), pezzo('IHDR', testa), pezzo('IDAT', zlib.deflateSync(righe)), pezzo('IEND', Buffer.alloc(0))]);
};
const misura = (f) => { const x = fs.readFileSync(f); return { w: x.readUInt32BE(16), h: x.readUInt32BE(20), alfa: x[25] === 6 }; };

if (rotti.serve(SITO)) {
  const sito = await b.newContext({ serviceWorkers: 'block' }), s = await sito.newPage(), preso = [];
  for (const [via, corpo] of rotti) await sito.route((u) => u.pathname === via, (r) => r.fulfill({ body: corpo, contentType: via.endsWith('.css') ? 'text/css' : 'text/javascript' }));
  s.on('request', (r) => /grafica(-\w+)?\.(js|css)/.test(r.url()) && preso.push(r.url()));
  await s.goto(base + '/?demo=1&lang=it#tavolo'); await s.waitForFunction(() => window.SB_CERCA && document.querySelector('.pannello-scheda'), null, { timeout: 15_000 }); await s.waitForTimeout(1500);
  const v = await s.evaluate(async () => {
    const voce = GRUPPI.some((g) => g.schede.some((x) => x[0] === 'tavolo')), sezione = !!document.getElementById('scheda-tavolo'), aperta = schedaAttiva;
    SB_CERCA.apri(); const c = document.querySelector('.cerca-campo input, #cerca-input, [type="search"]'); c.value = 'editor grafico'; c.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((si) => setTimeout(si, 400));
    return { voce, sezione, aperta, trovato: [...document.querySelectorAll('.cerca-voce, [role="option"]')].some((x) => /editor grafico/i.test(x.textContent)) };
  });
  ok(SITO, !v.voce && !v.sezione && v.aperta !== 'tavolo' && !v.trovato && !preso.length, JSON.stringify({ ...v, preso })); await sito.close();
}

const ctx = await b.newContext({ serviceWorkers: 'block', acceptDownloads: true });
await ctx.route('**/u/*/avatar*', (r) => r.fulfill({ contentType: 'image/png', body: png(64) }));
let p = await apriStudio(ctx, base, { app: true, rotti, errori });
const aspetta = (ms) => p.waitForTimeout(ms);
const entra = async () => { await p.waitForFunction(() => !!GUSCIO, null, { timeout: 15_000 }); await p.evaluate(() => { vaiAScheda('tavolo'); }); await p.waitForSelector('.tv-casa', { timeout: 15_000 }); await aspetta(300); };
await entra();
const v = await p.evaluate(async () => {
  const prima = document.querySelector('#app-schede [data-ga-scheda]')?.dataset.gaScheda;
  SB_CERCA.apri(); const c = document.querySelector('.cerca-campo input, #cerca-input, [type="search"]'); c.value = 'photoshop'; c.dispatchEvent(new Event('input', { bubbles: true })); await new Promise((si) => setTimeout(si, 400));
  return { prima, trovato: [...document.querySelectorAll('.cerca-voce, [role="option"]')].some((x) => /editor grafico/i.test(x.textContent)) };
});
ok(PRIMO, v.prima === 'tavolo' && v.trovato, JSON.stringify(v)); await p.keyboard.press('Escape'); await aspetta(200);

p.on('request', (r) => { if (!['GET', 'HEAD'].includes(r.method()) && !r.url().startsWith('blob:')) uscite.push(`${r.method()} ${r.url()}`); });
await p.click('[data-tv="modello"][data-id="miniatura"]'); await p.waitForSelector('.tv-scena'); await aspetta(400);
const doc = () => p.evaluate(() => TAVOLO.prova.doc()), di = async (tipo) => (await doc()).livelli.find((l) => l.tipo === tipo);
const punto = (l) => p.evaluate((l) => { const v = TAVOLO.prova.vista(), r = document.querySelector('.tv-scena').getBoundingClientRect(); return [r.left + v.x + l.x * v.z, r.top + v.y + l.y * v.z, v.z]; }, l);
const trascina = async (da, a) => { await p.mouse.move(...da); await p.mouse.down(); for (let i = 1; i <= 6; i++) await p.mouse.move(da[0] + (a[0] - da[0]) * i / 6, da[1] + (a[1] - da[1]) * i / 6); await p.mouse.up(); await aspetta(150); };

const mia = await p.evaluate(async () => { const { daModello, MODELLI } = await import('/js/grafica-modelli.js'); const u = stato.user, chi = { nome: u.display || u.login, accento: '#1188cc', secondo: '#ffcc00' }; const t = JSON.stringify(MODELLI.map((m) => daModello(m.id, chi, (i) => i))); return { nome: t.toLowerCase().includes(chi.nome.toLowerCase()), colore: t.toLowerCase().includes('#1188cc') }; });
ok(MARCA, mia.nome && mia.colore, JSON.stringify(mia));
const st = await p.evaluate(() => { const r = document.querySelector('.tv').getBoundingClientRect(), s = document.getElementById('app-stato').getBoundingClientRect(); return { giu: r.bottom, stato: s.top, scorre: document.documentElement.scrollHeight - innerHeight, lato: document.documentElement.scrollWidth - innerWidth }; });
ok(INTERO, st.giu <= st.stato + 1 && st.giu > st.stato - 3 && st.scorre <= 0 && st.lato <= 0, JSON.stringify(st));

let foto = await di('immagine'), [x, y, z] = await punto(foto);
await trascina([x, y], [x - 70, y + 37]); const mossa = await di('immagine'); await p.keyboard.press('Control+z'); await aspetta(100); const torna = await di('immagine');
ok(SPOSTA, mossa.x < foto.x - 40 && mossa.w === foto.w && torna.x === foto.x && torna.y === foto.y, JSON.stringify({ da: foto.x, a: mossa.x, torna: torna.x }));

await p.mouse.click(x, y); await aspetta(150);
const lato = await p.locator('.tv-scelta [data-punta="-1,0"]').boundingBox(); await trascina([lato.x + 5, lato.y + 5], [lato.x + 85, lato.y + 5]);
const stretta = await di('immagine'), taglio = await p.evaluate(async (l) => { const { ricorta } = await import('/js/grafica-modello.js'); const t = ricorta(l, 64, 64).taglio; return (t.w / t.h) / (l.w / l.h); }, stretta);
ok(TAGLIO, stretta.w < foto.w - 40 && Math.abs(stretta.h - foto.h) < 1 && Math.abs(taglio - 1) < .01, JSON.stringify({ w: stretta.w, h: stretta.h, taglio }));

await p.keyboard.press('Escape'); [x, y] = await punto(await di('testo')); await p.mouse.dblclick(x, y); await aspetta(200); await p.keyboard.press('Control+a'); await p.keyboard.type('Rieccomi qua'); await p.keyboard.press('Escape'); await aspetta(150);
const scritto = await di('testo'); ok(SCRIVE, scritto.testo === 'Rieccomi qua' && !(await p.locator('.tv-sopra textarea').count()), scritto.testo);

const scarica = async () => { await p.click('[data-tv="esporta"]'); await aspetta(120); const [f] = await Promise.all([p.waitForEvent('download', { timeout: 15_000 }), p.click('.obs-menu button >> nth=0')]); return misura(await f.path()); };
const largo = await scarica(); await p.click('[data-tv="formato"]'); await aspetta(120); await p.locator('.obs-menu button', { hasText: 'Emote' }).click(); await aspetta(250);
await p.keyboard.press('Escape'); await p.click('.tv-scena', { position: { x: 8, y: 8 } }); await aspetta(100); const col = p.locator('.tv-prop input[type="checkbox"]').first(); if (await col.isChecked()) await col.click(); await aspetta(150);
const emote = await scarica();
ok(SCARICA, largo.w === 1280 && largo.h === 720 && emote.w === 112 && emote.h === 112 && emote.alfa, JSON.stringify({ largo, emote }));

await p.click('[data-tv="casa"]'); await p.waitForSelector('[data-tv="riapri"]'); const prima = await p.locator('[data-tv="riapri"]').count(); await p.close();
p = await apriStudio(ctx, base, { app: true, rotti, errori }); await entra(); await p.click('[data-tv="riapri"]'); await p.waitForSelector('.tv-scena'); await aspetta(400);
const dopo = await doc(); ok(RITROVA, prima === 1 && dopo.w === 112 && dopo.livelli.some((l) => l.testo === 'Rieccomi qua') && dopo.livelli.length === 3, JSON.stringify({ prima, w: dopo.w, n: dopo.livelli.length }));
const file = await p.evaluate(async () => {
  const casa = TAVOLO.prova.casa, d = TAVOLO.prova.doc(), prima = (await casa.tutte()).length, o = await casa.spacchetta(await casa.pacco(d));
  const entra = async (x) => { try { return await casa.spacchetta(new Blob([typeof x === 'string' ? x : JSON.stringify(x)])); } catch { return null; } };
  const storto = await entra({ socialbot: 'tavolo', doc: { w: 1e9, h: -4, livelli: [{ tipo: 'script', testo: 'x' }, { tipo: 'immagine', img: 'https://altrove.example/x.png', x: 0, y: 0, w: 10, h: 10 }] }, immagini: { male: 'data:text/html;base64,PHA+' } });
  const lontane = storto?.doc.livelli.filter((l) => /^https?:/.test(l.img || '')).length;
  return { livelli: o.doc.livelli.length === d.livelli.length, uno: (await casa.tutte()).length - prima, altro: await entra('{"ciao":1}'), rotto: await entra('non è json'), w: storto?.doc.w, sconosciuti: storto?.doc.livelli.some((l) => l.tipo === 'script'), lontane };
});
ok(FILE, file.livelli && !file.altro && !file.rotto && file.w <= 8192 && !file.sconosciuti && !file.lontane, JSON.stringify(file));
ok(CASA, !uscite.length, uscite.slice(0, 3).join(' | '));
ok('nessun errore di pagina', !errori.length, errori.slice(0, 3).join(' | '));

await b.close(); await chiudi?.();
console.log(rossi() ? `\n${rossi()} promesse non tengono. ✗` : '\nL’editor grafico mantiene quel che promette. ✓');
process.exit(rossi() ? 1 : 0);
