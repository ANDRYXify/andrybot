// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I FILTRI DELL'AUDIO (docs/DIRETTA.md, «Filtri dell'audio»). Sono conti, e si
// provano coi numeri: quanto toglie, quanto ci mette, e che a filtri spenti il
// suono esca identico a com'era entrato.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ACCESI, FASCE, MISURE, RICETTE, consiglia, conta, inDb, nellaRicetta, normalizzaVoce, ricetta, ricettePer, serveCatena, vuota } from '../../src/web/public/js/studio-voce.js';
import { Catena, curva } from '../../src/web/public/js/studio-voce-conti.js';

const R = 48000, db = (x) => 10 ** (x / 20);
const tono = (hz, livello, s) => Float32Array.from({ length: Math.round(s * R) }, (_, i) => db(livello) * Math.sin(2 * Math.PI * hz * i / R));
const muto = (s) => new Float32Array(Math.round(s * R));
const unisci = (...v) => { const t = new Float32Array(v.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of v) { t.set(x, i); i += x.length; } return t; };
// come lo chiama il browser: 128 campioni per volta
function passa(v, entra, { chiave, catena = new Catena(R), dx = null } = {}) {
  catena.imposta(v && normalizzaVoce(v, chiave ? 'media' : 'mic'));
  const u0 = new Float32Array(entra.length), u1 = new Float32Array(entra.length);
  for (let i = 0; i < entra.length; i += 128) { const f = Math.min(i + 128, entra.length); catena.lavora(entra.subarray(i, f), dx?.subarray(i, f), u0.subarray(i, f), u1.subarray(i, f), chiave?.subarray(i, f)); }
  return { sx: u0, dx: u1, catena };
}
const picco = (x, da = 0, a = x.length / R) => { let m = 0; for (let i = Math.round(da * R); i < Math.round(a * R); i++) m = Math.max(m, Math.abs(x[i])); return inDb(m); };
// quanto è forte un tono: il picco dei campioni non basta, in alto cadono dove capita
const forza = (x, da) => { let e = 0, n = 0; for (let i = Math.round(da * R); i < x.length; i++, n++) e += x[i] ** 2; return inDb(Math.sqrt(2 * e / n)); };
const vicino = (a, b, di, che) => assert.ok(Math.abs(a - b) <= di, `${che}: ${a.toFixed(2)} invece di ${b} ±${di}`);

test('a filtri spenti il suono esce identico, anche in stereo', () => {
  const a = tono(440, -6, .2), b = tono(997, -9, .2), x = passa(null, a, { dx: b });
  assert.deepEqual(x.sx, a); assert.deepEqual(x.dx, b);
  assert.deepEqual(passa(null, a).dx, a, 'un microfono solo si sente da tutte e due le parti');
  assert.equal(x.catena.ferma(), true);
});

test('la curva che si vede è quella che si sente', () => {
  const v = { taglio: 100, toni: { bassi: 6, corpo: -5, presenza: 4, aria: -8 } }, n = normalizzaVoce(v);
  for (const hz of [40, 120, 320, 1000, 3200, 12000]) vicino(forza(passa(v, tono(hz, -20, .6)).sx, .3) + 20, curva(n, hz, R), .05, `${hz} Hz`);
  assert.ok(curva(normalizzaVoce({ taglio: 100 }), 30) < -18 && Math.abs(curva(normalizzaVoce({ taglio: 100 }), 1000)) < .1, 'il taglio toglie i rimbombi, non la voce');
});

test('il cancello chiude sul fruscio, si apre subito sulla voce e non balbetta nelle pause', () => {
  const v = { cancello: { acceso: true, soglia: -45, tiene: 300, chiude: 150, fondo: -40 } }, f = (s) => tono(700, -58, s), voce = (s) => tono(700, -18, s);
  const { sx } = passa(v, unisci(f(1), voce(.5), f(.2), voce(.4), f(1.2)));
  vicino(picco(sx, .85, 1), -98, 1.5, 'il fruscio');
  vicino(picco(sx, 1.02, 1.06), -18, .3, 'aperto in venti millisecondi');
  vicino(picco(sx, 1.55, 1.69), -58, .3, 'una pausa breve resta com\'è');
  vicino(picco(sx, 3, 3.3), -98, 1.5, 'e finita la frase si richiude');
});

