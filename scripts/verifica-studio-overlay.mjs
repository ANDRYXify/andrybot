// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Cancello dell'OVERLAY NELLO STUDIO (docs/DIRETTA.md, «L'overlay nello Studio»).
//
// L'invariante: lo Studio manda in onda lo STESSO overlay che vede OBS. Non
// un'imitazione: la pagina vera dell'overlay, in una cornice nascosta,
// fotografata sulla tela. Qui si prova, in un browser vero:
//  · da fermo, senza eventi, si vedono i pezzi fermi (timer, contatore): era
//    il difetto segnalato, «l'overlay e' nella scena ma non lo vedo»;
//  · un alert del flusso arriva nella fotografia, e la fotografia coincide
//    pixel per pixel con la pagina che vede OBS, CSS dello streamer compreso;
//  · la tela resta trasmettibile, e i suoni vanno allo Studio, non alla cornice;
//  · in verticale i pezzi escono una volta e mezza piu' grandi (la pagina si
//    guarda a 720×1280 e si fotografa a 1080×1920: sul telefono, dove il
//    verticale si guarda, si leggono), e una pagina ferma non costa niente;
//  · nello Studio della prova la fonte Overlay si vede sulla tela d'uscita, la
//    cornice e' grande come in OBS (1920×1080), un alert che arriva a Studio
//    fermo lo risveglia, e una fonte nascosta chiude la sua cornice.
//  · la copertina del brano arriva nella fotografia: il server la riscrive
//    verso la nostra origine, l'unica da cui la fotografia puo' leggere i byte
//    (prima restava un riquadro vuoto, mentre in OBS si vedeva).
//
// Le promesse sono scritte qui in testa: una che il collaudo non arriva a
// misurare esce rossa, non «non vista».
//
//   node scripts/verifica-studio-overlay.mjs              → esce 1 se qualcosa non torna
//   node scripts/verifica-studio-overlay.mjs --selftest   → rompe e pretende il rosso
import './_dati-usa-e-getta.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { apriSito, apriBrowser, overlayFinto, PUB, chromiumQui } from './_sito.mjs';
import { apriStudio } from './_studio.mjs';
import { copertineNostre } from '../src/features/musica-overlay.js';

const SELFTEST = process.argv.includes('--selftest');
const ROMPI = Number((process.argv.find((a) => a.startsWith('--rompi=')) || '').split('=')[1]) || 0;

const PROMESSE = [
  'da fermo, senza eventi, la fotografia mostra i pezzi fermi dell\'overlay (timer e contatore)',
  'un alert del flusso arriva nella fotografia',
  'la fotografia coincide con la pagina che vede OBS',
  'il CSS dello streamer arriva nella fotografia',
  'la tela resta trasmettibile: la fotografia non la sporca',
  'i suoni dell\'overlay vanno allo Studio, non agli altoparlanti della cornice',
  'in verticale la pagina si guarda a 720×1280 e i pezzi escono una volta e mezza piu\' grandi',
  'una pagina ferma non costa fotografie',
  'nello Studio della prova la fonte Overlay si vede sulla tela d\'uscita',
  'nello Studio la cornice e\' grande come in OBS: 1920×1080',
  'un alert che arriva a Studio fermo lo risveglia e va sulla tela',
  'nello Studio il verticale usa la sua misura: cornice 720×1280, fotografia 1080×1920',
  'una fonte Overlay nascosta chiude la sua cornice',
  'la copertina del brano arriva nella fotografia: passa dalla nostra origine, come la vede OBS',
  'fra una fotografia e l\'altra la pagina ha il doppio del tempo per tutto il resto: la diretta non va a scatti',
  'la fotografia non si rilegge mai: due riletture e il browser la toglie dalla scheda video',
  'nessun errore di pagina',
  'i margini in verticale sono quelli della pagina vera: vw e vh misurano la sua finestra, non la fotografia',
  'nell\'app l\'overlay lo disegna la finestra nascosta, e lo Studio lo mette sulla tela senza fotografare',
  'nell\'app, se la finestra cade o lo streamer sceglie la pagina, torna la fotografia',
];

