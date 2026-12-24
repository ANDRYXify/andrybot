// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import test from 'node:test';
import assert from 'node:assert/strict';
import { creaPersona } from '../../src/web/public/js/studio-persona.js';
import { creaLuce } from '../../src/web/public/js/studio-luce.js';
import { vuoti } from '../../src/web/public/js/studio-filtri.js';

// Un riconoscitore finto: tiene le foto ricevute e risponde quando glielo si dice.
function banco() {
  const b = { t: 0, lavori: [], stati: [] };
  b.persona = creaPersona({ ora: () => b.t, cambia: (s) => b.stati.push(s), crea: () => { const l = { foto: [], postMessage: (m) => l.foto.push(m), terminate: () => { l.spento = true; } }; b.lavori.push(l); return l; } });
  Object.defineProperty(b, 'lavoro', { get: () => b.lavori.at(-1) });
  b.pronto = () => b.lavoro.onmessage({ data: { pronta: true } });
  b.rispondi = (ms = 10, f = b.lavoro.foto.shift()) => b.lavoro.onmessage({ data: { id: f.id, n: f.n, dati: f.dati, w: 256, h: 256, ms } });
  b.chiedi = (id, n) => { const si = b.persona.vuole(id); if (si) b.persona.manda(id, n, new Uint8Array([n, 0, 0, 0])); return si; };
  return b;
}

test('una foto per volta, e mai più di metà del tempo', () => {
  const b = banco();
  assert.equal(b.chiedi('cam', 1), false, 'il modello non è ancora pronto'); b.pronto();
  assert.equal(b.chiedi('cam', 1), true); assert.equal(b.chiedi('cam', 2), false, 'la prima non è tornata');
  b.t = 100; b.rispondi(100); assert.equal(b.persona.maschera('cam').n, 1);
  b.t = 199; assert.equal(b.chiedi('cam', 2), false, 'cento millesimi di lavoro, cento di riposo');
  b.t = 200; assert.equal(b.chiedi('cam', 2), true);
});

test('due camere si alternano', () => {
  const b = banco(); b.chiedi('a', 1); b.pronto(); const chi = [];
  for (let i = 1; i < 9; i++) { for (const id of ['a', 'b']) if (b.chiedi(id, i)) chi.push(id); b.t += 50; b.rispondi(50); }
  assert.equal(chi.join(''), 'abababab');
});

test('una risposta persa non ferma tutto, tre di fila sì', () => {
  const b = banco(); b.chiedi('cam', 1); b.pronto(); b.chiedi('cam', 1); b.rispondi(); b.t = 50;
  for (let i = 0; i < 3; i++) { assert.equal(b.chiedi('cam', 2 + i), true); b.t += 3000; }
  assert.equal(b.persona.stato().stato, 'pronta'); assert.equal(b.persona.maschera('cam').n, 1);
  assert.equal(b.chiedi('cam', 9), false); assert.equal(b.persona.stato().stato, 'guasto'); assert.equal(b.persona.maschera('cam'), null); assert.ok(b.lavoro.spento);
  b.persona.riprova(); assert.equal(b.chiedi('cam', 10), false); assert.equal(b.lavori.length, 2, 'riparte da capo');
});

test('se il riconoscitore si rompe le sagome spariscono tutte', () => {
  for (const rompi of [(l) => l.onerror({ message: 'x' }), (l) => l.onmessage({ data: { guasto: 'memoria' } })]) {
    const b = banco(); b.chiedi('a', 1); b.pronto(); b.chiedi('a', 1); b.rispondi(); assert.ok(b.persona.maschera('a'));
    rompi(b.lavoro); assert.equal(b.persona.maschera('a'), null); assert.equal(b.persona.stato().stato, 'guasto');
  }
});

test('quando non serve più a nessuno si spegne', () => {
  const b = banco(); b.chiedi('cam', 1); b.pronto(); b.t = 3000; b.persona.pota(); assert.ok(!b.lavoro.spento);
  b.t = 9000; b.persona.pota(); assert.ok(b.lavoro.spento); assert.equal(b.persona.stato().stato, 'spento');
});

// Una scheda video finta che ricorda quale immagine c'è in ogni trama e cosa finisce in onda.
function schedaFinta() {
  const s = { inOnda: [], rotta: false }, unita = {}; let u = 0, quadro = null, piccolo = 0, n = 0;
  const fa = {
    createTexture: () => ({ n: ++n }), createFramebuffer: () => ({}), activeTexture: (x) => { u = x; }, bindTexture: (dove, t) => { unita[u] = t; }, bindFramebuffer: (dove, t) => { quadro = t; },
    texImage2D: (...a) => { const x = a.at(-1); if (x?.vietata) throw new Error('SecurityError'); if (x?.videoWidth) unita[u].foto = x.currentTime; else unita[u].sagoma = x[0]; },
    drawArrays: () => { if (quadro) piccolo = unita[33984].foto; else s.inOnda.push([unita[33984].foto, unita[33985]?.sagoma]); },
    getBufferSubData: (a, b, dati) => { dati[0] = piccolo; }, clientWaitSync: () => 1, getShaderParameter: () => true, getProgramParameter: () => true,
  };
  const gl = new Proxy({ TEXTURE0: 33984, TEXTURE1: 33985, TEXTURE2: 33986, TIMEOUT_EXPIRED: 0 }, { get: (t, k) => fa[k] || (k in t ? t[k] : /^[A-Z_0-9]+$/.test(String(k)) ? String(k) : () => ({})) });
  s.tela = { width: 16, height: 16, getContext: () => (s.rotta ? null : gl), addEventListener: (t, f) => { s[t] = f; }, transferToImageBitmap: () => ({ close() {} }) };
  return s;
}
const via = { ...vuoti(), sfondo: 'via' }, cam = () => ({ videoWidth: 640, videoHeight: 360, currentTime: 0 });

