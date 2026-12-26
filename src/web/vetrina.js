// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Chi passa senza sessione: le rotte aperte e il guscio delle pagine pubbliche.
//
// Il sito è un labirinto: senza sessione il server risponde 404 a tutto, tranne
// alle poche pagine che devono essere visibili (la vetrina, privacy e termini,
// l'ingresso dei moderatori, l'overlay per la diretta) e alle rotte che si
// proteggono da sole (una chiave, una firma, uno `state` monouso). Una pagina
// però non è un file solo: si porta dietro i suoi script, i suoi fogli di
// stile, i suoi caratteri. Se anche uno solo di quelli resta chiuso, la pagina
// si apre e non funziona — e nessun errore lo dice, perché il 404 è la risposta
// giusta per tutto il resto.
//
// La decisione sta tutta qui, in una funzione pura (`aperto`), invece che in una
// catena di `||` dentro un middleware: così si può metterla alla prova un caso
// per volta, senza tirare su mezzo server.
//
// Finora l'elenco di quei file era scritto a mano. Ha già fallito due volte, e
// per costruzione non poteva fare altro: chi divide un file in due, o rinomina
// uno script, non ha nessun motivo per ricordarsi di un elenco che sta in un
// altro file, mille righe più in là. L'ultima volta erano /tema.js, /splash.js
// e /cookie.js: la home restava sotto il velo di caricamento per sempre, perché
// lo script che lo toglie non arrivava.
//
// Qui l'elenco non si scrive: si RICAVA. Chi serve una pagina senza sessione la
// dichiara nel punto stesso in cui la serve — `guscio.pagina('index.html')` —
// e da lì si segue quello che la pagina chiede: gli `src` e gli `href`
// dell'HTML, gli `url()` dei CSS, i percorsi scritti negli script (il service
// worker precarica il suo guscio così, e l'overlay tracking carica i suoi
// moduli a mano). Ricorsivamente, finché non si aggiunge più niente.
//
// Due limiti voluti:
//  · le CARTELLE pubbliche per intero (icone e librerie vendorizzate) non si
//    esplorano: sono già aperte, e human.js pesa megabyte;
//  · dagli script NON si seguono le pagine .html. Una pagina è una rotta con un
//    suo controllo d'accesso, e la decide chi la serve: /voce.html è nominata
//    dalla dashboard ma resta dietro il login, dove deve stare.
import { readFileSync, statSync } from 'node:fs';
import { join, extname, normalize } from 'node:path';

// Cartelle statiche aperte per intero: niente di segreto e servono a tutti
// (le icone anche ai crawler e al manifest, le librerie agli overlay).
export const CARTELLE = ['/icons/', '/vendor/'];

// GLI INGRESSI CHE ARRIVANO DA FUORI: nessuna sessione, e nessun limite di
// traffico. Sono i webhook delle piattaforme e le sonde: chi bussa non ha e non
// puo' avere un cookie, e si autentica con la propria firma o la propria chiave.
//
// Stanno qui, in un posto solo, perche' due elenchi diversi dicevano la stessa
// cosa e non erano d'accordo: l'argine sapeva gia' che /kick/webhook e' un
// webhook di piattaforma («scartarne uno significa perdere un messaggio»), il
// cancello no — e rispondeva 404 a Kick. Collegare l'account riusciva, e poi
// non arrivava niente: nessun messaggio, nessun follow, nessun evento.
//
// Una voce che finisce con `/` copre tutto quello che sta sotto.
export const INGRESSI_ESTERNI = [
  '/health',              // la sonda di Caddy e di Docker
  '/stripe/webhook',      // Stripe: firma verificata
  '/kick/webhook',        // Kick: firma RSA verificata prima di guardare il corpo
  '/tg/',                 // Telegram: il segreto sta nel percorso
  '/api/ext/',            // ingresso esterno dello streamer: chiave API del canale
  '/dona/',               // Ko-fi (token confrontato con l'impronta, 200 subito) e il modulo della pagina link (il pagamento lo conferma Stripe)
  '/instagram/scollega',  // Meta: qualcuno ha tolto l'app dal suo Instagram (richiesta firmata con la chiave dell'app)
  '/instagram/cancella',  // Meta: qualcuno chiede di cancellare i suoi dati (stessa firma)
];

