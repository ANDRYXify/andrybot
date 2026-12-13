// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Il font SocialBot Mano dai riquadri scritti a mano. TrueType (glyf) + WOFF.
// celle.json.gz: l'inchiostro di ogni riquadro del foglio in stampatello compilato a mano.
// Rifà esattamente i file serviti (stessi byte):
//   GROSSO=14 FILE=socialbot-mano-400 USCITA=src/web/public/vendor/font node scripts/font-mano/costruisci.cjs
//   GROSSO=25 FILE=socialbot-mano-800 STILE=Bold PESO=800 USCITA=src/web/public/vendor/font node scripts/font-mano/costruisci.cjs
const fs = require('fs'), zlib = require('zlib'), path = require('path');
const { contorni } = require('./contorni.cjs');
const QUI = __dirname;
const dati = JSON.parse(zlib.gunzipSync(fs.readFileSync(path.join(QUI, 'celle.json.gz'))).toString('utf8'));
const G = dati.guide;
const PXMM = dati.px * 72 / 25.4;
const UPM = 1000, K = 1000 / 15;           // 1 mm = 66,7 unita': maiuscole (10,5 mm) a 700, x (6 mm) a 400
const SB = 55, SPAZIO = 280, SALTO = 70;   // margine laterale, spazio, distacco degli accenti
const pxU = (x) => (x / PXMM) * K, pyU = (y) => (G.base - y / PXMM) * K;

