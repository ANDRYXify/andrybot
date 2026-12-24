// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// GLI EFFETTI SULLE FONTI (docs/DIRETTA.md, «Effetti»). In un browser vero, con
// una webcam finta: una persona rossa che cammina davanti a un telo verde o a
// una stanza blu. Si guarda la tela che va in onda, fotogramma per fotogramma:
// il telo se ne va, i colori cambiano, e quando si toglie lo sfondo senza telo
// il blu della stanza non compare mai, nemmeno se chi riconosce la persona è
// lento, muto o rotto. In fondo, il riconoscitore vero su una figura disegnata.
//
// Uso: node scripts/verifica-studio-effetti.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-studio-effetti.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { CON_DISPOSITIVI, apriStudio, autoprova, promesse } from './_studio.mjs';

const DIFETTI = [
  ['/js/studio-luce.js', 'gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, c.pronta);', 'carica(img, el, true);', 'l’immagine di adesso con la sagoma di prima', /l’immagine e la sagoma vanno insieme/],
  ['/app.js', 'if (coperta && vuota) return;', '', 'finché non riconosce, la stanza si vede', /finché non ti riconosce/, 2],
  ['/js/studio-persona.js', "for (const f of fonti.values()) f.maschera = null; passa('guasto', p);", '', 'rotto il riconoscitore, nessuno lo dice', /se il riconoscitore si rompe/],
  ['/js/studio-effetti.js', "{ modo: prima || pesca ? 'prima' : intera ? 'intera' : 'dopo' }", "{ modo: 'dopo' }", 'il confronto non mostra niente', /rivedi com’era/],
  ['/js/studio-tela.js', 'const w = k === 1 ? Math.min(b.w, b.h) : b.h * k', 'const w = b.w', 'il cerchio lascia il riquadro largo', /il cerchio stringe/],
  ['/js/studio-persona-lavoro.js', "'/vendor/human-models/selfie.json'", "'/vendor/human-models/manca.json'", 'il modello non si trova', /col riconoscitore vero/],
  ['/app.js', "if (azione === 'effetti') return conErrore(() => studioEffetti(studioCamFonte()));", '', 'dal telefono il tasto degli effetti non fa niente', /dalla regia del telefono/],
  ['/js/studio-luce.js', 'gl.uniform4f(dove.chiave, t[0], t[1],', 'gl.uniform4f(dove.chiave, t[1], t[0],', 'il telo resta', /il telo verde sparisce/, 2],
  ['/app.js', 'STUDIO.fxAperto.rileggi(studioTrovaFonte(STUDIO.fxAperto.id));', '', 'annullando, la finestra resta indietro', /Annulla/, 2],
  ['/js/studio-luce.js', "colora: toccaColore(fx) ? 1 : 0", 'colora: 0', 'la ricetta non cambia i colori', /la ricetta scelta/, 2],
  ['/js/studio-tela.js', 'const cx = t.vw * sx - t.sx - W + w / 2', 'const cx = 0 * sx', 'il ritaglio sposta la fonte', /il ritaglio coi numeri/, 2],
  ['/js/studio-effetti.js', ': spenta ? L(', ': false ? L(', 'senza scheda video non lo dice', /senza scheda video/, 2],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser(CON_DISPOSITIVI);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }

// La webcam finta: la scena la disegna la prova.
function webcam() {
  const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 640; c.height = 360;
  window.__cam = { sfondo: '#22ba42', figura: false, x: 0 };
  const passo = () => {
    const w = window.__cam; g.fillStyle = w.sfondo; g.fillRect(0, 0, 640, 360);
    if (w.figura) {
      const e = (col, x, y, a, h) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, a, h, 0, 0, 7); g.fill(); };
      g.fillStyle = '#262c46'; g.beginPath(); g.moveTo(178, 366); g.quadraticCurveTo(184, 262, 282, 248); g.lineTo(358, 248); g.quadraticCurveTo(456, 262, 462, 366); g.fill();
      e('#30201a', 320, 128, 56, 54); g.fillStyle = '#c49278'; g.fillRect(294, 200, 52, 56); e('#d6a48a', 272, 156, 8, 14); e('#d6a48a', 368, 156, 8, 14); e('#e2b296', 320, 150, 48, 63); e('#30201a', 320, 102, 50, 24);
      for (const s of [-1, 1]) { e('#f8f6f2', 320 + s * 19, 152, 9, 5); e('#3e2c20', 320 + s * 19 + 1, 152, 4, 4); g.fillStyle = '#3a261c'; g.fillRect(320 + s * 19 - 10, 138, 20, 4); }
      e('#b05854', 320, 191, 15, 4);
    } else { w.x = (w.x + 9) % 440; g.fillStyle = '#d02a2a'; g.fillRect(w.x, 60, 200, 300); }
  };
  setInterval(passo, 33); passo();
  addEventListener('DOMContentLoaded', () => { const vero = navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices); navigator.mediaDevices.getUserMedia = async (v) => (v?.video ? c.captureStream(30) : vero(v)); });
}
// Chi riconosce la persona, finto: lento quanto si vuole, e sa solo che la persona è rossa.
const finto = (modo) => (modo === 'muto' ? '' : modo === 'rotto' ? "postMessage({ guasto: 'prova' });" : `postMessage({ pronta: true });
  onmessage = ({ data: { id, n, dati } }) => { const m = new Uint8Array(65536); for (let i = 0; i < 65536; i++) m[i] = dati[i * 4] > 120 && dati[i * 4 + 2] < 90 ? 255 : 0; setTimeout(() => postMessage({ id, n, dati: m, w: 256, h: 256, ms: 90 }), 260); };`);