test('il compressore avvicina il forte al piano, con la misura chiesta', () => {
  const v = { volume: { acceso: true, soglia: -24, rapporto: 3, attacco: 5, rilascio: 150, recupero: 0 } };
  vicino(picco(passa(v, tono(1000, -10, 1)).sx, .6), -24 + 14 / 3, 1.1, 'il forte');
  vicino(picco(passa(v, tono(1000, -40, 1)).sx, .6), -40, .05, 'il piano non si tocca');
  vicino(picco(passa({ volume: { ...v.volume, recupero: 6 } }, tono(1000, -40, 1)).sx, .6), -34, .05, 'il recupero');
});

test('il limite non si supera mai, neanche al primo colpo', () => {
  const colpi = Float32Array.from({ length: R }, (_, i) => (i % 4801 < 3 ? (i % 2 ? 1 : -1) * 3.9 : db(-20) * Math.sin(i / 7)));
  for (const tetto of [-12, -3, 0]) assert.ok(picco(passa({ livello: 12, limite: { acceso: true, tetto } }, colpi).sx) <= tetto + 1e-4, String(tetto));
});

test('la musica si abbassa quando parli, resta giù tra una parola e l\'altra e poi torna', () => {
  const v = { cede: { acceso: true, quanto: 14, soglia: -42, rientro: 800 } }, musica = tono(500, -12, 4);
  const chiave = unisci(muto(.5), tono(300, -20, .6), muto(.3), tono(300, -20, .6), muto(2)), { sx, catena } = passa(v, musica, { chiave });
  vicino(picco(sx, 0, .5), -12, .01, 'nessuno parla');
  vicino(picco(sx, .95, 1.1), -26, .6, 'parli');
  vicino(picco(sx, 1.2, 1.4), -26, .3, 'la pausa');
  vicino(picco(sx, 3.8, 4), -12, .5, 'hai finito');
  assert.equal(catena.catena, undefined);
  assert.equal(normalizzaVoce(v, 'mic'), null, 'la voce non si abbassa da sola'); assert.equal(normalizzaVoce(v, 'rem:x'), null);
});

test('il ritardo è quello chiesto, al campione', () => {
  const a = muto(.5); a[100] = 1;
  const { sx } = passa({ ritardo: 100 }, a);
  assert.equal(sx.indexOf(1), 100 + 4800);
});

test('spostare i cursori mentre si parla non fa schiocchi, e a filtri tolti si torna neutri', () => {
  const catena = new Catena(R), salto = (x) => { let m = 0; for (let i = 1; i < x.length; i++) m = Math.max(m, Math.abs(x[i] - x[i - 1])); return m; };
  const a = tono(300, -12, .25), pezzi = [null, { livello: 6 }, { livello: 6, taglio: 80 }, { livello: 6, taglio: 120, toni: { presenza: 2 } }, { livello: 0, taglio: 120, toni: { presenza: 5 } }, { ...RICETTE.radio }].map((v) => passa(v, a, { catena }).sx);
  // la pendenza di quel tono, col guadagno più alto in gioco
  assert.ok(salto(unisci(...pezzi)) < db(-12 + 12) * 2 * Math.PI * 300 / R, String(salto(unisci(...pezzi))));
  passa(null, muto(3), { catena });
  assert.equal(catena.ferma(), true, 'si può togliere dal giro');
});

