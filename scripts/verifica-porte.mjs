// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Cancello delle PORTE: chi puo' bussare, e a cosa.
//
// La domanda giusta non e' «si vedono le chiamate col tasto destro?» — quelle si
// vedono sempre, sono le chiamate che fa il TUO browser, e nessun sito al mondo
// puo' nasconderle a chi le sta facendo. La domanda giusta e': se bussa qualcun
// altro, gli si apre?
//
// Quindi ogni rotta deve avere un guardiano — sessione, ruolo, chiave
// dell'overlay, chiave dell'estensione, firma del pagamento — oppure stare
// nell'elenco qui sotto, dove ogni voce ha scritto PERCHE' e' pubblica. Una
// rotta nuova senza guardiano nasce ROSSA: non serve accorgersene, si accorge il
// cancello.
//
// L'elenco non puo' nemmeno marcire: se una voce non corrisponde piu' a nessuna
// rotta, e' rossa uguale.
//
// Uso: node scripts/verifica-porte.mjs
//      node scripts/verifica-porte.mjs --selftest   (deve diventare rosso)

import './_dati-usa-e-getta.mjs';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { creaGuscio } from '../src/web/vetrina.js';

const RAD = join(dirname(fileURLToPath(import.meta.url)), '..');
const SELFTEST = process.argv.includes('--selftest');

// Tutto cio' che, dentro il corpo di una rotta, dimostra che qualcuno controlla
// chi sta bussando.
const GUARDIANI = [
  'requireAdmin', 'requireLogin', 'requireMod', 'requireOwner',
  'chiaveOk',        // chiave dell'overlay: il link e' il segreto
  'chiaveUguale',    // chiave dell'estensione, confronto a tempo costante
  'apiKeyValida',    // chiave dell'estensione: dell'impronta salvata, a tempo costante
  'guardiaConsole',  // CONSOLify e tastiere fisiche: una tastiera non sa tenere un cookie,
                     // quindi la chiave del canale — a tempo costante, revocabile, con tetto
  'verificaWebhook', // firma di Stripe
  'verificaFirma',   // firma RSA di Kick, controllata sui byte prima di guardare il corpo
  'firmaDiMeta',     // richiesta firmata di Meta (revoca, cancellazione), HMAC a tempo costante
  'combacia',        // impronta di un token esterno (Ko-fi), a tempo costante: come la chiave API
  'currentUser',     // legge la sessione: senza, non c'e' niente da leggere
  'soloProprietario',
  'cancelliRegia',   // le rotte della regia dei dispositivi: requireOwner e Studio aperto (rotte-dispositivi.js)
  'camDi',           // un dispositivo collegato: la sua chiave contro l'impronta salvata, e lo Studio aperto
  'chiApp',          // l'app per il computer (rotte-app.js): il suo gettone contro l'impronta salvata, e il canale ancora nella beta
  'usaBiglietto',    // il flusso di un dispositivo: un biglietto monouso da un minuto, dato solo a chi ha la chiave
  'chiDiSessione',   // i dati di uno spettatore (rotte-miei-dati.js): chi e' lo dice solo la sessione messa dal ritorno di Twitch o Kick, per mezz'ora
  'contoInAttesa',   // il primo ingresso (rotte-ingresso.js): solo il conto nato con la mail che questa sessione ha appena confermato o aperto, in attesa d'approvazione
  'inSecondaProva',  // la seconda prova (rotte-ingresso.js): solo chi e' entrato da una porta e non l'ha ancora data, letto dalla riga sul server
  'chiProva',        // la stessa, o chi e' gia' dentro e ridà la prova per una cosa delicata
];

// I guardiani che PRETENDONO la sessione. Tutti gli altri parlano anche a chi
// non e' entrato: chi controlla una chiave o una firma aspetta OBS, una
// tastiera, un gioco, una piattaforma; chi legge la sessione senza pretenderla
// e' scritto apposta per servire anche chi non ce l'ha. L'elenco e' quello
// corto, cosi' un guardiano nuovo nasce dalla parte di chi bussa da fuori.
const SOLO_SESSIONE = new Set(['requireAdmin', 'requireLogin', 'requireMod', 'requireOwner', 'soloProprietario', 'cancelliRegia']);

