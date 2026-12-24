// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Configurazione di SocialBot: legge le variabili d'ambiente (.env)
// e le espone con valori di default sensati. Il bot parte anche a
// configurazione incompleta ("modalità setup"): la dashboard guida
// l'amministratore a completare ciò che manca.
//
// Filosofia "zero segreti condivisi": l'accesso alla dashboard usa
// chiavi monouso generate dal sito al momento del passaggio (vedi
// web/gate.js) e il segreto dei cookie si auto-genera al primo
// avvio. Nel .env restano solo le credenziali dell'app Twitch.
import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, join, dirname, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { randomBytes } from 'node:crypto';

// mini-parser .env (niente dipendenze): KEY=valore, # commenti
//
// Le prove non lo leggono. Sul server il collaudo gira nella cartella dove sta
// il .env vero, e una prova che vedesse i segreti di produzione misurerebbe il
// server invece del codice: col bot Discord della casa configurato, «senza un
// bot suo non parte» diventava falso solo li'. Peggio, una prova potrebbe
// parlare davvero con Telegram o Discord. Il corridore delle prove marca i suoi
// processi con NODE_TEST_CONTEXT: li' la configurazione e' solo quella che la
// prova scrive da se'.
function loadDotEnv() {
  if (process.env.NODE_TEST_CONTEXT) return;
  const path = resolve(process.cwd(), '.env');
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const t = line.trim();
    if (!t || t.startsWith('#')) continue;
    const eq = t.indexOf('=');
    if (eq < 1) continue;
    const key = t.slice(0, eq).trim();
    let val = t.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'")))
      val = val.slice(1, -1);
    if (!(key in process.env)) process.env[key] = val;
  }
}
loadDotEnv();

const env = (k, def = '') => (process.env[k] ?? def).trim();

// Perche' un valore del .env non ha la forma che deve avere, detto in modo che
// si sappia cosa correggere. Vuoto non e' storto: e' mancante, e lo dice
// missingConfig. Il caso che l'ha fatto nascere: i tre puntini dell'esempio
// rimasti davanti al numero, e il tasto che portava a una pagina rotta.
export function formaStorta(nome, valore, forma, tipo) {
  const v = String(valore || '');
  if (!v || forma.test(v)) return [];
  if (v.includes('…') || v.includes('...')) return [{ nome, tipo: 'puntini' }];
  if (/^<.*>$/.test(v)) return [{ nome, tipo: 'segnaposto' }];
  if (/\s/.test(v)) return [{ nome, tipo: 'spazi' }];
  return [{ nome, tipo }];
}

// I dati non stanno MAI dentro la cartella che il sito serve a chiunque: li'
// il database si scaricherebbe con un indirizzo. Il posto di default si
// calcola dalla cartella da cui si parte, e partendo da quella pubblica (e'
// successo, con uno script lanciato da li') la cartella dati nasceva dentro.
// Qui si rifiuta prima di creare qualunque cosa.
export const CARTELLA_PUBBLICA = resolve(dirname(fileURLToPath(import.meta.url)), 'web', 'public');
export function dentroIlPubblico(cartella) {
  const c = resolve(cartella);
  return c === CARTELLA_PUBBLICA || c.startsWith(CARTELLA_PUBBLICA + sep);
}
const dataDir = resolve(process.cwd(), env('DATA_DIR', './data'));
if (dentroIlPubblico(dataDir)) {
  throw new Error(`La cartella dei dati (${dataDir}) starebbe dentro quella pubblica del sito: imposta DATA_DIR o parti dalla radice del progetto.`);
}
// IL COLLAUDO NON TOCCA I DATI VERI. Prove e cancelli girano anche sul server,
// nella radice del progetto, dove «./data» e' la cartella vera: un modulo che
// apriva i dati prima che il cancello scegliesse la sua cartella ci scriveva i
// canali di prova (scripts/_dati-usa-e-getta.mjs dice com'e' successo). Con
// SB_COLLAUDO acceso (lo accendono gli script «test» e «cancelli» e la
// cartella usa e getta dei cancelli) la cartella di serie della radice e'
// rifiutata: un errore subito, invece di righe finte nel database di tutti.
export const CARTELLA_VERA = resolve(dirname(fileURLToPath(import.meta.url)), '..', 'data');
if (process.env.SB_COLLAUDO === '1' && dataDir === CARTELLA_VERA) {
  throw new Error(`Collaudo sui dati veri (${dataDir}): una prova o un cancello ha aperto i dati prima di scegliersi una cartella usa e getta.`);
}
mkdirSync(dataDir, { recursive: true });

