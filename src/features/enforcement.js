// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
//
// CHI ESEGUE. E non è chi decide.
//
// Fino a ieri il pezzo che giudicava chiamava anche Twitch: guardava un account,
// si convinceva, e bannava lì, nella stessa riga. Sembra comodo e costa quattro
// cose che si scoprono tutte insieme il giorno che servono:
//
//   · NON SI PUÒ PROVARE A VUOTO. Per vedere se una taratura è giusta bisogna
//     toccare persone vere. Il collaudo è la diretta di qualcuno.
//   · NON SI PUÒ DISFARE. Le azioni non sono oggetti da qualche parte: sono
//     chiamate già partite. Non c'è niente da riaprire.
//   · NON C'È UN VERO REGISTRO. Resta scritto «bannato», non cosa si è chiesto a
//     Twitch e cosa ha risposto. Il giorno che qualcuno contesta, non si sa.
//   · UN'AZIONE FALLITA SPARISCE. Finisce in una riga di log e nessuno la
//     riprende. Proprio durante un attacco, che è quando conta.
//
// Qui invece chi decide produce un VERDETTO — un oggetto, con dentro il perché —
// e questo modulo lo esegue. Sono due mestieri diversi e adesso stanno in due
// posti diversi.
//
// Il modello per esteso: docs/PIATTAFORMA.md.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { makeLog } from '../logger.js';
import { config } from '../config.js';

const log = makeLog('enforce');
const norm = (s) => String(s || '').toLowerCase().trim();

// Le azioni, dalla più leggera alla più pesante. `niente` e `osserva` non
// arrivano nemmeno in coda: sono decisioni di non fare, e vanno solo scritte.
export const AZIONI = {
  NIENTE: 'niente',
  OSSERVA: 'osserva',
  CANCELLA: 'cancella',      // togliere un messaggio
  LIMITA: 'limita',          // trattenere: il messaggio non passa, la persona resta
  TIMEOUT: 'timeout',
  BAN: 'ban',
  BLOCCA: 'blocca',          // l'unica che toglie il follow
};

// Quanto è urgente, non quanto è grave. Un messaggio di spam va tolto ADESSO,
// mentre lo si guarda; la pulizia di mille follow finti può aspettare tre
// minuti senza che nessuno se ne accorga. Con una coda sola e mille blocchi
// davanti, una cancellazione arriverebbe a cose fatte.
const URGENZA = { cancella: 0, limita: 0, timeout: 1, ban: 2, blocca: 3 };

const AL_SEC = 6;                       // il tetto è di Twitch, non nostro
const PAUSA_429_MS = 5000;
const TENTATIVI = 3;
const DOPPIONE_MS = 30_000;             // stessa azione sulla stessa persona: una volta
const FALLITI_MAX = 500;

let seq = 0;
const nuovoId = () => Date.now().toString(36) + '-' + (seq++).toString(36);

// Un verdetto è una decisione scritta, non una chiamata. Ci sta dentro il
// perché, così il registro e la dashboard non devono ricostruirlo dopo.
// LA PIATTAFORMA DELLA PERSONA (docs/SCUDO.md, «Su Kick»). Un nome su Twitch e
// lo stesso nome su Kick sono due persone, e anche i numeri degli id si
// ripetono fra le due. Un verdetto di Kick porta `piattaforma: 'kick'`; senza,
// e' di Twitch, come tutto quello scritto prima che Kick ci fosse.
export const suKick = (v) => v?.piattaforma === 'kick';

export function verdetto({ canale, login, userId, azione, motivi = [], punti = 0, confidenza = 1, origine = '', incidente = '', durata = 0, messaggio = '', aVuoto = false, piattaforma = '' }) {
  return {
    id: nuovoId(), ts: Date.now(),
    canale: norm(canale), login: norm(login), userId: String(userId || ''),
    ...(piattaforma === 'kick' ? { piattaforma: 'kick' } : {}),
    azione, motivi: [].concat(motivi).filter(Boolean),
    punti: Number(punti) || 0, confidenza: Number(confidenza) || 0,
    origine, incidente, durata: Number(durata) || 0, messaggio: String(messaggio || ''),
    aVuoto: !!aVuoto,
  };
}

