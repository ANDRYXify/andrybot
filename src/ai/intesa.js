// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// «INTENDI IL MICROFONO?»
//
// Fra «lo so» e «non lo so» una persona ha una terza strada: chiedere. Qui si
// pesano le voci della conoscenza una contro l'altra e si decide fra tre cose:
// rispondere, chiedere quale, lasciar perdere.
//
// Si chiede solo se la cosa non e' stata nominata, o se le risposte possibili
// sono due. E dalla risposta si impara: la prossima volta che qualcuno la dice
// in quel modo il bot capisce subito. Un «no» pesa come un «si'», quindi quello
// che ha capito male lo corregge da solo.
//
// Quello che resta e' la frase ridotta all'osso (attinenza.js, `firma`) e di cosa
// parlava: mai chi l'ha scritta. Fra i canali passa solo un modo di dire che
// almeno tre hanno confermato, e solo per le cose che hanno tutti (il microfono,
// le cuffie): le risposte restano di chi le ha scritte.
import { attinenza, potrebbe, firma, argomentoDi, BASTA } from './attinenza.js';

const DUBBIO = 0.4;
const PARI = 0.08;                     // due voci piu' vicine di cosi' si equivalgono
export const ATTESA_MS = 2 * 60_000;   // dopo due minuti «si'» parla d'altro
const RIPOSO_MS = 10 * 60_000;         // capito male: con quella persona per un po' non richiede
export const CANALI_MIN = 3;

// Quanto ci si puo' fidare di un modo di dire gia' sentito (regola di Laplace:
// una conferma sola vale 2 su 3, una e una torna un dubbio). null: mai sentito.
export const fiducia = ({ si = 0, no = 0 } = {}) => (si + no ? (si + 1) / (si + no + 2) : null);

// Le voci dalla piu' probabile. `impara(chiave)` dice quanto si sa di questa
// frase per quella cosa.
export function ipotesi(testo, voci, { prima = [], impara = () => null } = {}) {
  return voci.map((voce) => {
    const { chiave } = argomentoDi(voce.domanda), sentito = impara(chiave);
    const forse = potrebbe(voce.domanda, testo, prima);
    let p = attinenza(voce.domanda, testo);
    // Chi la chiama per nome ha ragione comunque: un «no» detto una volta non
    // spegne la risposta a «che microfono usi?». Conta solo sui modi vaghi.
    if (sentito > BASTA) p = Math.max(p, sentito);
    else if (p < BASTA) p = sentito === null ? Math.max(p, forse ? DUBBIO : 0) : sentito === BASTA ? DUBBIO : 0;
    return { voce, p, forse: p < BASTA && p >= DUBBIO && (forse || sentito === BASTA) ? forse || 'vaga' : '', chiave };
  }).sort((a, b) => b.p - a.p);
}

// { fai: 'rispondi', voce } | { fai: 'chiedi', opzioni } | { fai: 'niente' }
export function decidi(lista) {
  const [a, b] = lista;
  if (!a || !(a.p > 0)) return { fai: 'niente' };
  if (a.p >= BASTA) {
    const pari = lista.filter((x) => x.p >= BASTA && a.p - x.p < PARI && x.voce.risposta !== a.voce.risposta && x.chiave !== a.chiave);
    return a.p < 1 && pari.length === 1 ? { fai: 'chiedi', opzioni: [a, pari[0]] } : { fai: 'rispondi', voce: a.voce, chiave: a.chiave };
  }
  const forse = lista.filter((x) => x.forse && x.p >= DUBBIO);
  const cose = [...new Map(forse.map((x) => [x.chiave, x])).values()];
  return cose.length === 1 || cose.length === 2 ? { fai: 'chiedi', opzioni: cose } : { fai: 'niente' };
}

const FRASI = {
  it: { una: ['Intendi {a}?', 'Dici {a}?', 'Cioè {a}?', 'Parli di questo: {a}?'], due: ['Intendi {a} o {b}?', 'Quale, {a} o {b}?', 'Dici {a} oppure {b}?'] },
  en: { una: ['You mean {a}?', 'As in {a}?', '{a}, you mean?'], due: ['{a} or {b}?', 'Which one, {a} or {b}?', 'You mean {a} or {b}?'] },
  es: { una: ['¿Te refieres a esto: {a}?', '¿Dices {a}?', '¿O sea, {a}?'], due: ['¿Cuál, {a} o {b}?', '¿Dices {a} o {b}?'] },
};
// A turno, non a caso: due domande di fila non sono mai uguali.
export function domanda(opzioni, lingua = 'it', giro = 0) {
  const f = (FRASI[lingua] || FRASI.it)[opzioni.length > 1 ? 'due' : 'una'];
  const [a, b] = opzioni.map((o) => argomentoDi(o.voce.domanda, lingua).detta);
  const t = f[giro % f.length].replace('{a}', () => a).replace('{b}', () => b || '');
  return t[0].toUpperCase() + t.slice(1);
}

const piana = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/@\S+/g, ' ').replace(/[^a-z0-9👍👎]+/gu, ' ').trim();
const SI = /^(?:s+i+|si si|esatto|esattamente|proprio|giusto|quell[oa]|certo|ovvio|ok|okay|yes|yep|yeah|yup|sure|right|exactly|that one|claro|eso|exacto|sip|👍)(?: |$)/u;
const NO = /^(?:n+o+|nah|nope|macche|non (?:quell[oa]|proprio)|not (?:that|really)|👎)(?: |$)/u;
const PRIMA = /^(?:(?:il|la|the|el) )?(?:prim[oa]|first|primer[oa]?|1)(?: |$)/, SECONDA = /^(?:(?:il|la|the|el) )?(?:second[oa]|second|segund[oa]|2)(?: |$)/;
const SPIEGA = /\b(?:intend\w+|dicevo|parlavo|volevo dire|i meant|i mean|meant|mean|me refer[ií]\w*|dec[ií]a)\b/i;