// ── i disegni ────────────────────────────────────────────────────────────────
// ç e Ç scritte in un tratto solo con la coda: si compongono dalla c e dalla cediglia
const DA_COMPORRE = new Set(['ç', 'Ç']);
const celle = dati.celle.filter((c) => !c.riserva && c.inchiostro > 5 && !(DA_COMPORRE.has(c.carattere) && !c.alternativa));
// L'1 SENZA PIEDE. Il piede obliquo attraversa l'asta in basso, e in «13s»
// o «17» l'1 si leggeva «ł». Si tiene bandierina e asta: l'asta e' la riga
// piu' stretta della meta' bassa della cella, e dalla prima riga sotto in cui
// l'inchiostro si allarga (il piede che comincia) resta solo la sua colonna.
const SENZA_PIEDE = new Set(['1']);
function senzaPiede(c, px) {
  const riga = (y) => { let a = c.w, b = -1; for (let x = 0; x < c.w; x++) if (px[y * c.w + x] > 127) { a = Math.min(a, x); b = Math.max(b, x); } return b < 0 ? null : [a, b]; };
  const righe = [];
  for (let y = 0; y < c.h; y++) { const r = riga(y); if (r) righe.push([y, ...r]); }
  const y0 = righe[0][0], alto = righe[righe.length - 1][0] - y0;
  const meta = righe.filter(([y]) => y >= y0 + alto * 0.4 && y <= y0 + alto * 0.85);
  const [ys, x0, x1] = meta.reduce((m, r) => (r[2] - r[1] < m[2] - m[1] ? r : m));
  const largo = x1 - x0;
  const taglio = (righe.find(([y, a, b]) => y > ys && b - a > largo + 6) || [c.h])[0];
  const out = Buffer.from(px);
  for (let y = taglio; y < c.h; y++) for (let x = 0; x < c.w; x++) if (x < x0 - 2 || x > x1 + 2) out[y * c.w + x] = 0;
  return out;
}
function anelliDi(c) {
  const px = SENZA_PIEDE.has(c.carattere) && !c.alternativa ? senzaPiede(c, Buffer.from(c.px, 'base64')) : Buffer.from(c.px, 'base64');
  return contorni(px, c.w, c.h).map((r) => r.map(([x, y]) => [pxU(x), pyU(y)]));
}
const area = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; s += x1 * y2 - x2 * y1; } return s / 2; };
const dentro = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > p[1]) !== (yj > p[1]) && p[0] < (xj - xi) * (p[1] - yi) / (yj - yi) + xi) c = !c; } return c; };
const bbox = (anelli) => { let a = [Infinity, Infinity, -Infinity, -Infinity]; for (const r of anelli) for (const [x, y] of r) { a = [Math.min(a[0], x), Math.min(a[1], y), Math.max(a[2], x), Math.max(a[3], y)]; } return a; };
const sposta = (anelli, dx, dy) => anelli.map((r) => r.map(([x, y]) => [x + dx, y + dy]));
const glifi = [];   // { nome, cp, anelli, avanza }
const perNome = new Map();
function aggiungi(nome, anelli, { cp = null, avanza = null } = {}) {
  let an = anelli;
  if (an.length) { const b = bbox(an); an = sposta(an, SB - b[0], 0); }
  const b = an.length ? bbox(an) : [0, 0, 0, 0];
  const g = { nome, cp, anelli: an, avanza: avanza ?? (an.length ? Math.round(b[2] + SB) : SPAZIO) };
  glifi.push(g); perNome.set(nome, g); return g;
}
aggiungi('.notdef', [[[50, 0], [50, 700], [450, 700], [450, 0]], [[100, 50], [400, 50], [400, 650], [100, 650]]], { avanza: 500 });
aggiungi('space', [], { cp: 0x20, avanza: SPAZIO });
aggiungi('nbspace', [], { cp: 0xA0, avanza: SPAZIO });
// LA RIGA DEL FONT. Il modulo chiedeva: sulla base, il corpo delle minuscole
// alla x, maiuscole e aste alla loro altezza. La mano non ci arriva mai
// precisa, e in un font la differenza si vede come una riga che balla. Ogni
// lettera si sposta e si scala INTERA (la forma resta la tua) perche' il suo
// corpo tocchi le linee della sua classe. Le lettere con la coda (g j p q y)
// mettono la pancia sulla x e la coda sulla riga di sotto (DISC); la f va
// dall'asta alla coda. Accenti e puntini si staccano dal corpo, si scalano
// come lui (in larghezza E in altezza), e si rimettono sopra a distanza fissa:
// sulle maiuscole piu' vicini e piu' bassi, perche' restino dentro la riga.
const XH = 500, CAP = 700, ASC = 700, DISC = -280, GROSSO = Number(process.env.GROSSO || 9);
const SEGNO = { minuscola: { salto: SALTO, alto: 220 }, maiuscola: { salto: 50, alto: 170 } };
const CLASSE = (ch) => {
  const base = ch.normalize('NFD')[0];
  if (/[A-Z0-9]/.test(base)) return 'cap';
  if (base === 'f') return 'fcoda';
  if ('gjpqy'.includes(base)) return 'coda';
  if ('bdhklt'.includes(base)) return 'asta';
  if (/[a-zı]/.test(base)) return 'x';
  return null;
};
// un segno (accento, puntino) posato sopra un corpo che arriva a `cima`
function posaSegno(anelli, cima, maiuscola, k = 1, cx = null) {
  const { salto, alto } = SEGNO[maiuscola ? 'maiuscola' : 'minuscola'];
  let b = bbox(anelli);
  const ox = cx ?? (b[0] + b[2]) / 2;
  let an = anelli.map((r) => r.map(([x, y]) => [ox + (x - ox) * k, y * k]));
  b = bbox(an);
  const kk = b[3] - b[1] > alto ? alto / (b[3] - b[1]) : 1;
  const mx = (b[0] + b[2]) / 2;
  an = an.map((r) => r.map(([x, y]) => [mx + (x - mx) * kk, (y - b[1]) * kk + cima + salto]));
  return an;
}
function normalizza(ch, anelli, cl = CLASSE(ch)) {
  if (!cl || !anelli.length) return anelli;
  const conBox = anelli.map((r) => ({ r, b: bbox([r]), a: Math.abs(area(r)) }));
  const seme = conBox.slice().sort((x, y) => y.a - x.a)[0];   // il corpo e' dove c'e' piu' inchiostro
  const sopra = conBox.filter((x) => x !== seme && x.b[1] > seme.b[3] - 25);
  const sotto = conBox.filter((x) => x !== seme && x.b[3] < seme.b[1] + 25 && !sopra.includes(x));
  const corpo = conBox.filter((x) => !sopra.includes(x) && !sotto.includes(x));
  const cb = bbox(corpo.map((x) => x.r));
  const cx = (cb[0] + cb[2]) / 2;
  let T, alto, k;
  if (cl === 'coda' || cl === 'fcoda') {
    // dalla base scritta: la cima va alla sua linea, il fondo della coda a DISC
    alto = cl === 'coda' ? XH : ASC;
    k = alto / Math.max(1, cb[3]);
    const kd = cb[1] < 0 ? DISC / (cb[1] * k) : 1;
    T = (r) => r.map(([x, y]) => [cx + (x - cx) * k, y < 0 ? y * k * kd : y * k]);
  } else {
    alto = cl === 'cap' ? CAP : cl === 'asta' ? ASC : XH;
    k = alto / Math.max(1, cb[3] - cb[1]);
    T = (r) => r.map(([x, y]) => [cx + (x - cx) * k, (y - cb[1]) * k]);
  }
  const fuori = [];
  if (sopra.length) fuori.push(...posaSegno(sopra.map((x) => x.r), alto, cl === 'cap', k, cx));
  for (const x of sotto) { const nr = x.r.map(([px, py]) => [cx + (px - cx) * k, py * k]); const nb = bbox([nr]); fuori.push(nr.map(([px, py]) => [px, py - nb[3] + Math.min(20, (x.b[3] - cb[1]) * k)])); }
  return [...corpo.map((x) => T(x.r)), ...fuori];
}
// I SEGNI CHE NON SONO LETTERE: ognuno nella sua zona della riga.
// [basso, alto]: si scala intero e si posa li'. { c, h, w }: si centra in
// altezza su c (scalato intero ad altezza h, se c'e'; allungato in orizzontale
// a w, solo per i trattini, che sono un tratto orizzontale e non cambiano spessore).
const ASSE = 330, MEZZA = 260;   // l'asse dei segni matematici, la meta' della x
const ZONE = {
  '!': [0, 700], '?': [0, 700], '%': [0, 700], '€': [0, 700], '£': [0, 700], '#': [0, 700], '&': [0, 710],
  '©': [0, 700], '®': [0, 700], '§': [-40, 700], '@': [-60, 600], '¡': [-200, 500], '¿': [-200, 500],
  '(': [-160, 760], ')': [-160, 760], '[': [-160, 760], ']': [-160, 760], '{': [-160, 760], '}': [-160, 760],
  '/': [-60, 740], '\\': [-60, 740], '|': [-160, 760],
  '*': [380, 700], '^': [460, 700], '°': [480, 720], 'ª': [440, 720], 'º': [440, 720], '™': [480, 700],
  "'": [500, 720], '"': [500, 720], '‘': [500, 720], '’': [500, 720], '“': [500, 720], '”': [500, 720],
  '-': { c: MEZZA, w: 190 }, '–': { c: MEZZA, w: 300 }, '—': { c: MEZZA, w: 520 }, '·': { c: MEZZA }, '•': { c: 300 },
  '«': { c: 250, h: 280 }, '»': { c: 250, h: 280 }, '‹': { c: 250, h: 280 }, '›': { c: 250, h: 280 },
  '+': { c: ASSE, h: 420 }, '−': { c: ASSE, w: 300 }, '=': { c: ASSE }, '<': { c: ASSE, h: 380 }, '>': { c: ASSE, h: 380 },
  '~': { c: ASSE }, '×': { c: ASSE }, '÷': { c: ASSE }, '±': [0, 560], '∞': { c: ASSE },
  '→': { c: ASSE }, '←': { c: ASSE }, '↔': { c: ASSE }, '↑': [0, 700], '↓': [0, 700], '↗': [80, 620], '↻': [0, 620],
  '✓': [0, 560], '✗': [0, 560], '✕': [0, 520], '★': [0, 640], '✦': { c: 350, h: 420 }, '●': { c: 300, h: 300 },
  '♥': [0, 560], '♪': [0, 620], '⏎': [40, 560], '⌫': [40, 560], '☰': [60, 560], '⚙': [0, 600], '⚠': [0, 660],
  '⌘': [0, 600], '⇧': [0, 600], '⌥': [40, 560], '_': { top: -40 },
  // i due punti: il segno di sotto resta dov'e' (il punto sulla base, la virgola
  // sotto), quello di sopra sale a poco sotto la x. Non si scalano: punti grossi
  // come un occhiello si leggerebbero male.
  ':': { punti: 430, base: 0 }, ';': { punti: 430 },
};
function zona(ch, anelli) {
  const z = ZONE[ch]; if (!z || !anelli.length) return anelli;
  const b = bbox(anelli), cx = (b[0] + b[2]) / 2, h = Math.max(1, b[3] - b[1]);
  if (Array.isArray(z)) { const k = (z[1] - z[0]) / h; return anelli.map((r) => r.map(([x, y]) => [cx + (x - cx) * k, (y - b[1]) * k + z[0]])); }
  if (z.top != null) return sposta(anelli, 0, z.top - b[3]);
  if (z.punti != null) {
    const per = anelli.map((r) => ({ r, b: bbox([r]) })).sort((x, y) => y.b[3] - x.b[3]);
    const su = per[0].b, giu = bbox(per.slice(1).map((x) => x.r));
    return per.map((x, i) => i === 0 ? sposta([x.r], 0, z.punti - su[3])[0] : z.base != null ? sposta([x.r], 0, z.base - giu[1])[0] : x.r);
  }
  const k = z.h ? z.h / h : 1, kx = z.w ? z.w / Math.max(1, b[2] - b[0]) : k, cy = (b[1] + b[3]) / 2;
  return anelli.map((r) => r.map(([x, y]) => [cx + (x - cx) * kx, (y - cy) * k + z.c]));
}
// LO SPESSORE UGUALE. Scalare una lettera intera scala anche il suo tratto: una
// scritta piccola, portata alla riga, viene piu' grassa di una scritta grande.
// Il tratto medio di ogni lettera (2·area/perimetro: per un tratto lungo L e
// largo w fa w) si porta a quello mediano, ingrossando di piu' le magre e di
// meno le grasse. Le piu' grasse (portate alla riga da molto piccole, come la
// f) si possono anche assottigliare un poco, mai piu' di 15 unita' per lato.
const perimetro = (r) => { let s = 0; for (let i = 0; i < r.length; i++) { const [x1, y1] = r[i], [x2, y2] = r[(i + 1) % r.length]; s += Math.hypot(x2 - x1, y2 - y1); } return s; };
function tratto(anelli) {
  let A = 0, P = 0;
  anelli.forEach((r, k) => { const prof = anelli.filter((o, j) => j !== k && dentro(r[0], o)).length; A += (prof % 2 ? -1 : 1) * Math.abs(area(r)); P += perimetro(r); });
  return P ? 2 * A / P : 0;
}
// IL PESO: il tratto della penna era fine per lo schermo. Ogni contorno si
// sposta verso l'esterno dell'inchiostro di GROSSO unita' (fuori orario,
// buchi antiorario, y in su: la normale a SINISTRA del verso guarda fuori).
// Un occhiello vero (la pancia della o, i buchi di 0 4 8 9) misura almeno 11.000
// unita' quadre; gli incroci del tratto della mano (la w, la À) meno di 6.000.
const BUCO_VERO = 8000;
function ingrossa(anelli, d, nome = '', chiusi = null) {
  if (!d) return anelli;
  return anelli.map((r, k) => {
    const prof = anelli.filter((o, j) => j !== k && dentro(r[0], o)).length;
    const orario = area(r) < 0, vuoleOrario = prof % 2 === 0;
    const rr = orario !== vuoleOrario ? r.slice().reverse() : r;
    const n = rr.length;
    const out = rr.map((p, i) => {
      const a = rr[(i - 1 + n) % n], b = rr[(i + 1) % n];
      let nx = 0, ny = 0;
      for (const [p1, p2] of [[a, p], [p, b]]) { const dx = p2[0] - p1[0], dy = p2[1] - p1[1], L = Math.hypot(dx, dy) || 1; nx += -dy / L; ny += dx / L; }
      const L = Math.hypot(nx, ny) || 1;
      return [p[0] + (nx / L) * d, p[1] + (ny / L) * d];
    });
    // la prova: un contorno esterno ingrossato ha piu' area; assottigliato (d < 0,
    // solo per pareggiare il tratto) resta dritto e non si dimezza
    if (vuoleOrario && d > 0 && Math.abs(area(out)) < Math.abs(area(rr))) throw new Error('ingrossa: il contorno esterno si e\' ristretto');
    if (vuoleOrario && d < 0 && (Math.sign(area(out)) !== Math.sign(area(rr)) || Math.abs(area(out)) < 0.5 * Math.abs(area(rr)))) throw new Error('ingrossa: assottigliando il contorno si e\' rovesciato');
    // un buco che l'inchiostro chiude si rovescia o sparisce: si dice, non si spedisce
    // (i buchi piccoli, sotto BUCO_VERO, sono incroci del tratto, non occhielli: si possono chiudere)
    if (!vuoleOrario && chiusi && Math.abs(area(rr)) >= BUCO_VERO && (Math.sign(area(out)) !== Math.sign(area(rr)) || Math.abs(area(out)) < 0.12 * Math.abs(area(rr)))) chiusi.push(nome);
    return out;
  });
}
// LA z PICCOLA E' LA Z DELLA STESSA MANO, PORTATA ALLA x. La z del foglio ha
// il taglio in mezzo: alla misura della x il taglio si chiude, e in un nome si
// legge una a («mizu» diventava «miau»). La Z resta netta anche piccola.
const DALLA_MAIUSCOLA = { z: 'Z' };
const cellaDi = new Map(celle.filter((c) => !c.alternativa).map((c) => [c.carattere, c]));
const disegni = new Map(), prima = [];
for (const c of celle) {
  const nome = c.alternativa ? `alt.${c.carattere}` : [...c.carattere].length > 1 ? `lig.${c.carattere}` : `u.${c.carattere}`;
  const grezzo = anelliDi(!c.alternativa && DALLA_MAIUSCOLA[c.carattere] ? cellaDi.get(DALLA_MAIUSCOLA[c.carattere]) : c);
  const ch = [...c.carattere][0];
  // le doppie si trattano come una lettera sola della classe della prima
  const norm = CLASSE(ch) ? normalizza(ch, grezzo) : zona(ch, grezzo);
  prima.push({ nome, norm, lettera: !!CLASSE(ch) });
}
const lettere = prima.filter((x) => x.lettera).map((x) => tratto(x.norm)).sort((a, b) => a - b);
const MEDIANO = lettere[Math.floor(lettere.length / 2)];
const buchiChiusi = [];
for (const { nome, norm, lettera } of prima) {
  const d = lettera ? Math.max(-15, Math.min(GROSSO + 10, GROSSO + (MEDIANO - tratto(norm)) / 2)) : GROSSO;
  disegni.set(nome, ingrossa(norm, d, nome, lettera ? buchiChiusi : null));
}
if (buchiChiusi.length) throw new Error('buchi chiusi dall\'inchiostro: ' + buchiChiusi.join(' '));
for (const [nome, an] of disegni) {
  if (nome.startsWith('u.')) { const ch = nome.slice(2); aggiungi(nome, an, { cp: ch.codePointAt(0) }); }
}
for (const [nome, an] of disegni) if (!nome.startsWith('u.')) aggiungi(nome, an);