export const daFare = (v) => !!v && v.azione !== AZIONI.NIENTE && v.azione !== AZIONI.OSSERVA;

export class Esecutore {
  // `annota(canale, riga)` è dove finisce il registro: l'esecutore non sa
  // niente dello scudo, gli passa quello che ha fatto e chi lo tiene se lo
  // tiene. Così i due moduli non si conoscono.
  constructor({ helix, kick, annota } = {}) {
    this.helix = helix;
    // Chi modera su Kick, con la stessa forma di helix (kick/api.js,
    // moderatoreKick). Un verdetto di Kick va solo a lui.
    this.kick = kick;
    this.annota = typeof annota === 'function' ? annota : () => {};
    this._coda = [];
    this._inCoda = new Map();          // 'canale|login|azione' → ts (doppioni)
    this._gira = false;
    this._pausaFino = 0;
    this._falliti = [];
    // DECISI e CHIESTI sono due momenti diversi: il primo è quando lo scudo ha
    // deciso, il secondo quando la coda ci è arrivata. Fra i due c'è il rate
    // limit di Twitch, che può essere minuti. Chi guarda deve poter distinguere
    // «non l'ha visto» da «non ha ancora fatto in tempo».
    this._conti = { decisi: 0, chiesti: 0, fatti: 0, falliti: 0, aVuoto: 0, doppioni: 0 };
    // Gli stessi conti, canale per canale: quello che vede uno streamer e' il
    // suo, e il totale di tutti resta a chi guarda la macchina.
    this._contiPer = new Map();
    this._fermo = null;
    this._sveglia = null;
    // L'EPOCA DI OGNI CANALE. Cancellare l'account la fa avanzare: una chiamata
    // a Twitch partita prima torna con l'epoca vecchia, e non scrive niente.
    this._epoche = new Map();
    esecutori.add(this);
  }

  _epoca(canale) { return this._epoche.get(norm(canale)) || 0; }

  // DIMENTICARE UN CANALE (la cancellazione dell'account, features/cancella.js).
  // Quello che era in fila non si fa, le azioni in sospeso vanno via dal disco
  // (portano nomi e motivi), i conti si azzerano, e quello che e' gia' partito
  // torna a vuoto. Ritorna quante voci ha tolto.
  dimentica(canale) {
    const ch = norm(canale);
    if (!ch) return 0;
    this._epoche.set(ch, this._epoca(ch) + 1);
    const via = this._coda.filter((x) => norm(x.v.canale) === ch);
    this._coda = this._coda.filter((x) => norm(x.v.canale) !== ch);
    for (const voce of via) voce.risolvi({ ok: false, motivo: CANCELLATO });
    const prima = this._falliti.length;
    this._falliti = this._falliti.filter((f) => norm(f.canale) !== ch);
    for (const k of [...this._inCoda.keys()]) if (norm(k.split('|')[0]) === ch) this._inCoda.delete(k);
    this._contiPer.delete(ch);
    const tolte = via.length + (prima - this._falliti.length);
    if (prima !== this._falliti.length) this.salvaFalliti().catch(() => {});
    return tolte;
  }

  _conta(canale, chiave) {
    this._conti[chiave]++;
    const ch = norm(canale);
    if (!ch) return;
    if (!this._contiPer.has(ch)) this._contiPer.set(ch, { decisi: 0, chiesti: 0, fatti: 0, falliti: 0, aVuoto: 0, doppioni: 0 });
    this._contiPer.get(ch)[chiave]++;
  }