const DIFETTI = {
  '/js/studio-overlay.js': [
    ['      tx.drawImage(img, 0, 0, W, H);\n', '', 'la fotografia si disegna', 1, /pezzi fermi|Studio della prova la fonte/],
    ["width=\"' + VW + '\" height=\"' + VH + '\"><foreignObject", "width=\"' + W + '\" height=\"' + H + '\"><foreignObject", 'la pagina piccola si ingrandisce nella fotografia', 7, /una volta e mezza/],
    ["width=\"' + VW + '\" height=\"' + VH + '\"><foreignObject", "width=\"' + W + '\" height=\"' + H + '\" viewBox=\"0 0 ' + VW + ' ' + VH + '\"><foreignObject", 'vw e vh misurano la finestra della pagina', 6, /margini in verticale/],
    ["      if (tipo === 'CSSStyleRule') { out.push(", "      if (tipo === 'CSSStyleRule') { continue; out.push(", 'i fogli di stile arrivano nella fotografia', 2, /coincide con la pagina|CSS dello streamer/],
    ['Math.max(1000 / FPS_MAX, (st.ms + st.costo) * RESPIRO)', '1000 / FPS_MAX', 'la fotografia lascia respirare la pagina', 2, /doppio del tempo/],
    ['      st.pronta = true; st.nuova = true;', '      tx.getImageData(0, 0, 1, 1); st.pronta = true; st.nuova = true;', 'la fotografia non si rilegge', 5, /non si rilegge mai/],
    ['c.every((x) => classi.has(x))', 'c.every((x) => !classi.has(x))', 'restano le regole che servono', 3, /coincide con la pagina|CSS dello streamer/],
  ],
  '/js/studio-overlay-fuori.js': [
    ['st.basta = !!x.basta; st.pronta = false; st.da = -Infinity;', 'st.basta = !!x.basta; st.da = -Infinity;', 'se la finestra cade torna la fotografia', 7, /torna la fotografia/],
  ],
  '/overlay-app.js': [
    ['if (OSPITE && window.SUONI_PRESET) {', 'if (false) {', 'i suoni dei preset passano allo Studio', 3, /suoni dell'overlay/],
    ['  const foto = d.copertinaGrande || d.copertina;', "  const foto = 'https://i.scdn.co/image/' + 'ab'.repeat(20);", 'la copertina viene dalla nostra origine', 8, /copertina del brano/],
  ],
  '/app.js': [
    ["if (STUDIO.OVF && studioCod().overlay === 'parte') e.m", 'if (false) e.m', 'nell\'app si usa la finestra nascosta', 8, /finestra nascosta/],
    ['const STUDIO_OV_MISURA = { o: { W: 1920, H: 1080,', 'const STUDIO_OV_MISURA = { o: { W: 1280, H: 720,', 'la cornice e\' grande come in OBS', 4, /grande come in OBS/],
    ['const sveglia = () => { if (studioOverlayServono().has(k)) studioRidisegna(); };', 'const sveglia = () => {};', 'l\'overlay sveglia lo Studio', 5, /risveglia/],
    ['    else if (ora - e.visto > 30000) { e.m.chiudi();', '    else if (false) { e.m.chiudi();', 'una cornice che non serve si chiude', 6, /nascosta chiude/],
    ['v: { W: 1080, H: 1920, scala: 1.5 }', 'v: { W: 1080, H: 1920, scala: 1 }', 'nello Studio il verticale e\' ingrandito', 7, /verticale usa la sua misura/],
  ],
};

// Sul server non c'e' un browser: il collaudo si salta, e l'autoprova con lui
// (senza browser nessun difetto puo' diventare rosso, e non e' colpa sua).
if (!chromiumQui()) { console.log('Chromium non c\'e\' su questa macchina: collaudo saltato.'); process.exit(0); }
try { await import(process.env.PLAYWRIGHT || '/opt/node22/lib/node_modules/playwright/index.mjs'); }
catch { console.log('Playwright non c\'e\' su questa macchina: collaudo saltato.'); process.exit(0); }

const GRUPPI = [...new Set(Object.values(DIFETTI).flat().map((d) => d[3]))].sort();
if (SELFTEST) {
  const { spawnSync } = await import('node:child_process');
  const sfuggiti = [];
  for (const g of GRUPPI) {
    const giro = spawnSync(process.execPath, [process.argv[1], `--rompi=${g}`], { encoding: 'utf8', env: process.env, timeout: 600000 });
    const rossi = (giro.stdout || '').split('\n').filter((l) => l.trim().startsWith('✗')).map((l) => l.trim());
    for (const [, , nome, gg, re] of Object.values(DIFETTI).flat()) if (gg === g && !rossi.some((l) => re.test(l))) sfuggiti.push(nome);
    console.log(`Giro ${g}: ${rossi.length} promesse rosse.`);
  }
  if (sfuggiti.length) { console.log(`\nAutoprova ROSSA: non si accorge di ${sfuggiti.join('; ')}.`); process.exit(1); }
  console.log(`\nAutoprova: tutti e ${Object.values(DIFETTI).flat().length} i difetti rimessi sono stati visti, in ${GRUPPI.length} giri. ✓`);
  process.exit(0);
}

const serviti = new Map();
if (ROMPI) {
  for (const [via, lista] of Object.entries(DIFETTI)) {
    let t = fs.readFileSync(path.join(PUB, via.slice(1)), 'utf8');
    for (const [da, a, , g] of lista) {
      if (g !== ROMPI) continue;
      if (t.split(da).length !== 2) { console.log(`Autoprova: il difetto «${da.slice(0, 60)}» non si trova una volta sola in ${via}.`); process.exit(1); }
      t = t.replace(da, a);
    }
    serviti.set(via, t);
  }
}

const browser = await apriBrowser(['--enable-unsafe-swiftshader']);
if (!browser) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }

const misurate = new Map();
const ok = (cosa, vero, dettaglio = '') => { misurate.set(cosa, !!vero); console.log(`  ${vero ? '✓' : '✗'} ${cosa}${!vero && dettaglio ? ' (' + dettaglio + ')' : ''}`); };
const attesa = (ms) => new Promise((r) => setTimeout(r, ms));
const errori = [];

async function pagina(base, viewport) {
  const p = await browser.newPage({ viewport, serviceWorkers: 'block' });
  p.on('pageerror', (e) => errori.push(String(e.message || e)));
  if (serviti.size) {
    await p.route((u) => u.origin === base && serviti.has(u.pathname), async (route) => {
      const r = await route.fetch();
      await route.fulfill({ response: r, body: serviti.get(new URL(route.request().url()).pathname) });
    });
  }
  return p;
}

const CONT = { tipo: 'contatore', comando: 'morti', mostra: true, testo: 'Morti: 3', x: 4, y: 90, r: 0, colore: '#ffffff', sfondo: 'rgba(0,0,0,.55)', dim: 40, grassetto: true, font: 'system' };
const temaDi = (piu = {}) => ({ widget: {}, goals: [], conti: {}, stato: {}, mostra: {}, xy: {}, alertStile: null, chatStile: null, ...piu });
const TEMA = temaDi({
  css: '.contatore-widget{outline:8px solid rgb(0,255,0)!important}',
  timer: { attivo: true, titolo: 'Si parte fra', aFine: 'resta', posizione: 'alto-destra', xy: null, stile: {} },
  stato: { timer: { fine: Date.now() + 3_600_000 } },
  contatori: [CONT],
});
const ovl = overlayFinto({ login: 'prova', tema: () => TEMA });
const ferma = overlayFinto({ login: 'ferma', tema: () => temaDi({ css: '', contatori: [CONT] }) });
// Il player della musica con una copertina di Spotify, come la risponde il
// server: riscritta verso la nostra origine (copertineNostre). La copertina e'
// un quadrato rosso pieno: nella fotografia si conta il rosso.
const COPERTINA_ID = 'ab67616d0000b273' + '0123456789abcdef01234567';
const COPERTINA = '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="300"><rect width="300" height="300" fill="#ff0000"/></svg>';
const MUSICA = { attivo: true, posizione: 'centro', cover: 'disco', sfondo: 'copertina', quandoFermo: 'resta', verso: 'orizzontale', righe: 'due', barra: 'sotto', tempi: 'si', ritmo: 'no', entrata: 'sale', stile: {} };
const brano = () => copertineNostre({ stato: 'suona', suona: true, id: 'x', nome: 'aLIEz', artisti: 'SawanoHiroyuki[nZk]', album: 'o1', ms: 38_000, durata: 268_000,
  copertina: 'https://i.scdn.co/image/' + COPERTINA_ID, copertinaGrande: 'https://i.scdn.co/image/' + COPERTINA_ID }, 'musica', 'x');
