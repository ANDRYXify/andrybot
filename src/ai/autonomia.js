// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'AUTONOMIA SI DA', NON SI REGOLA (docs/AUTONOMIA.md, «I permessi»).
//
// C'era un cursore da 0 a 50%: una domanda a cui nessuno sa rispondere. Uno
// streamer non sa se vuole «il 12%», sa se si fida del bot per una certa cosa.
// Quindi il bot osserva, conta le volte in cui si sarebbe fatto avanti, e quando
// ne ha viste abbastanza chiede il permesso: una cosa alla volta.
//
// Quanto spesso usarlo, poi, lo impara dalle reazioni. Ogni area ha una fiducia
// da 0 a 1 che si sposta verso quello che succede dopo una sua riga (Rescorla e
// Wagner): ridono o gli rispondono e sale, lo ignorano e cala piano, gli dicono
// «zitto» e cala di colpo. La fiducia diventa la quota di chat di convenienza.js.
//
// Fra i canali viaggia solo la fiducia media, un numero per area: e' il punto di
// partenza di chi arriva. Fatti, nomi e permessi restano nel canale.
export const AREE = ['domande', 'saluti', 'discorsi', 'promemoria', 'battute'];
export const STATI = ['si', 'osserva', 'no'];
const AREA_DI = {
  sa: 'domande', nonsa: 'domande', domanda: 'domande', saluto: 'saluti', emozione: 'saluti',
  filo: 'discorsi', iniziativa: 'discorsi', hype: 'discorsi', rilancio: 'discorsi', promo: 'promemoria', battuta: 'battute',
};
export const areaDi = (tipo) => AREA_DI[tipo] || '';

const GIORNO = 86_400_000;
const FINESTRA_MS = 2 * 60_000;       // una reazione arriva entro due minuti
const ZITTO_MS = 30 * 60_000;         // «stai zitto» detto da chi comanda
const PAUSA_RICHIESTE = 7 * GIORNO;   // una richiesta alla settimana, al massimo
const RIMANDATA = 30 * GIORNO;        // «non ancora»: se ne riparla fra un mese
const CANALI_MIN = 3, PROVE_MIN = 20; // prima che un'esperienza valga per tutti

// Dalla fiducia alla quota di chat: 0 → 2%, 0,5 → 10%, 1 → 50%.
export const doseDa = (f) => 0.02 * 25 ** Math.min(1, Math.max(0, f));
export const fiduciaDa = (dose) => Math.min(1, Math.max(0, Math.log(Math.max(0.02, Number(dose) || 0) / 0.02) / Math.log(25)));

const ESITI = { piace: [1, 0.1], niente: [0.42, 0.05], zitto: [0, 0.35] };
export const impara = (f, esito) => { const [atteso, passo] = ESITI[esito]; return f + passo * (atteso - f); };

// I permessi di un canale. Chi aveva il cursore non si trova niente di cambiato:
// sopra lo zero erano tutti si', con gli interruttori che aveva spento; a zero
// aveva scelto lui il silenzio, e non gli si chiede niente.
export function permessiDi(settings) {
  const s = settings || {};
  if (s.permessi && typeof s.permessi === 'object') return Object.fromEntries(AREE.map((a) => [a, STATI.includes(s.permessi[a]) ? s.permessi[a] : 'osserva']));
  if (s.spontaneita === undefined) return Object.fromEntries(AREE.map((a) => [a, 'osserva']));
  const da = !(Number(s.spontaneita) > 0) ? () => false : (a) => ({
    domande: true, saluti: true, discorsi: s.proattivo !== false,
    promemoria: s.proattivo !== false && s.promoSocial !== false, battute: s.proattivo !== false && s.battuteAuto !== false,
  }[a]);
  return Object.fromEntries(AREE.map((a) => [a, da(a) ? 'si' : 'no']));
}
export const normPermessi = (p) => permessiDi({ permessi: p && typeof p === 'object' ? p : {} });

const RIDE = /(ah){2,}|(ja){2,}|(ha){2,}|\blo+l\b|\blmf?ao\b|\bx+d+\b|\bkekw\b|😂|🤣|😆/i;
const ZITTO = /\b(stai|sta|state) zitt[oa]|\bzitt[oa],? (bot|tu)\b|\bbot,? (basta|zitt[oa]|smettila|taci)|\b(basta|smettila|taci),? bot|\bshut up\b|\bstfu\b|\bc[aá]llate\b|\bcierra la boca\b/i;

const vuoto = () => ({ fiducia: {}, prove: {}, viste: {}, rimandate: {}, risposto: 0, zittoFino: 0, finta: 0, mossa: null });

export class Autonomia {
  constructor() { this._canali = new Map(); }

  _di(channel) {
    let c = this._canali.get(channel);
    if (!c) this._canali.set(channel, c = vuoto());
    return c;
  }

  // Quello che hanno imparato gli altri canali su quest'area, se sono abbastanza.
  comune(area) {
    const f = [...this._canali.values()].filter((c) => (c.prove[area] || 0) >= PROVE_MIN).map((c) => c.fiducia[area]);
    return f.length >= CANALI_MIN ? f.reduce((a, b) => a + b, 0) / f.length : 0.5;
  }

