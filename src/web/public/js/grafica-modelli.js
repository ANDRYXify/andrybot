// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { normalizza, adatta, FORMATI } from './grafica-modello.js';
import { adagia } from './grafica-disegno.js';

const rgb = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
const luce = (c) => { const [r, g, b] = rgb(c).map((v) => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
export const contrasto = (a, b) => { const [x, y] = [luce(a), luce(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
export const mescola = (a, b, t) => '#' + rgb(a).map((v, i) => Math.round(v + (rgb(b)[i] - v) * t).toString(16).padStart(2, '0')).join('');
const NERO = '#15110f', CARTA = '#f6efe0';
export const inchiostro = (su) => (contrasto(NERO, su) >= contrasto(CARTA, su) ? NERO : CARTA);
const VIVE = ['#ffd23f', '#5ee0c8', '#ff7a59', '#7cc4ff'];
const giro = (c) => { const [r, g, b] = rgb(c), a = Math.max(r, g, b), d = a - Math.min(r, g, b); return d ? ((a === r ? (g - b) / d : a === g ? 2 + (b - r) / d : 4 + (r - g) / d) * 60 + 360) % 360 : 0; };
export function marchio(m = {}) {
  const acc = /^#[0-9a-f]{6}$/i.test(m.accento) ? m.accento.toLowerCase() : '#ba007a';
  let secondo = /^#[0-9a-f]{6}$/i.test(m.secondo) ? m.secondo.toLowerCase() : null;
  if (!secondo || contrasto(acc, secondo) < 1.6) secondo = VIVE.map((c) => [c, contrasto(acc, c) * (Math.abs(((giro(acc) - giro(c) + 540) % 360) - 180) > 45 ? 1 : .3)]).sort((a, b) => b[1] - a[1])[0][0];
  let viva = secondo; for (let i = 0; i < 12 && contrasto(viva, NERO) < 6; i++) viva = mescola(viva, '#ffffff', .15);
  return { viva, nome: String(m.nome || 'il tuo canale').slice(0, 40), acc, sec: secondo, buio: mescola(acc, NERO, .84), chiaro: mescola(acc, CARTA, .9), nero: NERO, carta: CARTA, faccia: !!m.faccia };
}

const scritta = (testo, x, y, w, corpo, o = {}) => ({ tipo: 'testo', testo, righe: 1, x, y, w, h: corpo * 1.1, corpo, carattere: 'Anton', peso: 400, interlinea: 1.08, allinea: 'centro', ...o });
const F = (forma, x, y, w, h, riempi, o = {}) => ({ tipo: 'forma', forma, x, y, w, h, riempi, ...o });
const I = (x, y, w, h, o = {}) => ({ tipo: 'immagine', img: 'faccia', x, y, w, h, taglio: w > h ? { x: 0, y: (1 - h / w) / 3, w: 1, h: h / w } : { x: (1 - w / h) / 2, y: 0, w: w / h, h: 1 }, ...o });
const dura = (n, colore = NERO) => ({ x: n, y: n, sfoca: 0, colore, forza: 1 });
const segno = (n, colore = NERO) => ({ sp: n, colore });
const mano = { carattere: 'Permanent Marker', interlinea: 1.2 };

export const MODELLI = [
  { id: 'stasera', formato: 'post', nome: ['Stasera in diretta', 'Live tonight', 'Esta noche en directo'], fai: (m, L) => ({
    fondo: { a: m.acc, b: mescola(m.acc, NERO, .22), trama: 'raggi', passo: 60 }, livelli: [
      I(540, 560, 700, 700, { giro: 357, bordo: segno(14), ombra: dura(22), nome: L('La tua faccia', 'Your picture', 'Tu cara') }),
      F('pennellata', 540, 930, 1130, 300, NERO, { giro: 356 }),
      scritta(L('STASERA', 'TONIGHT', 'ESTA NOCHE'), 520, 930, 900, 236, { colore: m.carta, giro: 356 }),
      F('biglietto', 540, 1180, 620, 170, m.sec, { giro: 2, bordo: segno(8), ombra: dura(12) }),
      scritta(L('21:00', '9:00', '21:00'), 462, 1178, 400, 118, { colore: inchiostro(m.sec), giro: 2 }), scritta(L('ORE', 'PM', 'H'), 728, 1186, 88, 46, { colore: inchiostro(m.sec), giro: 2 }),
      scritta('@' + m.nome, 540, 118, 960, 62, { ...mano, colore: inchiostro(m.acc) })] }) },
  { id: 'vignette', formato: 'post', nome: ['Tre vignette', 'Three panels', 'Tres viñetas'], fai: (m, L) => ({
    fondo: m.carta, livelli: [
      F('rettangolo', 540, 330, 980, 540, { a: '#ffffff', b: m.acc, trama: 'puntini', passo: 26, verso: 200 }, { bordo: segno(10) }),
      I(760, 345, 420, 420, { giro: 3, bordo: segno(9), nome: L('La tua faccia', 'Your picture', 'Tu cara') }),
      F('fumetto', 310, 245, 440, 270, '#ffffff', { angoli: .7, bordo: segno(8), nome: L('Fumetto', 'Speech bubble', 'Bocadillo') }),
      scritta(L('Una partita e poi a letto.', 'One match, then bed.', 'Una partida y a dormir.'), 310, 212, 390, 58, { righe: 2, ...mano, colore: m.nero }),
      F('rettangolo', 290, 940, 480, 620, { a: m.acc, b: mescola(m.acc, NERO, .35), trama: 'righe', passo: 22, verso: 24 }, { bordo: segno(10) }),
      scritta('03:47', 290, 940, 440, 180, { colore: '#ffffff', bordo: segno(10), giro: 350 }),
      F('rettangolo', 795, 940, 470, 620, m.nero, { bordo: segno(10) }),
      F('scoppio', 795, 910, 420, 420, m.sec, { punte: 15, giro: 8 }),
      scritta(L('ANCORA UNA', 'ONE MORE', 'OTRA MÁS'), 795, 910, 236, 104, { righe: 2, colore: inchiostro(m.sec), giro: 352, interlinea: 1 }),
      scritta('@' + m.nome, 540, 1302, 900, 42, { ...mano, colore: m.nero })] }) },
  { id: 'chat', formato: 'quadrato', nome: ['Detta in chat', 'Said in chat', 'Dicho en el chat'], fai: (m, L) => {
    const altra = (y, chi, cosa, opaco, colore) => [scritta(chi, 230, y, 300, 40, { carattere: 'Archivo', peso: 800, colore, allinea: 'destra', opaco }), scritta(cosa, 700, y, 600, 40, { carattere: 'Archivo', peso: 500, colore: m.carta, allinea: 'sinistra', opaco })];
    return { fondo: m.nero, livelli: [
      ...altra(80, 'polpetta', L('ma è già finita?', 'is it over already?', '¿ya se acabó?'), .3, m.viva), ...altra(150, 'zio_pino', L('no dai ancora una', 'come on, one more', 'venga, otra más'), .5, '#7cc4ff'), ...altra(220, 'marghe', 'AHAHAHAH', .7, '#ff8f6b'),
      F('rettangolo', 540, 560, 1010, 540, m.acc, { giro: 358, bordo: segno(10, m.carta) }),
      scritta(L('chi l’ha detto', 'who said it', 'quién lo dijo'), 520, 352, 860, 60, { carattere: 'Archivo', peso: 800, colore: inchiostro(m.acc), allinea: 'sinistra', giro: 358 }),
      scritta(L('Sono entrato per cinque minuti. Era martedì.', 'I came in for five minutes. It was Tuesday.', 'Entré cinco minutos. Era martes.'), 540, 600, 900, 108, { righe: 3, colore: inchiostro(m.acc), allinea: 'sinistra', giro: 358, interlinea: 1.16 }),
      ...altra(895, 'polpetta', L('lo stampo e lo appendo', 'I’m framing this', 'lo imprimo y lo cuelgo'), .7, m.viva), ...altra(965, 'marghe', L('F per lui', 'F for them', 'F por esa persona'), .45, '#ff8f6b'),
      scritta(L('nella chat di ', 'in the chat of ', 'en el chat de ') + m.nome, 540, 1035, 900, 34, { ...mano, colore: m.carta })] };
  } },
  { id: 'traguardo', formato: 'quadrato', nome: ['Traguardo', 'Milestone', 'Meta alcanzada'], fai: (m, L) => ({
    fondo: { a: m.buio, b: m.acc, trama: 'puntini', passo: 34, verso: 180 }, livelli: [
      scritta('1.000', 540, 470, 1060, 430, { colore: m.carta, bordo: segno(14, m.buio), interlinea: 1 }),
      F('pennellata', 540, 760, 860, 170, m.sec, { giro: 358 }),
      scritta(L('SIETE IN MILLE', 'A THOUSAND OF YOU', 'YA SOIS MIL'), 540, 760, 780, 96, { colore: inchiostro(m.sec), giro: 358 }),
      scritta(L('e io ancora sbaglio a mutare il microfono', 'and I still forget to unmute', 'y aún olvido activar el micro'), 540, 940, 900, 50, { righe: 2, ...mano, colore: m.carta, bordo: segno(7, m.buio) }),
      scritta('@' + m.nome, 540, 120, 900, 46, { ...mano, colore: m.carta })] }) },
  { id: 'miniatura', formato: 'miniatura', nome: ['Miniatura per YouTube', 'YouTube thumbnail', 'Miniatura de YouTube'], fai: (m, L) => ({
    fondo: { a: m.sec, b: mescola(m.sec, '#ffffff', .4), trama: 'raggi', passo: 44 }, livelli: [
      F('scoppio', 940, 380, 760, 760, m.acc, { punte: 18, bordo: segno(10), giro: 12 }),
      I(940, 390, 520, 520, { giro: 4, bordo: segno(14, '#ffffff'), ombra: dura(16), nome: L('La tua faccia', 'Your picture', 'Tu cara') }),
      scritta(L('NON\nDOVEVO\nFARLO', 'I SHOULD\nNOT HAVE', 'NO\nDEBÍ\nHACERLO'), 342, 365, 580, 236, { righe: 3, colore: '#ffffff', bordo: segno(16), allinea: 'sinistra', giro: 356, interlinea: 1.02, ombra: dura(10) })] }) },
  { id: 'storia', formato: 'storia', nome: ['Domanda nelle storie', 'Story question', 'Pregunta en historias'], fai: (m, L) => ({
    fondo: { a: m.acc, b: mescola(m.acc, '#ffffff', .18), trama: 'puntini', passo: 40, verso: 0 }, livelli: [
      I(540, 610, 560, 560, { ritaglio: 'cerchio', bordo: segno(16), ombra: dura(18), nome: L('La tua faccia', 'Your picture', 'Tu cara') }),
      F('rettangolo', 540, 1120, 940, 420, '#ffffff', { bordo: segno(10), ombra: dura(18), giro: 359 }),
      scritta(L('Cosa gioco domani?', 'What do I play tomorrow?', '¿A qué juego mañana?'), 540, 1120, 840, 168, { righe: 2, colore: m.nero, giro: 359, interlinea: 1.1 }),
      scritta(L('scegli tu, poi non lamentarti', 'you choose, no complaints', 'elige tú y luego no te quejes'), 540, 1420, 900, 58, { ...mano, colore: inchiostro(m.acc) })] }) },
  { id: 'clip', formato: 'storia', nome: ['La clip della settimana', 'Clip of the week', 'El clip de la semana'], fai: (m, L) => ({
    fondo: m.buio, livelli: [
      F('rettangolo', 540, 800, 1000, 640, m.acc, { giro: 354 }),
      I(540, 790, 900, 600, { ritaglio: 'strappo', giro: 2, ombra: { x: 0, y: 18, sfoca: 30, colore: '#000000', forza: .5 }, nome: L('Il fotogramma', 'The frame', 'El fotograma') }),
      scritta(L('LA CLIP', 'THE CLIP', 'EL CLIP'), 540, 340, 940, 230, { colore: m.carta }),
      scritta(L('della settimana', 'of the week', 'de la semana'), 610, 476, 760, 84, { ...mano, colore: m.viva, giro: 356, bordo: segno(8, m.buio) }),
      scritta(L('Cosa succede, in una riga.', 'What happens, in one line.', 'Qué pasa, en una línea.'), 540, 1260, 900, 72, { righe: 2, carattere: 'Archivo', peso: 700, colore: m.carta, interlinea: 1.2 }),
      scritta('@' + m.nome, 540, 1420, 860, 46, { ...mano, colore: m.carta })] }) },
  { id: 'insieme', formato: 'post', nome: ['Insieme a…', 'Together with…', 'Junto a…'], fai: (m, L) => ({
    fondo: m.nero, livelli: [
      F('rettangolo', 300, 700, 700, 1700, { a: m.acc, b: mescola(m.acc, NERO, .25), trama: 'righe', passo: 26 }, { giro: 10 }),
      I(300, 520, 440, 440, { giro: 356, bordo: segno(12, m.carta), nome: L('Tu', 'You', 'Tú') }),
      I(770, 760, 440, 440, { giro: 4, bordo: segno(12, m.sec), nome: L('L’altra persona', 'The other person', 'La otra persona') }),
      F('scoppio', 540, 640, 230, 230, m.sec, { punte: 13 }), scritta('×', 540, 632, 200, 170, { colore: inchiostro(m.sec), interlinea: 1 }),
      scritta(L('IN DUE È PEGGIO', 'WORSE TOGETHER', 'EN DÚO ES PEOR'), 540, 1130, 960, 158, { colore: m.carta, bordo: segno(12) }),
      scritta(m.nome + '  ×  ' + L('chi viene', 'your guest', 'quien venga'), 540, 1260, 900, 48, { ...mano, colore: m.carta, bordo: segno(6) }),
      scritta(L('sabato, dalle 21', 'Saturday, from 9pm', 'sábado, desde las 21'), 540, 150, 900, 74, { ...mano, colore: m.carta, bordo: segno(8) })] }) },
  { id: 'pausa', formato: 'schermata', nome: ['Torno subito', 'Be right back', 'Vuelvo enseguida'], fai: (m, L) => ({
    fondo: { a: m.buio, b: mescola(m.buio, m.acc, .5), trama: 'puntini', passo: 44, verso: 45 }, livelli: [
      F('fumetto', 1230, 430, 940, 520, m.carta, { angoli: .8, bordo: segno(14), ombra: dura(20, m.acc) }),
      scritta(L('Vado a prendere l’acqua.', 'Getting some water.', 'Voy a por agua.'), 1230, 368, 780, 128, { righe: 2, ...mano, colore: m.nero }),
      I(440, 690, 480, 480, { ritaglio: 'cerchio', bordo: segno(16, m.carta), nome: L('La tua faccia', 'Your picture', 'Tu cara') }),
      scritta(L('TORNO SUBITO', 'BE RIGHT BACK', 'VUELVO YA'), 1240, 860, 1080, 178, { colore: m.carta })] }) },
  { id: 'copertina', formato: 'copertina', nome: ['Copertina del canale', 'Channel banner', 'Portada del canal'], fai: (m, L) => ({
    fondo: { a: m.acc, b: mescola(m.acc, NERO, .2), trama: 'righe', passo: 34, verso: 30 }, livelli: [
      F('pennellata', 600, 215, 1080, 250, NERO, { giro: 358 }),
      scritta(m.nome, 600, 212, 960, m.nome.length > 14 ? 104 : 156, { colore: m.carta, maiuscolo: true, giro: 358 }),
      scritta(L('lunedì, mercoledì e venerdì alle 21', 'Monday, Wednesday and Friday at 9pm', 'lunes, miércoles y viernes a las 21'), 600, 396, 1000, 44, { ...mano, colore: inchiostro(m.acc) })] }) },
  { id: 'pannello', formato: 'pannello', nome: ['Pannello di Twitch', 'Twitch panel', 'Panel de Twitch'], fai: (m, L) => ({
    fondo: null, livelli: [
      F('rettangolo', 156, 76, 300, 140, m.acc, { bordo: segno(4), ombra: dura(6) }),
      scritta(L('REGOLE', 'RULES', 'NORMAS'), 156, 76, 270, 76, { colore: inchiostro(m.acc) })] }) },
];

export function daModello(id, chi, L, formato = null) {
  const q = MODELLI.find((x) => x.id === id), m = marchio(chi); if (!q) return null;
  const [w, h] = FORMATI[q.formato], g = q.fai(m, L), nome = L(...q.nome);
  const livelli = m.faccia ? g.livelli : g.livelli.map((l) => (l.img === 'faccia' ? { ...F(l.ritaglio === 'cerchio' ? 'cerchio' : 'rettangolo', l.x, l.y, l.w, l.h, m.sec), giro: l.giro, bordo: l.bordo, ombra: l.ombra, nome: l.nome } : l));
  const d = normalizza({ nome, w, h, ...g, livelli: livelli.map((l) => (l.tipo === 'testo' ? adagia(normalizza({ w, h, livelli: [l] }).livelli[0], l.righe) : l)) });
  return formato && FORMATI[formato] ? adatta(d, ...FORMATI[formato]) : d;
}