export function eIngressoEsterno(via) {
  const p = String(via || '');
  return INGRESSI_ESTERNI.some((x) => (x.endsWith('/') ? p.startsWith(x) : p === x));
}

// Rotte aperte senza sessione. Non sono file: sono ingressi che si proteggono
// da soli (una firma, una chiave, uno `state` monouso) o che devono essere
// leggibili da chiunque. I file delle pagine NON stanno qui: li ricava il
// guscio da chi le serve.
const ROTTE = new Set([
  '/', '/entra',                              // la vetrina e il pass monouso dal sito madre
  '/en', '/es', '/en/', '/es/',               // la vetrina in inglese e in spagnolo (con la barra finale rimanda a quella senza)
  '/sblocca',                                 // rientro con passkey
  '/mod', '/auth/mod', '/auth/callback',      // invito e login dei moderatori delegati
  '/accedi/kick', '/auth/kick', '/auth/kick/callback',   // entrare con Kick: la sessione nasce qui
  '/accedi/youtube', '/auth/youtube', '/auth/youtube/callback',   // e con YouTube, allo stesso modo
  '/accedi/discord',                          // e con Discord soltanto, per chi un canale non ce l'ha
  '/robots.txt', '/sitemap.xml', '/llms.txt', // SEO: i motori devono poterli leggere
  '/llm.txt', '/ai.txt', '/ads.txt', '/humans.txt', // gli altri file in cima al sito (docs/SEO.md, file-pubblici.js)
  '/.well-known/tdmrep.json',                 // W3C TDMRep: niente addestramento, detto alle macchine
  '/.well-known/security.txt',                // RFC 9116: dove scrivere se trovi un buco
  '/accedi',                                  // abbonamenti self-service (login con Twitch)
  '/abbonamento/ritorno',                     // il ritorno dal Checkout: la sessione si rilegge da Stripe
  '/posta/conferma',                          // il clic sulla mail di conferma dell'indirizzo
  '/settimana/conferma',                      // il link della mail che chiede se la settimana va bene
  '/spotify/callback', '/tiktok/callback',    // ritorni OAuth: si proteggono con lo `state`
  '/tgapp', '/api/tgapp/auth',                // Telegram Mini App: initData firmato dal bot token
  '/api/tgapp/oidc/start', '/telegram/oidc/callback',
  '/discord/oidc/callback',                   // il ritorno da Discord: lo protegge lo `state` monouso, e chi si collega una sessione non ce l'ha
  '/api/me',                                  // senza sessione risponde soltanto "nessun utente"
  '/guide', '/manuale', '/novita',            // guide, manuali e novità: contenuto pubblico, indicizzabile
  '/en/guides', '/es/guias', '/en/manual', '/es/manual',   // le stesse guide e gli stessi manuali in inglese e in spagnolo
  '/en/news', '/es/novedades',                // e le novità in inglese e in spagnolo
  '/api/novita',                              // le stesse novità, in forma di dati, per chi le legge da fuori
  '/api/streamer-verify',                     // API JSON della link-page (proxy verso Vercel)
  '/instagram/cancellazione',                 // dove Meta manda chi ha chiesto la cancellazione: dice com'e' andata
]);

