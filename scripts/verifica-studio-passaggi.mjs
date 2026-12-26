// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LE TRANSIZIONI DELLO STUDIO (docs/DIRETTA.md, «Le transizioni»). In un browser
// vero, con due scene a tinta unita: si guarda la tela che va in onda. Ogni
// combinazione parte esattamente dalla scena vecchia e finisce esattamente sulla
// nuova, senza scatti ai due capi; chi è in tutte e due le scene resta; un pezzo
// entra ed esce come gli si è detto; e l'editor salva da solo quello che si tocca.
//
// Uso: node scripts/verifica-studio-passaggi.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-studio-passaggi.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { CON_DISPOSITIVI, apriStudio, autoprova, promesse } from './_studio.mjs';

const G = '/js/studio-passaggi.js', N = '/js/passaggi-nuovi.js', E = '/js/studio-passaggi-lavoro.js';
const DIFETTI = [
  [G, 'float y = p * (1. + s) - x;', 'float y = p - x;', 'la fine arriva con uno scatto', /senza scatti/],
  ['/app.js', '    if (m || p.vis) studioDisegnaPosata(c, x, p, m ? STUDIO.PA.posa(m.g, ora - m.da, { p, W, H, esce: m.esce }) : STUDIO.PA?.FERMA, W, H, f, ora);', '    if (p.vis) studioDisegnaPosata(c, x, p, STUDIO.PA?.FERMA, W, H, f, ora);', 'l’occhio accende e spegne di colpo', /entra come le hai detto/],
  ['/app.js', "o = STUDIO.PA.risolvi(suo || t.tipo, passaggi);", 'o = STUDIO.PA.risolvi(t.tipo, passaggi);', 'la scena non usa la sua', /la transizione sua/],
  [E, "if (!sicuro) {", 'if (false) {', 'si elimina al primo colpo', /due volte/],
  [G, '? 0 : t >= 1 ? 1 : Math', '? 0 : t >= 1 ? .98 : Math', 'a riposo resta un velo', /capi/, 2],
  ['/app.js', 'const p = P.fraDue(c.da.pos[f], c.a.pos[f], k)', 'const p = c.a.pos[f]', 'chi resta salta al posto nuovo', /si sposta/, 2],
[E, "metti(o, b + 'x', q[0]);", "metti(o, b + 'y', q[0]);", 'il centro non segue il dito', /il centro/, 2],
  ['/app.js', "for (const s of d.scene) if (s.passaggio === 'm:' + id) s.passaggio = '';", '', 'la scena punta a una che non c’è più', /la scena che la usava/, 2],
  ['/app.js', "if (ora - m.da >= STUDIO.PA.fineGesto(m.g)) STUDIO.mosse.delete(k);", ';', 'la tela non riposa più', /torna a riposo/, 2],
  ['/app.js', 'const da = studioDove(f, f.pos[k], k, ora)', 'const da = f.pos[k]', 'a metà strada la fonte salta', /metà strada/, 3],
  ['/app.js', '    if (x.viva || x.tipo ===', '    if (x.tipo ===', 'l’animazione continua si pianta', /animazione continua/, 3],
  ['/app.js', '  const p = studioDove(x, posto, f, ora);', '  const p = posto;', 'la fonte salta al posto', /scivola fin lì/, 3],
  ['/app.js', '  else { cx.drawImage(A,', '  else if (0) { cx.drawImage(A,', 'senza scheda video in onda va il nero', /senza scheda video/, 3],
  ['/app.js', '  studioPassaggiScalda();\n', '', 'la scheda video si prepara in onda', /si prepara appena/, 3],
  ['/js/passaggi-nuovi.js', 'onda(d / max(r, 1e-4) * 1.6 + vec2(9., 9. + p * 2.))', 'onda(vec2(atan(d.y, d.x) * 1.4 + 9., p * 2.))', 'l’onda si spezza di lato', /senza un taglio/, 3],
  [E, 'detta.textContent = guasto() ?', 'detta.textContent = false ?', 'l’editor tace il guasto', /lo dice/, 3],
  ['/app.js', "o.tappe[D.i - 1], a, W, H) : piena(", "o.tappe[D.i - 1], a, W, H) && piena(buf('a'), da, true, fondi[0]) : piena(", 'dopo la tappa si rivede la scena vecchia', /cartello/, 4],
  ['/app.js', "con.porta = { a: D.i ? null : cam(da)", "con.porta = { a: D.i ? cam(da) : null", 'ci si tuffa nel posto sbagliato', /nella webcam/, 4],
  [E, "tocca(base() + 'traccia', rada(t.punti), true)", "mostraSegni()", 'la strada disegnata si perde', /strada disegnata/, 4],
  [E, "o = a.pop();", 'a.pop();', 'annulla non annulla', /Annulla/, 5],
  [E, "o.tappe.splice(i, 0,", 'o.tappe.splice(9, 0,', 'la tappa finisce in fondo', /dove l’hai messa/, 5],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser(CON_DISPOSITIVI);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];