test('in onda va sempre l’immagine da cui è nata la sagoma, anche se il computer è lento', async (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const b = banco(), s = schedaFinta(), el = cam(), luce = creaLuce({ persona: b.persona, tela: s.tela });
  // Risposte che arrivano dopo un quadro, dopo dieci, o mai.
  const ritardi = [1, 10, 3, 999, 2, 7]; let giro = 0, arriva = 0;
  for (let i = 1; i < 900; i++) {
    b.t += 16; el.currentTime = i; t.mock.timers.tick(16);
    const q = luce.quadro('cam', el, 640, 360, via, b.t);
    if (i === 3) b.pronto();
    if (b.lavoro?.foto.length && !arriva) arriva = i + ritardi[giro++ % ritardi.length];
    if (arriva && i >= arriva) { arriva = 0; if (b.lavoro.foto.length === 1) b.rispondi(16); else b.lavoro.foto.length = 0; }
    if (arriva - i > 200) { arriva = 0; b.lavoro.foto.length = 0; }
    if (i < 4) assert.equal(q, null, 'senza sagoma non si disegna niente');
  }
  assert.ok(s.inOnda.length > 20, `${s.inOnda.length} quadri`);
  for (const [foto, sagoma] of s.inOnda) assert.equal(foto % 256, sagoma);
  assert.ok(new Set(s.inOnda.map((x) => x[0])).size > 20, 'le immagini cambiano');
});

test('una risposta in ritardo per una foto già sostituita si butta', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const b = banco(), s = schedaFinta(), el = cam(), luce = creaLuce({ persona: b.persona, tela: s.tela }), passo = (dt) => { b.t += dt; el.currentTime++; t.mock.timers.tick(5); return luce.quadro('cam', el, 640, 360, via, b.t); };
  passo(16); b.pronto(); passo(16); t.mock.timers.tick(5); const vecchia = b.lavoro.foto.shift();
  passo(4000); t.mock.timers.tick(5); assert.equal(b.lavoro.foto.length, 1, 'la seconda foto è partita');
  b.rispondi(16, vecchia); assert.equal(passo(16), null, 'la sagoma vecchia non ha più la sua immagine');
  b.rispondi(16); passo(16); assert.deepEqual(s.inOnda.at(-1)[0], s.inOnda.at(-1)[1]);
});

test('se il riconoscitore o la scheda video mancano, chi disegna lo sa e copre', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const b = banco(), s = schedaFinta(), el = cam(), luce = creaLuce({ persona: b.persona, tela: s.tela }), passo = (chi = el) => { b.t += 40; el.currentTime++; const q = luce.quadro('cam', chi, 640, 360, via, b.t); t.mock.timers.tick(5); return q; };
  passo(); b.pronto(); passo(); b.rispondi(16); assert.ok(passo());
  b.lavoro.onerror({ message: 'x' }); const n = s.inOnda.length; assert.equal(passo(), null); assert.equal(s.inOnda.length, n);
  b.persona.riprova(); passo(); b.pronto(); passo(); b.rispondi(16); assert.ok(passo());
  s.webglcontextlost({ preventDefault() {} }); assert.equal(passo(), null); assert.ok(luce.stato().perso);
  const senza = creaLuce({ persona: b.persona, tela: Object.assign(schedaFinta(), { rotta: true }).tela }); assert.equal(typeof senza.quadro, 'function');
  const rotta = schedaFinta(); rotta.rotta = true; const l2 = creaLuce({ persona: b.persona, tela: rotta.tela }); assert.equal(l2.quadro('cam', el, 640, 360, via), null); assert.ok(l2.stato().guasto);
});

test('un’immagine che non si può leggere non blocca le altre camere', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const b = banco(), s = schedaFinta(), luce = creaLuce({ persona: b.persona, tela: s.tela }), buona = cam(), vietata = { ...cam(), vietata: true };
  luce.quadro('x', vietata, 640, 360, via, 0); b.pronto();
  for (let i = 1; i < 12; i++) { b.t += 40; buona.currentTime = vietata.currentTime = i; assert.equal(luce.quadro('x', vietata, 640, 360, via, b.t), null); luce.quadro('cam', buona, 640, 360, via, b.t); t.mock.timers.tick(5); if (b.lavoro.foto.length) b.rispondi(10); }
  assert.ok(luce.quadro('cam', buona, 640, 360, via, b.t)); assert.equal(b.persona.stato().stato, 'pronta');
});

test('un’immagine ferma si riconosce una volta sola', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const b = banco(), s = schedaFinta(), luce = creaLuce({ persona: b.persona, tela: s.tela }), foto = { videoWidth: 640, videoHeight: 360 }; let spedite = 0;
  luce.quadro('foto', foto, 640, 360, via, 0); b.pronto();
  for (let i = 0; i < 300; i++) {
    b.t += 50; const q = luce.quadro('foto', foto, 640, 360, via, b.t); if (i % 40 === 39) { b.persona.pota(); luce.pota(b.t - 2000); }
    assert.ok(q || i < 2, `sparita dopo ${b.t} ms`); t.mock.timers.tick(5); if (b.lavoro.foto.length) { spedite++; b.rispondi(10); }
  }
  assert.equal(spedite, 1);
});