  // Due numeri diversi, due nomi diversi. `inSospeso` è quanto c'è ancora da
  // riprendere; `falliti` è quante volte in tutto una chiamata è andata male.
  // Chiamarli tutti e due «falliti» non è ambiguo: è che uno dei due sparisce, e
  // chi legge la console vede il numero sbagliato senza accorgersene.
  //
  // Con un canale, tutto e' di quel canale: la fila, le sospese e i conti. Chi
  // guarda il suo scudo non deve vedere nomi, motivi o numeri di un altro.
  stato(canale = null) {
    if (canale == null) return { inCoda: this._coda.length, inSospeso: this._falliti.length, ...this._conti };
    const ch = norm(canale);
    return {
      inCoda: this._coda.filter((x) => norm(x.v.canale) === ch).length,
      inSospeso: this._falliti.filter((f) => norm(f.canale) === ch).length,
      ...(this._contiPer.get(ch) || { decisi: 0, chiesti: 0, fatti: 0, falliti: 0, aVuoto: 0, doppioni: 0 }),
    };
  }

  fallitiInSospeso({ limite = 100, canale = null } = {}) {
    const ch = canale == null ? null : norm(canale);
    const tutti = ch == null ? this._falliti : this._falliti.filter((f) => norm(f.canale) === ch);
    return tutti.slice(-limite).reverse();
  }

  // Esegue un verdetto e ASPETTA il suo esito. La coda resta una sola — stesso
  // ritmo, stessa deduplica, stesso registro — ma chi ha bisogno di sapere
  // com'è andata può attendere il proprio pezzo invece che tutta la fila.
  esegui(v) {
    if (!daFare(v)) { this.annota(v?.canale, rigaDi(v, { ok: true, motivo: 'nessuna azione' })); return Promise.resolve({ ok: true, saltato: true }); }
    // Togliere un messaggio riguarda quel messaggio, non la persona: tre
    // messaggi dello stesso bot in mezzo minuto sono tre cose da togliere.
    const chiave = `${v.canale}|${suKick(v) ? 'kick:' : ''}${v.login || v.userId}|${v.azione}${v.azione === AZIONI.CANCELLA && v.messaggio ? '|' + v.messaggio : ''}`;
    const visto = this._inCoda.get(chiave);
    if (visto && Date.now() - visto < DOPPIONE_MS) {
      // IDEMPOTENZA. Lo stesso evento consegnato due volte da Twitch, o due
      // rilevatori che si accorgono della stessa cosa, non devono produrre due
      // ban. Si conta e si lascia perdere.
      this._conta(v.canale, 'doppioni');
      return Promise.resolve({ ok: true, doppione: true });
    }
    this._inCoda.set(chiave, Date.now());
    this._conta(v.canale, 'decisi');
    return new Promise((risolvi) => {
      this._coda.push({ v, risolvi, tentativi: 0, epoca: this._epoca(v.canale) });
      this._coda.sort((a, b) => (URGENZA[a.v.azione] ?? 9) - (URGENZA[b.v.azione] ?? 9) || a.v.ts - b.v.ts);
      this._svuota().catch((e) => log.error('coda:', e?.message || e));
    });
  }

  // Tanti verdetti insieme (l'ondata). Non si attende: sono minuti.
  accoda(elenco = []) {
    let presi = 0;
    for (const v of elenco) { if (daFare(v)) { presi++; this.esegui(v).catch(() => {}); } }
    return presi;
  }

  async _svuota() {
    if (this._gira) return;
    this._gira = true;
    try {
      while (this._coda.length && !this._fermo) {
        const attesa = this._pausaFino - Date.now();
        if (attesa > 0) { await this._dormi(attesa); continue; }
        const voce = this._coda.shift();
        const esito = await this._fai(voce);
        // «Rimandato» vuol dire che la voce è tornata in fila per un rientro:
        // non è un esito, e chi aspetta deve continuare ad aspettare. Prima qui
        // si restituiva una promessa che non si risolveva mai, e ad aspettare
        // restava tutta la coda — cioè il rientro sul rate limit spegneva
        // l'esecutore invece di rallentarlo.
        if (!esito?.rimandato) voce.risolvi(esito);
        if (!this._fermo) await this._dormi(Math.round(1000 / AL_SEC));
      }
    } finally {
      this._gira = false;
      if (this._fermo) this._congedaTutti(this._coda.splice(0));
    }
  }