// Famiglie di rotte aperte, ognuna con la propria protezione.
const PREFISSI = [
  '/api/abbonamento/',   // piani, checkout, portale: autenticazione propria
  '/overlay/', '/o/',    // overlay della diretta (chiave ?key=) e link "belli"
  '/tracking/',          // overlay tracking in OBS: stessa chiave del canale
  '/api/tracking/',      // gesti e voce dell'overlay tracking (chiave overlay)
  '/guide/',             // le singole guide
  '/manuale/',           // i singoli manuali
  '/en/guides/', '/es/guias/', '/en/manual/', '/es/manual/',   // e le loro traduzioni
  '/u/',                 // link-page pubblica dello streamer, servita dal DB
  '/dona/',              // donazioni: il webhook di Ko-fi (protetto dal token) e il modulo della pagina link
  '/assets/',            // bundle JS/CSS della link-page (proxy verso Vercel)
  '/api/passkey/login/', // sblocco con passkey: serve prima di avere una sessione
  '/api/aiuto-accesso',  // chi non riesce a entrare chiede aiuto, e usa il link di sblocco: non e' dentro per definizione (rotte-aiuto-accesso.js)
  '/api/contatti',       // il modulo della pagina contatti: ci scrive chiunque, con la prova di lavoro e i tetti (rotte-contatti.js)
  '/api/miei-dati',      // i dati di uno spettatore: chi e' lo dice solo la sessione messa dal ritorno di Twitch o Kick (rotte-miei-dati.js)
  '/miei-dati/',         // l'accesso dello spettatore ai suoi dati, con Twitch (nessun permesso) o con Kick
  '/api/ingresso/',      // la porta d'ingresso e il secondo fattore: chi bussa non e' ancora dentro, e ogni chiamata ha la sua guardia (rotte-ingresso.js)
  '/collega/',           // la porta d'ingresso al Discord di uno streamer: ci arriva chi NON e' di casa
  '/api/discord/collega/',   // e l'indirizzo dove mandarlo, che lo decide il server
  '/pubblici/',          // l'immagine della settimana mentre Instagram la scarica: nome casuale da 128 bit, cancellata appena pubblicata
  '/api/console/',       // la tastiera fisica di CONSOLify: un cookie non ce l'ha, e la guarda la chiave del canale
  '/icona/',             // le icone dei tasti, che la stessa tastiera va a prendere: nomi casuali a schema fisso
  '/api/gsi/',           // il gioco che manda il suo stato: lo guarda la chiave dei giochi
  '/telegram/',          // la porta del gruppo Telegram, anche con la prova aperta dentro Telegram: ci arriva chi NON e' di casa
  '/api/tg-scudo/',      // le chiamate della prova: chi sei lo dice solo la firma di Telegram
  '/api/tg-porta/',      // la prova sulla porta, nel browser: chi sei lo dice solo il codice che il server ha dato alla pagina
  '/cam/',               // l'invito a diventare fotocamera della regia: un token monouso da dieci minuti
  '/tavoletta/', '/api/tavoletta/',   // il tablet che disegna sull'editor grafico: come sopra, un invito o la sua chiave (rotte-tavoletta.js)
  '/app/', '/api/app/',  // l'app per il computer: ogni rotta chiede la sessione, il gettone dell'app o un codice monouso (rotte-app.js)
  '/api/cam/',           // i segnali delle fotocamere: chi sei lo dice la chiave del dispositivo, o un invito, o la sessione
];