// ── le accentate che non hai scritto: dalla lettera e dal segno, posati ────
const SEGNI = { grave: 'ˋ', acuto: '´', circ: 'ˆ', dier: '¨', tilde: '˜', ced: '¸', anello: '˚' };
const COMPONI = {
  'À': 'A grave', 'Á': 'A acuto', 'Â': 'A circ', 'Ã': 'A tilde', 'Ä': 'A dier', 'Å': 'A anello', 'Ç': 'C ced',
  'È': 'E grave', 'É': 'E acuto', 'Ê': 'E circ', 'Ë': 'E dier', 'Ì': 'I grave', 'Í': 'I acuto', 'Î': 'I circ', 'Ï': 'I dier',
  'Ñ': 'N tilde', 'Ò': 'O grave', 'Ó': 'O acuto', 'Ô': 'O circ', 'Õ': 'O tilde', 'Ö': 'O dier', 'Ù': 'U grave', 'Ú': 'U acuto',
  'Û': 'U circ', 'Ü': 'U dier', 'Ý': 'Y acuto',
  'à': 'a grave', 'á': 'a acuto', 'â': 'a circ', 'ã': 'a tilde', 'ä': 'a dier', 'å': 'a anello', 'ç': 'c ced',
  'è': 'e grave', 'é': 'e acuto', 'ê': 'e circ', 'ë': 'e dier', 'ì': 'ı grave', 'í': 'ı acuto', 'î': 'ı circ', 'ï': 'ı dier',
  'ñ': 'n tilde', 'ò': 'o grave', 'ó': 'o acuto', 'ô': 'o circ', 'õ': 'o tilde', 'ö': 'o dier', 'ù': 'u grave', 'ú': 'u acuto',
  'û': 'u circ', 'ü': 'u dier', 'ý': 'y acuto', 'ÿ': 'y dier',
};
// la i senza puntino: l'anello piu' alto e piccolo e' il puntino
{
  const i = disegni.get('u.i');
  if (i && i.length > 1) {
    const alto = i.map((r) => ({ r, b: bbox([r]) })).sort((a, b) => b.b[1] - a.b[1]);
    disegni.set('u.ı', i.filter((r) => r !== alto[0].r));
    aggiungi('u.ı', disegni.get('u.ı'), { cp: 0x131 });
  }
}
let composte = 0;
for (const [ch, ricetta] of Object.entries(COMPONI)) {
  if (perNome.has('u.' + ch)) continue;            // l'hai scritta tu: vince la tua
  const [base, segno] = ricetta.split(' ');
  const b = disegni.get('u.' + base), m = disegni.get('u.' + SEGNI[segno]);
  if (!b || !m) continue;
  const bb = bbox(b);
  const posato = segno === 'ced' ? (() => { const mb = bbox(m); return sposta(m, 0, (bb[1] - 10) - mb[3] + 60); })() : posaSegno(m, bb[3], /[A-Z]/.test(base));
  const mb = bbox(posato);
  aggiungi('u.' + ch, [...b, ...sposta(posato, (bb[0] + bb[2]) / 2 - (mb[0] + mb[2]) / 2, 0)], { cp: ch.codePointAt(0) });
  composte++;
}
// i segni da soli valgono anche come combinanti: larghezza zero, sopra la lettera prima
const COMB = { 'ˋ': 0x300, '´': 0x301, 'ˆ': 0x302, '˜': 0x303, '¨': 0x308, '˚': 0x30A, '¸': 0x327 };
for (const [s, cp] of Object.entries(COMB)) {
  const m = disegni.get('u.' + s); if (!m) continue;
  const mb = bbox(m);
  const dy = cp === 0x327 ? -10 - mb[3] + 60 : (XH + SALTO) - mb[1];
  const an = sposta(m, -(mb[0] + mb[2]) / 2 - 150, dy);
  glifi.push({ nome: 'comb.' + s, cp, anelli: an, avanza: 0, comb: true }); perNome.set('comb.' + s, glifi.at(-1));
}

