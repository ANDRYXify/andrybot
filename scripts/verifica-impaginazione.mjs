// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'IMPAGINAZIONE DEL PANNELLO (docs/DIRETTA.md, «Tutto SocialBot in una finestra»).
// In un browser vero, sul sito e nell'app: i riquadri usano la finestra che c'è,
// non si coprono e non si strizzano; aprirne uno sposta solo la sua colonna; e
// «Come funziona» aspetta di essere chiesto, senza spingere giù la pagina.
//
// Uso: node scripts/verifica-impaginazione.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-impaginazione.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { apriStudio, autoprova, CON_DISPOSITIVI, promesse } from './_studio.mjs';

const DIFETTI = [
  ['/app-guscio.css', '.contenuto.con-bacheca { max-width: 2400px; }', '.contenuto.con-bacheca { max-width: 1100px; }', 'mezza finestra resta vuota', /usano la finestra/],
  ['/js/app-bacheca.js', 'c.style.marginTop = `${posti[i].y}px`;', '', 'i riquadri finiscono uno sull’altro', /si copre/, 2],
  ['/js/app-bacheca.js', 'toccata || performance.now() - m.nata > 1500 ? m.col : []', '[]', 'aprendo un riquadro gli altri cambiano posto', /sposta solo/, 3],
  ['/app.js', '<details class="guida-scheda"', '<details open class="guida-scheda"', '«Come funziona» si apre da solo', /aspetta di essere chiesto/, 4],
  ['/js/app-bacheca.js', "for (const c of pezzi) occhio.observe(c);", '', 'un riquadro che cresce copre quello sotto', /sposta solo/, 5],
  ['/app.js', "getComputedStyle(document.body).getPropertyValue('--t-uscita')", "getComputedStyle(document.documentElement).getPropertyValue('--t-uscita')", 'ogni cambio di pagina aspetta un quarto di secondo', /arriva subito/, 6],
  ['/js/app-guscio.js', 'nuove.length > 5', 'nuove.length > 1', "l'indice ruba posto dove i riquadri si vedono tutti", /indice/, 6],
  ['/app-guscio.css', '.in-studio) { --rail: 104px;', '.in-studio) { --rail: 86px;', 'i nomi del menù escono dalla loro casella', /nomi del menù/, 7],
  ['/app-guscio.css', '.contenuto.con-bacheca { max-width: min(2400px, calc(100% - clamp(40px, 100vw - 1200px, 16vw))); }', '.contenuto.con-bacheca { max-width: 2400px; }', 'i riquadri coprono il mondo del tema', /mondo del tema/, 7],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser(CON_DISPOSITIVI);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];
const SCHEDE = ['stato', 'moduli', 'scudo', 'follower', 'monete', 'subathon', 'telegram', 'dcserver', 'conoscenza', 'effetti'];
const TUTTO = 'i riquadri usano la finestra che c’è', COPRE = 'nessun riquadro si copre o si strizza', SUBITO = 'la pagina scelta arriva subito, senza un’attesa a vuoto', COLONNA = 'aprire o ridurre un riquadro sposta solo la sua colonna';