// Due scene a tinta unita, con un quadrato viola che c'è in tutte e due.
async function prepara(prima = null) {
  const p = await apriStudio(await b.newContext({ serviceWorkers: 'block', reducedMotion: 'reduce' }), base, { app: true, rotti, errori, prima });
  await p.evaluate(() => {
    const M = STUDIO.M, d = STUDIO.doc, t = (id, sfondo, x, y, w, h) => { const f = M.nuovaFonte('testo', { id, testo: '.' }); return { ...f, id, testo: id === 'cam1' || id === 'cam2' ? 'cam' : id, sfondo, colore: sfondo, pos: { o: { x, y, w, h, vis: true }, v: { ...f.pos.v } } }; };
    const s = (id, fonti) => ({ ...M.normalizzaScena({ id, nome: id, fonti: [] }, new Set(), new Set()), fonti });
    d.scene = [s('uno', [t('verde', '#00a000', 0, 0, 1280, 720), t('cam1', '#8000ff', 0, 0, 200, 200)]), s('due', [t('rosso', '#e00000', 0, 0, 1280, 720), t('cam2', '#8000ff', 1000, 400, 200, 200)])];
    d.inOnda = d.anteprima = 'uno'; STUDIO.sel = 'cam1'; renderStudioTutto(); studioRidisegna();
    const c = document.createElement('canvas'); c.width = 1280; c.height = 720; const g = c.getContext('2d', { willReadFrequently: true });
    window.__guarda = (x, y) => { g.drawImage(STUDIO.tele.o, 0, 0, 1280, 720); const [r, v, l] = g.getImageData(x, y, 1, 1).data; return l > 180 && r > 80 ? 'viola' : r > 190 && v < 40 ? 'rosso' : v > 130 && r < 40 ? 'verde' : r + v + l < 60 ? 'nero' : 'misto'; };
    // Il tempo della transizione lo tiene la prova: si guarda un istante preciso, non «dopo un po'».
    window.__istante = (ms, punti) => { STUDIO.trans.inizio = performance.now() - ms; studioDisegnaProgramma('o', performance.now()); return punti.map(([x, y]) => __guarda(x, y)); };
    window.__parti = (tipo) => { d.inOnda = 'uno'; d.anteprima = 'uno'; STUDIO.trans = null; if (tipo) studioPassaggioScegli(tipo); studioVaiInOnda('due'); };
  });
  return p;
}
const p = await prepara();