// le cifre in colonna (tnum): la stessa cifra, centrata in una larghezza
// uguale per tutte. La larghezza e' la piu' stretta che tiene ogni cifra con un
// margine pieno (SB) fra due cifre larghe affiancate: l'inchiostro piu' largo
// piu' SB. Con l'avanzamento piu' largo (inchiostro + 2·SB) le colonne strette
// come la 1 restavano isolate («1 2 8»). Per tabelle, orologi e contatori.
{
  const cifre = [...'0123456789'].map((c) => perNome.get('u.' + c)).filter(Boolean);
  const LARGA = Math.round(Math.max(...cifre.map((g) => { const b = bbox(g.anelli); return b[2] - b[0]; })) + SB);
  for (const g of cifre) {
    const b = bbox(g.anelli);
    const t = { nome: 'tnum.' + g.nome.slice(2), cp: null, anelli: sposta(g.anelli, (LARGA - (b[2] - b[0])) / 2 - b[0], 0), avanza: LARGA };
    glifi.push(t); perNome.set(t.nome, t);
  }
}

// ── i contorni nel verso giusto, i punti interi ────────────────────────────
for (const g of glifi) {
  g.punti = g.anelli.map((r, k) => {
    const prof = g.anelli.filter((o, j) => j !== k && dentro(r[0], o)).length;
    let s = r.map(([x, y]) => [Math.round(x), Math.round(y)]).filter((p, i, a) => i === 0 || p[0] !== a[i - 1][0] || p[1] !== a[i - 1][1]);
    if (s.length > 1 && s[0][0] === s.at(-1)[0] && s[0][1] === s.at(-1)[1]) s.pop();
    const orario = area(s) < 0;                      // y in su: area negativa = senso orario
    const vuoleOrario = prof % 2 === 0;              // fuori orario, buchi antiorario (TrueType)
    if (orario !== vuoleOrario) s.reverse();
    return s;
  }).filter((r) => r.length >= 3);
}