  // Il ritmo dorme su un orologio che si puo' svegliare: chi ferma l'esecutore
  // non deve aspettare la fine di un rientro di minuti, e nessun orologio resta
  // acceso a tenere vivo un processo che ha finito.
  _dormi(ms) {
    return new Promise((r) => {
      const t = setTimeout(() => { this._sveglia = null; r(); }, Math.max(0, ms));
      this._sveglia = () => { clearTimeout(t); this._sveglia = null; r(); };
    });
  }

  // FERMARSI SENZA LASCIARE NIENTE A META'. Chi si spegne (un riavvio, la fine
  // di una prova) non abbandona la fila: chi aspettava un esito lo riceve
  // («fermato prima di farla») invece di restare appeso; il ritmo che dormiva
  // si sveglia; e quello che era in fila diventa un'azione in sospeso, scritta
  // su disco come le fallite, che al ritorno si riprende dal pannello. Un
  // riavvio durante un attacco non si porta via i ban ancora da fare.
  // Un verdetto che arriva dopo entra in fila e ne esce allo stesso modo: la
  // fila ha una sola uscita, la fine di _svuota, e da fermi passa da li'.
  // Il simulatore ferma con `conserva: false`: i suoi verdetti sono un gioco,
  // non un debito con Twitch.
  async ferma({ conserva = true } = {}) {
    if (!this._fermo) this._fermo = { conserva };
    esecutori.delete(this);
    this._sveglia?.();
    this._congedaTutti(this._coda.splice(0));
    await this._lettura;
    if (this._fermo.conserva) await this._scrittura;
  }

  _congedaTutti(voci) {
    const esito = { ok: false, motivo: FERMATA };
    if (!voci.length) return esito;
    if (this._fermo.conserva) {
      for (const { v, tentativi } of voci) {
        this._falliti.push({ ...v, motivo: FERMATA, tentativi, quando: Date.now() });
        this.annota(v.canale, rigaDi(v, esito, 'in-attesa'));
      }
      if (this._falliti.length > FALLITI_MAX) this._falliti.splice(0, this._falliti.length - FALLITI_MAX);
      this.salvaFalliti().catch(() => {});
    }
    for (const voce of voci) voce.risolvi(esito);
    return esito;
  }

  async _fai(voce) {
    const { v } = voce;
    this._conta(v.canale, 'chiesti');

    // A VUOTO: si calcola tutto, si scrive tutto, non si tocca nessuno. È il
    // modo di tarare le soglie senza che il collaudo sia la diretta di
    // qualcuno.
    if (v.aVuoto) {
      this._conta(v.canale, 'aVuoto');
      this.annota(v.canale, rigaDi(v, { ok: true, motivo: 'a vuoto: non eseguito' }, 'a-vuoto'));
      return { ok: true, aVuoto: true };
    }

    const r = await this._chiama(v);
    // l'account e' stato cancellato mentre Twitch rispondeva: niente da scrivere
    if (voce.epoca !== this._epoca(v.canale)) return { ok: false, motivo: CANCELLATO };
    if (r?.ok) {
      this._conta(v.canale, 'fatti');
      this.annota(v.canale, rigaDi(v, r));
      return r;
    }

    // Un 429 non è un fallimento: è «più piano». Si rientra e si riprova.
    if (r?.motivo === 'errore Twitch' || r?.motivo === 'errore Kick' || r?.motivo === 'troppe richieste') {
      voce.tentativi++;
      if (voce.tentativi < TENTATIVI) {
        this._pausaFino = Date.now() + PAUSA_429_MS * voce.tentativi;   // rientro che cresce
        this._coda.unshift(voce);
        return { rimandato: true };
      }
    }

    // NIENTE SI PERDE IN SILENZIO. Un'azione che non è riuscita resta scritta e
    // si può riprendere: è durante un attacco che una chiamata cade, ed è
    // durante un attacco che serve.
    this._conta(v.canale, 'falliti');
    this._falliti.push({ ...v, motivo: r?.motivo || 'sconosciuto', tentativi: voce.tentativi + 1, quando: Date.now() });
    if (this._falliti.length > FALLITI_MAX) this._falliti.splice(0, this._falliti.length - FALLITI_MAX);
    this.annota(v.canale, rigaDi(v, r || { ok: false, motivo: 'nessuna risposta' }));
    this.salvaFalliti().catch(() => {});
    return r || { ok: false };
  }

