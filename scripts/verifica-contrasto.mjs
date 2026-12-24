// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Cancello del CONTRASTO VERO, misurato sui pixel.
//
// Il cancello della tavolozza confronta i token a due a due: --testo su --bg e
// via. Non vede quello che succede DAVVERO a schermo — un fondo a sfumatura, un
// velo sopra, un lampo che attraversa il bottone al passaggio del mouse. Un
// bottone con la scritta illeggibile passava indenne, perche' i due token che lo
// compongono, presi da soli, erano in regola.
//
// Qui si rende la pagina in un browser vero, si ritagliano i comandi e si misura
// il contrasto fra il colore della SCRITTA e quello dei pixel che le stanno
// dietro — anche mentre il mouse ci passa sopra, che e' il momento in cui il
// difetto si era visto.
//
// Uso: node scripts/verifica-contrasto.mjs   (esce 1 se qualcosa non si legge)
//      node scripts/verifica-contrasto.mjs --solo=pannello   (un pezzo solo: home, pannello, negozio)

import './_dati-usa-e-getta.mjs';
import { apriSito, chromiumQui } from './_sito.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const RAD = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const PUB = path.join(RAD, 'src/web/public');
const CHROMIUM = chromiumQui();
const PLAYWRIGHT = process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright/index.mjs';

let chromium;
if (!CHROMIUM) { console.log('Chromium non c\'e\' su questa macchina: collaudo saltato.'); process.exit(0); }
try { ({ chromium } = await import(PLAYWRIGHT)); }
catch { console.log('Playwright non c\'e\' su questa macchina: collaudo saltato.'); process.exit(0); }

const TIPI = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.webmanifest': 'application/manifest+json', '.json': 'application/json', '.woff2': 'font/woff2' };

// La pagina del negozio (docs/NEGOZIO.md, «La pagina»): la stessa che compone
// il server, dagli stessi pezzi, in alcuni temi chiari e scuri. Le scritte sono
// quelle che chi compra deve leggere: il nome, il prezzo, i requisiti, il tasto.
const { paginaNegozioEsempio } = await import('./_negozio-esempio.mjs');
const { porta: PORTA, chiudi: chiudiSito } = await apriSito({
  rotte: (req, res, q) => {
    if (q !== '/negozio-prova') return false;
    const stile = new URL(req.url, 'http://x').searchParams.get('stile') || 'minimal';
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end(paginaNegozioEsempio({ template: stile, colonne: 2 }));
    return true;
  },
});