const musica = overlayFinto({ login: 'musica', tema: () => temaDi({ css: '', musica: MUSICA }), musica: brano });
const instradati = [ovl, ferma, musica];
const PAGINA = `<!doctype html><html><body style="margin:0"><script type="module">
import { creaFotoOverlay } from '/js/studio-overlay.js';
window.SUONI = [];
window.SB_STUDIO_OVERLAY = { suonaUrl: (f, u, v) => SUONI.push(['url', u]), suonaPreset: (f, id) => SUONI.push(['preset', id]), media: (f, el) => { el.muted = true; SUONI.push(['media', el.tagName]); } };
window.crea = (url, W, H, scala, ora) => { const m = creaFotoOverlay({ W, H, scala, ora }); m.apri(url); return m; };
window.giro = (m) => { m.tic(); requestAnimationFrame(() => giro(m)); };
window.foto = (m, W, H) => { const c = document.createElement('canvas'); c.width = W; c.height = H; m.disegna(c.getContext('2d'), 0, 0, W, H); return c; };
window.pieni = (c, x = 0, y = 0, w = c.width, h = c.height) => { const d = c.getContext('2d').getImageData(x, y, w, h).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) n++; return n; };
window.larghezza = (c, x, y, w, h) => { const d = c.getContext('2d').getImageData(x, y, w, h).data; let a = w, b = -1; for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { const px = ((i - 3) / 4) % w; if (px < a) a = px; if (px > b) b = px; } return b - a + 1; };
window.verdi = (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 40 && d[i + 1] > 215 && d[i + 2] < 40 && d[i + 3] > 200) n++; return n; };
</script></body></html>`;