// ── le tabelle ─────────────────────────────────────────────────────────────
const B = (n) => Buffer.alloc(n);
const u16 = (v) => { const b = B(2); b.writeUInt16BE(v & 0xffff); return b; };
const i16 = (v) => { const b = B(2); b.writeInt16BE(v); return b; };
const u32 = (v) => { const b = B(4); b.writeUInt32BE(v >>> 0); return b; };
const cat = (...a) => Buffer.concat(a.flat(Infinity));
const ordine = glifi.map((g, i) => ({ g, i }));
const gid = (nome) => perNome.has(nome) ? glifi.indexOf(perNome.get(nome)) : -1;

// glyf + loca
const glyf = [], loca = [0];
let tutti = [Infinity, Infinity, -Infinity, -Infinity], maxP = 0, maxC = 0;
for (const g of glifi) {
  if (!g.punti.length) { loca.push(loca.at(-1)); g.bb = [0, 0, 0, 0]; continue; }
  const pts = g.punti.flat();
  const bb = [Math.min(...pts.map((p) => p[0])), Math.min(...pts.map((p) => p[1])), Math.max(...pts.map((p) => p[0])), Math.max(...pts.map((p) => p[1]))];
  g.bb = bb; tutti = [Math.min(tutti[0], bb[0]), Math.min(tutti[1], bb[1]), Math.max(tutti[2], bb[2]), Math.max(tutti[3], bb[3])];
  maxP = Math.max(maxP, pts.length); maxC = Math.max(maxC, g.punti.length);
  let fine = -1; const ends = g.punti.map((r) => (fine += r.length));
  const flags = B(pts.length).fill(0);           // tutti fuori curva, delta a 16 bit
  const xs = [], ys = []; let px = 0, py = 0;
  for (const [x, y] of pts) { xs.push(i16(x - px)); ys.push(i16(y - py)); px = x; py = y; }
  let corpo = cat(i16(g.punti.length), i16(bb[0]), i16(bb[1]), i16(bb[2]), i16(bb[3]), ends.map(u16), u16(0), flags, xs, ys);
  if (corpo.length % 4) corpo = cat(corpo, B(4 - corpo.length % 4));
  glyf.push(corpo); loca.push(loca.at(-1) + corpo.length);
}
const tGlyf = cat(glyf), tLoca = cat(loca.map(u32));
const tHmtx = cat(glifi.map((g) => [u16(g.avanza), i16(g.bb[0])]));
const nG = glifi.length;
const tMaxp = cat(u32(0x00010000), u16(nG), u16(maxP), u16(maxC), u16(0), u16(0), u16(2), u16(0), u16(0), u16(0), u16(0), u16(0), u16(0), u16(0), u16(0));
const WASC = Math.max(950, tutti[3]), DESC = Math.min(-350, tutti[1]);
const tHhea = cat(u32(0x00010000), i16(950), i16(-350), i16(0), u16(Math.max(...glifi.map((g) => g.avanza))), i16(Math.min(...glifi.map((g) => g.bb[0]))), i16(0), i16(Math.max(...glifi.map((g) => g.bb[2]))), i16(1), i16(0), i16(0), i16(0), i16(0), i16(0), i16(0), i16(0), u16(nG));
const DATA = BigInt(Math.floor((Date.parse('2026-12-10T00:00:00Z') - Date.parse('1904-01-01T00:00:00Z')) / 1000));
const ld = () => { const b = B(8); b.writeBigUInt64BE(DATA); return b; };
const tHead = cat(u32(0x00010000), u32(0x00010000), u32(0), u32(0x5F0F3CF5), u16(0b1011), u16(UPM), ld(), ld(), i16(tutti[0]), i16(tutti[1]), i16(tutti[2]), i16(tutti[3]), u16(0), u16(8), i16(2), i16(1), i16(0));
// cmap formato 4, un segmento per carattere
const mappati = glifi.map((g, i) => [g.cp, i]).filter(([cp]) => cp != null && cp <= 0xFFFF).sort((a, b) => a[0] - b[0]);
const seg = [...mappati.map(([cp, i]) => ({ s: cp, e: cp, d: (i - cp) & 0xffff })), { s: 0xFFFF, e: 0xFFFF, d: 1 }];
const sc2 = seg.length * 2, sr = 2 * 2 ** Math.floor(Math.log2(seg.length));
const f4 = cat(u16(4), u16(16 + seg.length * 8), u16(0), u16(sc2), u16(sr), u16(Math.log2(sr / 2)), u16(sc2 - sr), seg.map((x) => u16(x.e)), u16(0), seg.map((x) => u16(x.s)), seg.map((x) => u16(x.d)), seg.map(() => u16(0)));
const tCmap = cat(u16(0), u16(2), u16(0), u16(3), u32(20), u16(3), u16(1), u32(20), f4);
// name
const NOMI = { 0: '© 2026 Andrea Taliento. Scritto a mano per SocialBot.', 1: 'SocialBot Mano', 2: process.env.STILE || 'Regular', 3: 'SocialBotMano-' + (process.env.STILE || 'Regular') + ' 1.000', 4: 'SocialBot Mano ' + (process.env.STILE || 'Regular'), 5: 'Version 1.000', 6: 'SocialBotMano-' + (process.env.STILE || 'Regular') };
const recs = [], blob = []; let off = 0;
for (const [id, t] of Object.entries(NOMI)) { const b = Buffer.from(t, 'utf16le').swap16(); recs.push(cat(u16(3), u16(1), u16(0x409), u16(+id), u16(b.length), u16(off))); blob.push(b); off += b.length; }
const tName = cat(u16(0), u16(recs.length), u16(6 + recs.length * 12), recs, blob);
// OS/2 versione 4
const media = Math.round(glifi.filter((g) => g.avanza).reduce((t, g) => t + g.avanza, 0) / glifi.filter((g) => g.avanza).length);
const cps = mappati.map(([cp]) => cp);
const tOS2 = cat(u16(4), i16(media), u16(Number(process.env.PESO || 400)), u16(5), u16(0), i16(650), i16(600), i16(0), i16(75), i16(650), i16(600), i16(0), i16(350), i16(50), i16(250), i16(0),
  B(10), u32(0b111), u32(0), u32(0), u32(0), Buffer.from('SBOT'), u16(process.env.STILE === 'Bold' ? (0x20 | 0x80) : (0x40 | 0x80)), u16(Math.min(...cps)), u16(Math.min(0xFFFF, Math.max(...cps.filter((c) => c < 0xFFFF)))),
  i16(950), i16(-350), i16(0), u16(WASC), u16(-DESC), u32(1), u32(0), i16(XH), i16(CAP), u16(0), u16(0x20), u16(2));