// WCAG: luminanza relativa e rapporto di contrasto.
const lum = ([r, g, b]) => {
  const c = [r, g, b].map((v) => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const rapporto = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return Math.round(((x + 0.05) / (y + 0.05)) * 100) / 100; };

// Legge un colore CSS. Un colore trasparente non e' «nero»: non e' un colore
// affatto, ed e' il caso di una scritta dipinta con una sfumatura ritagliata
// sulle lettere (background-clip: text), dove il riempimento dichiarato e'
// trasparente perche' il colore lo mette lo sfondo. Leggerlo come nero faceva
// scambiare per «lettering» ogni fondo scuro della pagina.
const tinta = (s) => {
  const v = (String(s).match(/[\d.]+/g) || []).map(Number);
  if (v.length < 3) return null;
  if (v.length >= 4 && v[3] < 0.5) return null;
  // color-mix() si legge come `color(srgb 0.69 0.63 0.67)`, da zero a uno
  return v.slice(0, 3).map((x) => (/^color\(srgb /.test(s) ? Math.round(x * 255) : x));
};

// I comandi che DEVONO leggersi, e la soglia: 4.5 per il testo normale, 3 per
// quello grande (WCAG AA). Il fondo si misura sui pixel, la scritta dal colore
// dichiarato: e' la scritta a dover vincere sul suo fondo, comunque sia fatto.
const PROVE = [
  ['.vt-btn-primo', 4.5], ['.vt-btn:not(.vt-btn-primo)', 4.5],
  ['.vt-occhiello', 4.5], ['.vt-frase', 4.5], ['.vt-sotto', 4.5], ['.vt-sotto a', 4.5],
  ['.vt-titolo', 3], ['.vt-titolo em', 3],
];

const b = await chromium.launch({ executablePath: CHROMIUM,
  args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--disable-dev-shm-usage'] });

const SOLO = (process.argv.find((a) => a.startsWith('--solo=')) || '').slice('--solo='.length);
const temi = (pezzo, quali) => (!SOLO || SOLO === pezzo ? quali : []);
const guai = [];
let misurati = 0;
// La foto si fa a cose ferme. Una carta appena ridisegnata e' trasparente finche'
// non si accorge di essere sullo schermo (`.carta.rivela`): fotografata in quel
// momento, al posto del titolo c'e' solo il fondo della pagina. Si aspetta lo
// stato, non un tempo; se dopo tre secondi e' ancora vuota, la misura lo dice.
const aRiposo = (el) => el.evaluate(async (n) => {
  const fine = performance.now() + 3000, giro = () => new Promise((r) => requestAnimationFrame(r));
  const mossa = () => {
    for (let e = n; e; e = e.parentElement) if (getComputedStyle(e).opacity === '0') return true;
    return document.getAnimations().some((a) => a.playState === 'running' && a.effect?.target?.contains?.(n) && Number.isFinite(a.effect.getComputedTiming().endTime));
  };
  while (mossa() && performance.now() < fine) await giro();
  await giro(); await giro();
});
// Il giro delle misure su una pagina gia' aperta: ogni scritta, ferma e col
// mouse sopra, contro i pixel che le stanno dietro.
async function misura(p, tema, prove) {
  for (const [sel, soglia] of prove) {
    // Il primo VISIBILE: lo stesso bottone puo' stare anche in una finestra
    // chiusa (la scelta fra Twitch e Kick), e quello non lo guarda nessuno.
    const el = await p.$(`${sel}:visible`);
    if (!el) { guai.push(`${tema} ${sel}: non c'e'`); continue; }
    for (const sopra of [false, true]) {
      if (sopra) { await el.hover(); await p.waitForTimeout(450); }
      await aRiposo(el);
      // Una scritta CONTORNATA (come il marchio: riempimento colorato dentro un
      // contorno d'inchiostro) si legge grazie al CONTORNO, non al riempimento.
      // Misurare il riempimento contro il suo stesso contorno risponde a una
      // domanda che non interessa a nessuno — e si vedeva: scurendo il
      // riempimento il valore PEGGIORAVA, che e' il contrario di come funziona
      // la leggibilita'. Quindi quando c'e' un contorno, la scritta e' quello.
      const testo = await el.evaluate((n) => {
        const cs = getComputedStyle(n);
        const sp = parseFloat(cs.webkitTextStrokeWidth) || 0;
        if (sp >= 0.5 && cs.webkitTextStrokeColor && !/transparent|rgba\(0, 0, 0, 0\)/.test(cs.webkitTextStrokeColor)) {
          return cs.webkitTextStrokeColor;
        }
        const f = cs.webkitTextFillColor || cs.color;
        return /transparent|rgba\(0, 0, 0, 0\)/.test(f) ? cs.color : f;
      });
      const rgb = tinta(testo);
      if (!rgb) { guai.push(`${tema} ${sel}: scritta senza colore`); continue; }
      // I colori che APPARTENGONO al lettering non sono il suo fondo: il proprio
      // riempimento, e quello delle lettere che gli stanno attorno (un <em>
      // dentro un titolo contornato ha accanto le lettere del titolo, che sono
      // un'altra parte della stessa scritta, non lo sfondo su cui deve staccare).
      const riempiStr = await el.evaluate((n) => {
        const fuori = [];
        for (let e = n; e && e !== document.body; e = e.parentElement) {
          const cs = getComputedStyle(e);
          if ((parseFloat(cs.webkitTextStrokeWidth) || 0) >= 0.5) fuori.push(cs.webkitTextFillColor || cs.color);
        }
        return fuori;
      });
      const riempi = riempiStr.map(tinta).filter(Boolean);
      // Un collegamento dentro la frase e' un'altra scritta, non il suo fondo:
      // si misura per conto suo (`.vt-sotto a`), sul fondo vero.
      const dentro = (await el.evaluate((n) => [...n.querySelectorAll('a, b')].map((e) => getComputedStyle(e).color))).map(tinta).filter(Boolean);
      const contornata = await el.evaluate((n) => (parseFloat(getComputedStyle(n).webkitTextStrokeWidth) || 0) >= 0.5);
      // Si guarda DENTRO: fuori c'e' il bordo, che su un fondo a sfumatura e'
      // l'unico colore piatto e vincerebbe come «piu' frequente» pur non stando
      // dietro a nessuna lettera. E la scatola si rimisura ADESSO, perche' col
      // mouse sopra l'elemento si sposta.
      const box = await el.boundingBox();
      if (!box || box.width < 16 || box.height < 12) { guai.push(`${tema} ${sel}: troppo piccolo`); continue; }
      // Di norma si guarda DENTRO la scatola. Ma una scritta CONTORNATA riempie
      // quasi tutta la sua scatola di lettere: dentro non resta abbastanza fondo
      // da misurare, e il ritaglio interno restituisce «nessun fondo dominante».
      // Per quelle si guarda un po' PIU' LARGO della scatola, perche' e' proprio
      // contro quel che le sta attorno che il contorno deve staccare.
      let clip;
      if (contornata) {
        const m = Math.max(6, Math.round(Math.min(box.width, box.height) * 0.3));
        clip = { x: Math.max(0, box.x - m), y: Math.max(0, box.y - m),
          width: box.width + m * 2, height: box.height + m * 2 };
      } else {
        const orlo = Math.min(7, Math.floor(Math.min(box.width, box.height) / 4));
        clip = { x: box.x + orlo, y: box.y + orlo,
          width: Math.max(4, box.width - orlo * 2), height: Math.max(4, box.height - orlo * 2) };
      }
      const png = await p.screenshot({ clip });
      const pixel = await p.evaluate(async (dati) => {
        const img = new Image();
        img.src = 'data:image/png;base64,' + dati;
        await img.decode();
        const c = document.createElement('canvas');
        c.width = img.width; c.height = img.height;
        c.getContext('2d').drawImage(img, 0, 0);
        return Array.from(c.getContext('2d').getImageData(0, 0, img.width, img.height).data);
      }, png.toString('base64'));
      const conta = new Map();
      let totale = 0;
      for (let k = 0; k < pixel.length; k += 4) {
        if (pixel[k + 3] < 200) continue;
        const key = `${pixel[k] >> 4},${pixel[k + 1] >> 4},${pixel[k + 2] >> 4}`;
        conta.set(key, (conta.get(key) || 0) + 1);
        totale++;
      }
      if (!totale) { guai.push(`${tema} ${sel}: ritaglio vuoto`); continue; }
      // Il fondo peggiore: fra i colori che coprono almeno il 4% dell'area
      // interna, quello che si avvicina di piu' alla scritta, escluso il colore
      // della scritta stessa.
      // L'antialiasing delle lettere non e' un fondo: i bordi sfumati di una
      // scritta hanno colori che stanno sulla linea fra il suo colore e il
      // fondo dominante. In un ritaglio basso (un'etichetta di 20 punti, tolto
      // l'orlo, e' quasi tutta lettere) quei grigi arrivano al 4-5% e
      // passavano per «fondo»: dipendeva dal carattere di sistema della
      // macchina, non dal colore della pagina. Un fondo VERO dietro le lettere
      // copre ben di piu' del 12%, e resta misurato.
      let dominante = null, nDom = 0;
      for (const [key, n] of conta) if (n > nDom) { nDom = n; dominante = key.split(',').map((v) => Number(v) * 16 + 8); }
      const sfumatura = (col, da = rgb) => {
        if (!dominante || rapporto(da, dominante) < 1.6) return false;
        const t = [0, 1, 2].filter((i) => Math.abs(dominante[i] - da[i]) > 24).map((i) => (col[i] - da[i]) / (dominante[i] - da[i]));
        if (!t.length) return false;
        const lo = Math.min(...t), hi = Math.max(...t);
        const fuori = [0, 1, 2].some((i) => Math.abs(dominante[i] - da[i]) <= 24 && Math.abs(col[i] - da[i]) > 24);
        return !fuori && lo > 0.02 && hi < 0.98 && hi - lo < 0.15;
      };
      let peggio = null;
      for (const [key, n] of conta) {
        if (n / totale < 0.04) continue;
        const col = key.split(',').map((v) => Number(v) * 16 + 8);
        if (n / totale < 0.12 && (sfumatura(col) || dentro.some((d) => sfumatura(col, d) || d.every((v, i) => Math.abs(v - col[i]) <= 16)))) continue;
        const r = rapporto(rgb, col);
        // Quel che ha il colore della scritta E' la scritta: per definizione non
        // e' il suo fondo, e contarlo faceva fallire ogni bottone scritto scuro.
        if (r < 1.6) continue;
        // e nemmeno i riempimenti del lettering sono il suo fondo
        if (riempi.some((f) => rapporto(f, col) < 1.6)) continue;
        if (peggio == null || r < peggio.r) peggio = { r, col, quota: n / totale };
      }
      // Se non resta NESSUN candidato, non e' la misura ad essere andata a
      // vuoto: vuol dire che tutto quel che circonda la scritta ha il colore
      // della scritta. Cioe' la scritta non stacca da niente — che e' il
      // difetto stesso, e va detto con parole sue.
      if (!peggio) { guai.push(`${tema} ${sel}: non stacca da nulla, attorno e' tutto del suo colore`); continue; }
      misurati++;
      if (process.env.DEBUG) console.log('  dbg', tema, sel, sopra ? 'hover' : 'fermo', 'testo', testo, 'fondo', peggio.col.join(','), `(${Math.round(peggio.quota * 100)}%)`, '->', peggio.r);
      if (peggio.r < soglia) guai.push(`${tema} ${sel}${sopra ? ' (col mouse sopra)' : ''}: ${peggio.r}, serve ${soglia}`);
    }
  }
}

for (const tema of temi('home', ['light', 'dark'])) {
  const p = await b.newPage({ viewport: { width: 1440, height: 940 }, colorScheme: tema });
  await p.goto(`http://127.0.0.1:${PORTA}/?lang=it`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(2600);
  await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); document.getElementById('splash')?.remove(); });
  await p.waitForTimeout(400);

  await misura(p, tema, PROVE);
  await p.close();
}
// Nel pannello: i tasti scelti (al buio la regola dei tasti calmi copriva il
// colore di «scelto», e il periodo delle statistiche era scritto scuro su scuro)
// e le parole tenui dentro l'etichetta nera dei titoli.
for (const tema of temi('pannello', ['light', 'dark'])) {
  const p = await b.newPage({ viewport: { width: 1280, height: 900 }, colorScheme: tema });
  await p.addInitScript(() => localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })));
  for (const [scheda, sel] of [['statistiche', '.stat-periodo .scelto'], ['effetti', '.lib-tab.attivo'], ['moduli', '.carta > h2 .tenue']]) {
    await p.goto(`http://127.0.0.1:${PORTA}/?demo=1&lang=it&di=${scheda}#${scheda}`, { waitUntil: 'domcontentloaded' });
    await p.waitForSelector(sel, { timeout: 20_000 }).catch(() => {});
    await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); document.getElementById('splash')?.remove(); });
    await p.waitForTimeout(1200);
    await p.evaluate((q) => [...document.querySelectorAll(q)].find((e) => e.getClientRects().length)?.scrollIntoView({ block: 'center', behavior: 'instant' }), sel);
    await p.waitForTimeout(500);
    await misura(p, `${scheda} ${tema}`, [[sel, 4.5]]);
  }
  await p.close();
}
const PROVE_NEGOZIO = [
  ['.ng-nome', 4.5], ['.ng-desc', 4.5], ['.ng-tipo', 4.5], ['.ng-chip', 4.5], ['.ng-scorte', 4.5],
  ['.ng-prezzo-m', 4.5], ['.ng-prezzo-n', 3], ['.ng-copia', 4.5], ['.ng-sez-t', 4.5],
];
for (const stile of temi('negozio', ['minimal', 'neon', 'retro', 'glass', 'pastello'])) {
  const p = await b.newPage({ viewport: { width: 1280, height: 1600 } });
  await p.goto(`http://127.0.0.1:${PORTA}/negozio-prova?stile=${stile}`, { waitUntil: 'domcontentloaded' });
  await p.waitForTimeout(1200);
  await misura(p, `negozio ${stile}`, PROVE_NEGOZIO);
  await p.close();
}
await b.close();
chiudiSito();

const dice = (ok, testo, extra = '') => { console.log(`  ${ok ? '✓' : '✗'} ${testo}${!ok && extra ? ` — ${extra}` : ''}`); return ok; };
console.log('\nQuel che c\'e\' scritto si legge davvero.\n');
const verde = dice(guai.length === 0, `contrasti misurati sui pixel: ${misurati} (la home, i tasti scelti e i titoli del pannello, chiari e scuri, la pagina del negozio in cinque temi, fermo e col mouse sopra)`, guai.join(' · '));
console.log(verde ? '\ncollaudo verde ✓\n' : '\ncollaudo ROSSO ✗\n');
process.exit(verde ? 0 : 1);
