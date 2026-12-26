// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'ARGINE — un limite di frequenza per TUTTA la superficie, in un posto solo.
//
// Prima ce n'era esattamente uno, sull'API esterna. Login, OAuth, passkey,
// caricamenti, ogni /api/streamer/*: niente. Su un prodotto multi-inquilino a
// pagamento è insieme una porta all'abuso e una voce di costo — ogni file
// caricato passa da compressione, cioè processore e disco.
//
// Perché QUI e non su ogni rotta: sparso per endpoint è così che si finisce con
// uno coperto e duecento no. Un solo classificatore, davanti a tutto: una rotta
// nuova nasce già protetta invece di doversi ricordare di proteggerla.
//
// L'identità è la SESSIONE quando c'è, l'indirizzo solo come ripiego: dietro
// una rete mobile mezza città condivide un indirizzo, e punire l'indirizzo
// punirebbe loro. Chi è entrato risponde di sé.
//
// Cosa NON si limita mai, e perché:
//   · /health           — il controllo di salute di Docker e i monitor esterni;
//   · /stripe/webhook   — scartarne uno significa perdere un pagamento (ed è già
//                         protetto dalla firma);
//   · gli SSE           — un overlay resta collegato per ore: è UNA richiesta,
//                         non un flusso, e non deve mai essere respinto;
//   · i file statici    — costano niente e li serve il proxy.

// Finestra fissa: per ogni chiave si contano le richieste nella finestra
// corrente. Semplice, prevedibile, senza dipendenze. L'orologio si può
// iniettare, così il comportamento nel tempo si può provare davvero.
import { eIngressoEsterno } from './vetrina.js';

export function creaArgine({ finestraMs = 60_000, max = 60, ora = () => Date.now(), tetto = 20_000 } = {}) {
  const conti = new Map();
  return {
    get dimensione() { return conti.size; },
    permetti(chiave) {
      const t = ora();
      let r = conti.get(chiave);
      if (!r || t >= r.fine) {
        // Tetto alla memoria: sotto un flood da mille indirizzi diversi la mappa
        // non deve diventare essa stessa il problema. Si svuota di ciò che è
        // scaduto, e solo se non basta si arrende (lasciando passare).
        if (!r && conti.size >= tetto) { for (const [k, v] of conti) if (t >= v.fine) conti.delete(k); }
        if (!r && conti.size >= tetto) return { ok: true, restano: -1, fraMs: 0, pieno: true };
        r = { n: 0, fine: t + finestraMs };
        conti.set(chiave, r);
      }
      r.n++;
      const ok = r.n <= max;
      return { ok, restano: Math.max(0, max - r.n), fraMs: ok ? 0 : r.fine - t };
    },
    dimentica(chiave) { conti.delete(chiave); },
    svuota() { conti.clear(); },
    // Pulizia periodica: toglie le finestre finite.
    pulisci() { const t = ora(); for (const [k, v] of conti) if (t >= v.fine) conti.delete(k); },
  };
}

// Le classi di richiesta, dalla più cara alla più economica. I numeri sono per
// minuto e per identità, e sono LARGHI: devono fermare l'abuso, non l'uso.
// Un tenere-premuto su un cursore che salva, o uno studio dell'overlay usato di
// gusto, non deve mai incontrarli.
export const CLASSI = {
  autenticazione: { max: 20, finestraMs: 60_000 },
  caricamento: { max: 20, finestraMs: 60_000 },
  scrittura: { max: 180, finestraMs: 60_000 },
  lettura: { max: 600, finestraMs: 60_000 },
  // TEMPO REALE: il rilevatore della webcam manda gli effetti a ~12 al secondo,
  // cioè 720 al minuto. Con il limite della scrittura si sarebbero spenti gli
  // effetti da gesti a tutti — un argine che rompe il prodotto è un difetto,
  // non una difesa. Queste rotte sono già protette dalla chiave dell'overlay:
  // qui serve solo un tetto perché una pagina impazzita non fonda il server.
  // Stessa cosa per i giochi che mandano il loro stato: il tetto giusto lo sa
  // chi conosce il ritmo del gioco (gsi.js, 400 al minuto per canale), e
  // questo deve stargli sopra. Sotto, deciderebbe lui, alla cieca: la scrittura
  // ne lascia 180 per indirizzo, e dallo stesso indirizzo bussa anche la tastiera.
  tempoReale: { max: 1800, finestraMs: 60_000 },
};

const RE_AUTENTICAZIONE = /^\/(accedi|auth|sblocca|api\/passkey|api\/cambia-canale|mod)(\/|$|\?)/;
// I webhook delle piattaforme non si limitano: scartarne uno significa perdere
// un messaggio in chat o un evento, e sono gia' protetti dalla loro firma.
// L'elenco non e' qui: e' lo STESSO che il cancello usa per lasciarli passare
// senza sessione (vetrina.js). Quando erano due elenchi non erano d'accordo, e
// Kick riceveva 404 dal cancello mentre qui era gia' esente.
const RE_FLUSSO = /\/stream$/;
const RE_CARICAMENTO = /^\/api\/(streamer\/(effetti|font|sfondi)|alert\/media)|\/media(\/|$)/;
const RE_TEMPO_REALE = /^\/api\/(tracking|gsi|cam|studio\/regia|tavoletta|tavolo)\//;

// A che classe appartiene questa richiesta? null = non si limita.
export function classifica(metodo, percorso, multipart = false) {
  const m = String(metodo || 'GET').toUpperCase();
  const p = String(percorso || '/');
  if (eIngressoEsterno(p) || RE_FLUSSO.test(p)) return null;
  if (RE_TEMPO_REALE.test(p)) return 'tempoReale';
  if (RE_AUTENTICAZIONE.test(p)) return 'autenticazione';
  if (!p.startsWith('/api/')) return null;                 // pagine e statici: li serve il proxy
  if (m === 'GET' || m === 'HEAD') return 'lettura';
  // "Caricamento" è chi porta davvero su un file: il tipo multipart lo dice con
  // certezza, il percorso è solo un ripiego — e vale solo per i metodi che un
  // file lo mandano. Cancellare o pubblicare un effetto NON è un caricamento:
  // metterlo in quella classe faceva sbattere contro il muro chi ne ripuliva
  // trenta.
  if (multipart) return 'caricamento';
  if ((m === 'POST' || m === 'PUT') && RE_CARICAMENTO.test(p)) return 'caricamento';
  return 'scrittura';
}

// Il middleware. `chiaveDi(req)` deve dare l'identità (login di sessione, o
// indirizzo come ripiego).
export function montaArgine(app, { chiaveDi, classi = CLASSI, suRifiuto } = {}) {
  const argini = {};
  for (const [nome, cfg] of Object.entries(classi)) argini[nome] = creaArgine(cfg);
  const pulizia = setInterval(() => { for (const a of Object.values(argini)) a.pulisci(); }, 120_000);
  pulizia.unref();

  app.use((req, res, next) => {
    const multipart = String(req.headers['content-type'] || '').startsWith('multipart/');
    const classe = classifica(req.method, req.path, multipart);
    if (!classe) return next();
    const esito = argini[classe].permetti(classe + '|' + chiaveDi(req));
    if (esito.ok) return next();
    const secondi = Math.max(1, Math.ceil(esito.fraMs / 1000));
    suRifiuto?.(classe, req);
    res.set('Retry-After', String(secondi));
    return res.status(429).json({ errore: 'troppe richieste, riprova fra ' + secondi + ' secondi' });
  });

  return { argini, fermati: () => clearInterval(pulizia) };
}