const capi = await p.evaluate(async (via) => {
  const M = await import(via), W = 160, H = 90, P = M.creaPassaggi(), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H;
  const tela = (a, z) => { const k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'), s = x.createLinearGradient(0, 0, W, H); s.addColorStop(0, a); s.addColorStop(1, z); x.fillStyle = s; x.fillRect(0, 0, W, H); return k; };
  const dati = (x) => { g.drawImage(x, 0, 0); return g.getImageData(0, 0, W, H).data; }, A = tela('#102060', '#30c0d0'), B = tela('#ffa040', '#c01050'), forma = tela('#000', '#fff'), a = dati(A).slice(), z = dati(B).slice();
  const dista = (x, y) => { let s = 0, m = 0; for (let i = 0; i < x.length; i++) { const d = Math.abs(x[i] - y[i]); s += d; m = Math.max(m, d); } return [m, s / x.length]; };
  const out = { capi: 0, dove: '', scatto: 0, quale: '', casi: 0, guasto: '' };
  for (const f of M.FORME) for (const m of M.MOTI) {
    const o = M.normalizzaPassaggio({ forma: f, moto: m, curva: 'dolce', bordo: 1, lampo: 1, forza: 1, verso: 37, morbido: .5, x: .2, y: .9 }); out.casi++;
    for (const [t, vero] of [[0, a], [1, z]]) { const x = P.fondi(A, B, o, t, forma); if (!x) return { ...out, guasto: P.stato().guasto }; const d = dista(dati(x), vero)[0]; if (d > out.capi) { out.capi = d; out.dove = `${f} ${m} ${t}`; } }
    for (const [t, vero] of [[.004, a], [.996, z]]) { const d = dista(dati(P.fondi(A, B, o, t, forma)), vero)[1]; if (d > out.scatto) { out.scatto = d; out.quale = `${f} ${m} ${t}`; } }
  }
  return out;
}, '/js/studio-passaggi.js');
ok(`ai due capi, in tutte le ${capi.casi} combinazioni, c’è la scena intera e nient’altro`, capi.casi === 80 && capi.capi === 0, `scarto ${capi.capi} in ${capi.dove} ${capi.guasto}`);
ok('si parte e si arriva senza scatti', capi.scatto < 6, `${capi.scatto.toFixed(1)} in ${capi.quale}`);

const nuovi = await p.evaluate(async (via) => {
  const M = await import(via), W = 160, H = 90, P = M.creaPassaggi(), c = document.createElement('canvas'), g = c.getContext('2d', { willReadFrequently: true }); c.width = W; c.height = H;
  const tela = (a, z) => { const k = document.createElement('canvas'); k.width = W; k.height = H; const x = k.getContext('2d'), s = x.createLinearGradient(0, 0, W, H); s.addColorStop(0, a); s.addColorStop(1, z); x.fillStyle = s; x.fillRect(0, 0, W, H); return k; };
  const dati = (x) => { g.drawImage(x, 0, 0); return g.getImageData(0, 0, W, H).data.slice(); }, dista = (x, y) => { let s = 0; for (let i = 0; i < x.length; i++) s += Math.abs(x[i] - y[i]); return s / x.length; };
  const A = tela('#102060', '#30c0d0'), B = tela('#ffa040', '#c01050'), a = dati(A), z = dati(B), out = { quanti: 0, capi: [], fermi: [], guasti: [] };
  for (const k of M.NUOVI) {
    const o = M.normalizzaPassaggio({ ...Object.values(M.PRONTE).find((x) => x.effetto === k && !x.tappe.length) }), f = (t) => { const x = P.fondi(A, B, o, t, null, { chiave: k }); if (!x || P.stato().guasto) { out.guasti.push(k + ' ' + P.stato().guasto); return a; } return dati(x); };
    out.quanti++; if (dista(f(0), a) || dista(f(1), z)) out.capi.push(k);
    const m = f(.5); if (dista(m, a) < 4 || dista(m, z) < 4) out.fermi.push(k);
  }
  const o = M.normalizzaPassaggio({ ...M.PRONTE.goccia, x: .5, y: .5 }), salto = (d, da) => { let s = 0; for (let x = da; x < da + 70; x++) for (let k = 0; k < 3; k++) s += Math.abs(d[(44 * W + x) * 4 + k] - d[(45 * W + x) * 4 + k]); return s / 210; };
  out.tagli = [.3, .45, .6].map((t) => { const d = dati(P.fondi(A, B, o, t, null, { chiave: 'taglio' })); return [salto(d, 2), salto(d, 88)].map((v) => +v.toFixed(2)); });
  return out;
}, '/js/studio-passaggi.js');
ok('l’onda è intera tutto intorno alla goccia, senza un taglio di lato', nuovi.tagli.every(([sx, dx]) => sx < dx * 2 + 1), JSON.stringify(nuovi.tagli));
ok(`gli ${nuovi.quanti} effetti nuovi partono e finiscono esatti, e in mezzo succede qualcosa`, nuovi.quanti === 8 && !nuovi.capi.length && !nuovi.fermi.length && !nuovi.guasti.length, JSON.stringify(nuovi));
const tappa = await p.evaluate(async () => {
  STUDIO.doc.scelte.passaggi = STUDIO.PA.normalizzaMie([{ id: 't', nome: 'Tappa', ms: 400, tappe: [{ sosta: 400, fondo: '#000000', retino: false, poi: { ms: 400, forma: 'cerchio' } }] }], 24); __parti('m:t');
  const r = [__istante(0, [[640, 600]]), __istante(600, [[640, 600]]), __istante(1000, [[640, 360], [20, 700]]), STUDIO.trans.ms].flat(); STUDIO.trans = null; return r;
});
ok('con una tappa in mezzo si vede il cartello, e da lì si apre la scena nuova', tappa.join() === 'verde,nero,rosso,nero,1200', tappa.join());
const caldi = await p.evaluate(async () => { const visti = [], vero = STUDIO.PG.o.scalda; STUDIO.PG.o.scalda = (o) => visti.push(o.effetto); STUDIO.doc.scelte.transizione.tipo = 'p:telo'; renderStudioTransizioni(); await new Promise((f) => setTimeout(f, 2300)); STUDIO.PG.o.scalda = vero; vero(STUDIO.PA.PRONTE.telo); return [visti.join(), STUDIO.PG.o.stato().guasto || '']; });
ok('la scheda video si prepara appena si sa quale transizione serve', caldi[0] === 'telo' && !caldi[1], caldi.join(' | '));
const cam = await p.evaluate(() => {
  const d = STUDIO.doc, f = d.scene[0].fonti[1], g = d.scene[1].fonti[1], tipi = [f.tipo, g.tipo]; let porta; const vero = STUDIO.PG.o.fondi; STUDIO.PG.o.fondi = (...x) => { porta = x[5].porta; return vero(...x); };
  f.tipo = g.tipo = 'webcam'; __parti('p:tuffocam'); __istante(200, []); STUDIO.trans = null; STUDIO.PG.o.fondi = vero; [f.tipo, g.tipo] = tipi; return JSON.stringify(porta);
});
ok('«Dentro la webcam» si tuffa nella webcam di una scena ed esce da quella dell’altra', cam === JSON.stringify({ a: [0, 0, 200 / 1280, 200 / 720], b: [1000 / 1280, 400 / 720, 200 / 1280, 200 / 720] }), cam);

const cerchio = await p.evaluate(() => { __parti('p:iride'); return { meta: __istante(330, [[640, 360], [20, 700]]), dopo: STUDIO.doc.inOnda }; });
ok('scelta «Cerchio che si apre», in onda il centro è già la scena nuova e l’angolo la vecchia', cerchio.meta.join() === 'rosso,verde' && cerchio.dopo === 'uno', JSON.stringify(cerchio));
const finita = await p.waitForFunction(() => !STUDIO.trans && STUDIO.doc.inOnda === 'due', null, { timeout: 5000 }).then(() => true, () => false);
ok('e alla fine la scena nuova è in onda', finita);

const sua = await p.evaluate(() => { STUDIO.doc.scene[1].passaggio = 'taglio'; __parti('p:iride'); const x = [STUDIO.trans === null, STUDIO.doc.inOnda]; STUDIO.doc.scene[1].passaggio = ''; return x; });
ok('una scena con la transizione sua usa quella, non quella di tutte', sua.join() === 'true,due', sua.join());

const resta = await p.evaluate(() => { STUDIO.doc.scelte.passaggi = STUDIO.PA.normalizzaMie([{ id: 'r', nome: 'Resta', resta: true, ms: 1000, curva: 'lineare' }], 24); __parti('m:r'); return __istante(500, [[600, 300], [100, 100], [1100, 500]]); });
ok('chi è in tutte e due le scene si sposta da un posto all’altro, sempre intero', resta[0] === 'viola' && resta[1] !== 'viola' && resta[2] !== 'viola', resta.join());
const cade = await p.evaluate(() => { STUDIO.doc.scelte.passaggi = STUDIO.PA.normalizzaMie([{ id: 'c', nome: 'Cade', ms: 300, pezzi: { gesto: 'cade', dopo: 400, passo: 600, ms: 500 } }], 24); __parti('m:c'); return [__istante(450, [[640, 700]]), __istante(950, [[640, 700], [1100, 500]]), __istante(1499, [[1100, 500]]), STUDIO.trans.ms].flat(); });
ok('un pezzo alla volta: ognuno arriva quando tocca a lui, e la transizione aspetta l’ultimo', cade[0] === 'nero' && cade[1] === 'rosso' && cade[2] === 'rosso' && cade[3] === 'viola' && cade[4] === 1500, cade.join());

const occhio = await p.evaluate(async () => {
  STUDIO.trans = null; STUDIO.doc.inOnda = STUDIO.doc.anteprima = 'uno'; const f = STUDIO.doc.scene[0].fonti[1]; f.entra = STUDIO.PA.normalizzaGesto({ gesto: 'scivola', verso: 180, ms: 1000, curva: 'lineare' }); f.esce = STUDIO.PA.normalizzaGesto({ gesto: 'cresce', ms: 1000, curva: 'lineare' });
  const a = (ms) => { for (const m of STUDIO.mosse.values()) m.da = performance.now() - ms; studioDisegnaProgramma('o', performance.now()); return [__guarda(20, 60), __guarda(190, 60), __guarda(80, 60)].join(' '); };
  studioMostra(f); const via = [a(500), a(1001)]; studioMostra(f); const viene = [a(500), a(1001)];
  return { via, viene };
});
ok('una fonte entra come le hai detto quando premi l’occhio', occhio.viene.join('|') === 'viola verde viola|viola viola viola', JSON.stringify(occhio));
ok('ed esce restando in vista finché non ha finito', occhio.via.join('|') === 'verde verde viola|verde verde verde', JSON.stringify(occhio));
await p.waitForTimeout(1300);
ok('finito il movimento la tela torna a riposo', await p.evaluate(() => STUDIO.mosse.size === 0));

// I posti di una fonte, e l'animazione che non si ferma.
const posti = await p.evaluate(() => {
  STUDIO.doc.inOnda = STUDIO.doc.anteprima = 'uno'; const f = STUDIO.doc.scene[0].fonti[1]; delete f.entra; delete f.esce; f.pos.o = { x: 0, y: 0, w: 200, h: 200, vis: true };
  f.posti = [{ id: 'su', nome: 'Su', o: { x: 0, y: 0, w: 200, h: 200 }, v: { x: 0, y: 0, w: 200, h: 200 } }, { id: 'giu', nome: 'Giù', o: { x: 1000, y: 0, w: 200, h: 200 }, v: { x: 0, y: 900, w: 200, h: 200 } }]; f.mossa = { ms: 1000, curva: 'lineare' };
  const a = (ms) => { for (const s of STUDIO.spostate.values()) s.inizio = performance.now() - ms; studioDisegnaProgramma('o', performance.now()); return [__guarda(20, 60), __guarda(520, 60), __guarda(1180, 60)].join(' '); };
  studioAzione('posto-cam1-giu'); const vai = [a(500), a(1001)], x = f.pos.o.x, v = f.pos.v.y;
  studioVaiAlPosto(f, 'su'); a(250); studioVaiAlPosto(f, 'giu'); const da = STUDIO.spostate.get('cam1|o').da.x; a(1001); return { vai, x, v, da };
});
ok('col tasto di un posto la fonte scivola fin lì, in tutti e due i formati', posti.vai.join('|') === 'verde viola verde|verde verde viola' && posti.x === 1000 && posti.v === 900, JSON.stringify(posti));
ok('se cambi idea a metà strada riparte da dov’è, senza saltare', Math.abs(posti.da - 750) < 25, String(posti.da));
const viva = await p.evaluate(() => {
  const f = STUDIO.doc.scene[0].fonti[1]; f.viva = STUDIO.PA.normalizzaViva({ tipo: 'gira', ms: 4000 }); f.pos.o = { x: 500, y: 300, w: 300, h: 60, vis: true }; const vero = performance.now; const a = (t) => { performance.now = () => t; studioDisegnaProgramma('o', t); performance.now = vero; return __guarda(650, 200) + ' ' + __guarda(515, 330); };
  const r = [a(4000), a(5000)]; const lavora = studioScenaViva(STUDIO.doc.scene[0], 'o'); delete f.viva; const ferma = studioScenaViva(STUDIO.doc.scene[0], 'o'); return { r, lavora, ferma };
});
ok('un’animazione continua muove la fonte finché è accesa, e poi basta', viva.r.join('|') === 'verde viola|viola verde' && viva.lavora && !viva.ferma, JSON.stringify(viva));
await p.evaluate(() => { const f = STUDIO.doc.scene[0].fonti[1]; delete f.posti; STUDIO.sel = 'cam1'; STUDIO.postiAperti = true; renderStudioTutto(); });
await p.click('[data-posto="nuovo"]'); await p.fill('.mdl-chiedi input', 'Piccola in basso'); await p.click('.mdl-chiedi .btn:not(.secondario)');
await p.waitForSelector('[data-posto^="vai:"]', { timeout: 5000 }).catch(() => {});
ok('salvi il posto col suo nome, lo ritrovi fra le proprietà e fra le scorciatoie', await p.evaluate(() => { studioApriImpostazioni(true); const si = /Piccola in basso/.test(document.querySelector('[data-posto^="vai:"]')?.textContent) && [...document.querySelectorAll('#studio-tasti label')].some((x) => /Piccola in basso/.test(x.textContent)); studioApriImpostazioni(false); return si; }));
await p.waitForTimeout(400);

// L'editor.
await p.evaluate(() => { STUDIO.trans = null; STUDIO.doc.inOnda = STUDIO.doc.anteprima = 'uno'; STUDIO.doc.scelte.passaggi = []; studioPassaggioScegli('p:iride'); });
await p.click('#studio-trans-crea');
const stato = () => p.evaluate(() => ({ tipo: STUDIO.doc.scelte.transizione.tipo, mie: STUDIO.doc.scelte.passaggi, menu: document.getElementById('studio-trans-tipo').selectedOptions[0]?.textContent }));
const finche = (f, x = null) => p.waitForFunction(f, x, { timeout: 15000 }).then(() => true, () => false);
const quale = (k) => `[data-tx-prova="${k}"]`, capo = await p.evaluate(() => Object.keys(STUDIO.PA.PRONTE).length + 1);
ok('ogni pronta ha il suo provino', await finche((n) => document.querySelectorAll('.tx-scaffale [data-tx-prova]').length === n && !document.querySelector('.tx [data-tx-prova]:not([data-fatto])'), capo));
ok('aprire l’editor non cambia niente', (await stato()).tipo === 'p:iride' && !(await stato()).mie.length);
await p.click(quale('quale|p:vetro')); let s = await stato();
ok('scegliere una pronta la mette in uso, senza farne una copia', s.tipo === 'p:vetro' && !s.mie.length, JSON.stringify(s));
const tela = async () => p.locator('.tx-tela canvas').boundingBox(); let q = await tela();
await p.mouse.click(q.x + q.width * .25, q.y + q.height * .75); s = await stato();
ok('cambiandola nasce la tua, già in uso e col suo nome nel menù', s.mie.length === 1 && s.tipo === 'm:' + s.mie[0].id && s.mie[0].effetto === 'vetro' && s.menu === s.mie[0].nome, JSON.stringify([s.tipo, s.menu]));
ok('premendo sull’anteprima si sceglie il centro', Math.abs(s.mie[0]?.x - .25) < .02 && Math.abs(s.mie[0]?.y - .75) < .02, `${s.mie[0]?.x}, ${s.mie[0]?.y}`);
await p.focus('#tx-ms'); await p.keyboard.press('End'); await p.fill('#tx-nome', 'La mia bella');
await finche(() => STUDIO.doc.scelte.passaggi[0]?.nome === 'La mia bella'); s = await stato();
ok('durata e nome si salvano mentre li cambi, nella stessa', s.mie.length === 1 && s.mie[0].ms === 5000 && s.menu === 'La mia bella', JSON.stringify(s.mie[0]));
await p.click('[data-tx-storia="-1"]'); const giu = (await stato()).mie[0].ms; await p.click('[data-tx-storia="1"]');
ok('Annulla torna indietro e Rifai rimette', giu === 1700 && (await stato()).mie[0].ms === 5000, `${giu}, ${(await stato()).mie[0].ms}`);
await p.click(quale('effetto|mano')); q = await tela();
await p.mouse.move(q.x + q.width * .1, q.y + q.height * .5); await p.mouse.down(); for (let i = 1; i < 200; i++) await p.mouse.move(q.x + q.width * (.1 + .8 * i / 200), q.y + q.height * (.5 + .4 * Math.sin(i / 6))); await p.mouse.up(); s = await stato();
const strada = s.mie[0].traccia;
ok('la strada disegnata sull’anteprima diventa quella del pennello, dall’inizio alla fine', s.mie[0].effetto === 'mano' && strada.length > 20 && strada.length <= 80 && Math.abs(strada[0][0] - .1) < .03 && Math.abs(strada.at(-1)[0] - .9) < .04, `${strada.length}: ${strada[0]} … ${strada.at(-1)}`);
await p.click('[data-tx-piu="0"]'); await p.fill('#tx-testo', 'Dopo'); await p.click('[data-tx-sel="tratto:0"]'); await p.click('[data-tx-piu="0"]'); await p.fill('#tx-testo', 'Prima'); s = await stato();
ok('col «+» la tappa entra dove l’hai messa', s.mie[0].tappe.map((t) => t.testo).join('|') === 'Prima|Dopo', JSON.stringify(s.mie[0].tappe.map((t) => t.testo)));
const bordo = await p.locator('[data-tx-tira="tappe.0.sosta"]').boundingBox(), prima = s.mie[0].tappe[0].sosta; await p.mouse.move(bordo.x + 6, bordo.y + 20); await p.mouse.down(); await p.mouse.move(bordo.x + 66, bordo.y + 20, { steps: 4 }); await p.mouse.up(); s = await stato();
ok('tirando il bordo di un pezzo sulla striscia, quel pezzo dura di più', s.mie[0].tappe[0].sosta > prima && s.mie[0].tappe[1].sosta === 700, `${prima} → ${s.mie[0].tappe[0].sosta}`);
await p.click('[data-tx-via-tappa="0"]'); await p.click('[data-tx-sel="tappa:0"]'); await p.click('[data-tx-via-tappa="0"]');
await p.click(quale('effetto|')); await p.click(quale('forma|immagine'));
const png = await p.evaluate(() => { const c = document.createElement('canvas'); c.width = 64; c.height = 36; const g = c.getContext('2d'); g.fillRect(0, 0, 64, 36); g.fillStyle = '#fff'; g.fillRect(32, 0, 32, 36); return c.toDataURL('image/png').split(',')[1]; });
await p.setInputFiles('[data-tx-sagoma]', { name: 'meta.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') });
await finche(() => STUDIO.doc.scelte.passaggi[0]?.immagine);
const disegno = await p.evaluate(() => { const m = STUDIO.doc.scelte.passaggi[0]; Object.assign(m, { moto: 'fermo', morbido: 0, bordo: 0, curva: 'lineare', ms: 1000 }); __parti('m:' + m.id); const x = __istante(500, [[300, 600], [900, 300]]); STUDIO.trans = null; STUDIO.doc.inOnda = 'uno'; return x; });
ok('con una tua immagine la scena nuova arriva prima dove è scura', disegno.join() === 'rosso,verde', disegno.join());
await p.click('[data-tx-piu="0"]'); const larghezze = [];
for (const w of [1440, 1000, 760, 390]) { await p.setViewportSize({ width: w, height: 820 }); for (const k of ['[data-tx-sel="tappa:0"]', '[data-tx-sel="tratto:1"]', '[data-tx-lato="fonti"]']) { await p.click(k); larghezze.push(...await p.evaluate((n) => [...document.querySelectorAll('.tx, .tx *')].filter((x) => { const r = x.getBoundingClientRect(), su = x.closest('.tx-scaffale, .tx-mezzo') || x.closest('.tx'), o = su.getBoundingClientRect(); return r.width && !x.closest('.solo-lettori, svg') && (su === x.closest('.tx') ? r.right > Math.min(o.right, innerWidth) + 1 || r.left < o.left - 1 : false); }).map((x) => n + ' ' + (x.className || x.id || x.tagName)), w)); } }
ok('l’editor sta nello schermo a ogni larghezza', !larghezze.length, larghezze.slice(0, 4).join(' · '));
await p.setViewportSize({ width: 1440, height: 900 });
await p.evaluate(() => { STUDIO.doc.scene[1].passaggio = STUDIO.doc.scelte.transizione.tipo; });
await p.click('[data-tx-elimina]'); const una = (await stato()).mie.length; await p.click('[data-tx-elimina]', { timeout: 3000 }).catch(() => {});
s = await stato();
ok('per eliminarla bisogna premere due volte', una === 1 && !s.mie.length && s.tipo === 'dissolvenza', `${una}, poi ${s.mie.length}, ${s.tipo}`);
ok('la scena che la usava torna a fare come le altre', await p.evaluate(() => STUDIO.doc.scene[1].passaggio === ''));

