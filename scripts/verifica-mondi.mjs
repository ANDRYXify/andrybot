// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I MONDI DIETRO LA PAGINA (docs/ASPETTO.md, «I mondi»). In un browser vero si
// legge la tela: dietro a quello che si legge la luce non passa mai la soglia su
// cui è calcolato il testo, con qualunque colore; ai lati il disegno c'è; si muove
// solo per chi lo guarda, e in diretta sta fermo; tolto il tema non resta niente.
//
// Uso: node scripts/verifica-mondi.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-mondi.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { autoprova, promesse } from './_studio.mjs';

const M = '/js/mondi.js', A = '/app.js';
const DIFETTI = [
  [M, 'float tetto(float y, float k){ float m = k * .5; return y < m ? y : m + m * (1. - exp(-(y - m) / m)); }', 'float tetto(float y, float k){ return y; }', 'la luce passa la soglia', /non passa la soglia/],
  [M, '!inOnda && m?.ritmo', 'm?.ritmo', 'in diretta continua a muoversi', /in diretta sta fermo/, 3],
  [A, 'if (!m) { MONDO?.via(); MONDO = null; return; }', 'if (!m) return;', 'tolto il tema la tela resta', /non resta niente/, 3],
  [A, 'if (c && e.isConnected) e.prepend(c);', '', 'la scelta non mostra i mondi', /la scelta li mostra/, 3],
  [M, 'pt = pittore(tela, { arrivata }); if (!pt) {', 'pt = pittore(tela, { arrivata }); if (!pt) throw new Error("niente"); if (!pt) {', 'senza scheda video si rompe', /senza scheda video/, 3],
  [M, '(1. - exp(-(y - m) / m))', '(1. - exp(-(y - m) / m)) * 1.6', 'la soglia è un po’ più alta', /non passa la soglia/, 4],
  [M, "m?.ritmo !== 'fermo' && ", '', '«Fermo» non ferma', /«Fermo»/, 2],
  [M, '&& document.hasFocus() ', '', 'si muove anche mentre giochi', /un’altra finestra/, 2],
  [A, "da: c.left, a: c.right", 'da: a.left + 700, a: c.right', 'la zona buia non copre le scritte', /zona scura copre/, 2],
  [M, 'const l = lastra(nome), q = l && programma(nome); if (!q) return false;', 'const l = lastra(nome) || {}, q = programma(nome); if (!q) return false;', 'si mostra prima che la scena sia arrivata', /se la scena non arriva/, 3],
  [M, '.catch(() => null).then((l) =>', '.then((l) =>', 'una scena che non arriva fa cadere la pagina', /nessun errore/, 3],
  ['/studio-obs.css', ', body.studio-obs #anime-sfondo { display: none !important; }', ' { display: none !important; }', 'nello Studio resta sotto', /nello Studio/, 2],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser();
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];

async function apri({ colorScheme = 'dark', prima = null, senzaScene = false } = {}) {
  const c = await b.newContext({ viewport: { width: 1500, height: 460 }, serviceWorkers: 'block', colorScheme }), p = await c.newPage();
  p.on('pageerror', (e) => errori.push(e.message));
  for (const [via, testo] of rotti) await p.route((u) => u.pathname === via, (r) => r.fulfill({ contentType: via.endsWith('.css') ? 'text/css' : 'text/javascript', body: testo }));
  if (prima) await p.addInitScript(prima); if (senzaScene) await p.route((u) => u.pathname.startsWith('/img/mondi/'), (r) => r.abort());
  await p.goto(base + '/?demo=1&lang=it'); await p.waitForFunction(() => typeof vaiAScheda === 'function' && document.body.classList.contains('con-nav'), null, { timeout: 20000 });
  await p.evaluate(() => {
    // La luce peggiore dietro alle scritte e quella ai lati, più quanti colori diversi si vedono.
    window.__misura = () => {
      MONDO.misura(); const t = document.getElementById('mondo-tela'), c = document.createElement('canvas'); c.width = t.width; c.height = t.height; const g = c.getContext('2d'); g.drawImage(t, 0, 0);
      const d = g.getImageData(0, 0, c.width, c.height).data, z = MONDO.stato().posto, k = (n) => { const s = n / 255; return s <= .03928 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4; }, tav = Array.from({ length: 256 }, (_, i) => k(i));
      let alta = 0, bassa = 1, fuoriA = 0, fuoriB = 1; const colori = new Set();
      for (let y = 0; y < c.height; y += 2) for (let x = 0; x < c.width; x += 2) {
        const i = (y * c.width + x) * 4, l = .2126 * tav[d[i]] + .7152 * tav[d[i + 1]] + .0722 * tav[d[i + 2]], u = x / c.width;
        if (u > z.zona[0] && u < z.zona[1]) { if (l > alta) alta = l; if (l < bassa) bassa = l; colori.add((d[i] >> 1) << 14 | (d[i + 1] >> 1) << 7 | d[i + 2] >> 1); } else if (u > z.lati[0]) { if (l > fuoriA) fuoriA = l; if (l < fuoriB) fuoriB = l; }
      }
      return { alta, bassa, fuoriA, fuoriB, colori: colori.size };
    };
  });
  return p;
}
const pronto = (p) => p.waitForFunction(() => document.getElementById('mondo-tela')?.classList.contains('pronto'), null, { timeout: 15000 }).then(() => true, () => false);