const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];
const ctx = await b.newContext({ serviceWorkers: 'block' });
let lavoro = 'lento';
if (!rotti.has('/js/studio-persona-lavoro.js')) rotti.set('/js/studio-persona-lavoro.js', '');
const vero = rotti.get('/js/studio-persona-lavoro.js'); rotti.delete('/js/studio-persona-lavoro.js');
const p = await apriStudio(ctx, base, { app: true, rotti, errori, prima: webcam });
await p.route((u) => u.pathname === '/js/studio-persona-lavoro.js', async (r) => {
  if (lavoro !== 'vero') return r.fulfill({ contentType: 'text/javascript', body: finto(lavoro) });
  return vero ? r.fulfill({ response: await r.fetch(), body: vero }) : r.continue();
});
const finche = (fai, arg, tempo = 8000) => p.waitForFunction(fai, arg, { timeout: tempo }).then(() => true, () => false);
const fx = (v) => p.evaluate((v) => { const f = studioTrovaFonte(STUDIO.sel); studioFx(f, v); renderStudioTutto(); }, v);
const scena = (v) => p.evaluate((v) => Object.assign(window.__cam, v), v);
const riquadro = () => p.evaluate(() => { const { x, y, w, h } = studioPos(studioTrovaFonte(STUDIO.sel)); return [x, y, w, h].join(); });
// Quanta persona e quanta stanza ci sono in onda, sul totale: il minimo e il massimo in tutti i fotogrammi guardati.
await p.evaluate(() => {
  const c = document.createElement('canvas'); c.width = 320; c.height = 180; const g = c.getContext('2d', { willReadFrequently: true });
  window.__conta = () => {
    g.clearRect(0, 0, 320, 180); g.drawImage(STUDIO.tele[STUDIO.lavoro], 0, 0, 320, 180);
    const d = g.getImageData(0, 0, 320, 180).data, r = { persona: 0, blu: 0, verde: 0, grigio: 0, nero: 0 };
    for (let i = 0; i < d.length; i += 4) { const [a, b, c] = [d[i], d[i + 1], d[i + 2]]; if (a > 120 && b < 90 && c < 90) r.persona++; else if (c > 110 && a < 90) r.blu++; else if (b > 110 && a < 90) r.verde++; else if (Math.max(a, b, c) < 24) r.nero++; else if (Math.max(a, b, c) - Math.min(a, b, c) < 12) r.grigio++; }
    for (const k in r) r[k] = Math.round(r[k] / 576) / 100; return r;
  };
  window.__guarda = (ms) => new Promise((si) => { const da = performance.now(), v = []; const f = () => { v.push(window.__conta()); if (performance.now() - da < ms) requestAnimationFrame(f); else si({ quadri: v.length, personaMin: Math.min(...v.map((x) => x.persona)), personaMax: Math.max(...v.map((x) => x.persona)), bluMax: Math.max(...v.map((x) => x.blu)) }); }; f(); });
});
const conta = () => p.evaluate(() => window.__conta()), guarda = (ms) => p.evaluate((ms) => window.__guarda(ms), ms), dice = (x) => JSON.stringify(x);