const sito = await apriSito({
  rotte: (req, res, q) => {
    if (q === '/sonda.html') { res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' }); res.end(PAGINA); return true; }
    if (q === '/overlay/musica/copertina/' + COPERTINA_ID) { res.writeHead(200, { 'content-type': 'image/svg+xml' }); res.end(COPERTINA); return true; }
    for (const o of instradati) if (o.gestisci(req, res, q)) return true;
    return false;
  },
});

try {
  // ------------------------------------------------------------- il motore
  console.log('Il motore sull\'overlay vero (1920×1080):');
  {
    const p = await pagina(sito.base, { width: 1280, height: 800 });
    await p.goto(sito.base + '/sonda.html');
    await p.waitForFunction(() => typeof window.crea === 'function');
    await p.evaluate(() => { window.M = crea('/overlay/prova?key=x&studio=1', 1920, 1080); giro(M); });
    await p.waitForFunction(() => M.stato().pronta, null, { timeout: 15000 }).catch(() => {});
    await attesa(1500);
    const fermo = await p.evaluate(() => { const c = foto(M, 1920, 1080); return { timer: pieni(c, 1500, 0, 420, 200), cont: pieni(c, 0, 900, 500, 180), st: M.stato() }; });
    ok(PROMESSE[0], fermo.timer > 500 && fermo.cont > 500, JSON.stringify(fermo));
    ok(PROMESSE[3], await p.evaluate(() => verdi(foto(M, 1920, 1080)) > 200));
    ok(PROMESSE[4], await p.evaluate(() => {
      const c = foto(M, 1920, 1080);
      try { c.getContext('2d').getImageData(0, 0, 1, 1); const f = new VideoFrame(c, { timestamp: 0 }); f.close(); return true; } catch (e) { return false; }
    }));

    // OBS: la stessa pagina, aperta da sola come la apre OBS, sullo stesso flusso
    const obs = await pagina(sito.base, { width: 1920, height: 1080 });
    await obs.goto(sito.base + '/overlay/prova?key=x');
    for (let i = 0; i < 100 && ovl.st.stream.length < 2; i++) await attesa(50);
    await attesa(1200);
    ovl.manda({ tipo: 'alert', kind: 'sub', testo: 'Carla si e\' abbonata', durata: 8000 });
    ovl.manda({ tipo: 'preset', preset: 'pop', volume: 50 });
    await attesa(2200);
    const alert = await p.evaluate(() => pieni(foto(M, 1920, 1080), 480, 40, 960, 320));
    ok(PROMESSE[1], alert > 3000, `${alert} pixel nella zona degli alert`);
    const shot = await obs.screenshot({ omitBackground: true });
    const dati = await p.evaluate(() => foto(M, 1920, 1080).toDataURL());
    const confronto = await p.evaluate(async ({ a, b }) => {
      const carica = (src) => new Promise((r) => { const i = new Image(); i.onload = () => r(i); i.src = src; });
      const [ia, ib] = await Promise.all([carica(a), carica(b)]);
      const leggi = (i) => { const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const x = c.getContext('2d'); x.drawImage(i, 0, 0, 1920, 1080); return x.getImageData(0, 0, 1920, 1080).data; };
      const da = leggi(ia), db = leggi(ib);
      let obsPieni = 0, diversi = 0;
      for (let k = 3; k < da.length; k += 4) { const pa = da[k] > 40, pb = db[k] > 40; if (pa) obsPieni++; if (pa !== pb) diversi++; }
      return { obsPieni, diversi };
    }, { a: 'data:image/png;base64,' + shot.toString('base64'), b: dati });
    ok(PROMESSE[2], confronto.obsPieni > 5000 && confronto.diversi < confronto.obsPieni * 0.03, JSON.stringify(confronto));
    const suoni = await p.evaluate(() => SUONI);
    ok(PROMESSE[5], suoni.some((s) => s[0] === 'preset' && s[1] === 'pop'), JSON.stringify(suoni));
    await obs.close();

    // Il contatore della pagina ferma, fotografato in orizzontale e in
    // verticale: la stessa riga di testo, una volta e mezza piu' larga.
    await p.evaluate(() => { window.F = crea('/overlay/ferma?key=x&studio=1', 1920, 1080); giro(F); window.V = crea('/overlay/ferma?key=x&studio=1', 1080, 1920, 1.5); giro(V); });
    await p.waitForFunction(() => F.stato().pronta && V.stato().pronta, null, { timeout: 15000 }).catch(() => {});
    await attesa(400);
    const vert = await p.evaluate(() => {
      const w = V.cornice().contentWindow;
      return { w: w.innerWidth, h: w.innerHeight, pronta: V.stato().pronta, o: larghezza(foto(F, 1920, 1080), 0, 860, 1000, 220), v: larghezza(foto(V, 1080, 1920), 0, 1560, 1000, 360) };
    });
    vert.rapporto = Math.round(vert.v / vert.o * 100) / 100;
    ok(PROMESSE[6], vert.w === 720 && vert.h === 1280 && vert.pronta && vert.o > 50 && Math.abs(vert.rapporto - 1.5) < 0.08, JSON.stringify(vert));
    // Quasi tutti i margini dell'overlay sono in vw e vh: la fotografia li deve
    // misurare sulla finestra di 720×1280, come la pagina.
    const prima = new Set(ovl.st.stream);
    await p.evaluate(() => { V.chiudi(); window.U = crea('/overlay/prova?key=x&studio=1', 1080, 1920, 1.5); giro(U); });
    await p.waitForFunction(() => U.stato().pronta, null, { timeout: 15000 }).catch(() => {});
    // La foto può essere pronta prima che la pagina sia in ascolto: un avviso mandato adesso si perderebbe.
    for (let i = 0; i < 200 && !ovl.st.stream.some((r) => !prima.has(r)); i++) await attesa(50);
    ovl.manda({ tipo: 'alert', kind: 'follow', testo: 'Marta segue il canale', durata: 6000, stile: { animazione: 'none' } });
    await p.waitForFunction(() => U.cornice().contentDocument.querySelector('#alert > *')?.getBoundingClientRect().height > 20, null, { timeout: 5000 }).catch(() => {});
    await attesa(700);
    const marg = await p.evaluate(() => {
      const r = U.cornice().contentDocument.querySelector('#alert > *')?.getBoundingClientRect(); if (!r) return {};
      const d = foto(U, 1080, 1920).getContext('2d').getImageData(Math.round((r.left + r.width / 2) * 1.5), 0, 1, 1920).data;
      let y = 0; while (y < 1920 && d[y * 4 + 3] < 200) y++;
      return { pagina: Math.round(r.top * 1.5), foto: y };
    });
    ok(PROMESSE[17], marg.pagina > 40 && Math.abs(marg.pagina - marg.foto) <= 6, JSON.stringify(marg));
    await p.evaluate(() => U.chiudi());
    await attesa(1500);
    const f0 = await p.evaluate(() => F.stato().foto);
    await attesa(1500);
    const f1 = await p.evaluate(() => F.stato().foto);
    ok(PROMESSE[7], f0 > 0 && f1 === f0, `${f0} → ${f1}`);

    // Il respiro, con un orologio finto: la fotografia «dura» 40 ms, e la
    // pagina cambia a ogni giro. La prossima non parte prima di 120.
    const respiro = await p.evaluate(async () => {
      let T = 1000, n = 0;
      const m = crea('/overlay/ferma?key=x&studio=1', 640, 360, 1, () => T), aspetta = (ms) => new Promise((r) => setTimeout(r, ms));
      const giro = async (durata) => {
        m.cornice().contentDocument.body.setAttribute('data-giro', ++n);
        await aspetta(20);
        const prima = m.stato().foto;
        m.tic(); T += durata;
        for (let i = 0; i < 25 && m.stato().foto === prima; i++) await aspetta(20);
        return m.stato().foto - prima;
      };
      for (let i = 0; i < 100 && !m.stato().caricata; i++) await aspetta(50);
      const P = CanvasRenderingContext2D.prototype, vera = P.getImageData;
      let rilette = 0;
      P.getImageData = function (...a) { if (this.canvas.width > 1) rilette++; return vera.apply(this, a); };
      const prima = await giro(40);
      T += 60; const presto = await giro(0);
      T += 25; const poi = await giro(0);
      P.getImageData = vera;
      m.chiudi();
      return { prima, presto, poi, rilette };
    });
    ok(PROMESSE[14], respiro.prima === 1 && respiro.presto === 0 && respiro.poi === 1, JSON.stringify(respiro));
    ok(PROMESSE[15], respiro.prima + respiro.poi > 0 && respiro.rilette === 0, JSON.stringify(respiro));

    // la copertina: nella fotografia c'e' il rosso del disco e dello sfondo
    await p.evaluate(() => { window.MU = crea('/overlay/musica?key=x&studio=1', 1920, 1080); giro(MU); });
    await p.waitForFunction(() => MU.stato().pronta, null, { timeout: 15000 }).catch(() => {});
    let rossi = 0;
    for (let i = 0; i < 40 && rossi < 3000; i++) {
      await attesa(250);
      rossi = await p.evaluate(() => { const d = foto(MU, 1920, 1080).getContext('2d').getImageData(0, 0, 1920, 1080).data; let n = 0; for (let k = 0; k < d.length; k += 16) if (d[k] > 200 && d[k + 1] < 60 && d[k + 2] < 60 && d[k + 3] > 200) n++; return n; });
    }
    const chiesta = await p.evaluate(() => [...MU.cornice().contentDocument.querySelectorAll('.m-disco')].map((e) => e.style.backgroundImage).join(' '));
    ok(PROMESSE[13], rossi >= 3000 && chiesta.includes('/overlay/musica/copertina/'), `${rossi} pixel rossi; ${chiesta.slice(0, 120)}`);
    await p.evaluate(() => MU.chiudi());
    await p.close();
  }

  // ------------------------------------------------- lo Studio della prova
  console.log('Lo Studio della prova (1366×900):');
  {
    const p = await pagina(sito.base, { width: 1366, height: 900 });
    await p.addInitScript(() => { try { localStorage.setItem('sb-giro', JSON.stringify({ viste: {}, mai: true })); } catch {} });
    await p.goto(sito.base + '/?demo=1&studio=1&lang=it', { waitUntil: 'domcontentloaded' });
    await p.waitForFunction(() => window.SB_APP, null, { timeout: 20000 });
    await p.evaluate(() => { document.getElementById('cookie-banner')?.remove(); document.getElementById('demo-barra')?.remove(); window.SB_APP.vai('studio'); });
    await p.waitForFunction(() => typeof STUDIO !== 'undefined' && !!STUDIO.doc && !!STUDIO.tele.o, null, { timeout: 20000 });
    await p.evaluate(() => document.getElementById('studio-palco-prog')?.scrollIntoView({ block: 'center' }));
    await p.waitForFunction(() => [...STUDIO.ovMotori.values()].some((e) => e.m.stato().pronta), null, { timeout: 20000 }).catch(() => {});
    await attesa(1500);
    const zona = (fx, fy, fw, fh) => p.evaluate(([fx, fy, fw, fh]) => {
      const c = STUDIO.tele.o, d = c.getContext('2d').getImageData(Math.floor(c.width * fx), Math.floor(c.height * fy), Math.floor(c.width * fw), Math.floor(c.height * fh)).data;
      let n = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 11) + Math.abs(d[i + 1] - 11) + Math.abs(d[i + 2] - 15) > 60) n++; return n;
    }, [fx, fy, fw, fh]);
    const vista = { contatore: await zona(0, 0.82, 0.3, 0.18), timer: await zona(0.75, 0, 0.25, 0.15) };
    ok(PROMESSE[8], vista.contatore > 200 && vista.timer > 100, JSON.stringify(vista));
    const cornice = await p.evaluate(() => { const e = [...STUDIO.ovMotori.values()][0]; const w = e?.m.cornice().contentWindow; return { n: STUDIO.ovMotori.size, w: w?.innerWidth, h: w?.innerHeight, suona: e?.m.suona }; });
    ok(PROMESSE[9], cornice.n === 1 && cornice.w === 1920 && cornice.h === 1080 && cornice.suona === true, JSON.stringify(cornice));

    // lo Studio si ferma quando niente si muove; un alert lo deve risvegliare
    // la prova senza i suoi eventi d'esempio (eventi=0): niente alert in scena,
    // e lo Studio, senza niente che si muova, puo' smettere di disegnare
    await p.evaluate(() => studioOverlayBase(STUDIO_OV_PROVA + '&lang=it&eventi=0'));
    await p.waitForFunction(() => [...STUDIO.ovMotori.values()].every((e) => e.m.stato().pronta && e.m.cornice().src.includes('eventi=0')), null, { timeout: 15000 }).catch(() => {});
    for (let i = 0; i < 100 && (await zona(0.3, 0.05, 0.4, 0.22)) > 50; i++) await attesa(100);
    await p.waitForFunction(() => !STUDIO.raf, null, { timeout: 5000 }).catch(() => {});
    const primaAlert = await zona(0.3, 0.05, 0.4, 0.22);
    await p.evaluate(() => { const w = [...STUDIO.ovMotori.values()][0].m.cornice().contentWindow; w.ricevi({ data: JSON.stringify({ tipo: 'alert', kind: 'sub', testo: 'Zeno si e\' abbonato', durata: 6000 }) }); });
    await attesa(2000);
    const dopoAlert = await zona(0.3, 0.05, 0.4, 0.22);
    ok(PROMESSE[10], dopoAlert > primaAlert + 300, `${primaAlert} → ${dopoAlert}`);

    await p.evaluate(() => { const e = [...STUDIO.ovMotori.values()][0]; window.EV = studioOverlayMotore(e.id, 'v'); });
    await p.waitForFunction(() => EV.m.stato().pronta, null, { timeout: 15000 }).catch(() => {});
    const misV = await p.evaluate(() => { const w = EV.m.cornice().contentWindow, st = EV.m.stato(); const r = { w: w.innerWidth, h: w.innerHeight, W: st.W, H: st.H }; EV.m.chiudi(); STUDIO.ovMotori.delete(EV.k); return r; });
    ok(PROMESSE[11], misV.w === 720 && misV.h === 1280 && misV.W === 1080 && misV.H === 1920, JSON.stringify(misV));

    const via = await p.evaluate(async () => {
      for (const s of STUDIO.doc.scene) for (const f of s.fonti) if (f.tipo === 'overlay') { f.pos.o.vis = false; f.pos.v.vis = false; }
      for (const e of STUDIO.ovMotori.values()) e.visto -= 60_000;
      studioOverlayRiordina();
      return { n: STUDIO.ovMotori.size, cornici: document.querySelectorAll('.sbf-cornice').length };
    });
    ok(PROMESSE[12], via.n === 0 && via.cornici === 0, JSON.stringify(via));
    await p.close();
  }

  // ------------------------------------- lo Studio dentro l'app (una finta)
  // La finestra nascosta vera la prova app/prova.mjs con Electron. Qui l'app
  // risponde con un quadro tutto blu: si guarda che lo Studio lo usi davvero.
  console.log('Lo Studio dentro l\'app:');
  {
    const p = await apriStudio(await browser.newContext({ serviceWorkers: 'block' }), sito.base, { app: true, rotti: serviti, errori, prima: () => {
      window.CHIESTI = [];
      socialbotApp.sa.push('overlay');
      socialbotApp.overlay = () => {
        const c = new MessageChannel();
        c.port1.onmessage = ({ data }) => {
          CHIESTI.push(data); if (data.che !== 'apri') return;
          const { k, W, H } = data, punti = new Uint8Array(W * H * 4);
          for (let i = 0; i < punti.length; i += 4) punti[i] = punti[i + 3] = 255;
          c.port1.postMessage({ k, W, H, x: 0, y: 0, w: W, h: H, punti });
        };
        window.PORTA = c.port1;
        window.postMessage({ sb: 'overlay-porta' }, location.origin, [c.port2]);
      };
    } });
    await p.waitForFunction(() => typeof STUDIO !== 'undefined' && [...STUDIO.ovMotori.values()].some((e) => e.m.stato().fuori), null, { timeout: 20000 }).catch(() => {});
    await attesa(500);
    const blu = () => p.evaluate(() => { const c = STUDIO.tele.o, d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 40 && d[i + 1] < 40 && d[i + 2] > 200) n++; return Math.round(100 * n / (c.width * c.height)); });
    const dentro = { blu: await blu(), ...await p.evaluate(() => { const e = [...STUDIO.ovMotori.values()][0]?.m.stato() || {}, a = CHIESTI[0] || {}; return { fuori: e.fuori, W: a.W, H: a.H, url: String(a.url).includes('studio=1'), preso: CHIESTI.some((x) => x.che === 'preso') }; }) };
    ok(PROMESSE[18], dentro.blu > 95 && dentro.fuori && dentro.W === 1920 && dentro.H === 1080 && dentro.url && dentro.preso, JSON.stringify(dentro));

    const pronta = (fuori) => p.waitForFunction((x) => [...STUDIO.ovMotori.values()].some((e) => { const s = e.m.stato(); return s.pronta && !!s.fuori === x; }), fuori, { timeout: 15000 }).then(() => true, () => false);
    if (dentro.fuori) await p.evaluate(() => PORTA.postMessage({ k: CHIESTI[0].k, guasto: 'caduta' }));
    const caduta = await pronta(false); await attesa(500);
    const giro = { caduta, blu: await blu() };
    await p.evaluate(() => { const s = document.getElementById('studio-cod-overlay'); s.value = 'pagina'; s.dispatchEvent(new Event('input', { bubbles: true })); });
    giro.pagina = await pronta(false); giro.chiuse = await p.evaluate(() => CHIESTI.at(-1)?.che);
    await p.evaluate(() => { const s = document.getElementById('studio-cod-overlay'); s.value = 'parte'; s.dispatchEvent(new Event('input', { bubbles: true })); });
    giro.parte = await pronta(true);
    ok(PROMESSE[19], giro.caduta && giro.blu < 30 && giro.pagina && giro.chiuse === 'chiudi' && giro.parte, JSON.stringify(giro));
    await p.close();
  }
} finally {
  ok(PROMESSE[16], !errori.length, errori.slice(0, 3).join(' | '));
  await browser.close();
  sito.chiudi();
}

const mancanti = PROMESSE.filter((x) => !misurate.has(x));
for (const x of mancanti) console.log(`  ✗ ${x} (non misurata: il collaudo non ci e' arrivato)`);
const rosse = [...misurate.values()].filter((v) => !v).length + mancanti.length;
console.log(rosse ? `\nL'overlay nello Studio non mantiene ${rosse} promess${rosse === 1 ? 'a' : 'e'}.` : '\nL\'overlay nello Studio e\' quello di OBS. ✓');
process.exit(rosse ? 1 : 0);