// Segreto di sessione: da .env se impostato, altrimenti generato al
// primo avvio e conservato in data/ (sopravvive ai riavvii, mai su git).
function sessionSecret() {
  const fromEnv = env('SESSION_SECRET');
  if (fromEnv) return fromEnv;
  const file = join(dataDir, '.session-secret');
  try {
    if (existsSync(file)) return readFileSync(file, 'utf8').trim();
    const s = randomBytes(32).toString('hex');
    writeFileSync(file, s, { mode: 0o600 });
    return s;
  } catch {
    // filesystem in sola lettura? segreto effimero (le sessioni non
    // sopravvivono al riavvio, ma il bot funziona comunque)
    return randomBytes(32).toString('hex');
  }
}

export const config = {
  // Studio Web (dirette dal browser): SPENTO. Il motore c'e' ed e' completo,
  // ma la funzione non e' mai stata portata al punto di funzionare davvero per
  // chi la usa — e finche' e' cosi' non si promette e non si offre. Non basta
  // nasconderla nel pannello: se non c'e', il server deve rifiutare, altrimenti
  // resta raggiungibile da chi chiama la rotta a mano.
  // Per riaccenderla quando sara' vera: STUDIO_WEB=1.
  studioAttivo: env('STUDIO_WEB') === '1',
  // La beta dello Studio (docs/DIRETTA.md): chi la chiede entra subito.
  // STUDIO_BETA=0 la chiude a tutti. La banda in uscita che le dirette possono
  // usare, in Mbps: lo scudo ne tiene libero un quinto per sito e bot.
  studioBeta: env('STUDIO_BETA') !== '0',
  // L'app per il computer (app/): la versione pubblicata e i suoi installatori.
  // Il file lo cambia chi pubblica; vuoto, il sito dice che sta arrivando.
  appStudio: (() => { try { return { versione: '', scarichi: {}, ...JSON.parse(readFileSync(new URL('./app-pubblicata.json', import.meta.url), 'utf8')) }; } catch { return { versione: '', scarichi: {} }; } })(),
  direttaBandaMbps: Math.max(10, parseInt(env('DIRETTA_BANDA_MBPS', '300'), 10) || 300),
  // Il ponte TURN per i dispositivi dello Studio (docs/DIRETTA.md, «Quando le
  // reti non si parlano»). Il nostro sta nel docker-compose.yml, che dice al bot
  // in che cartella lasciargli la parola. Chi ne ha gia' uno suo mette TURN_URL
  // (un elenco separato da virgole: turn:host:3478, turns:host:5349) e
  // TURN_SEGRETO, lo «static-auth-secret» di coturn: vale quello.
  turnUrl: env('TURN_URL', ''),
  turnSegreto: env('TURN_SEGRETO', ''),
  ponteCartella: env('PONTE_CARTELLA', ''),

  // web
  port: parseInt(env('PORT', '8090'), 10),
  // Quanti proxy fidati stanno DAVANTI all'app, per leggere l'IP vero del
  // visitatore. Oggi ce n'è uno solo: Caddy. Se metti un altro strato davanti
  // (una protezione DDoS europea che fa da proxy, tipo Gcore) diventano due:
  // alza questo numero, sennò l'IP che conta per l'argine anti-flood diventa
  // quello del proxy e un attaccante potrebbe fingersi un altro. Le protezioni
  // solo-di-rete (OVH VAC, Hetzner) sono trasparenti e NON contano: resta 1.
  proxyFidati: Math.max(0, parseInt(env('TRUST_PROXY', '1'), 10) || 1),
  // Chiave del NOSTRO edge. Se la imposti, l'app (l'"origine") serve SOLO le
  // richieste che passano dal nostro bordo, che aggiunge questa chiave in un
  // header. Chi colpisce l'IP del server saltando il bordo non ottiene niente:
  // l'indirizzo vero dell'origine smette di essere un bersaglio. Vuota = spento
  // (il caso normale). Quando l'accendi, DEVE averla anche il proxy davanti
  // (nel Caddyfile è già passata da {env.EDGE_KEY}).
  edgeKey: env('EDGE_KEY', '').trim(),
  // Quanto puo' occupare sul disco ogni canale (effetti, media dei tasti, font,
  // icone, immagini della pagina link). Non e' un limite al singolo file — quello
  // c'e' gia' — e' il tetto alla somma: il disco e' uno per tutti.
  spazioCanaleByte: Math.max(50, parseInt(env('SPAZIO_CANALE_MB', '500'), 10) || 500) * 1024 * 1024,
  baseUrl: env('BASE_URL', 'http://localhost:8090').replace(/\/$/, ''),
  // La pagina delle donazioni sta in /u/<login>/dona. Con un nome qui (per
  // esempio dona.socialbot.live, con il suo record DNS e il nome nel Caddyfile)
  // ha anche l'indirizzo corto dona.socialbot.live/<login>, e da li' si torna.
  donaHost: /^(no|off)$/i.test(env('DONA_HOST', '')) ? '' : env('DONA_HOST', '').toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''),
  donaHostSpento: /^(no|off)$/i.test(env('DONA_HOST', '')),
  // L'indirizzo corto del sostegno al progetto (sostieni.<dominio>). Come
  // quello delle donazioni: se non lo scrivi, il server prova il DNS e se
  // risponde lo accende da solo. «no» lo tiene spento.
  sostieniHost: /^(no|off)$/i.test(env('SOSTIENI_HOST', '')) ? '' : env('SOSTIENI_HOST', '').toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''),
  sostieniHostSpento: /^(no|off)$/i.test(env('SOSTIENI_HOST', '')),
  // La porta d'ingresso al Discord dello streamer (discord.<dominio>/<canale>).
  // Stessa regola delle altre due: senza nome il server bussa al DNS e lo
  // accende da solo quando risponde in HTTPS; «no» lo tiene spento. Spento non
  // rompe niente, l'indirizzo lungo funziona sempre.
  discordHost: /^(no|off)$/i.test(env('DISCORD_HOST', '')) ? '' : env('DISCORD_HOST', '').toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''),
  discordHostSpento: /^(no|off)$/i.test(env('DISCORD_HOST', '')),
  // La pagina del negozio di un canale (negozio.<dominio>/<canale>), come le
  // altre tre: senza nome il server bussa al DNS e la accende quando risponde
  // in HTTPS; «no» la tiene spenta. L'indirizzo lungo /u/<canale>/negozio c'e'
  // sempre.
  negozioHost: /^(no|off)$/i.test(env('NEGOZIO_HOST', '')) ? '' : env('NEGOZIO_HOST', '').toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''),
  negozioHostSpento: /^(no|off)$/i.test(env('NEGOZIO_HOST', '')),
  // La pagina di Pewpewify di un canale (pew.<dominio>/<canale>), come le altre:
  // senza nome il server bussa al DNS e la accende quando risponde in HTTPS;
  // «no» la tiene spenta. L'indirizzo lungo /u/<canale>/colpo vale sempre.
  pewHost: /^(no|off)$/i.test(env('PEW_HOST', '')) ? '' : env('PEW_HOST', '').toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''),
  pewHostSpento: /^(no|off)$/i.test(env('PEW_HOST', '')),
  // La porta del gruppo Telegram di un canale (telegram.<dominio>/<canale>) e
  // la sua pagina di verifica (telegram.<dominio>/<canale>/verifica), come le
  // altre: senza nome il server bussa al DNS e la accende quando risponde in
  // HTTPS; «no» la tiene spenta. L'indirizzo lungo /telegram/<canale> vale sempre.
  telegramHost: /^(no|off)$/i.test(env('TELEGRAM_HOST', '')) ? '' : env('TELEGRAM_HOST', '').toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, ''),
  telegramHostSpento: /^(no|off)$/i.test(env('TELEGRAM_HOST', '')),
  sessionSecret: sessionSecret(),

  // kick — app registrata su kick.com/settings/developer.
  // Il redirect va messo IDENTICO anche nel portale di Kick.
  kickClientId: env('KICK_CLIENT_ID'),
  kickClientSecret: env('KICK_CLIENT_SECRET'),
  kickRedirect: env('KICK_REDIRECT_URI') || (env('BASE_URL', 'http://localhost:8090').replace(/\/$/, '') + '/auth/kick/callback'),

  // youtube — progetto Google Cloud dedicato, credenziali OAuth 2.0 "app web".
  //
  // La LEVETTA sta qui e non in tre posti: finché è spenta la porta non si apre,
  // il pulsante nella vetrina resta grigio e la scheda Piattaforme dice «in
  // arrivo». Le credenziali possono esserci benissimo — servono per provare —
  // senza che nessuno di fuori possa entrare. Il motivo per cui è spenta: uno
  // scope sensibile di Google va in verifica prima di valere per tutti, e finché
  // non vale per tutti un pulsante che funziona per tre persone è un pulsante
  // rotto per tutte le altre.
  youtubeAperto: env('YOUTUBE_APERTO') === '1',
  youtubeClientId: env('YOUTUBE_CLIENT_ID'),
  youtubeClientSecret: env('YOUTUBE_CLIENT_SECRET'),
  youtubeRedirect: env('YOUTUBE_REDIRECT_URI') || (env('BASE_URL', 'http://localhost:8090').replace(/\/$/, '') + '/auth/youtube/callback'),

  // twitch
  twitchClientId: env('TWITCH_CLIENT_ID'),
  twitchClientSecret: env('TWITCH_CLIENT_SECRET'),
  // Studio Web: server di ingest RTMP di Twitch (senza la stream key finale).
  twitchRtmp: env('TWITCH_RTMP', 'rtmp://live.twitch.tv/app').replace(/\/$/, ''),
  adminLogins: env('ADMIN_LOGINS', 'andryxify')
    .toLowerCase().split(',').map(s => s.trim()).filter(Boolean),

  // sito "madre": pre-addestramento, verifica streamer abilitati e
  // conferma delle chiavi d'accesso monouso
  siteUrl: env('SITE_URL', 'https://andryxify.it').replace(/\/$/, ''),

  // Dominio PUBBLICO dei link profilo/hub mostrati agli utenti (in chat, promo,
  // moduli). È SEPARATO da siteUrl (che serve a LEGGERE i dati del profilo per il
  // pre-addestramento): così i link che vedono gli spettatori usano il dominio
  // ufficiale (socialbot.live) e non il vecchio brand. socialbot.live/u/<login>
  // reindirizza alla link-page reale sul sito madre.
  hubUrl: env('HUB_URL', 'https://socialbot.live').replace(/\/$/, ''),

  // dati
  dataDir,
  // Fonte della lista di bot noti (anti-bot), aggiornata da sola. Se un domani
  // la fonte cambia indirizzo, si sposta da qui senza toccare il codice.
  listaBotUrl: env('LISTA_BOT_URL', 'https://api.twitchinsights.net/v1/bots/all'),

  // ascolto live lato server: quanti canali possiamo ascoltare in AUDIO
  // contemporaneamente (cap globale, il server è piccolo). 0 = disattivato.
  maxListeners: Math.max(0, parseInt(env('MAX_LISTENERS', '2'), 10)),

  // Abbonamenti self-service (Stripe / Link) — TUTTO OPZIONALE. Se le chiavi non
  // ci sono, gli abbonamenti restano "spenti": la struttura (tier, DB, endpoint,
  // UI) è pronta ma non si accettano pagamenti. Si accende mettendo le chiavi.
  stripe: (() => {
    const secretKey = env('STRIPE_SECRET_KEY');            // sk_test_... / sk_live_...
    const webhookSecret = env('STRIPE_WEBHOOK_SECRET');    // whsec_...
    return {
      secretKey,
      webhookSecret,
      // price-id FACOLTATIVI. Il server trova i prezzi da solo in Stripe, per nome
      // del prodotto e importo del listino (abbonamenti.js, verificaPrezziStripe).
      // Un id scritto qui forza la scelta per quella voce, e viene verificato lo stesso.
      //  · base        → il canone del piano Base
      //  · addon_*     → i pacchetti add-on à la carte (componibili sopra la Base)
      //  · pro         → LEGACY: vecchio tier "tutto incluso" (compat con abbonati storici)
      prezzi: {
        base: env('STRIPE_PRICE_BASE'),
        addon_giochi: env('STRIPE_PRICE_ADDON_GIOCHI'),
        addon_effetti: env('STRIPE_PRICE_ADDON_EFFETTI'),
        addon_notifiche: env('STRIPE_PRICE_ADDON_NOTIFICHE'),
        addon_clip: env('STRIPE_PRICE_ADDON_CLIP'),
        addon_voce: env('STRIPE_PRICE_ADDON_VOCE'),
        addon_squadra: env('STRIPE_PRICE_ADDON_SQUADRA'),
        addon_musica: env('STRIPE_PRICE_ADDON_MUSICA'),
        pro: env('STRIPE_PRICE_PRO'),
        // BUNDLE: in Stripe un prodotto «Bundle Tutto» con un prezzo unico (€3,99,
        //  clip + voce + squadra, esclusa la Base), trovato per nome come gli altri.
        //  Creator e Interazione sono ritirati: i loro add-on stanno nell'Essenziale.
        bundle_creator: env('STRIPE_PRICE_BUNDLE_CREATOR'),
        bundle_interazione: env('STRIPE_PRICE_BUNDLE_INTERAZIONE'),
        bundle_tutto: env('STRIPE_PRICE_BUNDLE_TUTTO'),
      },
      // gli abbonamenti sono operativi solo con chiave segreta + segreto webhook
      attivo: !!(secretKey && webhookSecret),
    };
  })(),

  // Spotify (richieste musicali) — OPZIONALE. Serve un'app su
  // developer.spotify.com con Client ID/Secret e il redirect
  // https://socialbot.live/spotify/callback tra i "Redirect URIs". Senza
  // credenziali il connettore resta spento (nessun bottone "Connetti Spotify").
  // Satispay Business (donazioni): il conto e' dello streamer, la chiave la
  // firmiamo noi. L'indirizzo cambia solo per la sandbox di Satispay.
  satispay: { host: env('SATISPAY_HOST', 'https://authservices.satispay.com') },

  spotify: (() => {
    const clientId = env('SPOTIFY_CLIENT_ID');
    const clientSecret = env('SPOTIFY_CLIENT_SECRET');
    return {
      clientId,
      clientSecret,
      // redirect esplicito o, se assente, dedotto dal BASE_URL
      redirectUri: env('SPOTIFY_REDIRECT_URI') || (env('BASE_URL', 'http://localhost:8090').replace(/\/$/, '') + '/spotify/callback'),
      attivo: !!(clientId && clientSecret),
    };
  })(),

  // TikTok (avviso "nuovo post") — OPZIONALE, via API ufficiale Display API.
  // Serve UN'app su developers.tiktok.com (una sola, dell'operatore) con Client
  // Key/Secret, gli scope user.info.basic + video.list e il redirect
  // https://socialbot.live/tiktok/callback tra i "Redirect URI". Ogni streamer
  // collega poi il PROPRIO account TikTok (OAuth). Senza credenziali il connettore
  // resta spento (nessun bottone "Collega TikTok").
  tiktok: (() => {
    const clientKey = env('TIKTOK_CLIENT_KEY');
    const clientSecret = env('TIKTOK_CLIENT_SECRET');
    return {
      clientKey,
      clientSecret,
      redirectUri: env('TIKTOK_REDIRECT_URI') || (env('BASE_URL', 'http://localhost:8090').replace(/\/$/, '') + '/tiktok/callback'),
      attivo: !!(clientKey && clientSecret),
    };
  })(),

  // Telegram Mini App + "Accedi con Telegram" (OIDC) — OPZIONALE. Un UNICO bot
  // operatore (creato con @BotFather) ospita la Mini App e fa da provider di
  // login. L'initData della Mini App si valida con il BOT TOKEN; l'accesso OIDC
  // dal browser usa Client ID (= id numerico del bot) e Client Secret (da
  // @BotFather → Bot Settings → Web Login → OpenID Connect), con Redirect URI
  // https://socialbot.live/telegram/oidc/callback tra quelli consentiti. Senza
  // il bot token la Mini App resta spenta; senza Client ID/Secret resta spento
  // solo l'accesso OIDC (la Mini App con initData funziona comunque).
  telegramApp: (() => {
    const botToken = env('TG_APP_BOT_TOKEN');
    const clientId = env('TG_CLIENT_ID');
    const clientSecret = env('TG_CLIENT_SECRET');
    const base = env('BASE_URL', 'http://localhost:8090').replace(/\/$/, '');
    return {
      botToken,
      botUsername: env('TG_APP_BOT_USERNAME').replace(/^@/, ''),   // solo per il link t.me/<bot>
      clientId,
      clientSecret,
      redirectUri: env('TG_REDIRECT_URI') || (base + '/telegram/oidc/callback'),
      attivo: !!botToken,
      oidcAttivo: !!(clientId && clientSecret),
    };
  })(),

  // Discord: un'applicazione sola, due poteri diversi — OPZIONALE.
  //
  //  · RICONOSCERE (client id + secret, scope `identify`): con questa uno
  //    spettatore dice «questo account Discord sono io». Non entra in nessun
  //    server e non tocca nessun ruolo.
  //  · DARE E TOGLIERE I RUOLI (il token del bot): questo e' il bot che entra
  //    nei server degli streamer — quando sono LORO a invitarlo dal pannello,
  //    scegliendo il server dalla schermata di Discord. Uno per la piattaforma.
  //
  // Sono tenute distinte apposta: la prima la usa chi guarda e legge un nome,
  // la seconda muove i privilegi di casa d'altri. Chi preferisce portarsi il
  // bot suo puo' ancora incollarne uno nel pannello, e quello vince.
  //
  // Su https://discord.com/developers/applications: OAuth2 per client id e
  // secret, Bot → Reset Token per il token. Fra i Redirect ci va
  // https://socialbot.live/discord/oidc/callback — UNO SOLO, perche' i due giri
  // tornano dalla stessa porta e a distinguerli e' lo stato monouso.
  // Senza le prime due il collegamento resta spento e il pannello lo dice;
  // senza il token resta solo la strada di chi si porta il bot suo.
  discordApp: (() => {
    const clientId = env('DISCORD_CLIENT_ID');
    const clientSecret = env('DISCORD_CLIENT_SECRET');
    // Il bot DELLA PIATTAFORMA: uno solo, che entra nei server degli streamer
    // quando loro lo invitano. Senza questo, resta solo la strada di chi si
    // porta il bot suo — e va detto prima, non fallito dopo.
    const botToken = env('DISCORD_BOT_TOKEN');
    const base = env('BASE_URL', 'http://localhost:8090').replace(/\/$/, '');
    return {
      clientId,
      clientSecret,
      botToken,
      // Un solo indirizzo di ritorno per tutt'e due i giri (lo spettatore che si
      // riconosce, lo streamer che invita il bot): a distinguerli e' lo stato
      // monouso, non l'indirizzo. Cosi' su Discord ne va registrato uno solo.
      redirectUri: env('DISCORD_REDIRECT_URI') || (base + '/discord/oidc/callback'),
      attivo: !!(clientId && clientSecret),
      bot: !!(clientId && clientSecret && botToken),
    };
  })(),

  // L'ACCESSO DI INSTAGRAM (Business Login for Instagram). Sulla dashboard di
  // Meta: Instagram → configurazione API con l'accesso tramite Instagram →
  // impostazioni dell'accesso aziendale. L'ID e la chiave sono quelli DI
  // INSTAGRAM, non l'ID dell'app di Meta. Fra gli indirizzi di ritorno ci va
  // https://socialbot.live/auth/instagram/callback. Senza tutti e due, il tasto
  // «Collega Instagram» non compare e resta la strada del token incollato.
  // Le due voci hanno una forma: l'ID e' fatto di sole cifre, la chiave di 32
  // caratteri esadecimali. Con una voce che non ha la forma il tasto porterebbe
  // a una pagina rotta di Instagram: resta spento, e il pannello di
  // amministrazione dice quale riga e cosa c'e' che non va.
  instagramApp: (() => {
    const id = env('INSTAGRAM_APP_ID');
    const segreto = env('INSTAGRAM_APP_SECRET');
    const storte = [
      ...formaStorta('INSTAGRAM_APP_ID', id, /^\d+$/, 'cifre'),
      ...formaStorta('INSTAGRAM_APP_SECRET', segreto, /^[0-9a-f]{32}$/i, 'esadecimale32'),
    ];
    return { id, segreto, storte, attivo: !!(id && segreto) && !storte.length };
  })(),

  // Promo "settimana gratis": al primo accesso, con una certa probabilità, un
  // account che non ha MAI avuto il bot riceve alcuni giorni di accesso Pro (un
  // trial, non "community"). Si revoca da sé alla scadenza.
  //
  // SPENTA per default (0). Aveva senso quando chi si registrava NON aveva
  // accesso: era un'esca per far provare il bot. Ora esiste il pacchetto
  // ESSENZIALE gratuito, quindi un nuovo iscritto ha già un bot che funziona;
  // regalargli il Pro significherebbe fargli provare tutto per poi TOGLIERGLIELO
  // dopo una settimana — un declassamento che si nota, oltre al costo di server.
  // Accendila solo come leva di marketing consapevole: PROMO_PROBABILITA=0.2.
  promo: {
    probabilita: Math.min(1, Math.max(0, Number(env('PROMO_PROBABILITA', '0')) || 0)),
    giorni: Math.max(1, parseInt(env('PROMO_GIORNI', '7'), 10) || 7),
  },
  // Le campagne in citta' (docs/CAMPAGNE.md): il giorno in cui la pubblicita'
  // va in onda, AAAA-MM-GG. Senza, la pagina dice che si apre quel giorno.
  campagne: {
    nyc: env('CAMPAGNA_NYC_DAL'),
    milano: env('CAMPAGNA_MILANO_DAL'),
    napoli: env('CAMPAGNA_NAPOLI_DAL'),
  },
};