async function apri(app) {
  const ctx = await b.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' }), p = await apriStudio(ctx, base, { app, rotti, errori });
  if (!app) await p.goto(`${base}/?demo=1&studio=1&lang=it#stato`, { waitUntil: 'domcontentloaded' });
  await p.waitForFunction(() => typeof GUSCIO !== 'undefined' && !!GUSCIO, null, { timeout: 15_000 });
  return p;
}
const vai = async (p, id) => { await p.evaluate((x) => { vaiAScheda(x); }, id); await p.waitForFunction((x) => !!document.querySelector(`.pannello-scheda.visibile:not(.esce)[data-scheda="${x}"]`), id); };
const fermi = (p) => p.evaluate(async () => {
  const conta = () => [...document.querySelectorAll('.pannello-scheda.visibile .carta')].map((c) => { const r = c.getBoundingClientRect(); return `${r.x | 0},${r.y | 0},${r.height | 0}`; }).join();
  for (let prima = '', uguali = 0, i = 0; uguali < 3 && i < 40; i++) { await new Promise((si) => setTimeout(si, 50)); const ora = conta(); uguali = ora === prima ? uguali + 1 : 0; prima = ora; }
});
const misura = (p) => p.evaluate(() => {
  const area = document.getElementById('contenuto'), st = getComputedStyle(area), r = area.getBoundingClientRect(), da = r.left + parseFloat(st.paddingLeft), a = r.right - parseFloat(st.paddingRight);
  const tavola = document.querySelector('.bacheca'), libero = (document.getElementById('app-indice')?.checkVisibility() ? document.getElementById('app-indice').getBoundingClientRect().right : document.getElementById('app-barra').getBoundingClientRect().right);
  const carte = tavola ? [...tavola.children].filter((c) => c.offsetHeight) : [], q = carte.map((c) => { const x = c.getBoundingClientRect(); return { x: x.left, y: x.top, a: x.right, b: x.bottom }; });
  const sopra = q.flatMap((x, i) => q.slice(i + 1).map((y, j) => [i, i + 1 + j, Math.min(x.a, y.a) - Math.max(x.x, y.x), Math.min(x.b, y.b) - Math.max(x.y, y.y)])).filter((x) => x[2] > 1 && x[3] > 1).map((x) => x.slice(0, 2).join('/'));
  const fuori = carte.filter((c) => c.scrollWidth > c.clientWidth + 1).map((c) => c.querySelector('h2')?.textContent.trim().slice(0, 30));
  return { bacheca: carte.length, usa: q.length ? (Math.max(...q.map((x) => x.a)) - Math.min(...q.map((x) => x.x))) / (innerWidth - libero) : 0, area: a - da, colonne: new Set(q.map((x) => Math.round(x.x))).size, sopra, fuori, lato: document.documentElement.scrollWidth - innerWidth };
});