// Le porte aperte, una per una, col motivo. Sono la faccia pubblica del sito:
// pagine che chiunque deve poter leggere, ritorni dei login esterni, e i due
// passaggi della passkey (che il segreto se lo verificano da soli).
const PUBBLICHE = new Map([
  ['GET /entra', 'la pagina di ingresso'],
  ['GET /js/carta-disegno.js', 'un file statico come gli altri del sito: il disegno della carta, senza commenti e senza dati di nessuno. Lo importa l\'editor della carta, anche nella demo'],
  ['GET /js/economia-regole.js', 'un file statico come gli altri del sito: i conti dell\'economia delle monete, senza commenti e senza dati di nessuno. Lo importa il pannello, anche nella demo'],
  ['GET /js/giro-regole.js', 'un file statico come gli altri del sito: i conti del giro dei giochi automatici, senza commenti e senza dati di nessuno. Lo importa il pannello, anche nella demo'],
  ['GET /js/regole-comuni.js', 'un file statico come gli altri del sito: le attese uguali per tutti i giochi, senza commenti e senza dati di nessuno. Lo importa il pannello, anche nella demo'],
  ['GET /js/importacomandi.js', 'un file statico come gli altri del sito: il lettore del ponte, solo testo dentro e anteprima fuori, senza commenti e senza dati di nessuno. Lo importa la demo per l\'anteprima di quello che si incolla'],
  ['GET /font/:file', 'i caratteri della carta: solo i tre nomi dell\'elenco, e sono file gia\' pubblici per licenza. Li carica l\'editor della carta, anche nella demo'],
  ['GET /instagram/cancellazione', 'dove Meta manda chi ha chiesto di cancellare i dati: riconosce solo i codici firmati da noi, e non mostra niente di nessuno'],
  ['GET /pubblici/:nome', 'l\'immagine della settimana mentre Instagram la scarica: nome casuale da 128 bit, cancellata appena pubblicata'],
  ['GET /accedi', 'la pagina di ingresso'],
  ['GET /privacy', 'informativa: pubblica per obbligo'],
  ['GET /en/privacy', 'informativa in inglese: pubblica per obbligo'],
  ['GET /es/privacidad', 'informativa in spagnolo: pubblica per obbligo'],
  ['GET /.well-known/security.txt', 'come segnalare un problema di sicurezza'],
  ['GET /health', 'battito del servizio: solo ok, stato e da quanto e acceso'],
  ['GET /sitemap.xml', 'per i motori di ricerca'],
  ['GET /llms.txt', 'per i motori di ricerca'],
  ['GET /llm.txt', 'per i motori di ricerca: lo stesso riassunto di /llms.txt, al nome che alcuni controlli cercano'],
  ['GET /ai.txt', 'per chi raccoglie dati per le IA: qui non si addestra niente'],
  ['GET /robots.txt', 'per i motori di ricerca e le IA: le regole per ogni programma'],
  ['GET /.well-known/tdmrep.json', 'la riserva dei diritti di estrazione (W3C TDMRep): niente addestramento'],
  ['GET /ads.txt', 'per chi compra pubblicita\': qui nessuno e\' autorizzato a venderne'],
  ['GET /humans.txt', 'chi c\'e\' dietro il sito: nessun dato di nessun utente'],
  ['GET /', 'la pagina iniziale: a chi e\' entrato da\' il pannello, agli altri la vetrina'],
  ['GET /index.html', 'la pagina iniziale'],
  ['GET /en', 'la pagina iniziale in inglese'],
  ['GET /es', 'la pagina iniziale in spagnolo'],
  ['GET /en/', 'rimanda a /en'],
  ['GET /es/', 'rimanda a /es'],
  ['GET /termini', 'termini del servizio: pubblici per obbligo'],
  ['GET /terms', 'termini del servizio: pubblici per obbligo'],
  ['GET /en/terms', 'termini del servizio in inglese: pubblici per obbligo'],
  ['GET /es/terminos', 'termini del servizio in spagnolo: pubblici per obbligo'],
  ['GET /guide', 'le guide sono pubbliche'],
  ['GET /en/guides', 'le guide sono pubbliche'],
  ['GET /es/guias', 'le guide sono pubbliche'],
  ['GET /guide/:slug', 'le guide sono pubbliche'],
  ['GET /en/guides/:slug', 'le guide sono pubbliche'],
  ['GET /es/guias/:slug', 'le guide sono pubbliche'],
  ['GET /manuale', 'il manuale e pubblico'],
  ['GET /en/manual', 'il manuale e pubblico'],
  ['GET /es/manual', 'il manuale e pubblico'],
  ['GET /manuale/:slug', 'il manuale e pubblico'],
  ['GET /en/manual/:slug', 'il manuale e pubblico'],
  ['GET /es/manual/:slug', 'il manuale e pubblico'],
  ['GET /novita', 'le novita sono pubbliche'],
  ['GET /en/news', 'le novita in inglese: pubbliche come quelle in italiano'],
  ['GET /es/novedades', 'le novita in spagnolo: pubbliche come quelle in italiano'],
  ['GET /api/novita', 'le novita sono pubbliche'],
  ['GET /api/abbonamento/piani', 'il listino e pubblico'],
  ['GET /posta/conferma', 'il clic sulla mail di conferma: porta un codice monouso che si confronta col suo calco, e scade in un giorno'],
  ['GET /settimana/conferma', 'il link della mail che chiede se la settimana va bene: mostra la settimana solo a chi porta la chiave, e aprirlo non conferma niente'],
  ['POST /settimana/conferma', 'il tasto di quella pagina: conferma solo con la chiave, confrontata col suo calco a tempo costante, per un\'uscita sola e finche\' non e\' passata, con un tetto ai tentativi'],
  ['GET /abbonamento/ritorno', 'il ritorno dal Checkout di Stripe: porta solo l\'id della sessione, e lo stato si rilegge da Stripe con la chiave del server; chi bussa con un id qualunque non ottiene niente'],
  ['GET /collega/:canale', 'la pagina dove uno spettatore collega il suo Discord: chi arriva qui non ha un account da noi'],
  ['GET /api/discord/collega/:canale', 'dice solo DOVE mandare la persona su Discord: l\'id dell\'applicazione e\' pubblico per natura, il segreto non passa di qui'],
  ['GET /discord/oidc/callback', 'il ritorno da Discord: vale solo con uno stato che abbiamo creato noi pochi minuti prima, e porta a un codice che senza la chat non collega niente'],
  ['GET /u/:user', 'la pagina link di uno streamer e pubblica per definizione'],
  ['GET /u/:user/dona', 'il vecchio indirizzo della pagina delle donazioni: rimanda a quello vero'],
  ['GET /dona/:login', 'la pagina delle donazioni di uno streamer: pubblica come la pagina link'],
  ['GET /u/:user/avatar', 'immagine della pagina link'],
  ['GET /u/:user/anteprima.png', 'l\'anteprima del link della pagina link: la leggono Telegram, WhatsApp e Discord quando qualcuno incolla il link'],
  ['GET /u/:user/anteprima-dona.png', 'l\'anteprima del link della pagina delle donazioni: come sopra'],
  ['GET /u/:user/negozio', 'la pagina del negozio di uno streamer: pubblica come la pagina link, e chiusa (404) se il negozio e\' chiuso'],
  ['GET /u/:user/negozio/media/:id', 'le immagini degli articoli in vetrina: solo un media di QUEL canale che un articolo visibile usa (mediaPubblico), il resto e\' 404'],
  ['GET /u/:user/colpo', 'la pagina dei colpi degli spettatori (docs/COLPI.md): pubblica come la pagina link, e 404 coi colpi spenti'],
  ['GET /u/:user/colpo/dati', 'il listino e lo stato della diretta per la pagina dei colpi: niente che la pagina non mostri gia\'; 404 coi colpi spenti'],
  ['GET /u/:user/colpo/anteprima/:voce', 'l\'anteprima di un colpo del listino: solo il media di una voce accesa (porta.anteprima), senza la chiave dell\'overlay'],
  ['GET /u/:user/colpo/anteprima/:voce/suono', 'il suono di un colpo del listino per l\'anteprima della pagina: solo quello abbinato a una voce accesa (porta.anteprima), senza la chiave dell\'overlay'],
  ['POST /u/:user/colpo/mira', 'la mira dello spettatore: col tetto per indirizzo, e la apre solo se il colpo adesso si puo\' consegnare'],
  ['GET /won/:canale', 'la pagina del walk-on di uno streamer (docs/WALKON.md): pubblica come la pagina link, e 404 col walk-on spento'],
  ['GET /won/:canale/dati', 'le regole del walk-on e gli effetti offerti, e il proprio walk-on solo a chi ha fatto l\'accesso (la persona dalla sessione); mai la mail, mai le righe degli altri; 404 col walk-on spento'],
  ['GET /won/:canale/effetto/:comando', 'l\'anteprima di un effetto che lo streamer offre per il walk-on: solo quelli scelti da lui, firmato come sulla pagina dei Pew, senza la chiave dell\'overlay'],
  ['GET /won/:canale/mio/file', 'il file del proprio walk-on, a chi l\'ha fatto: la persona viene solo dalla sessione, il nome del file dalla riga, mai dall\'indirizzo'],
  ['GET /won/:canale/accedi', 'l\'accesso con Twitch dalla pagina del walk-on: nessun permesso (solo chi sei), lo state nella sessione, e il ritorno passa da /auth/callback'],
  ['GET /won/:canale/accedi-kick', 'l\'accesso con Kick dalla pagina del walk-on: solo user:read, il giro PKCE nella sessione, e il ritorno passa da /auth/kick/callback'],
  ['POST /won/:canale/esci', 'esce dall\'accesso del walk-on: toglie la chiave dalla sessione e il token dalla memoria; il cookie e\' SameSite=lax'],
  ['POST /won/:canale/salva', 'salva il proprio walk-on: solo con l\'accesso (401 senza), con i requisiti dello streamer, un file solo col peso dello streamer e il tipo letto dai byte, col tetto per persona e per indirizzo'],
  ['POST /won/:canale/togli', 'cancella il proprio walk-on e il suo file: la persona viene solo dalla sessione (401 senza), col tetto per persona'],
  ['POST /won/:canale/mail', 'mette o toglie la mail dell\'esito del proprio walk-on: la persona viene solo dalla sessione, solo con la posta accesa, e la mail non torna mai indietro'],
  ['GET /api/lanci', 'il catalogo dei lanci (docs/LANCI.md): e\' il prodotto, uguale per tutti, senza dati di nessuno; la demo lo legge da qui'],
  ['GET /api/avvisi-smart/serie', 'le frasi di serie degli avvisi che leggono la diretta (docs/AVVISI-SMART.md): il prodotto, uguale per tutti, senza dati di nessuno; la demo le legge da qui'],
  ['POST /api/avvisi-smart/prova', 'la prova di una frase (docs/AVVISI-SMART.md): calcolo puro su quello che manda il pannello, non legge ne\' scrive dati di nessun canale; la demo prova le frasi vere'],
  ['GET /elenco/:servizio', 'la radice dei sottodomini di servizio (docs/ELENCO.md): senza accesso spiega il servizio e non nomina nessun canale; con l\'accesso solo chi segui e ha il servizio acceso. Su un sottodominio vale solo il suo servizio'],
  ['GET /elenco/:servizio/accedi', 'l\'accesso per l\'elenco: un permesso solo (user:read:follows), lo state nella sessione, il ritorno da /auth/callback che ritira il token in ogni caso'],
  ['GET /elenco/:servizio/entra', 'l\'altra sponda dell\'accesso partito da un sottodominio: il biglietto entra solo col segno che QUESTO browser ha in sessione, e si brucia comunque'],
  ['GET /elenco/:servizio/esci', 'toglie la lista dalla memoria e la chiave dalla sessione; da un altro sito (Sec-Fetch-Site: cross-site) non fa niente'],
  ['GET /u/:user/colpo/accedi', 'l\'accesso dello spettatore con Twitch: un permesso solo (user:write:chat), lo state nella sessione, e il ritorno passa da /auth/callback'],
  ['GET /u/:user/colpo/accedi-kick', 'l\'accesso dello spettatore con Kick (docs/COLPI.md, «Su Kick»): i soli permessi dello spettatore (user:read, chat:write), il giro PKCE nella sessione, e il ritorno passa da /auth/kick/callback che lo riconosce dal giro; 404 coi colpi spenti o senza Kick configurato'],
  ['GET /u/:user/colpo/entra', 'l\'altra sponda dell\'accesso partito da pew.<dominio>: il biglietto (una volta, due minuti) entra solo col segno che QUESTO browser ha in sessione, e si brucia comunque'],
  ['POST /u/:user/colpo/esci', 'esce dall\'accesso: toglie la chiave dalla sessione e il token dalla memoria; il cookie e\' SameSite=lax, quindi un altro sito non lo fa uscire'],
  ['GET /u/:user/colpo/chat', 'la chat del canale in diretta: e\' la chat pubblica di Twitch, con un tetto di lettori per canale e in tutto; 404 coi colpi spenti'],
  ['POST /u/:user/colpo/chat', 'scrive in chat a nome dello spettatore entrato con Twitch o con Kick, col SUO token e l\'API di quella piattaforma (che applica ban, AutoMod e modalita\' della chat); col tetto per spettatore'],
  ['GET /u/:user/colpo/stato/:id', 'lo stato di una mira: l\'id e\' casuale (72 bit) e lo sa solo chi l\'ha presa'],
  ['POST /u/:user/colpo/lancia', 'il colpo in un tocco (docs/COLPI.md, «Con l\'accesso, un tocco»): solo con l\'accesso a Twitch (la persona dalla sessione, mai dal corpo; 401 senza), col tetto per indirizzo, paga dai SUOI saldi e solo se il colpo adesso si puo\' consegnare; niente a meta\''],
  ['GET /u/:user/colpo/saldi', 'i saldi di chi ha fatto l\'accesso (monete, Bit da spendere, zaino): solo i suoi, presi dalla sessione (401 senza), private e no-store; 404 coi colpi spenti'],
  ['POST /u/:user/colpo/paga/:id', 'apre il pagamento in euro di una mira, o la paga con le monete del canale (solo con l\'accesso a Twitch, solo la propria mira, tutte o niente, con la ricevuta per il rimborso): col tetto per indirizzo, un pagamento solo per mira, e solo se il colpo adesso si puo\' consegnare'],
  ['GET /u/:user/p/:id', 'la pagina dietro un pannello di Twitch: pubblica come la pagina link, e 404 se e\' spenta o se nessun pannello salvato ci porta (portaAllaPagina)'],
  ['GET /u/:user/p/:id/privacy', 'l\'informativa della pagina dietro un pannello: alla stessa condizione della pagina'],
  ['GET /u/:user/m/:token', 'il modulo di un acquisto: lo apre il link che la chat da\' a chi compra, e vale solo la bozza di 128 bit di quel canale, viva; a comprare e\' il codice scritto in chat dal suo account'],
  ['POST /u/:user/m/:token', 'le risposte di quel modulo: danno solo un codice, che compra soltanto se lo scrive in chat chi ha la bozza (tetto agli invii per bozza)'],
  ['GET /telegram/:canale', 'la porta del gruppo Telegram di uno streamer: pubblica come la pagina link quando lui la pubblica, e «qui non c\'e\' un gruppo» (404) in ogni altro caso'],
  ['GET /telegram/:canale/verifica', 'la porta del gruppo con la prova gia\' aperta, che Telegram apre a chi chiede di entrare: mostra solo quello che la porta mostra a tutti (la foto solo per un canale nostro); chi sei lo dice solo la firma di Telegram nelle chiamate'],
  ['POST /api/tg-scudo/:canale/:azione', 'le quattro chiamate della prova: la persona e la richiesta vengono SOLO dalla firma di Telegram, controllata col token del bot di quel canale (tgScudo/identifica), con un tetto al minuto'],
  ['POST /api/tg-porta/:canale/:azione', 'la prova sulla porta del gruppo, nel browser: la persona e\' SOLO il codice che il server ha dato alla pagina (nel database ne resta l\'impronta, scudoTg.identificaPorta), la porta dev\'essere pubblicata e lo scudo acceso, con un tetto al minuto e uno all\'ora sulle prove nuove'],
  ['GET /u/:user/anteprima-negozio.png', 'l\'anteprima del link della pagina del negozio: come sopra'],
  ['GET /u/:user/anteprima-telegram.png', 'l\'anteprima del link della porta del gruppo Telegram: come sopra, e solo se la porta e\' aperta'],
  ['GET /u/:user/img/:file', 'immagini della pagina link'],
  ['GET /u/:user/privacy', 'informativa della pagina link'],
  ['GET /sostieni', 'la pagina per sostenere il progetto: pubblica, e non chiede un account a nessuno'],
  ['GET /:campagna', 'la pagina del QR di una campagna (docs/CAMPAGNE.md): la apre chi passa per strada, e chi non ha un account entra da li\'. Se l\'id non e\' una campagna passa oltre, al 404'],
  ['GET /campagne/:file', 'l\'anteprima del link di una campagna: la leggono Telegram, WhatsApp e Discord quando qualcuno incolla il link'],
  ['POST /api/demo/anteprima', 'l\'anteprima delle pagine nella demo, che e\' il pannello di chi non e\' entrato: rende la pagina da quello che la demo manda, senza leggere ne\' scrivere niente, e la restituisce a chi l\'ha chiesta (tetto al minuto per indirizzo)'],
  ['GET /api/sostieni', 'gli importi che proponiamo: la pagina li deve poter leggere prima di chiedere qualcosa'],
  ['POST /api/sostieni', 'apre il pagamento: chi sostiene non si iscrive a niente, quindi non c\'e\' una sessione da guardare (tetto al minuto per indirizzo)'],
  ['GET /api/sostieni/esito', 'il ritorno dal pagamento: la verita\' la da\' Stripe, l\'indirizzo serve solo a sapere quale sessione rileggere'],
  ['GET /dona/:user/privacy', 'informativa della pagina delle donazioni: sua, perche\' e\' un\'altra pagina'],
  ['POST /dona/:login', 'il modulo delle donazioni della pagina link: chi dona non ha una sessione, e il pagamento lo conferma Stripe o Satispay, non chi bussa'],
  ['GET /dona/satispay/:login', 'la callback di Satispay: porta solo un id, e lo stato si rilegge con la chiave dello streamer; risponde ok e basta'],
  ['GET /api/streamer-verify', 'lo stesso servizio della pagina link, origine fissa'],
  ['GET /auth/callback', 'ritorno del login Twitch'],
  ['GET /auth/mod', 'ingresso dei moderatori'],
  ['GET /auth/logout', 'uscita'],
  ['GET /spotify/callback', 'ritorno del collegamento Spotify'],
  ['GET /tiktok/callback', 'ritorno del collegamento TikTok'],
  ['GET /telegram/oidc/callback', 'ritorno del collegamento Telegram'],
  ['GET /tgapp', 'la mini-app dentro Telegram'],
  ['POST /api/tgapp/auth', 'verifica da se la firma di Telegram'],
  // Un'icona non e' un segreto, e deve poter essere presa da fuori (una tastiera,
  // Companion) senza portarsi dietro la chiave del canale. Il nome del file e' a
  // schema fisso e casuale: non si indovina e non si risale di cartella.
  ['GET /icona/:login/:file', 'icona di un tasto: pubblica di proposito, serve fuori dal sito'],
  ['POST /api/passkey/login/inizio', 'il login non puo chiedere di essere gia loggati'],
  ['POST /api/ingresso/mail/codice', 'entrare con la mail: solo con una prova di lavoro risolta e bruciata, col tetto per indirizzo e per conto; risponde uguale per una mail che c\'e\' e per una che non c\'e\', e il codice va solo alla mail confermata'],
  ['POST /api/ingresso/mail/entra', 'entrare con la mail: il codice (monouso, dieci minuti, cinque tentativi, confrontato a tempo costante) apre solo una sessione in attesa del secondo fattore, che non puo\' essere di nuovo la mail'],
  ['POST /api/ingresso/registra', 'la registrazione con la mail: solo con una prova di lavoro risolta e bruciata, col tetto per indirizzo e per mail; non nasce niente finche\' la mail non e\' confermata, e risponde uguale per una mail che c\'e\' gia\''],
  ['POST /api/ingresso/registra/conferma', 'conferma la mail di chi si registra: solo l\'iscrizione di questa sessione, col codice monouso di dieci minuti; il conto che nasce aspetta l\'approvazione e non apre il pannello'],
  ['POST /api/ingresso/registra/link', 'conferma la mail col link della mail, da qualunque dispositivo: serve l\'id dell\'iscrizione (128 bit a caso) E il suo codice monouso di dieci minuti, che conta i tentativi sbagliati; vale una volta, e il conto che nasce aspetta l\'approvazione'],
  ['POST /api/ingresso/password', 'entrare con mail e password: prova di lavoro, tetto per indirizzo e per conto, calco scrypt confrontato a tempo costante; apre solo una sessione in attesa del secondo fattore'],
  ['GET /aiuto-accesso', 'la pagina di chi non riesce a entrare (docs/ACCESSO-SICURO.md, passo 5): per definizione non e\' dentro, e la pagina non mostra niente di nessuno'],
  ['GET /sblocca-accesso', 'la pagina del link di sblocco: aprirla non usa il link (le anteprime di Telegram e Discord lo aprono da sole), lo usa solo il tocco'],
  ['POST /api/aiuto-accesso', 'la richiesta di aiuto: prova di lavoro bruciata, tetti per indirizzo e in tutto, una aperta per conto nello schema; non apre niente, e risponde uguale per un conto che c\'e\' e per uno che non c\'e\''],
  ['GET /api/aiuto-accesso/pratica', 'com\'e\' andata una richiesta, col numero di pratica (quasi 40 bit) e un tetto per indirizzo: solo lo stato e la riga del proprietario, mai il link'],
  ['POST /api/aiuto-accesso/usa', 'usa il link di sblocco: vale una volta, per un conto, per 24 ore (nello schema), e apre solo una sessione in attesa che deve attivare un fattore nuovo'],
  ['GET /contatti', 'la pagina contatti: un modulo vuoto, non mostra niente di nessuno'],
  ['GET /conferma-mail', 'la pagina del link di conferma della mail: aprirla non usa niente (il codice e\' dopo il #, che non arriva al server), lo usa solo il tasto (POST /api/ingresso/registra/link)'],
  ['POST /api/miei-dati/esci', 'toglie dalla propria sessione l\'accesso ai propri dati: non legge e non cambia niente d\'altro'],
  ['GET /miei-dati', 'la pagina dei dati di uno spettatore: senza sessione mostra solo le porte per entrare'],
  ['GET /miei-dati/accedi', 'l\'accesso dello spettatore ai suoi dati con Twitch: nessun permesso chiesto, lo state nella sessione, e il token si ritira appena letto chi e\''],
  ['GET /miei-dati/accedi-kick', 'l\'accesso dello spettatore ai suoi dati con Kick: il giro col PKCE e lo state di giroOAuth, il solo permesso di sapere chi e\', e il token si ritira appena letto'],
  ['POST /api/ingresso/sfida', 'la prova di lavoro (docs/ACCESSO-SICURO.md): una sfida firmata, senza stato, che non apre niente da sola; col tetto per indirizzo'],
  ['POST /api/passkey/login/fine', 'il login non puo chiedere di essere gia loggati'],
  ['GET /cam', 'la pagina del telefono-fotocamera: un dispositivo una sessione non ce l\'ha, entra con un invito o un codice'],
  ['GET /cam/:token', 'la stessa pagina aperta dal QR: il token e\' un invito monouso da dieci minuti, e la pagina non mostra niente di nessuno'],
  ['GET /api/cam/invito/:token', 'dice solo di quale canale e\' un invito valido: token monouso da dieci minuti, e un tetto per indirizzo'],
  ['POST /api/cam/entra', 'entrare con un invito o un codice di sei cifre: tetto per indirizzo e in tutto, e la chiave del dispositivo la sa solo lui'],
  ['GET /tavoletta', 'la pagina del tablet che disegna: una sessione non ce l\'ha, entra con un invito o un codice'],
  ['GET /tavoletta/:token', 'la stessa pagina aperta dal QR: l\'invito vale una volta e dieci minuti, e la pagina non mostra niente di nessuno'],
  ['POST /api/tavoletta/entra', 'come per le fotocamere: un invito o un codice di sei cifre, col tetto per indirizzo e in tutto'],
  ['GET /app/bolla', 'la pagina che apre la bolla con la passkey: da sola non sa niente, e le rotte della bolla vogliono il proprietario'],
  ['GET /app/collega', 'la pagina che chiede «vuoi collegare quest\'app?»: da sola non fa niente, e chi non e\' entrato legge solo di entrare'],
  ['POST /api/app/scambia', 'il codice dell\'abbinamento col segreto che solo l\'app conosce (PKCE): vale un minuto e una volta sola, con un tetto per indirizzo'],
  ['GET /api/cam/versione', 'la versione del sito per il telefono-fotocamera e la tavoletta, che una sessione non ce l\'ha: l\'impronta dei file pubblici, nient\'altro'],
]);