await p.evaluate(async () => {
  const s = studioSceneAttiva(); s.fonti = [STUDIO.M.nuovaFonte('webcam', { nome: 'Webcam' })]; STUDIO.sel = s.fonti[0].id; Object.assign(studioPos(s.fonti[0]), { x: 0, y: 0, w: 1280, h: 720 }); studioRicordaPasso(); renderStudioTutto(); await studioCapWebcam(true);
});
await finche(() => STUDIO.cap.camEl?.videoWidth > 0 && window.__conta().verde > .3);

await p.locator('#studio-fonti [data-fonte]').first().click({ button: 'right' }); await p.getByText('Effetti…', { exact: true }).click();
ok('dal tasto destro si apre la finestra degli effetti', await finche(() => !!document.querySelector('.fx.mdl-carta')));
const prima = await conta(); await p.click('.fx input[value="chiave"]');
const via = await finche(() => { const c = window.__conta(); return c.verde < .005 && c.nero > .6; }), dopo = await conta();
ok('il telo verde sparisce e la persona resta', via && prima.verde > .4 && Math.abs(dopo.persona - prima.persona) < .04, dice([prima, dopo]));
const anteprima = () => p.evaluate(() => { const t = document.querySelector('.fx canvas'), d = t.getContext('2d').getImageData(0, 0, t.width, t.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 1] > 130 && d[i] < 80 && d[i + 3] > 200) n++; return n / (d.length / 4); });
const tieni = await p.locator('[data-fx-prima]').boundingBox(); const senza = await anteprima();
await p.mouse.move(tieni.x + 20, tieni.y + 10); await p.mouse.down(); await p.waitForTimeout(250); const tenuto = await anteprima(), inOnda = await conta(); await p.mouse.up(); await p.waitForTimeout(150);
ok('col tasto tenuto premuto rivedi com’era, ma in onda non cambia niente', senza < .01 && tenuto > .3 && inOnda.verde < .005 && await anteprima() < .01, dice([senza, tenuto, inOnda]));

await p.click('#fx-t-colore'); await p.click('[data-fx-ricetta="bianconero"]');
ok('la ricetta scelta si vede in onda', await finche(() => { const c = window.__conta(); return c.persona < .005 && c.grigio > .1; }), dice(await conta()));
await p.keyboard.press('Control+z');
const colori = await finche(() => window.__conta().persona > .1);
ok('Annulla toglie l’ultimo effetto, anche nella finestra', colori && await p.evaluate(() => { document.querySelector('#fx-t-colore').click(); return document.querySelector('[data-fx="colore.colori"]').value; }) === '0');

await p.evaluate(() => Object.assign(studioPos(studioTrovaFonte(STUDIO.sel)), { x: 600, y: 100, w: 640, h: 360 }));
await p.click('#fx-t-forma'); await p.click('.fx input[value="cerchio"]'); const tondo = await riquadro();
await p.click('.fx input[value="riquadro"]');
ok('il cerchio stringe il riquadro, e tornando indietro ridà quello di prima', tondo === '740,100,360,360' && await riquadro() === '600,100,640,360', `${tondo} / ${await riquadro()}`);
await p.click('#fx-t-taglio'); await p.evaluate(() => { const i = document.querySelector('[data-fx="taglio.sx"]'); i.value = .25; i.dispatchEvent(new Event('input', { bubbles: true })); });
ok('il ritaglio coi numeri taglia quello che dice e lascia fermo il resto', await riquadro() === '760,100,480,360', await riquadro());
await p.focus('#fx-t-taglio'); await p.keyboard.press('ArrowRight');
ok('le schede si girano con le frecce', await p.evaluate(() => document.activeElement.id === 'fx-t-sfondo' && document.activeElement.getAttribute('aria-selected') === 'true'));
await p.click('[data-fx-via]');
ok('«Togli tutti gli effetti» rimette tutto com’era', await finche(() => window.__conta().verde > .1) && await riquadro() === '600,100,640,360' && !await p.evaluate(() => studioTrovaFonte(STUDIO.sel).fx), await riquadro());
await p.keyboard.press('Escape'); await finche(() => !document.querySelector('.fx.mdl-carta'));

await p.evaluate(() => Object.assign(studioPos(studioTrovaFonte(STUDIO.sel)), { x: 0, y: 0, w: 1280, h: 720 })); await scena({ sfondo: '#1428dc' });
await finche(() => window.__conta().blu > .4);
await fx({ sfondo: 'via' }); await finche(() => { const x = window.__conta(); return x.blu < .012 && x.persona > .1; });
const lento = await guarda(3000);
ok('senza telo l’immagine e la sagoma vanno insieme, anche col computer lento', lento.quadri > 20 && lento.personaMin > .2 && lento.bluMax < .012, dice(lento));