// Cosa ha voluto dire chi risponde: { voce } l'ha scelta, { no } ha detto che non e' quella, null parla d'altro.
export function leggiRisposta(testo, opzioni, tutte = []) {
  const t = piana(testo);
  if (!t) return null;
  // Di cosa parla, tolto il «no» in testa e il modo di spiegarsi: «no, intendevo le cuffie» → «le cuffie».
  const netto = String(testo).replace(/^\W*(\w+)/, (x, w) => (NO.test(piana(w)) ? '' : x)).replace(SPIEGA, ' ');
  const nominata = (voci) => {
    const [a] = voci.map((voce) => ({ voce, p: attinenza(voce.domanda, netto) })).sort((x, y) => y.p - x.p);
    return a && a.p >= BASTA ? a.voce : null;
  };
  if (NO.test(t)) { const altra = nominata(tutte); return altra && !opzioni.includes(altra) ? { voce: altra, no: true } : { no: true }; }
  if (opzioni.length > 1 && PRIMA.test(t)) return { voce: opzioni[0] };
  if (opzioni.length > 1 && SECONDA.test(t)) return { voce: opzioni[1] };
  const scelta = nominata(opzioni);
  if (scelta) return { voce: scelta };
  if (opzioni.length === 1 && SI.test(t)) return { voce: opzioni[0] };
  if (SPIEGA.test(t)) { const altra = nominata(tutte); if (altra) return { voce: altra, no: opzioni.length > 0 }; }
  return null;
}

// Le domande in sospeso, per canale e persona. `modi` e' dove si scrive quello
// che si impara (db.js, modiDiChiedere): qui dentro non c'e' database.
export class Intesa {
  constructor({ modi, orologio = Date.now } = {}) {
    this.modi = modi;
    this.ora = orologio;
    this._attese = new Map();   // canale|persona → { opzioni, firma, ts, detta }
    this._riposo = new Map();   // canale|persona → fino a quando non si richiede
    this._giro = 0;
  }

  _chi(channel, user) { return `${channel}|${String(user || '').toLowerCase()}`; }

  _attesa(channel, user) {
    const k = this._chi(channel, user), a = this._attese.get(k);
    if (a && this.ora() - a.ts > ATTESA_MS) { this._attese.delete(k); return null; }
    return a || null;
  }

  _aspetta(channel, user, attesa) {
    const k = this._chi(channel, user);
    this._attese.delete(k);
    this._attese.set(k, { ...attesa, ts: this.ora() });
    if (this._attese.size > 2000) this._attese.delete(this._attese.keys().next().value);
  }

  // Questa riga chiude una domanda del bot? Allora va ascoltata anche se non lo chiama.
  attende(channel, user, testo, tutte = []) {
    const a = this._attesa(channel, user), r = a && leggiRisposta(testo, a.opzioni, tutte);
    return !!r && (!a.detta || !!(r.no && r.voce));
  }

  // La risposta di chi era in sospeso: { voce } o { no } o null. Impara qui.
  chiude(channel, user, testo, tutte = []) {
    const k = this._chi(channel, user), a = this._attesa(channel, user);
    const r = a && leggiRisposta(testo, a.opzioni, tutte);
    if (!r || (a.detta && !(r.no && r.voce))) return null;
    this._attese.delete(k);
    if (a.firma) {
      if (r.voce) this.modi?.segna(channel, a.firma, argomentoDi(r.voce.domanda), true);
      if (r.no) for (const o of a.opzioni) this.modi?.segna(channel, a.firma, argomentoDi(o.domanda), false);
    }
    if (r.no && !r.voce) this._riposo.set(k, this.ora() + RIPOSO_MS);
    if (this._riposo.size > 2000) this._riposo.delete(this._riposo.keys().next().value);
    return r;
  }

  // Cosa farebbe, senza aprire niente: e' anche la prova dal pannello.
  valuta(channel, testo, voci, prima = []) {
    const f = firma(testo), sentiti = f ? this.modi?.leggi(channel, f) : null;
    return { ...decidi(ipotesi(testo, voci, { prima, impara: (chiave) => fiducia(sentiti?.get(chiave)) })), firma: f };
  }

  // Cosa fare di una domanda. `puoChiedere`: qualcuno sta parlando col bot.
  pesa(channel, user, testo, voci, { prima = [], puoChiedere = false, lingua = 'it' } = {}) {
    const d = this.valuta(channel, testo, voci, prima);
    if (d.fai === 'chiedi') {
      if (!puoChiedere || (this._riposo.get(this._chi(channel, user)) || 0) > this.ora()) return { fai: 'niente' };
      this._aspetta(channel, user, { opzioni: d.opzioni.map((o) => o.voce), firma: d.firma });   // «che modello e'?» non ha firma: vale per quel discorso
      return { fai: 'chiedi', testo: domanda(d.opzioni, lingua, this._giro++), opzioni: d.opzioni };
    }
    return d;
  }

  // Ha risposto, o non sapeva: se la persona corregge («no, intendevo le cuffie»)
  // si impara da li'.
  detto(channel, user, testo, voce = null) {
    if (user) this._aspetta(channel, user, { opzioni: voce ? [voce] : [], firma: firma(testo), detta: !!voce });
  }
}