const tPost = cat(u32(0x00030000), u32(0), i16(-120), i16(50), u32(0), u32(0), u32(0), u32(0), u32(0));

// GSUB: «liga» le doppie, «calt» la seconda versione dopo la stessa lettera
function coverage(ids) { const s = [...ids].sort((a, b) => a - b); return cat(u16(1), u16(s.length), s.map(u16)); }
const ligature = [];
const SENZA_LIG = new Set(['tt', 'cc', 'pp', 'ff']);   // si leggevano «#», «œ», «Þp» e «fP»
for (const g of glifi) if (g.nome.startsWith('lig.') && !SENZA_LIG.has(g.nome.slice(4))) { const [a, b] = [...g.nome.slice(4)]; if (gid('u.' + a) >= 0 && gid('u.' + b) >= 0) ligature.push({ a: gid('u.' + a), b: gid('u.' + b), lig: glifi.indexOf(g) }); }
const alternate = [];
for (const g of glifi) if (g.nome.startsWith('alt.')) { const c = g.nome.slice(4); if (gid('u.' + c) >= 0) alternate.push({ da: gid('u.' + c), a: glifi.indexOf(g) }); }
function tabellaLig() {
  const primi = [...new Set(ligature.map((l) => l.a))].sort((x, y) => x - y);
  const insiemi = primi.map((p) => { const ls = ligature.filter((l) => l.a === p); const ligs = ls.map((l) => cat(u16(l.lig), u16(2), u16(l.b))); let o = 2 + ls.length * 2; const offs = ligs.map((x) => { const v = o; o += x.length; return u16(v); }); return cat(u16(ls.length), offs, ligs); });
  const cov = coverage(primi);
  let o = 6 + primi.length * 2; const offIns = insiemi.map((x) => { const v = o; o += x.length; return u16(v); });
  const covOff = o;
  return cat(u16(1), u16(covOff), u16(primi.length), offIns, insiemi, cov);
}
function tabellaSingola() {
  const s = [...alternate].sort((x, y) => x.da - y.da);
  const cov = coverage(s.map((x) => x.da));
  return cat(u16(2), u16(6 + s.length * 2), u16(s.length), s.map((x) => u16(x.a)), cov);
}
function contestoPer(da) {   // formato 3: dietro [da], dentro [da] → lookup 2
  const c = coverage([da]);
  const testa = 2 + 2 + 2 + 2 + 2 + 2 + 2 + 4;
  return cat(u16(3), u16(1), u16(testa), u16(1), u16(testa + c.length), u16(0), u16(1), u16(0), u16(2), c, c);
}
function lookup(tipo, sub) { let o = 6 + sub.length * 2; const offs = sub.map((x) => { const v = o; o += x.length; return u16(v); }); return cat(u16(tipo), u16(0), u16(sub.length), offs, sub); }
function tabellaTnum() {
  const s = [...'0123456789'].map((c) => ({ da: gid('u.' + c), a: gid('tnum.' + c) })).filter((x) => x.da >= 0 && x.a >= 0).sort((x, y) => x.da - y.da);
  const cov = coverage(s.map((x) => x.da));
  return cat(u16(2), u16(6 + s.length * 2), u16(s.length), s.map((x) => u16(x.a)), cov);
}
const lookups = [lookup(4, [tabellaLig()]), lookup(6, alternate.map((x) => contestoPer(x.da))), lookup(1, [tabellaSingola()]), lookup(1, [tabellaTnum()])];
let lo = 2 + lookups.length * 2; const lookupList = cat(u16(lookups.length), lookups.map((x) => { const v = lo; lo += x.length; return u16(v); }), lookups);
const featCalt = cat(u16(0), u16(1), u16(1)), featLiga = cat(u16(0), u16(1), u16(0)), featTnum = cat(u16(0), u16(1), u16(3));
const featureList = cat(u16(3), Buffer.from('calt'), u16(20), Buffer.from('liga'), u16(20 + featCalt.length), Buffer.from('tnum'), u16(20 + featCalt.length + featLiga.length), featCalt, featLiga, featTnum);
const langSys = cat(u16(0), u16(0xFFFF), u16(3), u16(0), u16(1), u16(2));
const script = cat(u16(4), u16(0), langSys);
const scriptList = cat(u16(2), Buffer.from('DFLT'), u16(14), Buffer.from('latn'), u16(14 + script.length), script, script);
const tGSUB = cat(u32(0x00010000), u16(10), u16(10 + scriptList.length), u16(10 + scriptList.length + featureList.length), scriptList, featureList, lookupList);