const RIF_HTML = /(?:src|href)\s*=\s*["']([^"']+)["']/g;
const RIF_CSS = /url\(\s*['"]?([^'")\s]+)/g;
// Negli script anche i moduli vicini: `from './studio-riquadro.js'`.
const RIF_TESTO = /['"`]((?:\.{1,2})?\/[A-Za-z0-9_@.\/-]+\.[A-Za-z0-9]{2,5})['"`]/g;

// Come si leggono i riferimenti, per tipo di file. Quello che non è qui dentro
// (immagini, caratteri, wasm) è una foglia: si serve, non si esplora.
const LETTORI = {
  '.html': RIF_HTML,
  '.css': RIF_CSS,
  '.js': RIF_TESTO,
  '.mjs': RIF_TESTO,
  '.json': RIF_TESTO,
  '.webmanifest': RIF_TESTO,
};

export function creaGuscio(publicDir) {
  const pubblici = new Set();
  const esplorati = new Set();
  const porte = [];

  // Un riferimento diventa un file pubblico solo se punta al nostro dominio E se
  // quel file esiste davvero. Così le rotte (/entra, /privacy, /guide/...), le
  // ancore e i domini altrui cadono da soli, senza elenchi. I riferimenti
  // relativi si risolvono da dove sta la pagina, come fa il browser: index.html
  // chiede "app.js" e sta in cima, quindi è /app.js.
  const risolvi = (rif, da) => {
    const grezzo = String(rif).trim();
    if (!grezzo || grezzo.startsWith('#') || grezzo.startsWith('//')) return null;
    if (/^[a-z][a-z0-9+.-]*:/i.test(grezzo)) return null;    // http:, data:, mailto:
    let via;
    try { via = new URL(grezzo, 'http://guscio' + da).pathname; } catch { return null; }
    const dentro = normalize(join(publicDir, via));
    if (!dentro.startsWith(publicDir + '/')) return null;   // niente ../ fuori dal recinto
    try { if (!statSync(dentro).isFile()) return null; } catch { return null; }
    return { via, file: dentro };
  };

  const esplora = (via, file) => {
    if (esplorati.has(file)) return;
    esplorati.add(file);
    const lettore = LETTORI[extname(via).toLowerCase()];
    if (!lettore) return;
    const daScript = lettore === RIF_TESTO;
    let testo;
    try { testo = readFileSync(file, 'utf8'); } catch { return; }
    for (const m of testo.matchAll(lettore)) {
      const rif = m[1];
      // dagli script non si seguono le pagine: le pagine le dichiara chi le serve
      if (daScript && rif.split('?')[0].endsWith('.html')) continue;
      const t = risolvi(rif, via);
      if (!t) continue;
      if (CARTELLE.some((c) => t.via.startsWith(c))) continue;   // già aperte, e grosse
      pubblici.add(t.via);
      esplora(t.via, t.file);
    }
  };

  return {
    // «Questa pagina la servo senza sessione»: la dichiara chi la serve, e in
    // cambio riceve il percorso del file da mandare. Una riga sola, nel punto
    // in cui l'informazione è vera.
    // LA PAGINA DICHIARA ANCHE L'INDIRIZZO A CUI RISPONDE.
    //
    // Dichiarare il file non basta, e la differenza e' costata una pagina
    // viva: «sostieni.html» era dichiarata, ma la pagina si serve a
    // «/sostieni», e QUELL'indirizzo non risultava aperto. Il cancello lo
    // lasciava passare solo a chi aveva gia' una sessione — cioe' a chi e'
    // dentro, che e' esattamente il contrario di chi deve poter donare. Da
    // fuori: 404. Ed era un 404 che non somigliava a un difetto di permessi.
    //
    // Percio' le due cose si dichiarano insieme, in una riga sola: il file e
    // gli indirizzi a cui quel file risponde. Cosi' non si puo' piu' aprire
    // una porta e lasciare chiuso il corridoio.
    pagina(nome, ...rotte) {
      const file = join(publicDir, nome);
      pubblici.add('/' + nome);
      for (const r of rotte) ROTTE.add(String(r));
      esplora('/' + nome, file);
      return file;
    },
    // Un file che si porta dietro una pagina COSTRUITA dal server, e che quindi
    // non sta in `public/` e non puo' dichiararsi da sola: la pagina link. Vale
    // la stessa regola delle pagine — lo dichiara chi la serve, nel punto in cui
    // l'informazione e' vera — e da li' si seguono i suoi riferimenti come per
    // tutte le altre.
    risorsa(nome) {
      const file = join(publicDir, nome);
      pubblici.add('/' + nome);
      esplora('/' + nome, file);
      return '/' + nome;
    },
    // UNA PORTA CON UNO SCHEMA, aperta a chi e' senza sessione solo se chi la
    // serve dice di si' per QUELL'indirizzo: le campagne (socialbot.live/<id>)
    // le crea l'admin, e l'elenco sta nel database, non qui. Si dichiara nel
    // punto in cui si serve, con lo stesso schema della rotta, e il cancello
    // delle porte (scripts/verifica-porte.mjs) la legge come le altre.
    porta(schema, apre) {
      porte.push({ schema: String(schema), apre });
      return String(schema);
    },
    // il guscio: i file che le pagine pubbliche si portano dietro
    contiene: (via) => pubblici.has(via) || CARTELLE.some((c) => via.startsWith(c)),
    // la domanda del cancello: questa richiesta passa anche senza sessione?
    aperto: (via) => ROTTE.has(via) || pubblici.has(via) || eIngressoEsterno(via)
      || CARTELLE.some((c) => via.startsWith(c))
      || PREFISSI.some((c) => via.startsWith(c))
      || porte.some((p) => { try { return p.apre(via) === true; } catch { return false; } }),
    porte: () => porte.map((p) => p.schema),
    elenco: () => [...pubblici].sort(),
    rotte: () => [...ROTTE].sort(),
  };
}
