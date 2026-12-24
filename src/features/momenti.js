// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I MOMENTI: quando ha senso che il bot parli senza essere chiamato.
//
// Prima decideva un dado su un timer: ogni tre minuti una moneta, e se usciva
// testa diceva una cosa. Cioe' parlava «a caso» per costruzione: l'occasione non
// c'entrava con la chat. Una persona che sta in chat non fa cosi'. Parla quando
// c'e' un motivo: qualcuno ha chiesto una cosa e nessuno gli risponde; la chat
// si e' fermata dopo un momento vivo; e' esplosa per qualcosa; oppure il discorso
// scorre e ogni tanto ci mette una parola sua. Qui si RICONOSCONO quei momenti,
// guardando solo cosa e' successo in chat — niente dadi. Chi decide se e cosa
// dire e' spontanea.js; chi lo dice e' il bot.
//
// Tutto in memoria e per canale: le ultime righe, le domande rimaste aperte,
// l'episodio di silenzio gia' rilanciato, l'ultima esplosione.
import { gravita, PAUSA_BASE } from '../ai/momento-serio.js';
import { riguarda } from './tolto.js';

const RIGHE_MAX = 80;
export const DOMANDA_ATTESA_MS = 75_000;    // una domanda e' «lasciata sola» dopo 75 secondi senza nessun altro
export const DOMANDA_SCADE_MS = 4 * 60_000; // dopo, e' acqua passata
export const SILENZIO_MS = 4 * 60_000;      // la chat e' «ferma» dopo quattro minuti senza una riga
export const VIVA_FINESTRA_MS = 15 * 60_000; // ...ma prima era viva: nei quindici minuti prima
export const VIVA_RIGHE = 4;                //   almeno quattro righe
export const VIVA_PERSONE = 3;              //   di almeno tre persone diverse
export const HYPE_FINESTRA_MS = 30_000;     // l'esplosione si misura su mezzo minuto
export const HYPE_RIGHE = 8;                //   almeno otto righe
export const HYPE_PERSONE = 4;              //   di almeno quattro persone
export const HYPE_RAPPORTO = 3;             //   e tre volte il ritmo dei cinque minuti prima
export const HYPE_RIPOSO_MS = 15 * 60_000;  //   una riga sull'onda al piu' ogni quarto d'ora
export const STREAMER_PARLA_MS = 45_000;    // se lo streamer ha scritto da poco, si lascia a lui
export const FLUSSO_RITMO_MIN = 1;          // il discorso «scorre» da un messaggio al minuto in su
export const FLUSSO_ULTIMA_MS = 90_000;     // ...e l'ultima riga non e' vecchia
// E CHE CI SIA UNA CONVERSAZIONE, NON UNA RIGA. «Il discorso scorre» era l'unico
// dei quattro momenti a non essere un momento: gli altri tre sono fatti — uno e'
// rimasto senza risposta, la chat e' esplosa, la chat si e' fermata dopo essere
// stata viva — mentre questo diceva solo che la chat non e' morta. Cioe' era il
// vecchio dado rivestito: ogni tanto di' qualcosa.
//
// Una persona non si mette a commentare perche' qualcuno ha scritto una riga. Si
// aggiunge a un discorso: due righe dette alla stanza, da due persone diverse,
// negli ultimi due minuti. Con una riga sola non c'e' niente a cui aggiungersi,
// e la parola in piu' e' una parola in mezzo.
export const CONVERSA_FINESTRA_MS = 2 * 60_000;
export const CONVERSA_RIGHE = 2;
export const CONVERSA_PERSONE = 2;

const norm = (s) => String(s || '').toLowerCase().trim();

// PER LA STANZA, O PER UNA PERSONA?
//
// La regola piu' importante di tutto il modulo, e per un po' e' esistita solo a
// meta': la conosceva chi cerca le domande lasciate sole, non chi decide su cosa
// dire la propria. Il risultato si e' visto in chat — il bot si e' agganciato a
// una riga che era una risposta a un altro, con dentro una @, e ci ha commentato
// sopra. Non e' una frase sbagliata: e' entrare in mezzo a un discorso fra due
// persone e dire la propria sull'ultima cosa sentita. Chiunque farebbe quella
// figura.
//
// Una riga e' per la stanza quando non e' di nessuno in particolare: non e' un
// comando, non chiama qualcuno per nome, non e' una risposta appesa a un altro
// messaggio (Twitch lo dichiara nei suoi tag), e ha abbastanza dentro da dire
// qualcosa. Tutto il resto e' roba di due, e non ci si intromette.
export function perLaStanza(riga) {
  // Si accetta una riga o il suo testo, ma DICHIARANDOLO: con un `riga || {}` la
  // stringa vuota diventava un oggetto senza testo, e da li' in poi si giudicava
  // «[object Object]» — che non e' un comando, non ha una @, e passava.
  const r = (riga && typeof riga === 'object') ? riga : { testo: riga };
  const t = String(r.testo ?? '').trim();
  if (!t) return false;
  if (t.startsWith('!') || t.startsWith('/')) return false;
  if (t.includes('@')) return false;
  if (String(r.rispostaA || '')) return false;
  return true;
}