// ── il file ────────────────────────────────────────────────────────────────
const somma = (b) => { const p = b.length % 4 ? cat(b, B(4 - b.length % 4)) : b; let s = 0; for (let i = 0; i < p.length; i += 4) s = (s + p.readUInt32BE(i)) >>> 0; return s; };
const TAB = { 'GSUB': tGSUB, 'OS/2': tOS2, 'cmap': tCmap, 'glyf': tGlyf, 'head': tHead, 'hhea': tHhea, 'hmtx': tHmtx, 'loca': tLoca, 'maxp': tMaxp, 'name': tName, 'post': tPost };
const tags = Object.keys(TAB).sort();
function sfnt() {
  const n = tags.length, es = 2 ** Math.floor(Math.log2(n));
  let o = 12 + n * 16; const dir = [], corpi = [];
  for (const t of tags) { const b = TAB[t]; dir.push(cat(Buffer.from(t), u32(somma(b)), u32(o), u32(b.length))); const p = b.length % 4 ? cat(b, B(4 - b.length % 4)) : b; corpi.push(p); o += p.length; }
  const tutto = cat(u32(0x00010000), u16(n), u16(es * 16), u16(Math.log2(es)), u16(n * 16 - es * 16), dir, corpi);
  const adj = (0xB1B0AFBA - somma(tutto)) >>> 0;
  const iHead = 12 + n * 16 + corpi.slice(0, tags.indexOf('head')).reduce((t, b) => t + b.length, 0);
  tutto.writeUInt32BE(adj, iHead + 8);
  return tutto;
}
function woff(ttf) {
  const n = tags.length; let o = 44 + n * 20; const dir = [], corpi = [];
  for (const t of tags) { const b = TAB[t]; const z = zlib.deflateSync(b, { level: 9 }); const usa = z.length < b.length ? z : b; dir.push(cat(Buffer.from(t), u32(o), u32(usa.length), u32(b.length), u32(somma(b)))); const p = usa.length % 4 ? cat(usa, B(4 - usa.length % 4)) : usa; corpi.push(p); o += p.length; }
  return cat(Buffer.from('wOFF'), u32(0x00010000), u32(o), u16(n), u16(0), u32(ttf.length), u16(1), u16(0), u32(0), u32(0), u32(0), u32(0), u32(0), dir, corpi);
}
const ttf = sfnt();
const FILE = process.env.FILE || 'SocialBotMano';
fs.writeFileSync(path.join(process.env.USCITA || QUI, FILE + '.woff'), woff(ttf));
// MISURE=file.json: le misure di ogni glifo, per le prove (test/unita/font-mano.test.mjs)
if (process.env.MISURE) fs.writeFileSync(process.env.MISURE, JSON.stringify(glifi.map((g) => ({ nome: g.nome, cp: g.cp, avanza: g.avanza, bb: g.bb, tratto: Math.round(tratto(g.punti)) }))));
console.log('glifi', nG, 'mappati', mappati.length, 'composte', composte, 'legature', ligature.length, 'seconde', alternate.length, 'ttf', ttf.length, 'bbox', tutti.join(','));