for (const app of [false, true]) {
  const p = await apri(app), dove = app ? 'nell’app' : 'sul sito';
  if (rotti.serve(TUTTO, COPRE)) for (const w of rotti.size ? [2000] : [1100, 1440, 2000, 2560]) {
    const vuote = [], male = []; await p.setViewportSize({ width: w, height: 1000 });
    for (const id of SCHEDE) {
      await vai(p, id); await fermi(p); const m = await misura(p);
      if (m.bacheca < 2 || m.usa < .9 || (w >= 1440 && m.colonne < 2)) vuote.push(`${id} ${m.bacheca} riquadri, ${m.colonne} colonne, ${Math.round(m.usa * 100)}%`);
      if (m.sopra.length || m.fuori.length || m.lato > 0) male.push(`${id}: ${JSON.stringify({ sopra: m.sopra, fuori: m.fuori, lato: m.lato })}`);
    }
    ok(`${TUTTO} (${dove}, ${w})`, !vuote.length, vuote.join(' · ')); ok(`${COPRE} (${dove}, ${w})`, !male.length, male.join(' · '));
  }
  await p.setViewportSize({ width: 1600, height: 1000 });
  if (rotti.serve(COLONNA)) {
    await vai(p, 'monete'); await fermi(p); await p.waitForTimeout(1600);
    const posti = () => p.evaluate(() => [...document.querySelectorAll('.bacheca > *')].filter((c) => c.offsetHeight).map((c) => { const r = c.getBoundingClientRect(); return [Math.round(r.left), Math.round(r.top + scrollY), Math.round(r.height)]; }));
    const prima = await posti();
    await p.evaluate(() => { const c = document.querySelector('.bacheca > .carta'); c.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true })); c.append(Object.assign(document.createElement('div'), { id: 'prova-alta', style: 'height:5000px' })); }); await fermi(p);
    const dopo = await posti(), mia = prima[0][0], m = await misura(p);
    const altre = prima.every((x, i) => dopo[i][0] === x[0] && (x[0] === mia || dopo[i][1] === x[1])), sotto = prima.every((x, i) => i === 0 || x[0] !== mia || dopo[i][1] - x[1] >= 4990);
    await p.evaluate(() => document.getElementById('prova-alta').remove()); await fermi(p); const poi = await posti();
    ok(`${COLONNA} (${dove})`, dopo[0][2] > prima[0][2] + 4000 && altre && sotto && !m.sopra.length && JSON.stringify(poi) === JSON.stringify(prima), JSON.stringify({ prima, dopo, poi }));
  }
  if (rotti.serve(SUBITO)) {
    await vai(p, 'conoscenza');
    // Non il cronometro, che segna anche quanto è carica la macchina: l'attesa chiesta dal timer che fa comparire la pagina.
    const ms = await p.evaluate(async () => {
      const vero = globalThis.setTimeout, t = [];
      for (const id of ['stato', 'monete', 'telegram', 'stato', 'scudo']) {
        const cè = () => !!document.querySelector(`.pannello-scheda.visibile:not(.esce)[data-scheda="${id}"]`);
        t.push(await new Promise((si) => {
          globalThis.setTimeout = (fai, quanto = 0, ...a) => vero(() => { const prima = cè(); fai(...a); if (!prima && cè()) si(quanto); }, quanto);
          vaiAScheda(id); globalThis.setTimeout = vero; vero(() => si(-1), 5000);
        }));
      }
      return t;
    });
    ok(`${SUBITO} (${dove})`, ms.every((x) => x >= 0 && x <= 20), ms.join());
  }
  await vai(p, 'stato'); await fermi(p);
  if (!app) {
  const g = await p.evaluate(async () => {
    const d = document.querySelector('.pagina-testata > .guida-scheda'), prima = document.querySelector('.bacheca').getBoundingClientRect().top, chiusa = !d.open;
    d.querySelector('summary').click();
    // Con la macchina carica l'animazione arriva quando puo': si guarda finche' c'e', non a orologio.
    let r, sopra; for (let i = 0; i < 25 && !sopra; i++) { await new Promise((si) => setTimeout(si, 60)); r = d.querySelector('.guida-corpo').getBoundingClientRect(); sopra = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('.guida-corpo'); }
    const v = { chiusa, aperta: d.open && !!sopra && r.left >= 0 && r.right <= innerWidth, ferma: Math.abs(document.querySelector('.bacheca').getBoundingClientRect().top - prima) < 1 };
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); return { ...v, esc: !d.open };
  });
  ok(`«Come funziona» aspetta di essere chiesto e non sposta la pagina (${dove})`, Object.values(g).every(Boolean), JSON.stringify(g));
  }
  await vai(p, 'monete'); await fermi(p); const pochi = await p.evaluate(() => document.getElementById('app-indice').checkVisibility());
  await vai(p, 'account'); await fermi(p); const tanti = await p.evaluate(() => document.getElementById('app-indice').checkVisibility());
  ok(`l’indice compare solo dove i riquadri sono tanti (${dove})`, !pochi && tanti, `${pochi} ${tanti}`);
  await p.context().close();
}
const NOMI = 'i nomi del menù stanno interi nella loro casella, in ogni lingua e carattere', MONDO_LATI = 'col mondo del tema acceso restano due colonne e il disegno ai lati';
if (rotti.serve(NOMI, MONDO_LATI)) {
  const male = [], lati = [];
  await Promise.all(['it', 'en', 'es'].map(async (lingua) => {
    const p = await apri(false); await p.goto(`${base}/?demo=1&lang=${lingua}#stato`); await p.waitForFunction(() => typeof GUSCIO !== 'undefined' && !!GUSCIO && document.querySelector('.ga-mezzo .ga-voce'), null, { timeout: 15_000 }); await p.setViewportSize({ width: 1440, height: 900 });
    for (const veste of ['serie', 'tavola', 'pioggia']) {
      await p.evaluate(async (x) => { aspettoVesti(x); await document.fonts.ready; }, veste); await fermi(p);
      male.push(...await p.evaluate((x) => { const g = document.createRange(); return [...document.querySelectorAll('.ga-voce > span')].filter((n) => n.checkVisibility()).map((n) => { g.selectNodeContents(n); const q = g.getBoundingClientRect(); return [x, n.textContent.trim(), Math.round(q.width), n.parentElement.offsetWidth, g.getClientRects().length]; }).filter((n) => n[2] > n[3] || (!/\s/.test(n[1]) && n[4] > 1)); }, `${lingua} ${veste}`));
      if (veste !== 'serie' && lingua === 'it') lati.push(await p.evaluate(() => { const r = document.querySelector('.contenuto').getBoundingClientRect(), a = document.querySelector('.area-principale').getBoundingClientRect(); return [r.left - a.left > 80, a.right - r.right > 80, document.querySelector('.bacheca').style.getPropertyValue('--colonne')]; }));
    }
    await p.context().close();
  }));
  ok(NOMI, !male.length, JSON.stringify(male)); ok(MONDO_LATI, lati.length === 2 && lati.every((x) => x[0] && x[1] && x[2] === '2'), JSON.stringify(lati));
}
ok('nessun errore di pagina', !errori.length, errori.slice(0, 3).join(' | '));

await b.close(); await chiudi?.();
console.log(rossi() ? `\n${rossi()} promesse non tengono. ✗` : '\nLe pagine usano lo spazio che hanno. ✓');
process.exit(rossi() ? 1 : 0);