// E DENTRO C'E' QUALCOSA DA DIRE? E' un'altra domanda, e per un po' le ho tenute
// insieme: la lunghezza non c'entra niente con «a chi e' rivolta». «bravo!» e'
// detto a tutti — e' per la stanza — ma non offre niente su cui dire la propria.
// Servono tutte e due, e separate: chi vuole sapere di chi e' una riga chiede la
// prima, chi ci si vuole agganciare chiede questa.
const testoDi = (r) => String((r && typeof r === 'object') ? (r.testo ?? '') : (r ?? '')).trim();
export const daDire = (r) => perLaStanza(r) && testoDi(r).length >= 8;

const eDomanda = (r) => daDire(r) && /\?\s*$/.test(testoDi(r));

export class Momenti {
  constructor() { this._canali = new Map(); }

  _stato(login) {
    const l = norm(login);
    let st = this._canali.get(l);
    if (!st) { st = { righe: [], domande: new Map(), rilanciatoA: 0, ultimoHype: 0, grave: 0 }; this._canali.set(l, st); }
    return st;
  }

  // Ogni riga che passa in chat, comprese quelle del bot (dalBot) e dello
  // streamer (isSelf): senza le sue non si saprebbe se una domanda ha avuto risposta.
  osserva(login, { ts, user, display, testo, isSelf = false, dalBot = false, id = '', rispostaA = '' } = {}) {
    const st = this._stato(login);
    const riga = { ts: Number(ts) || Date.now(), user: norm(user), display: display || user || '', testo: String(testo || ''), isSelf: !!isSelf, dalBot: !!dalBot, id: String(id || ''), rispostaA: String(rispostaA || '') };
    st.righe.push(riga);
    if (!riga.dalBot && gravita(riga.testo) === 'grave') st.grave = riga.ts;
    while (st.righe.length > RIGHE_MAX) st.righe.shift();

    // Una riga di QUALCUN ALTRO chiude le domande aperte: o le ha risposte, o il
    // discorso e' andato avanti e non tocca a noi tornare indietro.
    for (const [k, d] of st.domande) if (d.user !== riga.user) st.domande.delete(k);
    if (!riga.isSelf && !riga.dalBot && eDomanda(riga)) {
      st.domande.set(riga.id || String(riga.ts), { ts: riga.ts, user: riga.user, display: riga.display, testo: riga.testo, id: riga.id });
    }
  }

  // Quello che e' stato tolto dalla chat non si riprende: ne' come aggancio, ne'
  // come domanda rimasta senza risposta.
  togli(login, t) {
    const st = this._canali.get(norm(login));
    if (!st) return;
    const via = (r) => !r.dalBot && riguarda(t, { mid: r.id, chi: r.user });
    st.righe = st.righe.filter((r) => !via(r));
    for (const [k, d] of st.domande) if (via(d)) st.domande.delete(k);
  }