test('quello che arriva salvato rientra nelle misure, e se non fa niente non resta', () => {
  assert.equal(normalizzaVoce(null), null); assert.equal(normalizzaVoce({}), null); assert.equal(normalizzaVoce({ acceso: false }), null); assert.equal(normalizzaVoce({ taglio: 12 }), null);
  const v = normalizzaVoce({ livello: 900, taglio: -5, toni: { bassi: 'x', aria: -99 }, cancello: { acceso: true, soglia: null }, altro: 1 });
  assert.deepEqual([v.livello, v.taglio, v.toni.bassi, v.toni.aria, v.cancello.soglia, 'altro' in v], [30, 0, 0, -12, MISURE.cancello.soglia[2], false]);
  assert.deepEqual(normalizzaVoce(v), v, 'normalizzare due volte non cambia niente');
  assert.equal(serveCatena({ ...v, acceso: false }), false); assert.equal(serveCatena(v), true); assert.equal(serveCatena(vuota()), false);
  assert.equal(conta(v), 3);
  for (const n of Object.keys(RICETTE)) { const r = ricetta(n, { ritardo: 40, livello: 5 }); assert.deepEqual([r.ritardo, r.livello], [40, 5], n); assert.ok(nellaRicetta(n, r) && !nellaRicetta(n, { ...r, taglio: 200 }), n); assert.ok(conta(r) > 2, n); }
  for (const n of ricettePer(true)) assert.ok(ricetta(n).limite.acceso && !ricetta(n).cede.acceso, n);
  assert.deepEqual([...ricettePer(true), ...ricettePer(false)].sort(), Object.keys(RICETTE).sort(), 'ogni ricetta ha un posto dove comparire');
  assert.deepEqual(Object.keys(FASCE), Object.keys(MISURE.toni)); for (const g of ACCESI) assert.ok(MISURE[g], g);
});

test('«regola tu»: ascolta la stanza e la voce, e se non basta lo dice', () => {
  const attorno = (m, n, d = 3) => Array.from({ length: n }, (_, i) => m + d * Math.sin(i * 2.4));
  const quieta = consiglia({ silenzio: attorno(-68, 60), voce: attorno(-34, 100, 8) });
  assert.ok(quieta.fx.livello >= 6 && quieta.fx.livello <= 14, JSON.stringify(quieta.fx.livello));
  assert.ok(quieta.fx.cancello.soglia + 0 > quieta.rumore + quieta.fx.livello && quieta.fx.cancello.soglia < quieta.voce + quieta.fx.livello - 8, 'la soglia sta tra la stanza e la voce');
  const rumorosa = consiglia({ silenzio: attorno(-44, 60), voce: attorno(-20, 100, 6) });
  assert.ok(rumorosa.fx.livello <= 3 && rumorosa.fx.cancello.acceso, JSON.stringify(rumorosa));
  assert.equal(consiglia({ silenzio: attorno(-60, 5), voce: attorno(-20, 100) }).perche, 'poco');
  assert.equal(consiglia({ silenzio: attorno(-70, 60), voce: attorno(-70, 100) }).perche, 'muto');
  assert.equal(consiglia({ silenzio: attorno(-24, 60), voce: attorno(-22, 100) }).perche, 'rumore');
});

test('tutta la catena accesa costa poco: un secondo di suono in meno di un trentesimo', () => {
  const v = { ...RICETTE.radio, cancello: { acceso: true }, cede: { acceso: true }, ritardo: 40 }, a = tono(300, -14, 4), c = new Catena(R);
  passa(v, a, { catena: c, chiave: a });
  const da = process.cpuUsage(); passa(v, a, { catena: c, chiave: a }); const { user } = process.cpuUsage(da);
  assert.ok(user / 1e6 / 4 < 1 / 30, `${(user / 4e3).toFixed(1)} ms per secondo`);
});

test('la misura dell’ingresso non la toccano né il livello né i toni', () => {
  const { catena } = passa({ livello: 12, toni: { corpo: 9 } }, tono(320, -30, .3)), v = catena.leggi();
  vicino(inDb(v.crudo), -30, .2, 'ingresso'); assert.ok(inDb(v.entra) > -12, 'dopo livello e toni è più forte');
});