  // L'unico punto che tocca le piattaforme. Tutto il resto di questo file non
  // sa nemmeno che esistano. La leva la sceglie la PIATTAFORMA DEL VERDETTO, mai
  // il canale: un canale su Twitch con Kick collegato riceve persone da tutte e
  // due, e un id di Kick dato a helix colpirebbe un'altra persona su Twitch.
  async _chiama(v) {
    const kick = suKick(v);
    const h = kick ? this.kick : this.helix;
    try {
      // Kick non blocca e non toglie il follow (docs.kick.com: solo bando,
      // pausa e messaggi). Il «blocca» li' e' un ban, scritto come tale.
      if (kick && v.azione === AZIONI.BLOCCA) {
        const b = await h?.timeoutUser?.(v.canale, v.userId, 0, motivoCorto(v));
        return b?.ok ? { ...b, ripiego: 'ban, Kick non toglie il follow' } : (b || { ok: false, motivo: 'non disponibile' });
      }
      switch (v.azione) {
        case AZIONI.CANCELLA:
        case AZIONI.LIMITA:
          if (!v.messaggio) return { ok: false, motivo: 'manca l\'id del messaggio' };
          // Quello che Twitch ha risposto, non quello che si sperava: una
          // cancellazione rifiutata scritta come fatta e' un messaggio che
          // resta in chat mentre il registro dice che non c'e' piu'.
          return (await h?.deleteMessage?.(v.canale, v.messaggio)) || { ok: false, motivo: 'non disponibile' };
        case AZIONI.TIMEOUT:
          return (await h?.timeoutUser?.(v.canale, v.userId, v.durata || 600, motivoCorto(v))) || { ok: false, motivo: 'non disponibile' };
        case AZIONI.BAN:
          return (await h?.timeoutUser?.(v.canale, v.userId, 0, motivoCorto(v))) || { ok: false, motivo: 'non disponibile' };
        case AZIONI.BLOCCA: {
          const r = await h?.bloccaUtente?.(v.canale, v.userId, motivoCorto(v));
          if (r?.ok) return r;
          // Il blocco è l'unica azione che toglie il follow. Se non si può —
          // manca il permesso, o Twitch dice di no — si ripiega sul ban, che
          // almeno impedisce di scrivere. Meglio metà difesa che nessuna.
          const b = await h?.timeoutUser?.(v.canale, v.userId, 0, motivoCorto(v));
          return b?.ok ? { ...b, ripiego: 'ban' } : (r || { ok: false, motivo: 'non disponibile' });
        }
        default:
          return { ok: false, motivo: 'azione sconosciuta: ' + v.azione };
      }
    } catch (e) {
      return { ok: false, motivo: String(e?.message || e).slice(0, 120) };
    }
  }

  // Riprende quello che era caduto. Torna quanti ne ha rimessi in fila.
  riprovaFalliti(canale = '') {
    const ch = norm(canale);
    const tenuti = [], ripresi = [];
    for (const f of this._falliti) (!ch || f.canale === ch ? ripresi : tenuti).push(f);
    this._falliti = tenuti;
    for (const f of ripresi) {
      this._inCoda.delete(`${f.canale}|${suKick(f) ? 'kick:' : ''}${f.login || f.userId}|${f.azione}`);
      this.esegui({ ...f, id: nuovoId(), ts: Date.now() }).catch(() => {});
    }
    this.salvaFalliti().catch(() => {});
    return ripresi.length;
  }