const daCapo = async (modo) => { lavoro = modo; await fx(null); await p.evaluate(() => { STUDIO.PE.chiudi(); STUDIO.PE.riprova(); }); await finche(() => window.__conta().blu > .4); await fx({ sfondo: 'via' }); await finche(() => window.__conta().blu < .4); };
await daCapo('muto'); const muto = await guarda(1200);
ok('finché non ti riconosce, la stanza non si vede', muto.bluMax === 0, dice(muto));
await daCapo('rotto'); await finche(() => STUDIO.PE.stato().stato === 'guasto'); const rotto = await guarda(800);
const avviso = await p.evaluate(() => [...document.querySelectorAll('.toast')].some((t) => /stanza resta coperta/.test(t.textContent)));
await p.evaluate(() => studioEffetti(studioTrovaFonte(STUDIO.sel))); const offre = await finche(() => document.querySelector('[data-fx-riprova]')?.hidden === false);
lavoro = 'lento'; if (offre) await p.click('[data-fx-riprova]');
ok('se il riconoscitore si rompe la stanza resta coperta, te lo dice, e puoi riprovare', rotto.bluMax === 0 && avviso && offre && await finche(() => window.__conta().persona > .1), dice([rotto, avviso, offre]));
await p.click('.fx input[value="sfocato"]'); await finche(() => window.__conta().blu > .2);
ok('con lo sfondo sfocato la persona resta a fuoco', (await conta()).persona > .2, dice(await conta()));
await p.keyboard.press('Escape');

await daCapo('vero'); await scena({ figura: true, sfondo: '#a29684' });
const riconosce = await finche(() => STUDIO.PE.stato().ms > 0 && window.__conta().nero < .97, null, 60_000); await p.waitForTimeout(300);
const vera = await p.evaluate(() => { const t = STUDIO.tele[STUDIO.lavoro], g = document.createElement('canvas').getContext('2d'); g.canvas.width = 1280; g.canvas.height = 720; g.drawImage(t, 0, 0, 1280, 720); const luce = (x, y) => Math.max(...g.getImageData(x, y, 1, 1).data.slice(0, 3)); return { viso: luce(640, 340), spalla: luce(480, 660), alto: luce(120, 60), lato: luce(1180, 420), ...window.__conta() }; });
ok('col riconoscitore vero la persona resta e la stanza se ne va', riconosce && vera.viso > 120 && vera.spalla > 40 && vera.alto < 24 && vera.lato < 24, dice([riconosce, vera, await p.evaluate(() => STUDIO.PE.stato())]));

const s = await apriStudio(ctx, base, { app: true, rotti, errori, prima: () => { const g = OffscreenCanvas.prototype.getContext; OffscreenCanvas.prototype.getContext = function (t, ...a) { return t === 'webgl2' ? null : g.call(this, t, ...a); }; } });
await s.evaluate(async () => { const f = STUDIO.M.nuovaFonte('webcam', { nome: 'Webcam' }), d = studioSceneAttiva(); d.fonti = [f]; STUDIO.sel = f.id; renderStudioTutto(); await studioCapWebcam(true); studioFx(f, { sfondo: 'chiave' }); await studioEffetti(f); });
ok('senza scheda video la finestra lo dice', await s.waitForFunction(() => /scheda video non è disponibile/.test(document.querySelector('.fx-nota')?.textContent), null, { timeout: 6000 }).then(() => true, () => false));
await s.keyboard.press('Escape'); await s.setViewportSize({ width: 390, height: 844 }); await s.waitForFunction(() => STUDIO.mobile && !document.querySelector('.fx'));
await s.evaluate(() => { if (!STUDIO.tel?.aperta) studioTelApri(); studioTelFoglio('camera'); });
ok('dalla regia del telefono si arriva agli effetti della fotocamera', await s.locator('[data-tel="effetti"]').click({ timeout: 4000 }).then(() => s.waitForSelector('.fx.mdl-carta', { timeout: 4000 })).then(() => s.evaluate(() => !!document.elementFromPoint(195, 420)?.closest('.fx')), () => false));

ok('nessun errore nella pagina', !errori.length, errori.join(' / '));
await b.close(); chiudi?.();
console.log(rossi() ? `\n${rossi()} promesse non tengono.` : '\nGli effetti tengono. ✓');
process.exit(rossi() ? 1 : 0);