const misuro = rotti.serve('non passa la soglia', 'più vivo ai lati'), giri = await Promise.all(['dark', 'light'].map(async (colorScheme) => {
  const p = await apri({ colorScheme }), male = [], vuoti = [], spenti = [], scuro = colorScheme === 'dark';
  await p.evaluate(() => { aspettoVesti('citta'); vaiAScheda('scudo'); }); if (!await pronto(p)) return { p, male: ['non parte'], vuoti, spenti };
  const prova = async (nome, fai, arg) => {
    for (const onda of [false, true]) {
      await p.evaluate(fai, arg); if (!await pronto(p)) { male.push(nome + ' non parte'); continue; } const r = await p.evaluate((o) => { MONDO.onda(o); return __misura(); }, onda);
      if (scuro ? r.alta > .035 : r.bassa < .56) male.push(`${nome} ${(scuro ? r.alta : r.bassa).toFixed(3)}`);
      if (r.colori < 16) vuoti.push(`${nome} ${r.colori}`); if (scuro ? r.fuoriA < .05 : r.fuoriB > .56) spenti.push(nome);
    }
  };
  if (!misuro) return { p, male, vuoti, spenti };
  for (const id of await p.evaluate(() => SB_ASPETTO.MONDI)) await prova(id, (x) => aspettoVesti(x), id);
  for (const acc of ['#ffff00', '#ffffff', '#0000ff', '#ff0000']) await prova('abisso ' + acc, (c) => { aspettoVesti('abisso'); aspettoCambia((s) => { s.scuro.acc = s.chiaro.acc = c; s.luci = 'piene'; }); }, acc);
  return { p, male, vuoti, spenti };
}));
if (misuro) ok('dietro a quello che leggi la luce non passa la soglia, con ogni mondo e ogni colore', giri.every((g) => !g.male.length), giri.flatMap((g) => g.male).slice(0, 5).join(', '));
if (misuro) ok('e il disegno si vede lo stesso, più vivo ai lati', giri.every((g) => !g.vuoti.length && !g.spenti.length), JSON.stringify(giri.map((g) => [g.vuoti, g.spenti])).slice(0, 200));

const p = giri[0].p; await giri[1].p.close();
const corre = async (ms = 700) => { await p.evaluate(() => MONDO.misura()); await p.waitForTimeout(120); const a = await p.evaluate(() => MONDO.stato().T); await p.waitForTimeout(ms); return (await p.evaluate(() => MONDO.stato().T)) - a; };
await p.bringToFront(); await p.evaluate(() => { MONDO.onda(false); aspettoVesti('orbita'); }); await pronto(p); await p.waitForTimeout(300);
const libero = await corre(); await p.evaluate(() => MONDO.onda(true)); await p.waitForTimeout(3200); const inOnda = await corre();
ok('si muove mentre lo guardi, e in diretta sta fermo', libero > .1 && inOnda === 0, JSON.stringify({ libero, inOnda }));
await p.evaluate(() => { MONDO.onda(false); aspettoCambia((s) => { s.ritmo = 'fermo'; }); }); await p.waitForTimeout(300); const fermo = await corre(400);
ok('con «Fermo» non si muove', fermo === 0, String(fermo));
await p.evaluate(() => { aspettoCambia((s) => { s.ritmo = 'serie'; }); document.hasFocus = () => false; dispatchEvent(new Event('blur')); }); const altrove = await corre(400);
ok('mentre usi un’altra finestra, o giochi, non consuma niente', altrove === 0, String(altrove)); await p.evaluate(() => { delete document.hasFocus; });