// Pubbliche per il guardiano, ma dietro il cancello della sessione: servono a
// chi e' gia' dentro, e da fuori il sito resta un labirinto.
const SOLO_DENTRO = new Map([
  ['GET /auth/logout', 'senza sessione non c\'e\' niente da chiudere'],
]);

let sorgente = readFileSync(join(RAD, 'src/web/server.js'), 'utf8');
if (SELFTEST) {
  sorgente = sorgente.replace(
    "  app.get('/health',",
    "  app.get('/api/segreti-di-tutti', wrap(async (req, res) => res.json({ tutto: 1 })));\n"
    + "  app.get('/regalo/:login', (req, res) => res.redirect(effects.overlayUrl(req.params.login)));\n"
    + "  app.post('/api/tastiera/:login', guardiaConsole, consoleTasto);\n"
    + "  app.get(['/api/pubblico', '/api/nascosto'], (req, res) => res.json({ tutto: 1 }));\n"
    + "  app.get(VIA_NASCOSTA, (req, res) => res.json({ tutto: 1 }));\n"
    + "  app.get('/health',");
  sorgente = sorgente.replace("guscio.pagina('index.html', '/js/economia-regole.js', '/js/giro-regole.js', '/js/regole-comuni.js', '/js/carta-disegno.js', '/js/importacomandi.js');", '')
    .replace(/guscio\.porta\('\/font\/:file'[^\n]*/, '');
}

// Una rotta si legge dal suo primo argomento: un indirizzo scritto per intero,
// o un elenco di indirizzi scritti per intero, e ognuno e' una porta. Un
// indirizzo composto (una variabile, un modello con dentro un pezzo calcolato)
// e' rosso: il cancello non sa dove porta, e una porta che non si legge e'
// una porta che non si controlla. Le pagine in tre lingue lo hanno mostrato:
// costruite in un giro, non le vedeva nessuno, e /en rispondeva 404 a chi non
// era entrato.
const RE_ROTTA = /app\.(get|post|put|patch|delete|all)\(\s*/g;
// Un indirizzo e' letterale solo se FINISCE li': «'/' + id» non e' la porta «/».
const RE_LETTERALE = /^\s*('[^'`$]*'|"[^"`$]*")\s*(?=[,)\]]|$)/;
const indirizziDi = (testo, da) => {
  const primo = RE_LETTERALE.exec(testo.slice(da));
  if (primo) return [primo[1].slice(1, -1)];
  if (testo[da] !== '[') return null;
  const fine = testo.indexOf(']', da);
  const dentro = testo.slice(da + 1, fine);
  const vie = [];
  for (let resto = dentro; resto.trim(); ) {
    const m = RE_LETTERALE.exec(resto);
    if (!m) return null;
    vie.push(m[1].slice(1, -1));
    resto = resto.slice(m[0].length).replace(/^,/, '');
  }
  return vie.length ? vie : null;
};
const rotte = [];
const illeggibili = [];
const leggiRotte = (testo, dove, file) => {
  for (const m of testo.matchAll(RE_ROTTA)) {
    const riga = testo.slice(testo.lastIndexOf('\n', m.index) + 1, m.index);
    if (/^\s*\/\//.test(riga)) continue;
    let i = testo.indexOf('(', m.index + 4), d = 0, k = i;
    for (; k < testo.length; k++) {
      if (testo[k] === '(') d++;
      else if (testo[k] === ')') { d--; if (!d) { k++; break; } }
    }
    const corpo = testo.slice(i, k);
    const vie = indirizziDi(testo, m.index + m[0].length);
    if (!vie) {
      illeggibili.push(`${file}: «${testo.slice(m.index, testo.indexOf('\n', m.index)).trim().slice(0, 80)}» ha un indirizzo che il cancello non legge: va scritto per intero`);
      continue;
    }
    const guardia = GUARDIANI.find((g) => new RegExp('\\b' + g + '\\b').test(corpo)) || null;
    for (const via of vie) rotte.push({ chiave: m[1].toUpperCase() + ' ' + via, via, guardia, corpo, pos: dove(m.index) });
  }
};
leggiRotte(sorgente, (i) => i, 'src/web/server.js');

// Le rotte di Kick e di YouTube stanno in un file loro, montato dal server con
// una riga: sono porte come le altre, e si leggono come le altre. Dal cancello
// le separa la riga che le monta. E un file che registra rotte senza che qui
// lo si legga e' rosso: una porta che il cancello non vede e' la prossima
// che si scopre dopo.
const moduli = [...sorgente.matchAll(/import \{ (monta\w+) \} from '((?:\.\.|\.)\/[\w/-]*rotte[\w-]*\.js)';/g)]
  .map((x) => ({ file: join('src', 'web', x[2]), pos: sorgente.indexOf(`${x[1]}(app`) }));
for (const x of moduli) leggiRotte(readFileSync(join(RAD, x.file), 'utf8'), () => x.pos, x.file);
const conRotte = readdirSync(join(RAD, 'src'), { recursive: true })
  .map((f) => join('src', String(f)))
  .filter((f) => f.endsWith('.js') && !f.startsWith(join('src', 'web', 'public')))
  .filter((f) => /\bapp\.(get|post|put|patch|delete|all)\(/.test(readFileSync(join(RAD, f), 'utf8')));

const guai = [...illeggibili];
for (const f of conRotte) {
  if (f !== join('src', 'web', 'server.js') && !moduli.some((x) => x.file === f)) guai.push(`${f}: registra rotte che questo cancello non legge`);
}

// 1) niente porte senza guardiano che non siano dichiarate
const senza = rotte.filter((r) => !r.guardia);
for (const r of senza) {
  if (!PUBBLICHE.has(r.chiave)) guai.push(`${r.chiave}: nessun guardiano e non e' dichiarata pubblica`);
}

// 2) l'elenco delle pubbliche non deve marcire
const viste = new Set(senza.map((r) => r.chiave));
for (const k of PUBBLICHE.keys()) {
  if (!viste.has(k)) guai.push(`«${k}» e' nell'elenco delle pubbliche ma non esiste piu' (o ora ha un guardiano): toglila`);
}

// 3) quel che e' di amministrazione vuole il guardiano dell'amministrazione,
//    non basta essere entrati
for (const r of rotte) {
  if (/^\/api\/admin\b/.test(r.via) && r.guardia !== 'requireAdmin') {
    guai.push(`${r.chiave}: e' una porta di amministrazione ma il guardiano e' «${r.guardia || 'nessuno'}»`);
  }
}

// 4) UNA PORTA PUBBLICA NON TOCCA CHI FABBRICA I SEGRETI. C'era una scorciatoia
//    «/o/:login/:slug», pubblica con tanto di motivo scritto, che rimandava al
//    link dell'overlay CON la chiave dentro: bastava il nome di uno streamer per
//    avere la chiave del suo schermo. Il motivo nell'elenco descriveva il buco,
//    e l'elenco lo benediceva. Quindi l'elenco non basta: una rotta senza
//    guardiano non puo' nemmeno NOMINARE una funzione che produce una chiave.
const FABBRICHE = /\b(overlayKey|overlayUrl|mediaUrl|nuovaChiave)\s*\(|(consolle|gsi)\.chiave\s*\(/;
for (const r of senza) {
  if (FABBRICHE.test(r.corpo)) guai.push(`${r.chiave}: e' pubblica ma tocca una chiave`);
}

// 5) CHI BUSSA SENZA SESSIONE TROVA LA PORTA APERTA. Il guardiano dice chi bussa,
//    ma prima del guardiano c'e' il cancello della sessione (vetrina.js), che a
//    chi non e' entrato risponde 404. Se il cancello non lo sa, la porta c'e',
//    e' guardata bene, ed e' morta proprio per chi deve usarla. E' successo a
//    Kick, alla tastiera di CONSOLify, ai giochi che mandano il loro stato, a
//    Meta che scarica l'immagine della settimana: ogni volta si e' scoperto
//    dopo, perche' ognuno guardava la sua rotta e nessuno il cancello davanti.
//    Qui si guardano insieme: il cancello si ricostruisce da vetrina.js e dalle
//    pagine che il server gli dichiara, e gli si chiede se quella porta passa.
const RIGA_CANCELLO = 'if (currentUser(req) || guscio.aperto(req.path)) return next();';
const cancello = sorgente.indexOf(RIGA_CANCELLO);
if (cancello < 0) guai.push('non trovo la riga del cancello: le porte senza sessione non si possono controllare');
const guscio = creaGuscio(join(RAD, 'src/web/public'));
for (const d of sorgente.matchAll(/guscio\.(pagina|risorsa)\(([^)]*)\)/g)) {
  const arg = [...d[2].matchAll(/'([^']+)'/g)].map((x) => x[1]);
  if (!arg.length) continue;   // il nome nei commenti
  if (d[1] === 'pagina') guscio.pagina(...arg); else guscio.risorsa(arg[0]);
}
// Le porte con uno schema (`guscio.porta('/:campagna', ...)`): le apre il
// server per gli indirizzi che riconosce. Qui si sa solo lo schema, e basta:
// una rotta con QUELLO schema e' una porta dichiarata aperta.
const schemiAperti = new Set([...sorgente.matchAll(/guscio\.porta\('([^']+)'/g)].map((m) => m[1]));
const esempio = (via) => via.replace(/:[A-Za-z_]+\??/g, 'x1').replace(/\*/g, 'x1');
const daFuori = rotte.filter((r) => cancello >= 0 && r.pos > cancello
  && (r.guardia ? !SOLO_SESSIONE.has(r.guardia) : PUBBLICHE.has(r.chiave) && !SOLO_DENTRO.has(r.chiave)));
for (const r of daFuori) {
  if (!guscio.aperto(esempio(r.via)) && !schemiAperti.has(r.via)) guai.push(`${r.chiave}: la usa chi e' senza sessione, e il cancello gli risponde 404`);
}
for (const k of SOLO_DENTRO.keys()) {
  if (!PUBBLICHE.has(k)) guai.push(`«${k}» e' fra le porte chiuse a chi e' senza sessione, ma non e' piu' pubblica: va tolta anche da li'`);
  const via = k.slice(k.indexOf(' ') + 1);
  if (guscio.aperto(esempio(via)) || schemiAperti.has(via)) guai.push(`«${k}» e' fra le porte chiuse a chi e' senza sessione, ma il cancello la apre: va tolta da li'`);
}

// 7. I MODULI CHE LE PAGINE PUBBLICHE IMPORTANO.
//    Il guscio ricava le risorse delle pagine pubbliche dai file di public/:
//    un modulo che compone il server (i conti delle monete, il disegno della
//    carta) non e' un file, e il guscio non lo vede. La demo, che e' il
//    pannello di chi non e' entrato, li importava e riceveva 404: i conti
//    delle monete restavano vuoti e l'editor della carta non si apriva.
//    Qui ogni `import` e ogni `url(` di una pagina pubblica deve passare il
//    cancello. Un indirizzo che finisce in un pezzo calcolato (`/font/${f}`)
//    passa se c'e' una porta con uno schema che comincia li'. Resta fuori
//    solo un modulo la cui rotta pretende la sessione (il pannello privato
//    dell'amministrazione): quello e' chiuso apposta, e lo dice la sua porta.
const RE_IMPORT = /(?:\bimport\s*\(\s*|\bfrom\s*|\bimport\s+)(['"])(\/[^'"?#]+)\1/g;
const RE_URL = /\burl\(\s*(['"]?)(\/[^'"()?#$]*)(\$\{)?/g;
const passa = (percorso, calcolato) => (calcolato
  ? [...schemiAperti].some((sc) => sc.startsWith(percorso) && sc.slice(percorso.length).startsWith(':'))
  : guscio.aperto(percorso));
const importati = new Set();
for (const via of guscio.elenco().filter((v) => /\.(m?js|html)$/.test(v))) {
  let testo;
  try { testo = readFileSync(join(RAD, 'src/web/public', via), 'utf8'); } catch { continue; }
  const chiesti = [...[...testo.matchAll(RE_IMPORT)].map((m) => [m[2], false]), ...[...testo.matchAll(RE_URL)].map((m) => [m[2], !!m[3]])];
  for (const [percorso, calcolato] of chiesti) {
    const sua = rotte.find((r) => r.chiave === `GET ${percorso}`);
    if (sua?.guardia && SOLO_SESSIONE.has(sua.guardia)) continue;
    importati.add(percorso);
    if (!passa(percorso, calcolato)) guai.push(`${via} importa ${percorso}${calcolato ? '…' : ''}, e il cancello lo chiude a chi non e' entrato`);
  }
}

const conta = {};
for (const r of rotte) conta[r.guardia || 'pubblica'] = (conta[r.guardia || 'pubblica'] || 0) + 1;

const dice = (ok, testo, extra = '') => { console.log(`  ${ok ? '✓' : '✗'} ${testo}${!ok && extra ? ` — ${extra}` : ''}`); return ok; };
console.log('\nOgni porta ha il suo guardiano, o un motivo scritto per non averlo.\n');
console.log('  ' + Object.entries(conta).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}: ${v}`).join(' · ') + '\n');

let verde = true;
verde = dice(!guai.some((g) => /nessun guardiano|non legge/.test(g)), `rotte lette: ${rotte.length}, da ${1 + moduli.length} file`, guai.filter((g) => /nessun guardiano|non legge/.test(g)).slice(0, 5).join(' · ')) && verde;
verde = dice(!guai.some((g) => /marcire|toglila/.test(g)), `porte dichiarate pubbliche: ${PUBBLICHE.size}, tutte ancora vere`, guai.filter((g) => /toglila/.test(g)).slice(0, 5).join(' · ')) && verde;
verde = dice(!guai.some((g) => /amministrazione/.test(g)), `porte di amministrazione: ${rotte.filter((r) => /^\/api\/admin\b/.test(r.via)).length}`, guai.filter((g) => /amministrazione/.test(g)).slice(0, 5).join(' · ')) && verde;
verde = dice(!guai.some((g) => /tocca una chiave/.test(g)), `porte pubbliche che toccano una chiave: ${guai.filter((g) => /tocca una chiave/.test(g)).length}`, guai.filter((g) => /tocca una chiave/.test(g)).slice(0, 5).join(' · ')) && verde;
verde = dice(!guai.some((g) => /senza sessione/.test(g)), `porte per chi e' senza sessione: ${daFuori.length}, tutte aperte nel cancello`, guai.filter((g) => /senza sessione/.test(g)).slice(0, 5).join(' · ')) && verde;
verde = dice(!guai.some((g) => /importa .*chiude/.test(g)), `moduli e caratteri che le pagine pubbliche importano: ${importati.size}, tutti aperti nel cancello`, guai.filter((g) => /importa .*chiude/.test(g)).slice(0, 5).join(' · ')) && verde;

if (SELFTEST) {
  const regalo = guai.some((g) => /regalo.*tocca una chiave/.test(g));
  const tastiera = guai.some((g) => /\/api\/tastiera\/.*senza sessione/.test(g));
  const inElenco = guai.some((g) => /^GET \/api\/nascosto: nessun guardiano/.test(g));
  const composta = guai.some((g) => /VIA_NASCOSTA.*non legge/.test(g));
  if (!inElenco) { console.log('\nAutoprova FALLITA: la seconda porta di un elenco non e\' stata vista.\n'); process.exit(1); }
  if (!composta) { console.log('\nAutoprova FALLITA: la porta con un indirizzo composto non e\' stata vista.\n'); process.exit(1); }
  const modulo = guai.some((g) => /importa \/js\/economia-regole\.js, e il cancello/.test(g));
  const carattere = guai.some((g) => /importa \/font\/…, e il cancello/.test(g));
  if (!modulo) { console.log('\nAutoprova FALLITA: il modulo che la demo importa, chiuso dal cancello, non e\' stato visto.\n'); process.exit(1); }
  if (!carattere) { console.log('\nAutoprova FALLITA: il carattere che l\'editor della carta carica, chiuso dal cancello, non e\' stato visto.\n'); process.exit(1); }
  if (!verde && regalo && tastiera) { console.log('\nAutoprova: una porta nuova senza guardiano, una in un elenco, una con un indirizzo composto, una che regala una chiave, una a chiave chiusa dal cancello, un modulo e un carattere che la demo non riceverebbe fanno diventare rosso il cancello. ✓\n'); process.exit(0); }
  if (!verde && !regalo) { console.log('\nAutoprova FALLITA: la porta che regala la chiave non e\' stata vista.\n'); process.exit(1); }
  if (!verde) { console.log('\nAutoprova FALLITA: la porta a chiave chiusa dal cancello non e\' stata vista.\n'); process.exit(1); }
  console.log('\nAutoprova FALLITA: il cancello non si accorge di una porta aperta.\n');
  process.exit(1);
}
console.log(verde ? '\ncancello verde ✓\n' : '\ncancello ROSSO ✗\n');
process.exit(verde ? 0 : 1);