  // ── La coda dei falliti sopravvive al riavvio ────────────────────────────
  // Un'azione che non è riuscita è un debito, non una finestra di trenta
  // secondi: se il processo muore mentre Twitch è giù, al ritorno il debito
  // deve essere ancora lì.
  // I salvataggi si mettono in fila. Due scritture ravvicinate sullo stesso file
  // finiscono in ordine di completamento, non di partenza: l'ultima a partire
  // può essere sovrascritta da una più vecchia, e allora un debito già scritto
  // sparisce. E la fila parte dopo la lettura dell'avvio: una scrittura che la
  // precedesse riscriverebbe il file senza le righe di prima.
  salvaFalliti() {
    this._scrittura = (this._scrittura || Promise.resolve()).then(() => this._lettura).then(
      () => writeFile(FILE(), JSON.stringify({ v: 1, righe: this._falliti }))
        .catch((e) => log.warn('coda dei falliti non salvata:', e?.message || e)),
    );
    return this._scrittura;
  }

  // Quello che si legge si AGGIUNGE a quello che c'e': un'azione caduta nei
  // primi istanti, prima che il file sia letto, non sparisce sotto la lista
  // vecchia. E chi ferma l'esecutore aspetta la lettura, cosi' quello che
  // scrive contiene tutte e due.
  // `esiste(canale)`: le righe di un canale che non c'e' piu' (cancellato
  // prima che la cancellazione sapesse di questo file) non si riprendono e
  // alla prossima scrittura spariscono dal disco.
  caricaFalliti({ esiste = null } = {}) {
    this._lettura = (async () => {
      try {
        const j = JSON.parse(await readFile(FILE(), 'utf8'));
        const letti = (j?.righe || []).filter((f) => f && f.canale && f.azione
          && !this._epoca(f.canale) && (!esiste || esiste(norm(f.canale))));
        if (letti.length < (j?.righe || []).length) this.salvaFalliti().catch(() => {});
        this._falliti = [...letti, ...this._falliti].slice(-FALLITI_MAX);
        if (letti.length) log.info(`coda dei falliti: ${letti.length} azioni ancora in sospeso`);
      } catch (e) { /* prima volta: nessun file */ }
    })();
    return this._lettura;
  }
}

const FILE = () => join(config.dataDir, 'azioni-fallite.json');
export const FERMATA = 'il bot si è fermato prima di farla';
export const CANCELLATO = 'l\'account è stato cancellato';

// Tutti gli esecutori vivi: la cancellazione di un account non sa quale scudo
// stia lavorando per quel canale, e li avvisa tutti.
const esecutori = new Set();
export function dimenticaCanale(canale) {
  let n = 0;
  for (const e of esecutori) n += e.dimentica(canale);
  return n;
}
// quante azioni di un canale aspettano ancora, in fila o in sospeso (per chi
// controlla una cancellazione)
export function sospeseDi(canale) {
  const ch = norm(canale);
  let n = 0;
  for (const e of esecutori) {
    n += e._falliti.filter((f) => norm(f.canale) === ch).length;
    n += e._coda.filter((x) => norm(x.v.canale) === ch).length;
  }
  return n;
}
const motivoCorto = (v) => (v.motivi.join(', ') || v.origine || 'scudo').slice(0, 200);

// La riga del registro. Ci sta quello che si è CHIESTO e quello che è tornato,
// non solo l'esito: il giorno che qualcuno contesta un ban, «bannato» non
// risponde a niente.
function rigaDi(v, r, esito) {
  return {
    login: v?.login || '', userId: v?.userId || '',
    ...(suKick(v) ? { piattaforma: 'kick' } : {}),
    azione: v?.azione || 'niente',
    motivo: (v?.motivi || []).join(', ') || v?.origine || '',
    esito: esito || (r?.ok ? 'fatto' : 'fallito'),
    verdetto: v?.id || '', punti: v?.punti || 0, incidente: v?.incidente || '',
    risposta: r?.ok ? (r.ripiego ? 'ok (ripiego: ' + r.ripiego + ')' : 'ok') : String(r?.motivo || '').slice(0, 120),
  };
}