  fiducia(channel, area, settings) {
    const sua = this._di(channel).fiducia[area];
    if (Number.isFinite(sua)) return sua;
    const cursore = Number(settings?.spontaneita);
    return cursore > 0 ? fiduciaDa(cursore) : this.comune(area);
  }

  dose(channel, area, settings) { return doseDa(this.fiducia(channel, area, settings)); }

  zitto(channel, ora = Date.now()) { return ora < this._di(channel).zittoFino; }

  // Qui si sarebbe fatto avanti, ma non ha ancora il permesso.
  vede(channel, area, ora = Date.now()) {
    const c = this._di(channel), v = c.viste[area] ||= { n: 0, da: ora };
    v.n++;
    c.finta = ora;
  }
  viste(channel, area) { return this._di(channel).viste[area]?.n || 0; }
  ultimaFinta(channel) { return this._di(channel).finta; }

  // Ha parlato senza che lo chiamassero: da adesso si guarda come la prendono.
  detto(channel, area, settings, ora = Date.now()) {
    this.scade(channel, ora + FINESTRA_MS);
    if (area) this._di(channel).mossa = { area, ts: ora, da: this.fiducia(channel, area, settings) };
  }

  _segna(c, esito) {
    const { area, da } = c.mossa;
    c.fiducia[area] = impara(c.fiducia[area] ?? da, esito);
    c.prove[area] = (c.prove[area] || 0) + 1;
    c.mossa = null;
    return esito;
  }

  // Nessuno ha detto niente entro la finestra: e' una risposta anche quella.
  scade(channel, ora = Date.now()) {
    const c = this._di(channel);
    return c.mossa && ora - c.mossa.ts >= FINESTRA_MS ? this._segna(c, 'niente') : null;
  }

  // Una riga passa in chat. `aChi`: 'bot' se e' per lui, 'altri' se e' per un'altra
  // persona. Vale la prima reazione chiara.
  reazione(channel, { testo = '', aChi = '', comanda = false } = {}, ora = Date.now()) {
    this.scade(channel, ora);
    const c = this._di(channel);
    if (aChi === 'altri') return null;
    const zitto = ZITTO.test(testo) && (aChi === 'bot' || !!c.mossa || /\bbot\b/i.test(testo));
    if (zitto && comanda) c.zittoFino = ora + ZITTO_MS;
    if (!c.mossa) return null;
    if (zitto) return this._segna(c, 'zitto');
    return aChi === 'bot' || RIDE.test(testo) ? this._segna(c, 'piace') : null;
  }

  // La prossima cosa da chiedere allo streamer, o null. Dieci occasioni in una
  // settimana, o venticinque in tre giorni: abbastanza da avere qualcosa da dire.
  daChiedere(channel, settings, ora = Date.now()) {
    const c = this._di(channel), permessi = permessiDi(settings);
    if (c.risposto && ora - c.risposto < PAUSA_RICHIESTE) return null;
    for (const area of AREE) {
      const v = c.viste[area];
      if (permessi[area] !== 'osserva' || !v || ora - (c.rimandate[area] || -Infinity) < RIMANDATA) continue;
      const giorni = (ora - v.da) / GIORNO;
      if ((v.n >= 10 && giorni >= 7) || (v.n >= 25 && giorni >= 3)) return { area, volte: v.n, giorni: Math.floor(giorni) };
    }
    return null;
  }

  // 'si' | 'no' | 'dopo' → i permessi nuovi da salvare. «Dopo» ricomincia a contare.
  risponde(channel, settings, area, risposta, ora = Date.now()) {
    const permessi = permessiDi(settings);
    if (!AREE.includes(area) || !['si', 'no', 'dopo'].includes(risposta)) return null;
    const c = this._di(channel);
    c.risposto = ora;
    delete c.viste[area];
    if (risposta === 'dopo') c.rimandate[area] = ora; else delete c.rimandate[area];
    return { ...permessi, [area]: risposta === 'dopo' ? 'osserva' : risposta };
  }

  // «Un po' meno», «un po' di piu'»: lo streamer corregge senza numeri.
  ritocca(channel, area, verso, settings) {
    if (!AREE.includes(area)) return;
    this._di(channel).fiducia[area] = Math.min(1, Math.max(0, this.fiducia(channel, area, settings) + (verso > 0 ? 0.15 : -0.15)));
  }

  // Quello che resta su disco: numeri e istanti, nessuna riga e nessun nome.
  memoria(channel) { const { mossa, zittoFino, finta, ...resta } = this._di(channel); return resta; }

  ricorda(channel, d) {
    const c = vuoto(), num = (o, a, max) => (Number.isFinite(o?.[a]) && o[a] >= 0 && o[a] <= max ? o[a] : undefined);
    for (const a of AREE) {
      const f = num(d?.fiducia, a, 1), p = num(d?.prove, a, 1e9), r = num(d?.rimandate, a, 1e15), v = d?.viste?.[a];
      if (f !== undefined) c.fiducia[a] = f;
      if (p !== undefined) c.prove[a] = p;
      if (r !== undefined) c.rimandate[a] = r;
      if (Number.isInteger(v?.n) && v.n > 0 && Number(v.da) > 0) c.viste[a] = { n: v.n, da: Number(v.da) };
    }
    c.risposto = Number(d?.risposto) || 0;
    this._canali.set(channel, c);
  }

  scorda(channel) { this._canali.delete(channel); }
}