// Scope OAuth richiesti.
// - login dashboard: nessuno scope (solo identità)
// - streamer: permessi concessi quando abilita il bot. Il bot scrive
//   in chat CON L'ACCOUNT DELLO STREAMER (chat:read/chat:edit), quindi
//   non serve nessun account bot separato.
export const SCOPES = {
  broadcaster: [
    'chat:read',                  // leggere la chat del proprio canale
    'chat:edit',                  // scrivere in chat (come lo streamer)
    'clips:edit',                 // creare clip
    'channel:read:subscriptions', // eventi sub
    'moderator:read:followers',   // eventi follow
    'channel:read:redemptions',   // riscatti punti canale (eventi)
    'channel:read:hype_train',    // l'hype train: livello, punti e chi spinge
    'bits:read',                  // la classifica dei Bit, quella vera di Twitch
    'channel:manage:redemptions', // creare/gestire i premi a punti canale (alert)
    'channel:manage:vips',        // assegnare/togliere i VIP (comando vocale, premi)
    'channel:manage:broadcast',   // cambiare categoria/titolo del canale (comando vocale)
    'channel:manage:polls',       // creare/chiudere sondaggi
    'channel:manage:predictions', // creare/risolvere predizioni
    'moderator:manage:chat_messages', // eliminare messaggi (antispam)
    'moderator:manage:banned_users',  // timeout ai recidivi (antispam)
    'moderator:manage:announcements', // annunci in chat (/announce) dai Moduli
    'moderator:manage:shoutouts',     // shoutout ufficiale (/shoutout) dai Moduli
    'moderator:read:chatters',        // chi è in chat (ore guardate / fedeltà)
    'moderation:read',                // chi sono i moderatori (per le due classifiche)
    'moderator:manage:chat_settings', // serranda dello scudo: chat ai soli follower / lenta
    'moderator:manage:shield_mode',   // Shield Mode di Twitch, alzata dallo scudo sotto attacco
    'user:manage:blocked_users',      // BLOCCO: l'unica azione che toglie davvero il follow di un bot
    'channel:manage:raids',       // Regia: avviare/annullare una raid
    'channel:edit:commercial',    // Regia: lanciare una pubblicità (ad-break)
    'channel:read:ads',           // Regia: leggere la programmazione delle pubblicità
    'channel:manage:schedule',    // La tua settimana: scriverla nel Programma del canale
    // La stream key la si chiede SOLO se lo Studio Web e' acceso: e' la chiave
    // con cui si trasmette sul canale, e tenerla a disposizione per una funzione
    // spenta e' chiedere un potere che non si usa. Segue l'interruttore, quindi
    // il giorno che lo Studio si accende il permesso torna da solo e la
    // dashboard chiede di ri-concederlo con la strada che c'e' gia'.
    ...(env('STUDIO_WEB') === '1' ? ['channel:read:stream_key'] : []),
  ],
};

// Ritorna l'elenco delle voci di configurazione critiche mancanti
// (usato dalla dashboard per la "modalità setup").
// Le voci del .env che ci sono ma sono scritte storte: nome e cosa non va, mai
// il valore.
export function configStorta() {
  return [...(config.instagramApp?.storte || [])];
}

export function missingConfig() {
  const missing = [];
  if (!config.twitchClientId) missing.push('TWITCH_CLIENT_ID');
  if (!config.twitchClientSecret) missing.push('TWITCH_CLIENT_SECRET');
  return missing;
}