const fuori = [];
for (const id of ['scudo', 'stato', 'personalizza', 'overlay']) fuori.push(...await p.evaluate(async (s) => {
  vaiAScheda(s); await new Promise((f) => setTimeout(f, 500)); MONDO.misura(); const z = MONDO.stato().posto, W = innerWidth, da = z.zona[0] * W - 1, a = z.zona[1] * W + 1, out = [];
  const t = document.createTreeWalker(document.querySelector('.contenuto'), NodeFilter.SHOW_TEXT);
  while (t.nextNode()) { if (!t.currentNode.data.trim()) continue; const r = document.createRange(); r.selectNodeContents(t.currentNode); const q = r.getBoundingClientRect(); if (q.width && q.height && t.currentNode.parentElement.checkVisibility({ checkOpacity: true }) && (q.left < da || q.left > a)) out.push(`${s}: ${t.currentNode.data.trim().slice(0, 30)}`); }
  return out;
}, id));
ok('la zona scura copre tutte le scritte della pagina', !fuori.length, fuori.slice(0, 3).join(' | '));

if (rotti.serve('la scelta li mostra')) {
await p.evaluate(() => vaiAScheda('personalizza')); await p.waitForFunction(() => document.querySelectorAll('.as-scena[data-mondo] canvas').length === SB_ASPETTO.MONDI.length, null, { timeout: 20000 }).catch(() => {});
const foto = await p.evaluate(() => [...document.querySelectorAll('.as-scena[data-mondo]')].map((e) => { const c = e.querySelector('canvas'); if (!c) return 0; const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, s = new Set(); for (let i = 0; i < d.length; i += 164) s.add(d[i] << 16 | d[i + 1] << 8 | d[i + 2]); return s.size; }));
ok('la scelta li mostra tutti, disegnati davvero', foto.length === 7 && foto.every((n) => n > 20), foto.join());
}
const nelloStudio = await p.evaluate(() => { document.body.classList.add('studio-obs'); const n = MONDO.stato().disegnati, v = document.getElementById('mondo-tela').offsetWidth; MONDO.misura(); const r = [v, MONDO.stato().disegnati - n]; document.body.classList.remove('studio-obs'); return r; });
ok('nello Studio non c’è e non disegna', nelloStudio.join() === '0,0', nelloStudio.join());
await p.evaluate(() => aspettoVesti('')); await p.waitForTimeout(200);
ok('tolto il tema non resta niente', await p.evaluate(() => !MONDO && !document.getElementById('mondo-tela')));
await p.close();

const q = await apri({ prima: () => { const g = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...r) { return /webgl/.test(t) ? null : g.call(this, t, ...r); }; } });
const senza = await q.evaluate(async () => { aspettoVesti('aurora'); await new Promise((f) => setTimeout(f, 900)); const t = document.getElementById('mondo-tela'); return [!!MONDO, !!t?.hidden, /gradient/.test(getComputedStyle(document.getElementById('anime-sfondo')).backgroundImage)]; });
ok('senza scheda video restano i colori sfumati del tema', senza.every(Boolean), senza.join()); await q.close();
const z = await apri({ senzaScene: true });
const vuota = await z.evaluate(async () => { aspettoVesti('citta'); await new Promise((f) => setTimeout(f, 900)); const t = document.getElementById('mondo-tela'); return [MONDO.stato().disegnati === 0, !t.classList.contains('pronto'), getComputedStyle(t).opacity === '0', /gradient/.test(getComputedStyle(document.getElementById('anime-sfondo')).backgroundImage)]; });
ok('se la scena non arriva restano i colori sfumati, senza una tela nera', vuota.every(Boolean), vuota.join());
ok('nessun errore nella pagina', !errori.length, errori.slice(0, 3).join(' | '));
await b.close(); await chiudi();
console.log(rossi() ? '\nI MONDI NON TENGONO.' : '\nI mondi tengono. ✓');
process.exit(rossi() ? 1 : 0);