  // I momenti buoni ADESSO, in ordine di importanza. `saQualcosa(testo)` dice se
  // il bot ha davvero una risposta per una domanda: senza, la domanda non e' un
  // momento — rispondere «non lo so» a chi non ti ha chiesto niente e' peggio.
  vedi(login, { ora = Date.now(), live = false, saQualcosa = () => false, pausaMin = PAUSA_BASE } = {}) {
    const st = this._stato(login);
    const out = [];
    const righe = st.righe;
    const ultima = righe[righe.length - 1];
    const ultimaVoce = [...righe].reverse().find((r) => !r.dalBot);
    // LA RIGA A CUI CI SI PUO' AGGANCIARE. La sceglie chi la chat ce l'ha in
    // mano, non chi scrive la frase: e' l'ultima riga che parlava ALLA STANZA.
    // Senza, non c'e' niente su cui dire la propria — e i momenti che vivono di
    // aggancio non nascono nemmeno.
    const aggancio = [...righe].reverse().find((r) => !r.dalBot && !r.isSelf && daDire(r)) || null;
    // Parla di se' e non si capisce come sta: ci si va piano, niente battute.
    const cauto = !!aggancio && gravita(aggancio.testo) !== 'leggero';

    // se lo streamer ha appena scritto, la chat e' sua: si lascia a lui
    const streamerAdesso = [...righe].reverse().find((r) => r.isSelf);
    const inMano = streamerAdesso && ora - streamerAdesso.ts < STREAMER_PARLA_MS;

    // 1) una domanda lasciata sola, che sappiamo. Proporla non la chiude: se chi
    //    decide la rimanda (pavimento), al giro dopo e' ancora li'. La chiude la
    //    riga di qualcun altro — compresa la risposta del bot — oppure la scadenza.
    for (const [k, d] of st.domande) {
      if (ora - d.ts > DOMANDA_SCADE_MS) { st.domande.delete(k); continue; }
      if (ora - d.ts < DOMANDA_ATTESA_MS) continue;
      if (inMano) continue;
      if (!saQualcosa(d.testo)) { st.domande.delete(k); continue; }
      out.push({ tipo: 'domanda', dati: { ...d }, spunto: `${d.display || d.user} ha chiesto una cosa e da piu' di un minuto nessuno gli risponde` });
      break;   // una alla volta
    }

    // Un momento serio: a chi aspetta una risposta si risponde, il resto tace.
    if (this.serio(login, { ora, pausaMin })) return out;

    // 2) la chat e' esplosa
    const recenti = righe.filter((r) => !r.dalBot && ora - r.ts <= HYPE_FINESTRA_MS);
    const persone = new Set(recenti.map((r) => r.user)).size;
    if (recenti.length >= HYPE_RIGHE && persone >= HYPE_PERSONE && ora - st.ultimoHype > HYPE_RIPOSO_MS && !inMano) {
      const prima = righe.filter((r) => !r.dalBot && ora - r.ts > HYPE_FINESTRA_MS && ora - r.ts <= 5 * 60_000 + HYPE_FINESTRA_MS);
      const ritmoPrima = prima.length / 10;   // per mezzo minuto, sui cinque minuti prima
      if (recenti.length >= ritmoPrima * HYPE_RAPPORTO && aggancio) {
        out.push({ tipo: 'hype', dati: { righe: recenti.length, persone }, aggancio, spunto: `la chat e' esplosa adesso: ${recenti.length} messaggi in mezzo minuto da ${persone} persone diverse` });
      }
    }

    // 3) silenzio dopo un momento vivo (solo in diretta: a canale spento il silenzio e' normale)
    if (live && ultimaVoce && ora - ultimaVoce.ts >= SILENZIO_MS && st.rilanciatoA !== ultimaVoce.ts && !inMano) {
      const vive = righe.filter((r) => !r.dalBot && !r.isSelf && ultimaVoce.ts - r.ts <= VIVA_FINESTRA_MS);
      const gente = new Set(vive.map((r) => r.user)).size;
      // di cosa si parlava: solo quello che era per la stanza. Rilanciare su un
      // discorso privato fra due e' lo stesso sbaglio, fatto in ritardo.
      const diCosa = vive.filter(perLaStanza);
      if (vive.length >= VIVA_RIGHE && gente >= VIVA_PERSONE && diCosa.length) {
        const minuti = Math.round((ora - ultimaVoce.ts) / 60_000);
        out.push({ tipo: 'rilancio', dati: { minuti, ultime: diCosa.slice(-3).map((r) => r.testo) }, aggancio: [...diCosa].reverse().find(daDire) || null, spunto: `la chat si e' fermata da ${minuti} minuti dopo un momento vivo: rilancia con una domanda leggera legata a quello di cui si parlava, senza salutare` });
      }
    }

    // 4) il discorso scorre: ogni tanto una parola sua
    // 4) il discorso scorre: ogni tanto una parola sua — ma solo se il discorso
    //    e' della stanza. Se le ultime righe sono due che se le dicono fra loro,
    //    non c'e' nessun discorso a cui aggiungersi, e si sta zitti.
    const ultimoMinuto = righe.filter((r) => !r.dalBot && ora - r.ts <= 60_000).length;
    const agganciFreschi = aggancio && ora - aggancio.ts <= FLUSSO_ULTIMA_MS;
    const discorso = righe.filter((r) => !r.dalBot && !r.isSelf && ora - r.ts <= CONVERSA_FINESTRA_MS && perLaStanza(r));
    const conversano = discorso.length >= CONVERSA_RIGHE && new Set(discorso.map((r) => r.user)).size >= CONVERSA_PERSONE;
    if (ultimoMinuto >= FLUSSO_RITMO_MIN && ultimaVoce && ora - ultimaVoce.ts <= FLUSSO_ULTIMA_MS && !inMano && !(ultima && ultima.dalBot) && agganciFreschi && conversano) {
      out.push({ tipo: 'flusso', cauto, dati: { ritmo: ultimoMinuto }, aggancio, spunto: '' });
    }
    return out;
  }

  // Qualcuno ha detto una cosa grave da meno di `pausaMin` minuti?
  serio(login, { ora = Date.now(), pausaMin = PAUSA_BASE } = {}) {
    const { grave } = this._stato(login);
    return grave > 0 && ora - grave < pausaMin * 60_000;
  }

  // Un momento e' stato usato: quel che va ricordato per non ripetersi.
  segna(login, tipo, ora = Date.now()) {
    const st = this._stato(login);
    if (tipo === 'hype') st.ultimoHype = ora;
    if (tipo === 'rilancio') {
      const ultimaVoce = [...st.righe].reverse().find((r) => !r.dalBot);
      st.rilanciatoA = ultimaVoce ? ultimaVoce.ts : ora;
    }
  }

  // il ritmo della chat adesso (righe al minuto, le sue escluse): serve all'attesa umana
  ritmo(login, ora = Date.now()) {
    return this._stato(login).righe.filter((r) => !r.dalBot && ora - r.ts <= 60_000).length;
  }
}