if (rotti.serve('senza scheda video va una dissolvenza', 'e l’editor lo dice')) {
  const r = await prepara(() => { const vero = HTMLCanvasElement.prototype.getContext; HTMLCanvasElement.prototype.getContext = function (t, ...x) { return t === 'webgl2' ? null : vero.call(this, t, ...x); }; if (window.OffscreenCanvas) { const v = OffscreenCanvas.prototype.getContext; OffscreenCanvas.prototype.getContext = function (t, ...x) { return t === 'webgl2' ? null : v.call(this, t, ...x); }; } });
  const x = await r.evaluate(() => { __parti('p:iride'); return [__istante(375, [[640, 360]]), __istante(749, [[640, 360]])].flat(); });
  ok('senza scheda video va una dissolvenza semplice, mai il nero', x.join() === 'misto,rosso', x.join());
  await r.evaluate(() => { STUDIO.trans = null; }); await r.click('#studio-trans-crea'); await r.waitForTimeout(400); await r.click(quale('quale|p:tuffo'));
  ok('e l’editor lo dice', /scheda video/.test(await r.textContent('.tx-nota')));
}
ok('nessun errore nella pagina', !errori.length, errori.slice(0, 3).join(' | '));
await b.close(); await chiudi();
console.log(rossi() ? '\nLE TRANSIZIONI NON TENGONO.' : '\nLe transizioni tengono. ✓');
process.exit(rossi() ? 1 : 0);
