// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Database di SocialBot (SQLite): qui vivono token, streamer abilitati,
// memoria del bot (messaggi, ricordi sugli utenti, lezioni imparate),
// comandi personalizzati e registro delle clip.
import crypto from 'node:crypto';
import Database from 'better-sqlite3';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';
import { config } from './config.js';
import { cifra, decifra, eCifrato, eAttuale } from './segreti.js';
import * as bolla from './bolla.js';
import { istruzioneGenere } from './ai/genere.js';
import { nomeSu, eLoginNostro } from './identita.js';
import { makeLog } from './logger.js';
import { normChi, normTriggerArrivo, normPersona } from './features/arrivi-regola.js';
import { muroRotto, riparaMuro } from './web/stile.js';

const log = makeLog('db');

mkdirSync(config.dataDir, { recursive: true });
export const db = new Database(join(config.dataDir, 'andrybot.db'));
db.pragma('journal_mode = WAL');

db.exec(`
CREATE TABLE IF NOT EXISTS tokens (
  kind TEXT NOT NULL,              -- 'bot' | 'broadcaster'
  login TEXT NOT NULL,             -- login twitch (minuscolo) del proprietario del token
  user_id TEXT NOT NULL DEFAULT '',
  access_token TEXT NOT NULL,
  refresh_token TEXT NOT NULL DEFAULT '',
  scopes TEXT NOT NULL DEFAULT '', -- separati da spazio
  expires_at INTEGER NOT NULL DEFAULT 0,  -- epoch ms (0 = sconosciuto)
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (kind, login)
);

CREATE TABLE IF NOT EXISTS streamers (
  login TEXT PRIMARY KEY,          -- login twitch minuscolo
  display TEXT NOT NULL DEFAULT '',
  user_id TEXT NOT NULL DEFAULT '',
  status TEXT NOT NULL DEFAULT 'pending',  -- pending | approved | disabled
  bot_enabled INTEGER NOT NULL DEFAULT 1,  -- lo streamer può spegnere il bot senza perdere l'abilitazione
  settings TEXT NOT NULL DEFAULT '{}',     -- JSON: personalità, soglie clip, ecc.
  avatar TEXT NOT NULL DEFAULT '',         -- foto profilo Twitch, la riempie il server da sé
  requested_at INTEGER NOT NULL,
  approved_at INTEGER
);

CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  user TEXT NOT NULL,
  display TEXT NOT NULL DEFAULT '',
  text TEXT NOT NULL,
  from_bot INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_messages_channel_ts ON messages(channel, ts);

CREATE TABLE IF NOT EXISTS user_memories (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  user TEXT NOT NULL,
  note TEXT NOT NULL,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_user_memories ON user_memories(channel, user, ts);

CREATE TABLE IF NOT EXISTS lessons (            -- "lezioni" della riflessione periodica
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  text TEXT NOT NULL,
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_lessons ON lessons(channel, ts);

CREATE TABLE IF NOT EXISTS facts (              -- fatti stabili sul canale (chiave→valore)
  channel TEXT NOT NULL,
  key TEXT NOT NULL,
  value TEXT NOT NULL,
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, key)
);

CREATE TABLE IF NOT EXISTS commands (           -- comandi personalizzati (!nome → risposta)
  channel TEXT NOT NULL,
  name TEXT NOT NULL,
  response TEXT NOT NULL,
  created_by TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, name)
);

CREATE TABLE IF NOT EXISTS contatori (         -- contatori a comando (morti, tentativi, parole…)
  channel TEXT NOT NULL,
  comando TEXT NOT NULL,                         -- trigger in chat (senza '!'): es. "morti"
  etichetta TEXT NOT NULL DEFAULT '',            -- nome mostrato: es. "Morti"
  emoji TEXT NOT NULL DEFAULT '',                -- emoji facoltativa nell'annuncio
  valore INTEGER NOT NULL DEFAULT 0,
  step INTEGER NOT NULL DEFAULT 1,               -- di quanto sale con +
  auto_parola TEXT NOT NULL DEFAULT '',          -- se valorizzata: +1 quando appare in chat
  reward_id TEXT NOT NULL DEFAULT '',            -- premio punti canale collegato (riscatto → +step)
  overlay TEXT NOT NULL DEFAULT '',              -- JSON: aspetto/posizione del widget a schermo
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, comando)
);

-- Visite alla pagina pubblica, contate per giorno. Nessun indirizzo IP, nessun
-- cookie, niente su chi c'era: solo QUANTE volte è stata aperta. È il dato che
-- serve davvero ("la mia pagina la guarda qualcuno?") ed è anche l'unico che si
-- può raccogliere senza chiedere il consenso a nessuno.
CREATE TABLE IF NOT EXISTS link_page_visite (
  channel TEXT NOT NULL,
  giorno TEXT NOT NULL,                      -- AAAA-MM-GG
  viste INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, giorno)
);

CREATE TABLE IF NOT EXISTS link_page (       -- la pagina pubblica /u/<login>
  channel TEXT PRIMARY KEY,
  headline TEXT NOT NULL DEFAULT '',           -- titolo in cima
  tagline TEXT NOT NULL DEFAULT '',            -- sottotitolo
  template TEXT NOT NULL DEFAULT 'minimal',    -- preset di partenza
  accent TEXT NOT NULL DEFAULT '',             -- (storico) colore principale
  bg TEXT NOT NULL DEFAULT '',                 -- (storico) colore di sfondo
  links TEXT NOT NULL DEFAULT '',              -- (storico) JSON: [{icona,label,url}]
  avatar TEXT NOT NULL DEFAULT '',             -- '' = quello di Twitch · 'no' = nessuno · URL
  tema TEXT NOT NULL DEFAULT '',               -- JSON: colori, sfondo, font, forme, animazioni
  blocchi TEXT NOT NULL DEFAULT '',            -- JSON: contenuti in ordine (link, titoli, testi, social, embed…)
  attiva INTEGER NOT NULL DEFAULT 1,           -- 0 = pagina spenta (404)
  ts INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS pagina_dona (     -- la pagina delle donazioni /u/<login>/dona: stessa forma della pagina link
  channel TEXT PRIMARY KEY,
  headline TEXT NOT NULL DEFAULT '',
  tagline TEXT NOT NULL DEFAULT '',
  template TEXT NOT NULL DEFAULT 'minimal',
  accent TEXT NOT NULL DEFAULT '',
  bg TEXT NOT NULL DEFAULT '',
  links TEXT NOT NULL DEFAULT '',
  avatar TEXT NOT NULL DEFAULT '',
  tema TEXT NOT NULL DEFAULT '',
  blocchi TEXT NOT NULL DEFAULT '',
  attiva INTEGER NOT NULL DEFAULT 1,
  ts INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS dirette_annunciate (  -- l'ultima diretta gia' annunciata, per piattaforma
  channel TEXT NOT NULL,
  piattaforma TEXT NOT NULL,     -- twitch | kick | youtube | tiktok
  diretta_id TEXT NOT NULL,      -- id della diretta secondo quella piattaforma
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, piattaforma)
);

CREATE TABLE IF NOT EXISTS clips (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  clip_id TEXT NOT NULL DEFAULT '',
  url TEXT NOT NULL DEFAULT '',
  reason TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS stream_context (     -- cosa "vede" il bot nella live
  channel TEXT PRIMARY KEY,
  description TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS knowledge (          -- la conoscenza del bot per canale
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  domanda TEXT NOT NULL,                        -- domanda / parole chiave a cui risponde
  risposta TEXT NOT NULL,
  fonte TEXT NOT NULL DEFAULT 'manuale',        -- 'manuale' | 'auto' (dal sito) | 'chat' (imparata)
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_knowledge ON knowledge(channel, fonte);

CREATE TABLE IF NOT EXISTS modi_chiesti (       -- come chiedono una cosa, imparato da «intendi…?» (ai/intesa.js)
  channel TEXT NOT NULL,
  firma TEXT NOT NULL,                          -- la frase ridotta all'osso: niente nomi, indirizzi, numeri
  argomento TEXT NOT NULL,                      -- di cosa parlava
  comune INTEGER NOT NULL DEFAULT 0,            -- 1: una cosa che hanno tutti, l'unica che puo' valere altrove
  si INTEGER NOT NULL DEFAULT 0,
  no INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, firma, argomento)
);
CREATE INDEX IF NOT EXISTS idx_modi_firma ON modi_chiesti(firma, comune);

CREATE TABLE IF NOT EXISTS notifiche (          -- la campanella del pannello (features/notifiche.js)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  gruppo TEXT NOT NULL,                         -- la cosa: la stessa che torna resta una riga sola
  genere TEXT NOT NULL,                         -- canale | conto
  titolo TEXT NOT NULL DEFAULT '""',            -- JSON: una frase, o {it,en,es}
  testo TEXT NOT NULL DEFAULT '""',
  vai TEXT NOT NULL DEFAULT '',                 -- la scheda dove si rimedia, o un indirizzo nostro
  volta TEXT NOT NULL DEFAULT '',               -- l'ultima volta contata
  quante INTEGER NOT NULL DEFAULT 1,
  letta INTEGER NOT NULL DEFAULT 0,             -- quando l'ha vista
  ts INTEGER NOT NULL,
  UNIQUE (channel, gruppo)
);

CREATE TABLE IF NOT EXISTS effects (        -- "Effetti & Suoni": comandi chat → media a schermo
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  comando TEXT NOT NULL,                     -- senza '!', minuscolo, univoco per canale
  tipo TEXT NOT NULL,                        -- 'audio' | 'immagine' | 'video' | 'disegno' | 'lancio'
  file TEXT NOT NULL,                        -- nome file relativo (es. '<id>.webm')
  tier TEXT NOT NULL DEFAULT 'tutti',        -- 'tutti' | 'sub' | 'vip' | 'mod'
  cooldown INTEGER NOT NULL DEFAULT 0,       -- secondi tra un uso e il successivo
  volume INTEGER NOT NULL DEFAULT 100,       -- 0..100 (per audio/video)
  durata INTEGER NOT NULL DEFAULT 5000,      -- ms: quanto resta a schermo
  posx INTEGER,                              -- posizione a schermo in % (NULL = centrato)
  posy INTEGER,
  scala INTEGER NOT NULL DEFAULT 100,        -- dimensione in % (30..300)
  rot INTEGER NOT NULL DEFAULT 0,            -- rotazione in gradi (-180..180)
  attivo INTEGER NOT NULL DEFAULT 1,
  ts INTEGER NOT NULL
);
-- indice UNIVOCO su (channel, comando): serve anche all'UPSERT (ON CONFLICT)
CREATE UNIQUE INDEX IF NOT EXISTS idx_effects_channel_comando ON effects(channel, comando);

CREATE TABLE IF NOT EXISTS sfondi (        -- "Libreria sfondi" delle grafiche social
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  file TEXT NOT NULL,                        -- nome file relativo in data/sfondi/<channel>/
  nome TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_sfondi_channel ON sfondi(channel);

CREATE TABLE IF NOT EXISTS modules (       -- "Moduli": automazioni QUANDO→SE→ALLORA per canale
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  nome TEXT NOT NULL DEFAULT '',
  attivo INTEGER NOT NULL DEFAULT 1,
  config TEXT NOT NULL DEFAULT '{}',        -- JSON dell'intero modulo: trigger/condizioni/azioni
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_modules_channel ON modules(channel);

CREATE TABLE IF NOT EXISTS arrivi (        -- le accoglienze gia' fatte: chi, per quale modulo, in quale occasione
  channel TEXT NOT NULL,
  modulo INTEGER NOT NULL,                  -- il Modulo con l'innesco «arriva in chat»
  chi TEXT NOT NULL,                        -- piattaforma:id (o piattaforma:login se l'id non c'e')
  occasione TEXT NOT NULL,                  -- d:tw:<inizio> | d:kick:<inizio> | g:<giorno>
  volte INTEGER NOT NULL DEFAULT 0,         -- quante accoglienze ha avuto da questo modulo
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, modulo, chi)
);

CREATE TABLE IF NOT EXISTS counters (      -- contatori dei moduli (es. "morti"), per canale
  channel TEXT NOT NULL,
  nome TEXT NOT NULL,
  valore INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, nome)
);

CREATE TABLE IF NOT EXISTS friends (       -- AMICIZIA GLOBALE con le persone.
  -- COMPARTIMENTI STAGNI: qui NON si salva MAI cosa ha scritto un utente né
  -- in quale canale l'abbiamo visto — solo un'affinità che cresce interagendo.
  user TEXT PRIMARY KEY,                    -- login twitch minuscolo
  affinity REAL NOT NULL DEFAULT 0,         -- 0..100 (quanto è "amico")
  interactions INTEGER NOT NULL DEFAULT 0,
  first_seen INTEGER NOT NULL,
  last_seen INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS anima (         -- l'anima CONDIVISA di SocialBot (una riga)
  id INTEGER PRIMARY KEY CHECK (id = 1),
  data TEXT NOT NULL DEFAULT '{}',          -- JSON: nome, tratti, valori, tono, umore, energia, tormentoni
  ts INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS points (        -- "monete" (punti fedeltà) dei minigiochi, per canale
  channel TEXT NOT NULL,
  user TEXT NOT NULL,
  monete INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, user)
);

CREATE TABLE IF NOT EXISTS monete_lotti (  -- le monete a lotti: quante, e quando scadono (0 = mai). docs/ECONOMIA.md
  channel TEXT NOT NULL,
  user TEXT NOT NULL,
  scade INTEGER NOT NULL DEFAULT 0,
  quanti INTEGER NOT NULL,
  PRIMARY KEY (channel, user, scade)
);
CREATE INDEX IF NOT EXISTS idx_lotti_scade ON monete_lotti(scade);

CREATE TABLE IF NOT EXISTS monete_mov (    -- IL REGISTRO delle monete (docs/ECONOMIA.md): perdite, eventi, staff, stagioni. Novanta giorni
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  user TEXT NOT NULL,
  delta INTEGER NOT NULL,                     -- quante: piu' arrivate, meno tolte
  motivo TEXT NOT NULL,                       -- timeout | ban | cancellato | assenza | assenza-fine | stagione | staff | pannello | evento:<quale>
  chi TEXT NOT NULL DEFAULT '',               -- chi l'ha deciso: un moderatore, lo streamer; vuoto = una regola
  ricevuta TEXT NOT NULL DEFAULT '',          -- le tolte: i lotti, per rimetterli tali e quali con «Annulla»
  annullato_ts INTEGER NOT NULL DEFAULT 0,
  annullato_da TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_monete_mov ON monete_mov(channel, ts);
CREATE TABLE IF NOT EXISTS monete_giorno (  -- quante monete nascono, si spendono, tornano e scadono, giorno per giorno (UTC): le monete in circolazione
  channel TEXT NOT NULL,
  giorno TEXT NOT NULL,
  nate INTEGER NOT NULL DEFAULT 0,
  spese INTEGER NOT NULL DEFAULT 0,
  rese INTEGER NOT NULL DEFAULT 0,
  scadute INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, giorno)
);
CREATE TABLE IF NOT EXISTS monete_stagioni (-- le classifiche delle stagioni finite, prima che le monete ripartano
  channel TEXT NOT NULL,
  chiave TEXT NOT NULL,                       -- la stagione: '2026-10' o '2026-T4'
  ts INTEGER NOT NULL,
  classifica TEXT NOT NULL DEFAULT '[]',      -- [{ user, monete }], i primi dieci di chi non e' staff
  PRIMARY KEY (channel, chiave)
);

CREATE TABLE IF NOT EXISTS arena_emote (    -- l'emote con cui una persona combatte nell'arena (!emote), per canale
  channel TEXT NOT NULL,
  user TEXT NOT NULL,
  nome TEXT NOT NULL,                        -- il nome dell'emote, come si scrive in chat
  url TEXT NOT NULL,                         -- l'immagine: solo dalle CDN di Twitch o di 7TV
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, user)
);

CREATE TABLE IF NOT EXISTS watchtime (     -- ore guardate (secondi in chat mentre è live), per canale
  channel TEXT NOT NULL,
  user TEXT NOT NULL,                        -- login minuscolo
  display TEXT NOT NULL DEFAULT '',
  seconds INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, user)
);

CREATE TABLE IF NOT EXISTS presenze (      -- chi c'e', diretta dopo diretta, per canale
  channel TEXT NOT NULL,
  user TEXT NOT NULL,                        -- login minuscolo
  dirette INTEGER NOT NULL DEFAULT 0,        -- a quante dirette e' stato presente
  serie INTEGER NOT NULL DEFAULT 0,          -- dirette di fila, adesso
  record INTEGER NOT NULL DEFAULT 0,         -- la serie piu' lunga
  ultima TEXT NOT NULL DEFAULT '',           -- l'ultima diretta contata
  ultima_ts INTEGER NOT NULL DEFAULT 0,
  prima_ts INTEGER NOT NULL DEFAULT 0,       -- la prima volta che si e' visto (giro o messaggio)
  ultimo_msg INTEGER NOT NULL DEFAULT 0,     -- l'ultimo messaggio
  salutato INTEGER NOT NULL DEFAULT 0,       -- ha gia' avuto il benvenuto
  PRIMARY KEY (channel, user)
);

CREATE TABLE IF NOT EXISTS dirette_viste (  -- la diretta corrente e la precedente, per canale
  channel TEXT PRIMARY KEY,
  corrente TEXT NOT NULL DEFAULT '',
  corrente_ts INTEGER NOT NULL DEFAULT 0,
  precedente TEXT NOT NULL DEFAULT '',
  ultimo_tick INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS rapporti (      -- il rapporto di ogni diretta finita
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  inizio INTEGER NOT NULL DEFAULT 0,
  fine INTEGER NOT NULL DEFAULT 0,
  dati TEXT NOT NULL DEFAULT '{}',           -- i numeri, come li ha raccolti features/rapporto.js
  letto INTEGER NOT NULL DEFAULT 0,
  inviato TEXT NOT NULL DEFAULT '',          -- dove e' stato mandato: telegram, mail
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_rapporti_channel ON rapporti(channel, fine);

CREATE TABLE IF NOT EXISTS voce_giri (     -- a che punto e' il giro delle frasi di ogni momento (features/voce.js)
  channel TEXT NOT NULL,
  momento TEXT NOT NULL,
  giro INTEGER NOT NULL DEFAULT 0,          -- quante volte le frasi del momento sono uscite tutte
  usate TEXT NOT NULL DEFAULT '[]',         -- le frasi gia' uscite in questo giro, per impronta
  ultima TEXT NOT NULL DEFAULT '',          -- l'ultima uscita: il giro dopo non comincia da lei
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, momento)
);

CREATE TABLE IF NOT EXISTS posta_streamer ( -- l'indirizzo scelto dallo streamer per i rapporti
  channel TEXT PRIMARY KEY,
  email TEXT NOT NULL DEFAULT '',
  confermata INTEGER NOT NULL DEFAULT 0,
  impronta TEXT NOT NULL DEFAULT '',         -- il calco del codice di conferma, mai il codice
  scade INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS vips (          -- VIP assegnati dal bot (con scadenza)
  channel TEXT NOT NULL,
  user TEXT NOT NULL,                       -- login minuscolo
  user_id TEXT NOT NULL DEFAULT '',
  display TEXT NOT NULL DEFAULT '',
  until INTEGER NOT NULL DEFAULT 0,         -- epoch ms di scadenza (0 = permanente)
  dirette INTEGER NOT NULL DEFAULT 0,       -- dirette che restano (0 = non si conta a dirette)
  motivo TEXT NOT NULL DEFAULT '',          -- 'comando', 'voce', 'premio'
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, user)
);
CREATE INDEX IF NOT EXISTS idx_vips_until ON vips(until);

CREATE TABLE IF NOT EXISTS telegram (     -- notifiche Telegram: un bot+gruppo PROPRIO per streamer
  channel TEXT PRIMARY KEY,                -- login twitch minuscolo
  token TEXT NOT NULL DEFAULT '',          -- token del bot Telegram dello streamer (@BotFather)
  chat_id TEXT NOT NULL DEFAULT '',        -- id del gruppo dove notificare
  chat_titolo TEXT NOT NULL DEFAULT '',    -- nome del gruppo (solo per mostrarlo)
  bot_username TEXT NOT NULL DEFAULT '',   -- @username del bot (solo per mostrarlo)
  attivo INTEGER NOT NULL DEFAULT 0,       -- notifica "vado live" accesa?
  messaggio TEXT NOT NULL DEFAULT '',      -- testo con segnaposto (vuoto = default)
  ultima_live TEXT NOT NULL DEFAULT '',    -- id dell'ultima live notificata (anti-doppioni)
  pin_live INTEGER NOT NULL DEFAULT 1,     -- fissa l'avviso a live attiva e lo elimina a live spenta?
  msg_id TEXT NOT NULL DEFAULT '',         -- message_id dell'ultimo avviso live TWITCH (per fissarlo/eliminarlo)
  msg_id_tk TEXT NOT NULL DEFAULT '',      -- idem per l'avviso live TIKTOK (indipendente da Twitch)
  interattivo INTEGER NOT NULL DEFAULT 0,  -- il bot legge e risponde nel gruppo (webhook attivo)?
  webhook_secret TEXT NOT NULL DEFAULT '', -- segreto nel path del webhook (identifica il canale)
  ts INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS telegram_dest (  -- DOVE notificare: piu gruppi/canali, anche per topic
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,                   -- login twitch che possiede la configurazione
  chat_id TEXT NOT NULL,                   -- id del gruppo o del canale Telegram
  titolo TEXT NOT NULL DEFAULT '',         -- nome leggibile (solo per mostrarlo)
  tipo TEXT NOT NULL DEFAULT 'group',      -- group | supergroup | channel | private
  thread_id TEXT NOT NULL DEFAULT '',      -- message_thread_id del topic (vuoto = generale)
  thread_nome TEXT NOT NULL DEFAULT '',    -- nome del topic (solo per mostrarlo)
  eventi TEXT NOT NULL DEFAULT '',         -- CSV degli eventi ammessi (vuoto = tutti)
  streamer TEXT NOT NULL DEFAULT '',       -- CSV di login ammessi (vuoto = tutti)
  pin INTEGER NOT NULL DEFAULT 0,          -- fissa qui l'avviso live?
  attivo INTEGER NOT NULL DEFAULT 1,
  msg_id TEXT NOT NULL DEFAULT '',         -- ultimo avviso live inviato QUI (per fissare/eliminare)
  ts INTEGER NOT NULL DEFAULT 0,
  UNIQUE(channel, chat_id, thread_id)
);
CREATE INDEX IF NOT EXISTS idx_tgdest_ch ON telegram_dest(channel);

CREATE TABLE IF NOT EXISTS feed_fonte (   -- feed da cui accorgersi dei post nuovi
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  nome TEXT NOT NULL DEFAULT '',
  evento TEXT NOT NULL DEFAULT 'ig',       -- quale avviso: ig | yt | tt
  url TEXT NOT NULL,
  messaggio TEXT NOT NULL DEFAULT '',      -- testo personalizzato (vuoto = standard)
  attivo INTEGER NOT NULL DEFAULT 1,
  ultimo_id TEXT NOT NULL DEFAULT '',      -- ultima voce gia annunciata
  ultimo_titolo TEXT NOT NULL DEFAULT '',
  ultimo_url TEXT NOT NULL DEFAULT '',
  visto_ts INTEGER NOT NULL DEFAULT 0,     -- quando l'abbiamo controllato l'ultima volta
  errore TEXT NOT NULL DEFAULT '',         -- perche l'ultimo controllo e fallito
  ts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_feed_ch ON feed_fonte(channel);

CREATE TABLE IF NOT EXISTS telegram_msg (  -- avvisi live mandati: uno per destinazione E per streamer
  channel TEXT NOT NULL,
  dest_id INTEGER NOT NULL,
  streamer TEXT NOT NULL,
  msg_id TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, dest_id, streamer)
);

CREATE TABLE IF NOT EXISTS discord_dest (   -- DOVE notificare su Discord: piu canali, ognuno coi suoi filtri
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,                   -- login che possiede la configurazione
  canale TEXT NOT NULL,                    -- id del canale Discord (vuoto se e' un webhook)
  canale_nome TEXT NOT NULL DEFAULT '',    -- nome leggibile (solo per mostrarlo)
  webhook TEXT NOT NULL DEFAULT '',        -- la strada vecchia: un indirizzo invece di un canale
  eventi TEXT NOT NULL DEFAULT '',         -- CSV degli eventi ammessi (vuoto = tutti)
  streamer TEXT NOT NULL DEFAULT '',       -- CSV di login ammessi (vuoto = tutti)
  messaggio TEXT NOT NULL DEFAULT '',      -- il testo di QUESTA destinazione (vuoto = quello di casa)
  ruolo TEXT NOT NULL DEFAULT '',          -- id del ruolo da menzionare (vuoto = nessuno)
  chiudi INTEGER NOT NULL DEFAULT 0,       -- togli l'avviso quando la diretta finisce
  attivo INTEGER NOT NULL DEFAULT 1,
  msg_id TEXT NOT NULL DEFAULT '',         -- ultimo avviso mandato QUI (per toglierlo dopo)
  ts INTEGER NOT NULL DEFAULT 0,
  UNIQUE(channel, canale)
);
CREATE INDEX IF NOT EXISTS idx_dcdest_ch ON discord_dest(channel);

CREATE TABLE IF NOT EXISTS avvisi_recapiti (   -- un avviso in un posto (docs/DISCORD-AVVISI.md, «Il recapito»)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  trasporto TEXT NOT NULL,
  dest_id INTEGER NOT NULL,
  streamer TEXT NOT NULL,
  piattaforma TEXT NOT NULL,
  diretta TEXT NOT NULL,
  stato TEXT NOT NULL DEFAULT 'attesa',
  msg_id TEXT NOT NULL DEFAULT '',
  tentativi INTEGER NOT NULL DEFAULT 0,
  prossimo INTEGER NOT NULL DEFAULT 0,
  errore TEXT NOT NULL DEFAULT '',
  dati TEXT NOT NULL DEFAULT '{}',
  corpo TEXT NOT NULL DEFAULT '',
  aggiornato INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL DEFAULT 0,
  UNIQUE(channel, trasporto, dest_id, streamer, piattaforma, diretta)
);
CREATE INDEX IF NOT EXISTS idx_recapiti_stato ON avvisi_recapiti(trasporto, stato, prossimo);
CREATE INDEX IF NOT EXISTS idx_recapiti_chi ON avvisi_recapiti(channel, trasporto, streamer, piattaforma);

CREATE TABLE IF NOT EXISTS discord_msg (   -- avvisi mandati su Discord: uno per destinazione E per streamer
  channel TEXT NOT NULL,
  dest_id INTEGER NOT NULL,
  streamer TEXT NOT NULL,
  msg_id TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, dest_id, streamer)
);

CREATE TABLE IF NOT EXISTS telegram_visto (  -- chat e topic che il bot ha VISTO passare
  channel TEXT NOT NULL,                   -- login twitch che possiede il bot
  chat_id TEXT NOT NULL,
  thread_id TEXT NOT NULL DEFAULT '',      -- message_thread_id del topic (vuoto = generale)
  titolo TEXT NOT NULL DEFAULT '',
  tipo TEXT NOT NULL DEFAULT 'group',
  thread_nome TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, chat_id, thread_id)
);

CREATE TABLE IF NOT EXISTS telegram_amico (  -- ALTRI streamer di cui annunciare la diretta
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,                   -- login twitch che possiede la configurazione
  login TEXT NOT NULL,                     -- login twitch dell'amico
  display TEXT NOT NULL DEFAULT '',
  messaggio TEXT NOT NULL DEFAULT '',      -- template dedicato (vuoto = quello del canale)
  attivo INTEGER NOT NULL DEFAULT 1,
  ultima_live TEXT NOT NULL DEFAULT '',    -- id dell'ultima diretta annunciata (anti-doppioni)
  fonte TEXT NOT NULL DEFAULT 'mano',      -- mano = aggiunto da te · community = automatico
  ts INTEGER NOT NULL DEFAULT 0,
  UNIQUE(channel, login)
);
CREATE INDEX IF NOT EXISTS idx_tgamico_ch ON telegram_amico(channel);

CREATE TABLE IF NOT EXISTS brain_model (  -- IA locale: modello auto-addestrato per canale
  channel TEXT PRIMARY KEY,                -- login twitch minuscolo
  data TEXT NOT NULL DEFAULT '',           -- JSON: vocabolario + vettori semantici (base64)
  ts INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS passkeys (     -- passkey (WebAuthn) per rientrare senza il pass del sito
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login TEXT NOT NULL,                     -- streamer proprietario
  cred_id TEXT NOT NULL UNIQUE,            -- credential id (base64url)
  public_key TEXT NOT NULL,                -- chiave pubblica in JWK (JSON)
  alg INTEGER NOT NULL DEFAULT -7,         -- algoritmo COSE (-7 ES256, -257 RS256, -8 EdDSA)
  sign_count INTEGER NOT NULL DEFAULT 0,   -- contatore anti-clone
  nome TEXT NOT NULL DEFAULT '',           -- etichetta (es. "iPhone")
  created_at INTEGER NOT NULL,
  last_used INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_passkeys_login ON passkeys(login);

CREATE TABLE IF NOT EXISTS ingresso_sfide (      -- le prove di lavoro gia' usate: una sfida vale una volta (docs/ACCESSO-SICURO.md)
  sfida TEXT PRIMARY KEY,
  scade INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ingresso_sessioni (   -- la sessione legata: vale solo una riga che c'e', aperta e non scaduta
  sid TEXT PRIMARY KEY,                    -- 128 bit casuali, l'unica cosa che sta nel cookie
  login TEXT NOT NULL,                     -- la persona (l'identita'), non il canale
  motore TEXT NOT NULL DEFAULT '',         -- famiglia del browser: chromium | gecko | webkit | altro
  sistema TEXT NOT NULL DEFAULT '',        -- famiglia del sistema: windows | apple | linux-android | chromeos | altro
  rete TEXT NOT NULL DEFAULT '',           -- la rete abbreviata (/16, /48), mai l'indirizzo intero
  via TEXT NOT NULL DEFAULT '',            -- da che porta e' entrata
  prova INTEGER NOT NULL DEFAULT 0,        -- 1 = il secondo fattore e' stato dato
  creata INTEGER NOT NULL,
  vista INTEGER NOT NULL,
  scade INTEGER NOT NULL,
  chiusa INTEGER NOT NULL DEFAULT 0,       -- 0 = aperta; se no quando si e' chiusa
  motivo TEXT NOT NULL DEFAULT ''          -- anomalia | uscita | cambio | scaduta | altrove
);
CREATE INDEX IF NOT EXISTS idx_ingresso_sessioni_login ON ingresso_sessioni(login);
CREATE TABLE IF NOT EXISTS ingresso_registro (   -- il registro degli accessi della persona, 90 giorni
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login TEXT NOT NULL,
  ts INTEGER NOT NULL,
  evento TEXT NOT NULL,                    -- ingresso | prova | anomalia | uscita | fattore | tolto | riserva | sessioni
  motore TEXT NOT NULL DEFAULT '',
  sistema TEXT NOT NULL DEFAULT '',
  rete TEXT NOT NULL DEFAULT '',
  nota TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_ingresso_registro ON ingresso_registro(login, ts);
CREATE TABLE IF NOT EXISTS ingresso_fattori (    -- il secondo fattore oltre alla passkey: l'app dei codici e la mail
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login TEXT NOT NULL,
  tipo TEXT NOT NULL,                      -- totp | mail
  segreto TEXT NOT NULL DEFAULT '',        -- nella busta: il segreto dell'app, o l'indirizzo della mail
  impronta TEXT NOT NULL DEFAULT '',       -- della mail: per cercarla senza aprirla
  passo INTEGER NOT NULL DEFAULT 0,        -- dell'app: l'ultimo passo accettato (lo stesso codice non vale due volte)
  attivo INTEGER NOT NULL DEFAULT 0,       -- 0 = si sta attivando, 1 = vale
  creato INTEGER NOT NULL,
  UNIQUE (login, tipo, attivo)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_ingresso_mail_una ON ingresso_fattori(impronta) WHERE tipo='mail' AND attivo=1;   -- una mail per entrare e' di una persona sola
CREATE TABLE IF NOT EXISTS ingresso_codici (     -- i codici monouso: quelli per mail e quelli di riserva, solo come impronta
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login TEXT NOT NULL,
  tipo TEXT NOT NULL,                      -- mail | riserva
  scopo TEXT NOT NULL DEFAULT '',          -- per mail: prova | attiva
  impronta TEXT NOT NULL,
  scade INTEGER NOT NULL DEFAULT 0,        -- 0 = non scade (riserva)
  usato INTEGER NOT NULL DEFAULT 0,        -- 0 = buono; poi quando e' stato usato, -1 = bruciato
  tentativi INTEGER NOT NULL DEFAULT 0,
  creato INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ingresso_codici ON ingresso_codici(login, tipo, usato);
CREATE TABLE IF NOT EXISTS ingresso_iscrizioni (  -- chi si registra con la mail, finche' non l'ha confermata: un'ora, poi se ne va
  id TEXT PRIMARY KEY,                     -- 128 bit casuali, sta nella sessione di chi si registra
  segreto TEXT NOT NULL,                   -- la mail, nella busta
  impronta TEXT NOT NULL,                  -- della mail: per sapere se e' gia' di qualcuno
  segreto_parola TEXT NOT NULL DEFAULT '', -- il calco scrypt della password (se l'ha scelta), nella busta: mai la password
  lingua TEXT NOT NULL DEFAULT 'it',
  scade INTEGER NOT NULL,
  creata INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS ingresso_aiuti (     -- le richieste di aiuto di chi non riesce a entrare (docs/ACCESSO-SICURO.md, passo 5)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  pratica TEXT NOT NULL UNIQUE,            -- il numero che ha chi ha chiesto
  login TEXT NOT NULL DEFAULT '',          -- il conto trovato, o '' se non c'e' (o se e' un doppione)
  segreto TEXT NOT NULL,                   -- nella busta: quello che ha scritto (il conto, la riga, i contatti)
  problema TEXT NOT NULL DEFAULT 'altro',  -- password | fattore | mail | altro
  stato TEXT NOT NULL DEFAULT 'aperta',    -- aperta | sbloccata | rifiutata | doppione
  doppione_di TEXT NOT NULL DEFAULT '',
  creata INTEGER NOT NULL,
  decisa INTEGER NOT NULL DEFAULT 0,
  chi TEXT NOT NULL DEFAULT '',            -- chi ha deciso
  nota TEXT NOT NULL DEFAULT '',           -- come ha verificato (obbligatoria per sbloccare)
  risposta TEXT NOT NULL DEFAULT '',       -- la riga per chi ha chiesto, se rifiutata
  persi TEXT NOT NULL DEFAULT '',          -- i fattori segnati persi e tolti
  impronta TEXT NOT NULL DEFAULT '',       -- del link di sblocco: il link non si conserva
  scade INTEGER NOT NULL DEFAULT 0,        -- quando il link smette di valere
  usato INTEGER NOT NULL DEFAULT 0         -- quando il link e' stato usato (0 = mai)
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_ingresso_aiuti_aperta ON ingresso_aiuti(login) WHERE stato='aperta' AND login<>'';   -- una richiesta aperta per conto
CREATE UNIQUE INDEX IF NOT EXISTS idx_ingresso_aiuti_link ON ingresso_aiuti(impronta) WHERE impronta<>'';
CREATE TABLE IF NOT EXISTS ingresso_persone (    -- le scelte della persona sul suo accesso
  login TEXT PRIMARY KEY,
  durata INTEGER NOT NULL DEFAULT 30,      -- giorni di vita di una sessione nuova
  avviso_passkey INTEGER NOT NULL DEFAULT 0,   -- quando ha visto «hai gia' la passkey: sei a posto»
  proposta_mail INTEGER NOT NULL DEFAULT 0     -- quando ha risposto alla proposta del codice per mail
);

CREATE TABLE IF NOT EXISTS accessi (      -- accessi decisi a mano: si sommano al piano (tutto, scelte) o gli tolgono qualcosa (blocco)
  login TEXT PRIMARY KEY,
  modo TEXT NOT NULL,                     -- tutto | scelte | blocco
  funzioni TEXT NOT NULL DEFAULT '',      -- JSON {chiave: true | numero}: le scelte aperte, o le chiavi chiuse
  scade INTEGER NOT NULL DEFAULT 0,       -- 0 = mai
  nota TEXT NOT NULL DEFAULT '',
  motivo TEXT NOT NULL DEFAULT 'manuale', -- manuale | norme
  chi TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS accessi_storia (  -- ogni cambio agli accessi: chi, quando, prima e dopo
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  login TEXT NOT NULL,
  chi TEXT NOT NULL DEFAULT '',
  motivo TEXT NOT NULL DEFAULT 'manuale',
  prima TEXT NOT NULL DEFAULT '',
  dopo TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_accessi_storia ON accessi_storia(login, ts);

CREATE TABLE IF NOT EXISTS carte_live (  -- la grafica con cui si annuncia «sono live»
  channel TEXT PRIMARY KEY,
  attiva INTEGER NOT NULL DEFAULT 0,
  dati TEXT NOT NULL DEFAULT '',          -- la carta intera, come la scrive l'editor
  ts INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS carte_pagina (  -- l'anteprima del link di una pagina pubblica, se lo streamer l'ha rifatta
  channel TEXT NOT NULL,
  quale TEXT NOT NULL,                     -- link | dona | negozio | telegram (QUALI_CARTA_PAGINA)
  dati TEXT NOT NULL DEFAULT '',           -- la carta intera, come la scrive l'editor
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, quale)
);

CREATE TABLE IF NOT EXISTS managers (     -- moderatori che possono gestire la dashboard di uno streamer
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,                   -- canale (streamer proprietario) minuscolo
  login TEXT NOT NULL,                      -- login twitch del moderatore
  display TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'moderatore',  -- per ora un solo ruolo; predisposto per livelli futuri
  status TEXT NOT NULL DEFAULT 'invitato',  -- 'invitato' (link non ancora accettato) | 'attivo'
  invite_token TEXT NOT NULL DEFAULT '',    -- token dell'invito finché non accettato
  invite_expires INTEGER NOT NULL DEFAULT 0,-- scadenza dell'invito (epoch ms)
  invited_by TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL,
  last_seen INTEGER NOT NULL DEFAULT 0
);
CREATE UNIQUE INDEX IF NOT EXISTS idx_managers_channel_login ON managers(channel, login);
CREATE INDEX IF NOT EXISTS idx_managers_login ON managers(login);

CREATE TABLE IF NOT EXISTS quotes (       -- citazioni della chat (!cita)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  n INTEGER NOT NULL,                       -- numero progressivo per canale (stabile: !cita 12)
  text TEXT NOT NULL,
  added_by TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_quotes_channel ON quotes(channel, n);

CREATE TABLE IF NOT EXISTS battute (     -- il serbatoio delle battute del canale (!battuta)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  n INTEGER NOT NULL,                     -- numero stabile per canale: !battuta 7 punta sempre a quella
  testo TEXT NOT NULL,
  added_by TEXT NOT NULL DEFAULT '',
  fonte TEXT NOT NULL DEFAULT 'mano',     -- 'mano' = scritta dallo streamer, 'ia' = inventata e tenuta
  usata_ts INTEGER NOT NULL DEFAULT 0,    -- quando e' stata detta l'ultima volta: per non ripetersi
  dette INTEGER NOT NULL DEFAULT 0,       -- quante volte e' stata detta
  risate INTEGER NOT NULL DEFAULT 0,      -- quante volte la chat ha riso davvero (misurato, non stimato)
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_battute_channel ON battute(channel, n);

CREATE TABLE IF NOT EXISTS compleanni (   -- compleanni dei membri del gruppo Telegram
  channel TEXT NOT NULL,                   -- login twitch (proprietario del bot Telegram)
  tg_user_id TEXT NOT NULL,                -- id Telegram del membro (o "man_..." se aggiunto a mano)
  nome TEXT NOT NULL DEFAULT '',
  giorno INTEGER NOT NULL,
  mese INTEGER NOT NULL,
  last_auguri INTEGER NOT NULL DEFAULT 0,  -- anno dell'ultimo augurio nel gruppo (anti-doppioni)
  last_auguri_chat INTEGER NOT NULL DEFAULT 0,  -- anno dell'ultimo augurio in chat (anti-doppioni)
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, tg_user_id)
);
CREATE INDEX IF NOT EXISTS idx_compleanni_data ON compleanni(channel, mese, giorno);

CREATE TABLE IF NOT EXISTS tg_membri (    -- roster dei membri visti scrivere nel gruppo Telegram
  channel TEXT NOT NULL,                   -- login twitch (proprietario del bot)
  tg_user_id TEXT NOT NULL,                -- id Telegram del membro
  nome TEXT NOT NULL DEFAULT '',
  username TEXT NOT NULL DEFAULT '',
  ultimo INTEGER NOT NULL DEFAULT 0,       -- ultima volta visto (per ordinare)
  PRIMARY KEY (channel, tg_user_id)
);
CREATE INDEX IF NOT EXISTS idx_tgmembri_ch ON tg_membri(channel, ultimo);
CREATE TABLE IF NOT EXISTS tg_attesa (    -- chi e' entrato nel gruppo e deve ancora premere il tasto
  channel TEXT NOT NULL,                   -- login twitch (proprietario del bot)
  chat_id TEXT NOT NULL,                   -- gruppo in cui e' entrato
  tg_user_id TEXT NOT NULL,                -- chi e' entrato
  nome TEXT NOT NULL DEFAULT '',
  msg_id TEXT NOT NULL DEFAULT '',         -- il messaggio col tasto, da cancellare quando finisce
  scad INTEGER NOT NULL DEFAULT 0,         -- quando scade l'attesa
  PRIMARY KEY (channel, chat_id, tg_user_id)
);
CREATE INDEX IF NOT EXISTS idx_tgattesa_scad ON tg_attesa(scad);
CREATE TABLE IF NOT EXISTS tg_scudo (     -- chi ha CHIESTO di entrare nel gruppo e passa dalla pagina dello scudo
  channel TEXT NOT NULL,                   -- login twitch (proprietario del bot)
  chat_id TEXT NOT NULL,                   -- il gruppo
  tg_user_id TEXT NOT NULL,                -- chi chiede
  nome TEXT NOT NULL DEFAULT '',           -- il nome Telegram, per riconoscerlo nel pannello
  titolo TEXT NOT NULL DEFAULT '',         -- il nome del gruppo, per dirlo nella pagina
  lingua TEXT NOT NULL DEFAULT '',         -- la lingua della pagina
  query_id TEXT NOT NULL DEFAULT '',       -- la richiesta data al guardiano ('' se la pagina e' arrivata in privato)
  stato TEXT NOT NULL DEFAULT 'attesa',    -- attesa | passata | bocciata | admin | dentro | errore
  motivo TEXT NOT NULL DEFAULT '',         -- perche' e' finita cosi' (prova, domande, scaduta, aiuto…)
  codice TEXT NOT NULL DEFAULT '',         -- la prova dell'immagine di adesso ('' = da chiedere)
  tentativi INTEGER NOT NULL DEFAULT 0,    -- sull'immagine di adesso
  immagini INTEGER NOT NULL DEFAULT 0,
  scad INTEGER NOT NULL DEFAULT 0,         -- quando scade l'attesa
  ts INTEGER NOT NULL DEFAULT 0,           -- quando ha chiesto
  fine INTEGER NOT NULL DEFAULT 0,         -- quando e' finita
  PRIMARY KEY (channel, chat_id, tg_user_id)
);
CREATE INDEX IF NOT EXISTS idx_tgscudo_scad ON tg_scudo(stato, scad);
CREATE TABLE IF NOT EXISTS morti_schede (   -- la libreria delle schermate, di tutti
  id TEXT PRIMARY KEY,
  radice TEXT NOT NULL DEFAULT '',         -- la prima versione di questa cosa: e' lei che si segue
  da TEXT NOT NULL DEFAULT '',             -- da quale versione viene
  versione INTEGER NOT NULL DEFAULT 1,
  gioco TEXT NOT NULL DEFAULT '',          -- chiave: minuscolo, senza accenti, spazi singoli
  gioco_nome TEXT NOT NULL DEFAULT '',     -- come l'ha scritto chi l'ha pubblicata
  lingua TEXT NOT NULL DEFAULT 'nessuna',
  firme TEXT NOT NULL DEFAULT '[]',
  autore TEXT NOT NULL DEFAULT '',
  nato INTEGER NOT NULL DEFAULT 0,
  presa INTEGER NOT NULL DEFAULT 0,        -- quante volte qualcuno se l'e' copiata
  tolta INTEGER NOT NULL DEFAULT 0         -- il proprietario puo' togliere qualunque scheda
);
CREATE INDEX IF NOT EXISTS idx_mortischede_gioco ON morti_schede(gioco, lingua);
CREATE INDEX IF NOT EXISTS idx_mortischede_radice ON morti_schede(radice, versione);
CREATE INDEX IF NOT EXISTS idx_mortischede_autore ON morti_schede(autore, nato);
CREATE TABLE IF NOT EXISTS gsi_stato (     -- l'ultimo numero che il gioco ha detto di se'
  channel TEXT PRIMARY KEY,                -- login twitch
  partita TEXT NOT NULL DEFAULT '',        -- gioco + partita: quando cambia, si ribasa
  morti INTEGER NOT NULL DEFAULT 0,        -- il TOTALE di quella partita, non un conto nostro
  quando INTEGER NOT NULL DEFAULT 0        -- l'ultima volta che il gioco ha parlato
);
CREATE TABLE IF NOT EXISTS discord_ruoli (   -- il gestore dei privilegi: il bot DELLO STREAMER sul SUO server
  channel TEXT PRIMARY KEY,                  -- login twitch minuscolo
  token TEXT NOT NULL DEFAULT '',            -- token del bot Discord dello streamer (cifrato)
  guild TEXT NOT NULL DEFAULT '',            -- id del server Discord
  guild_nome TEXT NOT NULL DEFAULT '',       -- nome del server (solo per mostrarlo)
  bot_nome TEXT NOT NULL DEFAULT '',         -- nome del bot (solo per mostrarlo)
  attivo INTEGER NOT NULL DEFAULT 0,         -- il giro gira?
  regole TEXT NOT NULL DEFAULT '[]',         -- JSON: [{tipo, ruolo, soglia}]
  ultimo_giro INTEGER NOT NULL DEFAULT 0,    -- quando e' passato l'ultima volta
  ultimo_esito TEXT NOT NULL DEFAULT '{}',   -- JSON: cosa ha fatto e cosa non ha potuto fare
  ts INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS discord_link (    -- chi ha detto «questo account Discord sono io»
  channel TEXT NOT NULL,                     -- il consenso vale per UN canale: non e' una rubrica globale
  login TEXT NOT NULL,                       -- login twitch dello spettatore
  user_id TEXT NOT NULL DEFAULT '',          -- id twitch (per chiedere a Twitch chi e')
  dc_id TEXT NOT NULL,                       -- id Discord
  dc_nome TEXT NOT NULL DEFAULT '',          -- nome Discord (solo per mostrarlo)
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, login)
);
CREATE INDEX IF NOT EXISTS idx_dclink_dc ON discord_link(channel, dc_id);
CREATE TABLE IF NOT EXISTS discord_attesa (  -- chi ha detto a Discord chi e', e aspetta di dirlo in chat
  codice TEXT PRIMARY KEY,                   -- sei caratteri, vivono dieci minuti
  channel TEXT NOT NULL,                     -- vale per un canale solo
  dc_id TEXT NOT NULL,                       -- l'account Discord che ha autorizzato
  dc_nome TEXT NOT NULL DEFAULT '',          -- il suo nome (solo per mostrarlo)
  scad INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_dcattesa_dc ON discord_attesa(channel, dc_id);
CREATE TABLE IF NOT EXISTS giochi (          -- giochi personalizzati per canale (manche)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  tipo TEXT NOT NULL,                         -- 'trivia' | 'parola'
  nome TEXT NOT NULL DEFAULT '',
  config TEXT NOT NULL DEFAULT '{}',          -- domande/parole + opzioni (JSON)
  attivo INTEGER NOT NULL DEFAULT 1,
  ts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_giochi_ch ON giochi(channel);
CREATE TABLE IF NOT EXISTS voce_streamer (   -- trascrizioni della voce PARLATA dello streamer (materiale di stile)
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  testo TEXT NOT NULL,
  ts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_voce_ch ON voce_streamer(channel, ts);
CREATE TABLE IF NOT EXISTS subscriptions (   -- abbonamenti self-service (Stripe/Link)
  login TEXT PRIMARY KEY,                     -- login twitch dello streamer abbonato
  tier TEXT NOT NULL DEFAULT 'free',          -- piano base: free|base|community (pro=legacy)
  pacchetti TEXT NOT NULL DEFAULT '',         -- add-on à la carte attivi (CSV di id)
  status TEXT NOT NULL DEFAULT 'none',        -- none|active|trialing|past_due|canceled
  stripe_customer TEXT NOT NULL DEFAULT '',   -- id cliente Stripe (per il portale)
  stripe_sub TEXT NOT NULL DEFAULT '',        -- id abbonamento Stripe
  current_period_end INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS spotify_tokens ( -- connettore Spotify per le richieste musicali (per canale)
  login TEXT PRIMARY KEY,                     -- login twitch del canale
  access TEXT NOT NULL DEFAULT '',            -- access token (breve durata)
  refresh TEXT NOT NULL DEFAULT '',           -- refresh token (lunga durata)
  scadenza INTEGER NOT NULL DEFAULT 0,        -- ms epoch di scadenza dell'access token
  client_id TEXT NOT NULL DEFAULT '',         -- app Spotify DELLO STREAMER (Client ID)
  client_secret TEXT NOT NULL DEFAULT '',     -- app Spotify dello streamer (Client Secret)
  updated_at INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS tiktok_tokens ( -- connettore TikTok (Display API) per l'avviso "nuovo post", per canale
  login TEXT PRIMARY KEY,                     -- login twitch del canale
  access TEXT NOT NULL DEFAULT '',            -- access token (breve durata)
  refresh TEXT NOT NULL DEFAULT '',           -- refresh token (lunga durata, ~365g)
  scadenza INTEGER NOT NULL DEFAULT 0,        -- ms epoch di scadenza dell'access token
  refresh_scadenza INTEGER NOT NULL DEFAULT 0,-- ms epoch di scadenza del refresh token
  open_id TEXT NOT NULL DEFAULT '',           -- id opaco dell'account TikTok collegato
  username TEXT NOT NULL DEFAULT '',          -- @username TikTok (solo per mostrarlo nella UI)
  updated_at INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS seventv_tokens ( -- connettore 7TV: gestione emote del canale (per canale)
  login TEXT PRIMARY KEY,                     -- login twitch del canale
  token TEXT NOT NULL DEFAULT '',            -- JWT dell'account 7TV dello streamer (proprietario del set)
  user_id TEXT NOT NULL DEFAULT '',          -- id utente 7TV
  username TEXT NOT NULL DEFAULT '',          -- @username 7TV (solo per la UI)
  set_id TEXT NOT NULL DEFAULT '',           -- id dell'emote-set attivo del canale
  updated_at INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS telegram_login ( -- "Accedi con Telegram" / Mini App: id utente TG → canale twitch
  tg_id TEXT PRIMARY KEY,                     -- id numerico dell'utente Telegram
  login TEXT NOT NULL,                        -- login twitch (identità) collegato
  username TEXT NOT NULL DEFAULT '',          -- @username Telegram (per la UI)
  nome TEXT NOT NULL DEFAULT '',              -- nome mostrato Telegram (per la UI)
  created_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_tglogin_login ON telegram_login(login);
CREATE TABLE IF NOT EXISTS discord_accesso ( -- «entra con Discord»: id Discord → canale dc.<nome>
  dc_id TEXT PRIMARY KEY,                     -- id numerico dell'account Discord
  login TEXT NOT NULL,                        -- il canale che gli appartiene
  nome TEXT NOT NULL DEFAULT '',              -- come si chiama su Discord (per la UI)
  created_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_dcaccesso_login ON discord_accesso(login);
CREATE TABLE IF NOT EXISTS linee_guida (     -- regole/limiti che lo streamer dà a "lia": lei le rispetta SEMPRE
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  testo TEXT NOT NULL,
  ts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_guida_ch ON linee_guida(channel, ts);
CREATE TABLE IF NOT EXISTS diario (          -- diario di crescita di "lia": risvegli, obiettivi, cose capite
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  tipo TEXT NOT NULL DEFAULT 'nota',
  testo TEXT NOT NULL,
  ts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_diario_ch ON diario(channel, ts);
CREATE TABLE IF NOT EXISTS point_alerts (    -- premi a PUNTI CANALE Twitch → alert (effetto e/o messaggio)
  channel TEXT NOT NULL,
  reward_id TEXT NOT NULL,
  titolo TEXT NOT NULL DEFAULT '',
  costo INTEGER NOT NULL DEFAULT 0,
  effetto TEXT NOT NULL DEFAULT '',          -- comando effetto da lanciare (overlay/suono)
  testo TEXT NOT NULL DEFAULT '',            -- messaggio in chat ({user} = chi riscatta)
  opzioni TEXT NOT NULL DEFAULT '',          -- JSON: posizione a schermo + green screen dell'effetto
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, reward_id)
);

CREATE TABLE IF NOT EXISTS seguiti (         -- chi ha gia' seguito il canale: un follow ripetuto non e' un follower nuovo
  channel TEXT NOT NULL,
  chi TEXT NOT NULL,                         -- 'twitch:<id>' | 'kick:<nome>'
  primo INTEGER NOT NULL,                    -- la prima volta che l'abbiamo visto seguire
  ultimo INTEGER NOT NULL,                   -- l'ultima volta che SAPPIAMO che seguiva (un follow, o la semina)
  volte INTEGER NOT NULL DEFAULT 1,
  PRIMARY KEY (channel, chi)
);

CREATE TABLE IF NOT EXISTS follower_elenco (  -- chi ti segue su Twitch, per guardare la lista e pulirla (features/follower.js)
  channel TEXT NOT NULL,
  user_id TEXT NOT NULL,
  login TEXT NOT NULL DEFAULT '',
  nome TEXT NOT NULL DEFAULT '',
  seguito INTEGER NOT NULL DEFAULT 0,        -- quando ha seguito, per Twitch
  creato INTEGER NOT NULL DEFAULT 0,         -- quando e' nato l'account: 0 non ancora chiesto, -1 Twitch non lo trova piu'
  foto_base INTEGER NOT NULL DEFAULT 0,      -- 1 se la foto e' quella di base (la foto non si tiene)
  bio_vuota INTEGER NOT NULL DEFAULT 0,      -- 1 se la bio e' vuota (la bio non si tiene)
  tipo TEXT NOT NULL DEFAULT '',             -- '' | 'affiliate' | 'partner'
  ruolo TEXT NOT NULL DEFAULT '',            -- 'mod' | 'vip' | 'sub' | '', all'ultima lettura
  fiducia INTEGER NOT NULL DEFAULT 0,        -- quanto e' di casa nel canale, all'ultimo giro
  visto INTEGER NOT NULL DEFAULT 0,          -- l'ultima volta che l'abbiamo visto seguire
  uscito INTEGER NOT NULL DEFAULT 0,         -- quando ci siamo accorti che non segue piu' (0: segue)
  stato TEXT NOT NULL DEFAULT '',            -- '' | 'tolto' | 'bloccato' | 'apposto'
  stato_ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, user_id)
);
CREATE INDEX IF NOT EXISTS follower_elenco_login ON follower_elenco(channel, login);

CREATE TABLE IF NOT EXISTS stato_vivo (      -- lo stato dei motori che deve sopravvivere a un riavvio
  channel TEXT NOT NULL,
  chiave TEXT NOT NULL,                      -- 'giveaway' | 'penitenza' | 'assetto' | 'ritmo' | 'arena-quote'
  dato TEXT NOT NULL DEFAULT '{}',           -- JSON dello stato, letto solo dal motore che l'ha scritto
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, chiave)
);
CREATE TABLE IF NOT EXISTS conti_donazioni (   -- il conto Stripe dello streamer (suo, aperto e gestito da lui) con cui riceve le donazioni
  login TEXT PRIMARY KEY,
  stripe_account TEXT NOT NULL DEFAULT '',     -- non usata: resta per i database gia' creati
  paese TEXT NOT NULL DEFAULT 'IT',            -- non usata: resta per i database gia' creati
  pronto INTEGER NOT NULL DEFAULT 0,           -- 1 finche' la chiave risponde
  dettagli INTEGER NOT NULL DEFAULT 0,         -- non usata: resta per i database gia' creati
  verificato_at INTEGER NOT NULL DEFAULT 0,    -- ultima volta che la chiave ha risposto
  updated_at INTEGER NOT NULL DEFAULT 0,
  chiave TEXT NOT NULL DEFAULT '',             -- la chiave con restrizioni che lo streamer ci affida (nella busta)
  prodotto TEXT NOT NULL DEFAULT '',           -- prod_… «Donazione», creato nel suo conto quando la chiave si verifica
  nota TEXT NOT NULL DEFAULT '',               -- cosa non va con la chiave, con le parole di Stripe (vuota = tutto bene)
  rimborsi INTEGER NOT NULL DEFAULT 0          -- 1 se la chiave ha il permesso «Refunds» (provato alla verifica): serve ai colpi pagati in euro
);
CREATE TABLE IF NOT EXISTS bolle (             -- la bolla di sicurezza di chi l'ha creata (src/bolla.js, docs/BOLLA.md)
  login TEXT PRIMARY KEY,
  sale TEXT NOT NULL,                          -- il sale che la passkey usa per dare il suo segreto (non e' un segreto)
  serrature TEXT NOT NULL,                     -- i modi di aprirla: la chiave della bolla incartata da ognuno (nella busta)
  extra INTEGER NOT NULL DEFAULT 0,            -- 1 se dentro ci sono anche le chiavi dei pagamenti
  creata INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS conti_satispay (    -- il conto Satispay Business dello streamer (suo), per le donazioni
  login TEXT PRIMARY KEY,
  key_id TEXT NOT NULL DEFAULT '',             -- il KeyId che Satispay ha dato alla nostra chiave pubblica
  chiave TEXT NOT NULL DEFAULT '',             -- la chiave privata RSA con cui si firmano le richieste (nella busta)
  pronto INTEGER NOT NULL DEFAULT 0,           -- 1 finche' la firma viene accettata
  nota TEXT NOT NULL DEFAULT '',               -- cosa non va, con le parole di Satispay (vuota = tutto bene)
  verificato_at INTEGER NOT NULL DEFAULT 0,
  updated_at INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS diretta_dest (      -- dove va la diretta dallo Studio (docs/DIRETTA.md): Kick, YouTube o altro RTMP
  login TEXT NOT NULL,
  id TEXT NOT NULL,
  nome TEXT NOT NULL DEFAULT '',               -- come la chiama lo streamer («Kick», «YouTube»)
  server TEXT NOT NULL DEFAULT '',             -- l'indirizzo RTMP senza la chiave: si puo' mostrare
  chiave TEXT NOT NULL DEFAULT '',             -- la chiave di trasmissione (nella busta, mai rimandata al browser)
  attiva INTEGER NOT NULL DEFAULT 1,
  updated_at INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (login, id)
);
CREATE TABLE IF NOT EXISTS studio_scene (      -- le scene dello Studio (docs/DIRETTA.md, «La memoria»): il documento intero, nella busta
  login TEXT PRIMARY KEY,
  dati TEXT NOT NULL DEFAULT '',               -- il documento del modello (studio-modello.js), cifrato: nomi di file e testi sono della persona
  versione INTEGER NOT NULL DEFAULT 0,         -- cresce a ogni salvataggio: chi salva dice su quale e' nato, cosi' due finestre non si cancellano a vicenda
  updated_at INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS studio_dispositivi ( -- telefoni e altri computer collegati allo Studio come fotocamere (docs/DIRETTA.md, «Più dispositivi, una regia»)
  login TEXT NOT NULL,
  id TEXT NOT NULL,
  nome TEXT NOT NULL DEFAULT '',               -- come lo chiama lo streamer («iPhone di …»): nella busta
  impronta TEXT NOT NULL DEFAULT '',           -- sha256 della chiave del dispositivo: la chiave non si conserva
  comanda INTEGER NOT NULL DEFAULT 0,          -- se da quel dispositivo si puo' anche fare regia
  creato INTEGER NOT NULL DEFAULT 0,
  visto INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (login, id)
);
CREATE TABLE IF NOT EXISTS donazioni (         -- il registro delle donazioni: quelle in attesa di pagamento e quelle pagate
  id TEXT PRIMARY KEY,                         -- 'stripe:cs_…' | 'satispay:<nostro id>' | 'kofi:<login>:<message_id>' | 'ext:<login>:<id>'
  login TEXT NOT NULL,
  fonte TEXT NOT NULL DEFAULT 'stripe',        -- stripe | satispay | kofi | ext
  stato TEXT NOT NULL DEFAULT 'attesa',        -- attesa | pagata | scaduta
  importo INTEGER NOT NULL DEFAULT 0,          -- in centesimi
  valuta TEXT NOT NULL DEFAULT 'EUR',
  nome TEXT NOT NULL DEFAULT '',
  messaggio TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL DEFAULT 0,
  pagata_at INTEGER NOT NULL DEFAULT 0,
  riferimento TEXT NOT NULL DEFAULT '',        -- il pagamento presso chi lo ha mosso (pi_… di Stripe, id di Satispay), per rimborsare da qui
  rimborsata_at INTEGER NOT NULL DEFAULT 0,
  media TEXT NOT NULL DEFAULT '',              -- l'immagine allegata da chi dona (file nella cartella degli effetti del canale), '' = nessuna
  media_tipo TEXT NOT NULL DEFAULT '',         -- immagine | video (una GIF diventa video)
  media_durata INTEGER NOT NULL DEFAULT 0,     -- ms, per i video
  media_stato TEXT NOT NULL DEFAULT '',        -- attesa (aspetta l'ok) | ok (mandata in onda) | no (scartata o sotto la soglia)
  media_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_donazioni_login ON donazioni(login, stato, pagata_at);
CREATE TABLE IF NOT EXISTS colpi (             -- gli attacchi degli spettatori (docs/COLPI.md): una riga per mira
  id TEXT PRIMARY KEY,
  login TEXT NOT NULL,
  codice TEXT NOT NULL,                        -- il codice per i Bit e i punti canale, unico fra le mire aperte del canale
  voce TEXT NOT NULL,                          -- la voce del listino
  comando TEXT NOT NULL,                       -- l'effetto che parte
  nome TEXT NOT NULL DEFAULT '',               -- il nome della voce, come lo vede lo spettatore
  x REAL NOT NULL, y REAL NOT NULL,            -- il centro del colpo, in percento del quadro 16:9
  scala INTEGER NOT NULL DEFAULT 100,
  chi TEXT NOT NULL DEFAULT '',                -- il nome che compare accanto al colpo (per una presenza, la sua frase: «Marta è presente»)
  prezzi TEXT NOT NULL DEFAULT '{}',           -- i prezzi del listino al momento della mira (euro in centesimi, punti, bit)
  versati INTEGER NOT NULL DEFAULT 0,          -- i Bit gia' arrivati per questa mira: si sommano, nessun cheer va perso
  stato TEXT NOT NULL DEFAULT 'attesa',        -- attesa | pagata (da consegnare) | sparata (vista dall'overlay) | rimborsata | scaduta
  metodo TEXT NOT NULL DEFAULT '',             -- euro | punti | bit: con cosa e' stata pagata; presenza: gratis, dalla chat, una per diretta
  riferimento TEXT NOT NULL DEFAULT '',        -- la donazione (stripe:cs_… / satispay:…) aperta per pagarla, o il riscatto / il cheer che l'ha pagata
  creata INTEGER NOT NULL DEFAULT 0,
  scade INTEGER NOT NULL DEFAULT 0,
  pagata_at INTEGER NOT NULL DEFAULT 0,        -- quando il pagamento e' arrivato: da li' corre il tempo per consegnarla
  tentata_at INTEGER NOT NULL DEFAULT 0,       -- l'ultima volta che e' stata mandata all'overlay
  premio TEXT NOT NULL DEFAULT '',             -- punti canale: il premio e il riscatto da chiudere (FULFILLED o CANCELED)
  spettatore TEXT NOT NULL DEFAULT '',         -- l'id Twitch di chi ha mirato con l'accesso: il suo cheer o il suo riscatto la pagano senza codice
  sparata_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_colpi_pagate ON colpi(stato) WHERE stato='pagata';
CREATE UNIQUE INDEX IF NOT EXISTS idx_colpi_codice ON colpi(login, codice) WHERE stato='attesa';
CREATE INDEX IF NOT EXISTS idx_colpi_rif ON colpi(riferimento);
-- una presenza per spettatore per diretta: il riferimento e' «presenza:<diretta>:<chi>»,
-- e finche' e' in arrivo o mostrata ce n'e' una sola. Una che non si e' vista esce
-- dall'indice (scaduta) e si puo' rifare.
CREATE UNIQUE INDEX IF NOT EXISTS idx_colpi_presenza ON colpi(riferimento) WHERE metodo='presenza' AND stato IN ('pagata','sparata');
CREATE TABLE IF NOT EXISTS pew_serie (       -- la serie della presenza di Pewpewify (docs/COLPI.md): una riga per spettatore
  channel TEXT NOT NULL,
  chi TEXT NOT NULL,                           -- piattaforma:id di chi si presenta
  ultima TEXT NOT NULL DEFAULT '',             -- la diretta dell'ultima presenza (arrivi.occasioneDiretta)
  serie INTEGER NOT NULL DEFAULT 0,            -- quante di fila, con l'ultima
  record INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, chi)
);
CREATE TABLE IF NOT EXISTS presenti (        -- chi ha scritto «!presente» (docs/COLPI.md, «La presenza come porta»): una riga per nome
  channel TEXT NOT NULL,
  chi TEXT NOT NULL,                           -- piattaforma:id, o piattaforma:@login
  occasione TEXT NOT NULL,                     -- la diretta (arrivi.occasioneDiretta) dell'ultima volta
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, chi)
);
CREATE TABLE IF NOT EXISTS walkon (          -- il walk-on di chi e' sub (docs/WALKON.md): una riga per persona per canale
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  persona TEXT NOT NULL,                       -- l'id Twitch, k:<id> su Kick (la persona dei Pew)
  piattaforma TEXT NOT NULL DEFAULT 'twitch',
  login TEXT NOT NULL DEFAULT '',
  nome TEXT NOT NULL DEFAULT '',
  lingua TEXT NOT NULL DEFAULT 'it',           -- la lingua con cui ha salvato: quella dell'esito
  scelta TEXT NOT NULL DEFAULT 'file' CHECK (scelta IN ('effetto','file')),
  effetto TEXT NOT NULL DEFAULT '',            -- il comando di un effetto del canale
  file TEXT NOT NULL DEFAULT '',               -- il nome fatto dal server, in DATA_DIR/walkon/<canale>/
  file_tipo TEXT NOT NULL DEFAULT '',          -- immagine | video | audio
  file_durata INTEGER NOT NULL DEFAULT 0,
  testo TEXT NOT NULL DEFAULT '',
  stato TEXT NOT NULL DEFAULT 'attesa' CHECK (stato IN ('attesa','approvato','rifiutato')),
  sospeso INTEGER NOT NULL DEFAULT 0,          -- un segno accanto allo stato: chi torna sub torna com'era
  versione INTEGER NOT NULL DEFAULT 1,         -- si approva quello che si vede: la decisione porta la versione
  verificato INTEGER NOT NULL DEFAULT 0,       -- i requisiti provati quando si e' salvato (0: da verificare)
  motivo TEXT NOT NULL DEFAULT '',
  creato INTEGER NOT NULL,
  aggiornato INTEGER NOT NULL,
  deciso INTEGER NOT NULL DEFAULT 0,
  deciso_da TEXT NOT NULL DEFAULT '',
  UNIQUE (channel, persona)
);
CREATE TABLE IF NOT EXISTS walkon_entrate (  -- una entrata per persona per diretta: la chiave e' la riga
  channel TEXT NOT NULL,
  occasione TEXT NOT NULL,                     -- la diretta (arrivi.occasioneDiretta)
  persona TEXT NOT NULL,
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, occasione, persona)
);
CREATE TABLE IF NOT EXISTS walkon_registro ( -- ogni salvataggio, decisione e cancellazione: chi, quando, cosa
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  persona TEXT NOT NULL,
  nome TEXT NOT NULL DEFAULT '',
  versione INTEGER NOT NULL DEFAULT 0,
  azione TEXT NOT NULL,
  chi TEXT NOT NULL DEFAULT '',
  motivo TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_walkon_registro ON walkon_registro(channel, id);
CREATE TABLE IF NOT EXISTS walkon_posta (    -- la mail dell'esito, in una tabella sua: nessuna lettura del walk-on la porta con se'
  channel TEXT NOT NULL,
  persona TEXT NOT NULL,
  versione INTEGER NOT NULL,                   -- vale per la versione con cui e' stata data
  busta TEXT NOT NULL,                         -- segreti.cifra, col suo posto
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, persona)
);
CREATE TABLE IF NOT EXISTS pew_dirette (     -- le dirette del canale, in ordine: «di fila» vuol dire una dopo l'altra in questo elenco
  channel TEXT NOT NULL,
  occasione TEXT NOT NULL,
  ts INTEGER NOT NULL,                         -- quando si e' vista la prima volta
  PRIMARY KEY (channel, occasione)
);
CREATE TABLE IF NOT EXISTS pew_bit (          -- chi ha Bit da spendere sulla pagina di Pewpewify (docs/COLPI.md): una riga per spettatore
  channel TEXT NOT NULL,
  chi TEXT NOT NULL,                           -- l'id Twitch: il nome si cambia, l'id no
  nome TEXT NOT NULL DEFAULT '',               -- l'ultimo login visto, per il pannello
  ts INTEGER NOT NULL,                         -- l'ultimo movimento
  PRIMARY KEY (channel, chi)
);
CREATE TABLE IF NOT EXISTS pew_bit_lotti (    -- i Bit da spendere a lotti: quanti, e quando scadono (0 = mai). Il saldo e' la somma dei lotti vivi
  channel TEXT NOT NULL,
  chi TEXT NOT NULL,
  scade INTEGER NOT NULL DEFAULT 0,
  quanti INTEGER NOT NULL,
  PRIMARY KEY (channel, chi, scade)
);
CREATE INDEX IF NOT EXISTS idx_pew_bit_lotti_scade ON pew_bit_lotti(scade) WHERE scade>0;
CREATE TABLE IF NOT EXISTS pew_zaino (        -- lo zaino di Pewpewify (docs/COLPI.md, «Lo zaino»): un colpo comprato per dopo, una riga per colpo
  id TEXT PRIMARY KEY,
  channel TEXT NOT NULL,
  chi TEXT NOT NULL,                           -- l'id di chi l'ha comprato (Twitch: l'id; altre piattaforme: piattaforma:id)
  nome TEXT NOT NULL DEFAULT '',               -- il suo login, per il pannello
  voce TEXT NOT NULL,                          -- la voce del listino
  stato TEXT NOT NULL DEFAULT 'pieno',         -- pieno (da lanciare) | usato (lanciato: la mira e' in usato_da) | scaduto
  mira TEXT NOT NULL,                          -- la mira che l'ha comprato (col pagamento, per rendere i saldi alla scadenza)
  comprato INTEGER NOT NULL,
  scade INTEGER NOT NULL DEFAULT 0,            -- 0 = mai
  usato_da TEXT NOT NULL DEFAULT '',
  usato_at INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_zaino_chi ON pew_zaino(channel, chi, stato);
CREATE INDEX IF NOT EXISTS idx_zaino_scade ON pew_zaino(scade) WHERE stato='pieno' AND scade>0;
CREATE UNIQUE INDEX IF NOT EXISTS idx_zaino_mira ON pew_zaino(mira);
CREATE TABLE IF NOT EXISTS pew_bit_mov (      -- ogni movimento dei Bit da spendere, con un riferimento unico: lo stesso cheer o rimborso entra una volta
  channel TEXT NOT NULL,
  rif TEXT NOT NULL,                           -- cheer:<evento> · avanzo:<evento> · persi:<mira>:<chi> · spesa:<mira> · reso:<mira>:<chi> · streamer:<…>
  chi TEXT NOT NULL,
  delta INTEGER NOT NULL,
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, rif)
);

-- I SOSTEGNI AL PROGETTO, che non sono donazioni a uno streamer.
--
-- Stanno in una tabella loro e non in «donazioni» con un login finto. La
-- tentazione c'era: la forma e' la stessa. Ma quella tabella e' fatta per un
-- CANALE — da li' passano l'avviso in diretta, l'obiettivo in overlay,
-- l'immagine da approvare, il rimborso, il blocco «chi ha donato» sulla pagina
-- di qualcuno. Un login finto la' dentro vorrebbe dire ricordarsi di escluderlo
-- in sei posti, e il settimo sarebbe quello che un giorno fa comparire il
-- sostegno di uno sconosciuto nel pannello di uno streamer.
CREATE TABLE IF NOT EXISTS sostegni (
  id TEXT PRIMARY KEY,                         -- 'stripe:cs_…'
  stato TEXT NOT NULL DEFAULT 'attesa',        -- attesa | pagato | scaduto
  importo INTEGER NOT NULL DEFAULT 0,          -- in centesimi
  valuta TEXT NOT NULL DEFAULT 'EUR',
  nome TEXT NOT NULL DEFAULT '',               -- come si firma chi sostiene, o vuoto
  messaggio TEXT NOT NULL DEFAULT '',
  created_at INTEGER NOT NULL DEFAULT 0,
  pagato_at INTEGER NOT NULL DEFAULT 0,
  riferimento TEXT NOT NULL DEFAULT ''         -- il pagamento presso Stripe (pi_…)
);
CREATE INDEX IF NOT EXISTS idx_sostegni_stato ON sostegni(stato, created_at);

-- LE RECENSIONI DI SOCIALBOT: una per canale, del proprietario del canale. Le
-- stelle da sole si pubblicano subito, un testo aspetta che qualcuno lo legga.
-- La colonna login non e' un dettaglio: cancellare l'account la cancella e
-- l'esportazione la porta, perche' tutte e due prendono da sole ogni tabella
-- con quella colonna. Il modello sta in docs/RECENSIONI.md.
CREATE TABLE IF NOT EXISTS recensioni (
  login TEXT PRIMARY KEY,
  stelle INTEGER NOT NULL,
  testo TEXT NOT NULL DEFAULT '',
  lingua TEXT NOT NULL DEFAULT 'it',
  con_nome INTEGER NOT NULL DEFAULT 0,
  stato TEXT NOT NULL DEFAULT 'attesa',        -- attesa | pubblicata | nascosta
  creata INTEGER NOT NULL DEFAULT 0,
  aggiornata INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_recensioni_stato ON recensioni(stato, aggiornata);

-- LE CAMPAGNE IN CITTA': chi ha preso l'anno di tutto, da quale QR e quando.
-- Una riga per canale per campagna (la chiave lo impone), e il conteggio per il
-- tetto e' il numero di righe. La colonna channel fa si' che la riga si esporti
-- e si cancelli con l'account. Il modello sta in docs/CAMPAGNE.md.
CREATE TABLE IF NOT EXISTS campagne_prese (
  campagna TEXT NOT NULL,
  channel TEXT NOT NULL,
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (campagna, channel)
);

-- LE CAMPAGNE STESSE: le crea l'admin dalla scheda «Promo». L'id e' l'indirizzo
-- (socialbot.live/<id>), dati le regole, i testi e la grafica, in JSON: la
-- forma la decide features/campagne.js (norm), non questa tabella.
CREATE TABLE IF NOT EXISTS campagne (
  id TEXT PRIMARY KEY,
  dati TEXT NOT NULL DEFAULT '{}',
  creata INTEGER NOT NULL DEFAULT 0,
  aggiornata INTEGER NOT NULL DEFAULT 0
);

-- IL REGISTRO DEI GIRI DEL COSTRUTTORE DISCORD.
--
-- Non serve a noi: serve a lui, il giorno che qualcuno chiede «chi ha
-- cancellato #generale». Un giro distruttivo e' l'unica cosa irreversibile che
-- questo prodotto sa fare, e una cosa irreversibile senza una riga che dica
-- quando e cosa e' successa a nessuno.
--
-- Ci finiscono i NOMI di quello che e' stato tolto, non gli id: fra sei mesi
-- un id non dice niente a una persona, e quello che si vuole ricordare e'
-- «c'era un canale che si chiamava cosi'».
CREATE TABLE IF NOT EXISTS dcserver_giri (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  quando INTEGER NOT NULL DEFAULT 0,
  chi TEXT NOT NULL DEFAULT '',                -- l'identita' che ha premuto: il costruttore e' del proprietario, i moderatori non ci arrivano
  distruttivo INTEGER NOT NULL DEFAULT 0,
  impronta TEXT NOT NULL DEFAULT '',
  creati INTEGER NOT NULL DEFAULT 0,
  sistemati INTEGER NOT NULL DEFAULT 0,
  tolti INTEGER NOT NULL DEFAULT 0,
  ruoli_creati INTEGER NOT NULL DEFAULT 0,
  ruoli_sistemati INTEGER NOT NULL DEFAULT 0,
  ruoli_tolti INTEGER NOT NULL DEFAULT 0,
  nomi TEXT NOT NULL DEFAULT '',               -- cosa e' sparito, per nome (canali e ruoli)
  errori TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS idx_dcserver_giri ON dcserver_giri(channel, quando);

-- IL NEGOZIO DEL CANALE (docs/NEGOZIO.md): si paga con le monete, e basta.
-- Le scorte sono una scelta sola, come nel piano: illimitate (scorta NULL e
-- per_persona 0), N in tutto (scorta = quante ne RESTANO) oppure N a persona
-- (per_persona). Quante ne ha prese una persona e quando, invece, non stanno
-- scritte due volte: si leggono dallo storico, che e' la cosa successa.
CREATE TABLE IF NOT EXISTS negozio_articoli (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  parola TEXT NOT NULL,                        -- come si compra in chat: !compra <parola>
  nome TEXT NOT NULL DEFAULT '',
  descrizione TEXT NOT NULL DEFAULT '',
  immagine TEXT NOT NULL DEFAULT '',           -- un file nella cartella del canale (data/negozio/<canale>/)
  prezzo INTEGER NOT NULL DEFAULT 0,
  tipo TEXT NOT NULL,                          -- oggetto | effetto | modulo | mano | vip | discord | musica | evidenza
  dati TEXT NOT NULL DEFAULT '{}',             -- quello che serve al tipo, in JSON (features/negozio-tipi.js)
  scorta INTEGER,                              -- NULL = non si contano in tutto
  per_persona INTEGER NOT NULL DEFAULT 0,      -- 0 = non si contano a persona
  attesa_testa INTEGER NOT NULL DEFAULT 0,     -- secondi fra due acquisti della stessa persona
  attesa_tutti INTEGER NOT NULL DEFAULT 0,     -- secondi fra due acquisti di chiunque
  si_vede TEXT NOT NULL DEFAULT 'sempre',      -- sempre | chi_puo
  quando TEXT NOT NULL DEFAULT 'sempre',       -- sempre | diretta | date
  dal INTEGER NOT NULL DEFAULT 0,
  al INTEGER NOT NULL DEFAULT 0,
  attivo INTEGER NOT NULL DEFAULT 1,
  ordine INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL DEFAULT 0,
  UNIQUE (channel, parola)
);
CREATE TABLE IF NOT EXISTS negozio_requisiti (  -- tutti quelli di un articolo devono valere
  channel TEXT NOT NULL,
  articolo INTEGER NOT NULL,
  tipo TEXT NOT NULL,                          -- mesi | tier | bit | ore | serie | follower | ruolo
  soglia INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, articolo, tipo)
);
CREATE TABLE IF NOT EXISTS negozio_borsa (     -- quello che una persona ha comprato e tiene
  channel TEXT NOT NULL,
  user TEXT NOT NULL,
  articolo INTEGER NOT NULL,
  nome TEXT NOT NULL DEFAULT '',               -- il nome al momento dell'acquisto
  quanti INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (channel, user, articolo)
);
CREATE TABLE IF NOT EXISTS negozio_acquisti (  -- lo storico, e la coda di quello che si consegna a mano
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  channel TEXT NOT NULL,
  articolo INTEGER NOT NULL,
  nome TEXT NOT NULL DEFAULT '',               -- il nome al momento dell'acquisto
  tipo TEXT NOT NULL DEFAULT '',
  user TEXT NOT NULL,
  display TEXT NOT NULL DEFAULT '',
  prezzo INTEGER NOT NULL DEFAULT 0,
  nota TEXT NOT NULL DEFAULT '',               -- quello che ha scritto dopo il nome: la canzone, il testo, la richiesta
  stato TEXT NOT NULL,                         -- in_corso | fatto | da_consegnare | consegnato | rimborsato
  motivo TEXT NOT NULL DEFAULT '',             -- perche' e' stato rimborsato
  ts INTEGER NOT NULL DEFAULT 0,
  chiuso INTEGER NOT NULL DEFAULT 0            -- quando e' diventato fatto, consegnato o rimborsato
);
CREATE INDEX IF NOT EXISTS idx_negozio_acquisti ON negozio_acquisti(channel, articolo, user, ts);
CREATE INDEX IF NOT EXISTS idx_negozio_acquisti_stato ON negozio_acquisti(channel, stato, ts);
CREATE TABLE IF NOT EXISTS negozio_bozze (     -- i moduli aperti da chi compra, in attesa del codice in chat (features/negozio-moduli.js)
  impronta TEXT PRIMARY KEY,                   -- lo sha256 della chiave dell'indirizzo (128 bit casuali): la chiave vera sta solo nel link
  channel TEXT NOT NULL,
  user TEXT NOT NULL,
  piattaforma TEXT NOT NULL DEFAULT '',
  display TEXT NOT NULL DEFAULT '',
  articolo INTEGER NOT NULL,
  nota TEXT NOT NULL DEFAULT '',               -- la riga scritta in chat, per i tipi che la usano (la canzone, il messaggio)
  firma TEXT NOT NULL DEFAULT '',              -- i campi del modulo quando e' nata: se cambiano, si ricompila
  invii INTEGER NOT NULL DEFAULT 0,
  usata INTEGER NOT NULL DEFAULT 0,            -- 1 mentre un codice la sta comprando
  scade INTEGER NOT NULL,
  ts INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS idx_negozio_bozze ON negozio_bozze(channel, user);
CREATE TABLE IF NOT EXISTS negozio_risposte (  -- ogni invio di un modulo, col suo codice: vale quello che si scrive in chat
  impronta TEXT NOT NULL,                      -- quella della sua bozza
  channel TEXT NOT NULL,
  codice TEXT NOT NULL,                        -- 4 cifre, uniche fra le bozze vive di chi compra
  risposte TEXT NOT NULL DEFAULT '[]',         -- [{ etichetta, valore }]
  ts INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (impronta, codice)
);
CREATE TABLE IF NOT EXISTS pagina_negozio (   -- la pagina pubblica del negozio: stessa forma della pagina link
  channel TEXT PRIMARY KEY,
  headline TEXT NOT NULL DEFAULT '',
  tagline TEXT NOT NULL DEFAULT '',
  template TEXT NOT NULL DEFAULT 'minimal',
  accent TEXT NOT NULL DEFAULT '',
  bg TEXT NOT NULL DEFAULT '',
  links TEXT NOT NULL DEFAULT '',
  avatar TEXT NOT NULL DEFAULT '',
  tema TEXT NOT NULL DEFAULT '',
  blocchi TEXT NOT NULL DEFAULT '',
  attiva INTEGER NOT NULL DEFAULT 1,
  aspetto TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS pagina_telegram (  -- la porta del gruppo Telegram, telegram.<dominio>/<canale>: stessa forma della pagina link
  channel TEXT PRIMARY KEY,
  headline TEXT NOT NULL DEFAULT '',
  tagline TEXT NOT NULL DEFAULT '',
  template TEXT NOT NULL DEFAULT 'minimal',
  accent TEXT NOT NULL DEFAULT '',
  bg TEXT NOT NULL DEFAULT '',
  links TEXT NOT NULL DEFAULT '',
  avatar TEXT NOT NULL DEFAULT '',
  tema TEXT NOT NULL DEFAULT '',
  blocchi TEXT NOT NULL DEFAULT '',
  attiva INTEGER NOT NULL DEFAULT 1,
  aspetto TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS pagina_pannello (  -- la pagina dietro un pannello di Twitch, /u/<login>/p/<id>: stessa forma della pagina link
  channel TEXT NOT NULL,
  pannello TEXT NOT NULL,                     -- l'id del pannello (settings.pannelli.voci[].id)
  headline TEXT NOT NULL DEFAULT '',
  tagline TEXT NOT NULL DEFAULT '',
  template TEXT NOT NULL DEFAULT 'minimal',
  accent TEXT NOT NULL DEFAULT '',
  bg TEXT NOT NULL DEFAULT '',
  links TEXT NOT NULL DEFAULT '',
  avatar TEXT NOT NULL DEFAULT '',
  tema TEXT NOT NULL DEFAULT '',
  blocchi TEXT NOT NULL DEFAULT '',
  attiva INTEGER NOT NULL DEFAULT 1,
  aspetto TEXT NOT NULL DEFAULT '',
  ts INTEGER NOT NULL,
  PRIMARY KEY (channel, pannello)
);
-- IL LIBRO DELLA SUBATHON (docs/SUBATHON.md, «Il libro»): ogni mossa dell'orologio
-- e' una riga, con l'id dell'evento che l'ha fatta. Lo stesso id non entra due
-- volte, e niente si cancella: «annulla» scrive una riga che storna.
CREATE TABLE IF NOT EXISTS subathon_righe (
  channel TEXT NOT NULL,
  id TEXT NOT NULL,                            -- evento:<message_id> · euro:<id> · mano:cmd:<id msg> · mano:tasto:<id> · annulla:…
  sessione INTEGER NOT NULL DEFAULT 0,         -- l'istante in cui l'orologio e' partito (overlayStato.subathon.inizio)
  ts INTEGER NOT NULL,
  fonte TEXT NOT NULL,                         -- sub · bit · euro · kicks · follow · raid · premio · piu · meno · resta · pausa · riprendi · felice · storno
  chi TEXT NOT NULL DEFAULT '',                -- chi ha allungato (vuoto per le righe a mano)
  quanti REAL NOT NULL DEFAULT 0,
  livello INTEGER NOT NULL DEFAULT 0,
  per INTEGER NOT NULL DEFAULT 1,              -- il moltiplicatore dell'ora felice applicato
  chiesti INTEGER NOT NULL DEFAULT 0,          -- millisecondi, col segno
  messi INTEGER NOT NULL DEFAULT 0,
  tagliati INTEGER NOT NULL DEFAULT 0,
  mano TEXT NOT NULL DEFAULT '',               -- chi l'ha scritta a mano (comando o pannello)
  perche TEXT NOT NULL DEFAULT '',
  storno TEXT NOT NULL DEFAULT '',             -- l'id della riga stornata, per le righe di storno
  PRIMARY KEY (channel, id)
);
CREATE INDEX IF NOT EXISTS idx_subathon_sessione ON subathon_righe(channel, sessione, ts);
-- una riga si storna una volta sola, chiunque lo chieda e quante volte lo chieda
CREATE UNIQUE INDEX IF NOT EXISTS idx_subathon_storno ON subathon_righe(channel, storno) WHERE storno <> '';
`);

// --- migrazioni leggere: aggiunge colonne nuove a DB già esistenti ------------
// CREATE TABLE IF NOT EXISTS non tocca le tabelle già create, quindi le colonne
// aggiunte dopo il primo avvio vanno inserite a mano (idempotente).
function _colonneTelegram() {
  try {
    const c = db.prepare('PRAGMA table_info(telegram_amico)').all();
    if (!c.some((x) => x.name === 'fonte')) db.exec("ALTER TABLE telegram_amico ADD COLUMN fonte TEXT NOT NULL DEFAULT 'mano'");
    const t = db.prepare('PRAGMA table_info(telegram)').all();
    if (!t.some((x) => x.name === 'community_live')) db.exec('ALTER TABLE telegram ADD COLUMN community_live INTEGER NOT NULL DEFAULT 0');
  } catch (e) {  }
}
_colonneTelegram();

// Guarda-e-poi-agisci, e fra il guardare e l'agire ci sta un altro processo.
// Il collaudo apre lo stesso database da piu' processi in parallelo: due
// guardano, tutti e due non vedono la colonna, tutti e due la aggiungono, e il
// secondo muore con «duplicate column name». Non e' un caso di laboratorio —
// e' successo davvero su CI, e il guasto e' arrivato travestito da tutt'altro
// (un cancello che non riusciva piu' a comporre le pagine servite).
//
// Il contratto di questa funzione non e' «esegui l'ALTER»: e' «dopo di me la
// colonna c'e'». Se ce l'ha messa qualcun altro un istante fa, il contratto e'
// comunque rispettato. Qualunque ALTRO errore invece esce.
function aggiungiColonna(tabella, colonna, definizione) {
  const cols = db.prepare(`PRAGMA table_info(${tabella})`).all();
  if (cols.some((c) => c.name === colonna)) return;
  try {
    db.exec(`ALTER TABLE ${tabella} ADD COLUMN ${colonna} ${definizione}`);
  } catch (e) {
    if (!/duplicate column name/i.test(e?.message || '')) throw e;
  }
}
aggiungiColonna('recensioni', 'motivo', "TEXT NOT NULL DEFAULT ''");
// La presa sul pubblico si e' aggiunta dopo il serbatoio: CREATE TABLE IF NOT
// EXISTS non tocca una tabella che c'e' gia', e senza queste due righe un
// database che aveva gia' visto le battute restava senza le colonne — con
// l'errore inghiottito dal try/catch, quindi muto.
// Il cancello del gruppo Telegram: spento finche' non lo accendi tu. Un bot che
// silenzia le persone senza che gliel'abbia chiesto nessuno e' un danno.
// IL TOTALE DELLE PRESENZE (docs/COLPI.md, «Il regalo delle presenze»): le
// dirette con la presenza, in tutto. Chi c'era gia' parte dalla sua serie, che
// e' il minimo sicuro di quante ne ha fatte: non si inventa niente.
if (!db.prepare('PRAGMA table_info(pew_serie)').all().some((c) => c.name === 'totale')) {
  aggiungiColonna('pew_serie', 'totale', 'INTEGER NOT NULL DEFAULT 0');
  db.exec('UPDATE pew_serie SET totale=serie WHERE totale=0');
}
aggiungiColonna('telegram', 'ingresso', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('telegram', 'ingresso_minuti', 'INTEGER NOT NULL DEFAULT 5');
aggiungiColonna('telegram', 'ingresso_scaduto', "TEXT NOT NULL DEFAULT 'caccia'");
aggiungiColonna('telegram', 'ingresso_testo', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('telegram', 'ingresso_tasto', "TEXT NOT NULL DEFAULT ''");
// Lo scudo all'ingresso: le impostazioni (JSON, normalizzate da tg-scudo.js) e
// il link d'invito del bot per la porta pubblica ({chat, url, richiesta}).
aggiungiColonna('telegram', 'scudo', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('telegram', 'scudo_invito', "TEXT NOT NULL DEFAULT ''");
// Il gruppo che e' gia' diventato una destinazione degli avvisi (tgDest.migra).
aggiungiColonna('telegram', 'migrato_chat', "TEXT NOT NULL DEFAULT ''");
// LA PROVA DALLA PORTA (docs/TELEGRAM.md, «Una porta sola»): una riga dello
// scudo puo' essere una persona che chiede da Telegram (via '') o una prova
// fatta sulla porta, nel browser (via 'web', tg_user_id 'w:' + l'impronta del
// codice della pagina). `invito` e' il link personale che la prova da' a chi
// la supera (una persona, una volta) o a chi va dagli amministratori.
aggiungiColonna('tg_scudo', 'via', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('tg_scudo', 'invito', "TEXT NOT NULL DEFAULT ''");
// il messaggio in privato che ha detto al proprietario «decidi tu»: si
// riscrive con l'esito, da qualunque parte arrivi la decisione
aggiungiColonna('tg_scudo', 'avviso', "TEXT NOT NULL DEFAULT ''");
db.exec("CREATE INDEX IF NOT EXISTS idx_tgscudo_invito ON tg_scudo(channel, invito) WHERE invito<>''");
// Il premio in VIP non scade piu' a calendario ma a DIRETTE: un premio che
// evapora mentre lo streamer sta fermo non e' un premio. `until` resta per i
// VIP dati a mano, che sono un'altra cosa.
aggiungiColonna('vips', 'dirette', 'INTEGER NOT NULL DEFAULT 0');
// Il server che lo streamer vuole, scritto a parole. Vuoto vuol dire «non ne
// ho ancora scelto uno», e allora il pannello gli fa vedere il catalogo.
aggiungiColonna('discord_ruoli', 'preset', "TEXT NOT NULL DEFAULT ''");
// Le frasi con cui il bot risponde in chat al comando dei ruoli: sono dello
// streamer, non nostre. Vuoto = quelle di casa (vedi features/discord-collega.js).
aggiungiColonna('discord_ruoli', 'frasi', "TEXT NOT NULL DEFAULT ''");
// I ruoli nel registro del costruttore sono arrivati dopo i canali: su un
// database gia' in piedi le colonne non ci sono, e CREATE TABLE IF NOT EXISTS
// non le aggiunge.
aggiungiColonna('dcserver_giri', 'ruoli_creati', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('dcserver_giri', 'ruoli_sistemati', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('dcserver_giri', 'ruoli_tolti', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('battute', 'dette', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('battute', 'risate', 'INTEGER NOT NULL DEFAULT 0');
// Quale SCHEMA l'ha costruita. Senza, si potrebbe sapere se una battuta ha fatto
// ridere ma non se ha funzionato il MODO di costruirla — e il modo e' la cosa che
// si impara: una battuta serve una sera, uno schema serve tutte le altre.
aggiungiColonna('battute', 'schema', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('point_alerts', 'suono', "TEXT NOT NULL DEFAULT ''");   // suono PRESET sul riscatto (id preset)
aggiungiColonna('point_alerts', 'opzioni', "TEXT NOT NULL DEFAULT ''"); // posizione + green screen dell'effetto (JSON)
aggiungiColonna('point_alerts', 'tempo', "TEXT NOT NULL DEFAULT ''");   // premio a tempo: la scelta dello streamer (JSON, premi-tempo.js)
// La pagina delle donazioni puo' seguire l'aspetto della pagina link invece di
// tenerne uno suo (docs/DONAZIONI.md, «L'aspetto della pagina link»). Vuoto =
// salvata prima di questa scelta: tiene il suo.
aggiungiColonna('pagina_dona', 'aspetto', "TEXT NOT NULL DEFAULT ''");
// Effetti a schermo: posizione/dimensione/rotazione, gestite dall'Overlay Studio.
aggiungiColonna('effects', 'posx', 'INTEGER');                          // % orizzontale (NULL = centrato)
aggiungiColonna('effects', 'posy', 'INTEGER');                          // % verticale
aggiungiColonna('effects', 'scala', 'INTEGER NOT NULL DEFAULT 100');    // dimensione %
aggiungiColonna('effects', 'rot', 'INTEGER NOT NULL DEFAULT 0');        // rotazione gradi
// Libreria condivisa: un effetto può essere reso PUBBLICO e importato dagli altri.
aggiungiColonna('effects', 'pubblico', 'INTEGER NOT NULL DEFAULT 0');   // 1 = visibile nella libreria condivisa
aggiungiColonna('effects', 'nome', "TEXT NOT NULL DEFAULT ''");         // titolo mostrato nella libreria
aggiungiColonna('effects', 'autore', "TEXT NOT NULL DEFAULT ''");       // login del creatore originale (attribuzione)
aggiungiColonna('effects', 'usi', 'INTEGER NOT NULL DEFAULT 0');        // quante volte è stato importato
aggiungiColonna('effects', 'suono_file', "TEXT NOT NULL DEFAULT ''");   // COMBO: audio abbinato a un'immagine/video
// Gli effetti a tutto schermo (docs/EFFETTI-SCHERMO.md): dove appare un media
// visivo ('' nella scena, 'riempi' o 'intero' a tutto schermo), e i parametri
// di un effetto disegnato (JSON, solo per tipo 'disegno', che non ha file).
aggiungiColonna('effects', 'schermo', "TEXT NOT NULL DEFAULT ''");
// lo scontorno di un video (green screen): {colore, soglia} in JSON, '' = niente.
// Salvato sull'effetto, vale ovunque parta (docs/LANCI.md, «Il green screen dei media»).
aggiungiColonna('effects', 'chroma', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('effects', 'disegno', "TEXT NOT NULL DEFAULT ''");
// IL CODICE di un effetto (docs/ARCHIVIO.md): la sigla e' sua per sempre; il
// codice che si legge e' «sb-<sigla>» se e' condiviso, «<canale>-<sigla>» se no
aggiungiColonna('effects', 'sigla', "TEXT NOT NULL DEFAULT ''");
db.exec("CREATE UNIQUE INDEX IF NOT EXISTS idx_effects_sigla ON effects(sigla) WHERE sigla<>''");
db.exec(`CREATE TABLE IF NOT EXISTS archivio (  -- i file dell'archivio dei media (features/archivio.js): quanto pesano, da quando ci sono
  nome TEXT PRIMARY KEY,
  byte INTEGER NOT NULL DEFAULT 0,
  ts INTEGER NOT NULL
)`);
// Quando un modulo a tempo ha parlato l'ultima volta. Stava in memoria, e la
// memoria muore col processo: al riavvio ogni timer risultava "mai partito" e
// partivano tutti insieme, a ogni deploy. Zero vuol dire mai visto: il motore
// non lo fa parlare, segna l'ora e gli fa aspettare un giro intero.
aggiungiColonna('modules', 'timer_last', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('points', 'ruolo', "TEXT NOT NULL DEFAULT ''");  // '' = pubblico · 'staff' = mod/streamer
// Quante monete sono arrivate dall'ultima importazione da un altro bot: una
// nuova importazione porta solo la differenza (docs/PONTE.md).
aggiungiColonna('points', 'importate', 'INTEGER NOT NULL DEFAULT 0');
// L'economia (docs/ECONOMIA.md). `visto`: l'ultima volta che la persona c'era
// (un messaggio o la lista di chi e' in chat), non l'ultima volta che le sue
// monete sono cambiate. `zitto_giri` e `zitto_ts`: da quanti giri di
// presenza sta in silenzio, e quando e' stato contato l'ultimo; stavano in
// memoria e a ogni riavvio chi era in lurk ripartiva pieno. `diretta` e
// `guadagno_diretta`: quante monete automatiche ha preso in questa diretta
// (o in questo giorno, a canale spento), per il tetto.
aggiungiColonna('points', 'visto', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('points', 'zitto_giri', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('points', 'zitto_ts', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('points', 'diretta', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('points', 'guadagno_diretta', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('points', 'parlato', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('points', 'assenza_ts', 'INTEGER NOT NULL DEFAULT 0');  // l'ultima volta che ha perso monete per l'assenza  // i passi per giocare (docs/ECONOMIA.md, «Per giocare bisogna esserci»)
aggiungiColonna('negozio_acquisti', 'ricevuta', "TEXT NOT NULL DEFAULT ''");  // i lotti spesi, per rimborsarli uguali
aggiungiColonna('negozio_articoli', 'campi', "TEXT NOT NULL DEFAULT '[]'");     // il modulo per chi compra (features/negozio-moduli.js)
aggiungiColonna('negozio_acquisti', 'risposte', "TEXT NOT NULL DEFAULT ''");   // le risposte al modulo, come le ha date: [{ etichetta, valore }]
// LE MONETE DI PRIMA entrano come un lotto senza scadenza: sono state guadagnate
// con regole che dicevano cosi'. Solo per chi non ha ancora lotti: la seconda
// volta non fa niente. Torna quante persone sono entrate.
export function lottiDiPrima() {
  return db.prepare(`INSERT INTO monete_lotti (channel, user, scade, quanti)
    SELECT channel, user, 0, monete FROM points p WHERE monete > 0
      AND NOT EXISTS (SELECT 1 FROM monete_lotti l WHERE l.channel = p.channel AND l.user = p.user)`).run().changes;
}
lottiDiPrima();
aggiungiColonna('telegram', 'pin_live', "INTEGER NOT NULL DEFAULT 1");
aggiungiColonna('telegram', 'msg_id', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('telegram', 'msg_id_tk', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('telegram', 'interattivo', "INTEGER NOT NULL DEFAULT 0");
aggiungiColonna('telegram', 'webhook_secret', "TEXT NOT NULL DEFAULT ''");
// chat privata: modalità ('me'|'tutti'|'off') e account Telegram legato al proprietario
aggiungiColonna('telegram', 'dm_modo', "TEXT NOT NULL DEFAULT 'me'");
aggiungiColonna('telegram', 'owner_tg_id', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('telegram', 'owner_tg_nome', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('telegram', 'yt_ultimo', "TEXT NOT NULL DEFAULT ''");   // id ultimo video YouTube annunciato (anti-doppioni)
aggiungiColonna('telegram', 'ig_ultimo', "TEXT NOT NULL DEFAULT ''");   // id ultimo post Instagram annunciato (anti-doppioni)
aggiungiColonna('telegram', 'tk_ultimo', "TEXT NOT NULL DEFAULT ''");   // id ultimo post TikTok annunciato (anti-doppioni)
// Gli auguri in chat hanno il loro «gia' fatti quest'anno», separato da quello
// del gruppo: con un segno solo, gli auguri del gruppo a mezzanotte bruciavano
// quelli in chat, che arrivano dopo, al primo messaggio. Nasce copiando il segno
// di prima per chi si era segnato dalla chat: il giorno del passaggio nessuno
// riceve gli auguri due volte.
if (!db.prepare('PRAGMA table_info(compleanni)').all().some((c) => c.name === 'last_auguri_chat')) {
  aggiungiColonna('compleanni', 'last_auguri_chat', 'INTEGER NOT NULL DEFAULT 0');
  db.exec("UPDATE compleanni SET last_auguri_chat = last_auguri WHERE tg_user_id LIKE 'chat:%'");
}
aggiungiColonna('quotes', 'autore', "TEXT NOT NULL DEFAULT ''");   // chi ha DETTO la citazione (import x.la: nome utente)
aggiungiColonna('quotes', 'data', "TEXT NOT NULL DEFAULT ''");     // data della citazione (ISO YYYY-MM-DD, se nota)
// linee guida: ambito (dove valgono + con chi) — regole contestuali di "lia"
aggiungiColonna('linee_guida', 'dove', "TEXT NOT NULL DEFAULT 'ovunque'");     // ovunque | twitch | tg | tg-privato
aggiungiColonna('linee_guida', 'con_chi', "TEXT NOT NULL DEFAULT 'tutti'");    // tutti | solo-me | tranne-me
// conoscenza: l'AMBITO di una voce. `quando` la lega al momento della diretta (il
// codice sconto vale finché sei live, l'orario della prossima serve quando sei
// offline); `sempre` la FISSA, cioè entra nel prompt anche se non c'entra con la
// domanda — è il posto per le due o tre cose che il bot non deve mai non sapere.
aggiungiColonna('knowledge', 'quando', "TEXT NOT NULL DEFAULT 'sempre'");   // sempre | live | offline
aggiungiColonna('knowledge', 'fissata', 'INTEGER NOT NULL DEFAULT 0');      // 1 = entra comunque
// moderatori: la porta si apre da due lati. Oltre all'invito dello streamer
// esiste la RICHIESTA di chi modera già il canale sulla piattaforma. Una
// richiesta non è un moderatore: è una domanda in attesa di risposta, e finché
// non ha risposta non occupa nessun posto e non dà nessun accesso.
aggiungiColonna('managers', 'chiesto_at', 'INTEGER NOT NULL DEFAULT 0');    // quando è arrivata la richiesta
aggiungiColonna('managers', 'deciso_at', 'INTEGER NOT NULL DEFAULT 0');     // quando lo streamer ha risposto
aggiungiColonna('managers', 'nota', "TEXT NOT NULL DEFAULT ''");            // due righe di chi chiede
aggiungiColonna('managers', 'verificata', 'INTEGER NOT NULL DEFAULT 0');    // 1 = la piattaforma conferma che modera davvero
// abbonamenti modulari: pacchetti add-on à la carte attivi (CSV di id)
aggiungiColonna('subscriptions', 'pacchetti', "TEXT NOT NULL DEFAULT ''");
// Spotify per-streamer: credenziali dell'app dello streamer (Client ID/Secret)
aggiungiColonna('spotify_tokens', 'client_id', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('spotify_tokens', 'client_secret', "TEXT NOT NULL DEFAULT ''");
// FOTO PROFILO di Twitch. La pagina /u/<canale> mostrava l'iniziale del nome
// perché la foto non era salvata da nessuna parte: nessuno la scriveva. Ora c'è
// la colonna e la riempie il server (al login e alla prima visita della pagina).
aggiungiColonna('streamers', 'avatar', "TEXT NOT NULL DEFAULT ''");
// Distingue i MEMBRI COMMUNITY (verificati da andryxify.it) dagli abbonati/promo:
// serve per bloccare la dashboard a chi non paga e non è community. Alla PRIMA
// aggiunta della colonna, tutti gli approvati odierni sono community (Stripe non è
// mai stato attivo in produzione, quindi non esistono ancora abbonati né promo).
(() => {
  const cols = db.prepare('PRAGMA table_info(streamers)').all();
  if (!cols.some((c) => c.name === 'community')) {
    db.exec("ALTER TABLE streamers ADD COLUMN community INTEGER NOT NULL DEFAULT 0");
    db.exec("UPDATE streamers SET community=1 WHERE status='approved'");
  }
})();

// Periodo di GRAZIA e controllo MANUALE (vedi gate.js): quando uno streamer sparisce
// dalla lista del sito NON lo spegniamo subito, ma dopo `grazia_fino` (timestamp ms;
// -1 = grazia già consumata). `manuale=1` = stato deciso dall'admin: il sync col sito
// lo rispetta e non lo sovrascrive più.
aggiungiColonna('streamers', 'grazia_fino', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('streamers', 'manuale', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('conti_donazioni', 'chiave', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('conti_donazioni', 'prodotto', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('conti_donazioni', 'nota', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('conti_donazioni', 'rimborsi', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('colpi', 'spettatore', "TEXT NOT NULL DEFAULT ''");
// pagata con le monete del canale: quali lotti sono stati spesi, per renderli tali e quali
aggiungiColonna('colpi', 'ricevuta', "TEXT NOT NULL DEFAULT ''");
// un modo misto (docs/COLPI.md, «I modi misti»): le monete gia' pagate, con la ricevuta, aspettando il resto
aggiungiColonna('colpi', 'acconto', "TEXT NOT NULL DEFAULT ''");
// una mira comprata per dopo: pagata, va nello zaino invece che all'overlay (docs/COLPI.md, «Lo zaino»)
aggiungiColonna('colpi', 'dopo', 'INTEGER NOT NULL DEFAULT 0');
// chi ha mandato i Bit di una mira, in ordine ([[idTwitch, bit, da]], '-' per i cheer anonimi): i Bit che non pagano un colpo tornano a loro
aggiungiColonna('colpi', 'versanti', "TEXT NOT NULL DEFAULT ''");
// la valuta di quello che la mira raccoglie a pezzi (docs/COLPI.md, «Su Kick»):
// 'bit' o 'kicks', scritta al primo versamento; '' prima (e per le mire di
// prima, che raccoglievano solo Bit)
aggiungiColonna('colpi', 'valuta', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('donazioni', 'riferimento', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('donazioni', 'rimborsata_at', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('donazioni', 'media', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('donazioni', 'media_tipo', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('donazioni', 'media_durata', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('donazioni', 'media_stato', "TEXT NOT NULL DEFAULT ''");
aggiungiColonna('donazioni', 'media_at', 'INTEGER NOT NULL DEFAULT 0');
// quando la persona ha dato l'ultima prova di essere lei (docs/ACCESSO-SICURO.md, «Cambiare come si entra»)
aggiungiColonna('ingresso_sessioni', 'prova_ts', 'INTEGER NOT NULL DEFAULT 0');
aggiungiColonna('managers', 'permessi', "TEXT NOT NULL DEFAULT ''");

// Migrazione dominio dei LINK PROFILO: chi ha dati vecchi (moduli/conoscenza)
// aveva "andryxify.it/u/<canale>" scritto nei testi; lo portiamo al dominio
// ufficiale "socialbot.live/u/<canale>". Idempotente (il WHERE non matcha più
// dopo la prima volta), così sistema anche chi non ha mai toccato i dati iniziali.
(() => {
  try {
    const a = db.prepare("UPDATE modules SET config = REPLACE(config, 'andryxify.it/u/', 'socialbot.live/u/') WHERE config LIKE '%andryxify.it/u/%'").run();
    const b = db.prepare("UPDATE knowledge SET risposta = REPLACE(risposta, 'andryxify.it/u/', 'socialbot.live/u/') WHERE risposta LIKE '%andryxify.it/u/%'").run();
    if ((a.changes || 0) + (b.changes || 0) > 0) {
      log.info(`link profilo migrati: ${a.changes} moduli, ${b.changes} risposte → socialbot.live/u/`);
    }
  } catch { /* best-effort: non blocca l'avvio */ }
})();

// Migrazione del VECCHIO LINK DEL BOT nei testi salvati (comandi/auto-messaggi e risposte
// imparate): prima di socialbot.live il bot stava su un vecchio dominio (es. bot.andryxify.it
// / socialbot.it). Chi l'aveva scritto in un comando o auto-messaggio — o il bot che l'aveva
// imparato — ogni tanto lo ripeteva in chat. Lo portiamo al dominio ufficiale. NON tocca il
// sito principale andryxify.it (che è legittimo). Idempotente (il WHERE non matcha più dopo).
(() => {
  try {
    const vecchi = ['bot.andryxify.it', 'socialbot.it', 'andrybot.andryxify.it'];
    let tot = 0;
    for (const v of vecchi) {
      const a = db.prepare('UPDATE modules SET config = REPLACE(config, ?, ?) WHERE config LIKE ?').run(v, 'socialbot.live', '%' + v + '%');
      const b = db.prepare('UPDATE knowledge SET risposta = REPLACE(risposta, ?, ?) WHERE risposta LIKE ?').run(v, 'socialbot.live', '%' + v + '%');
      tot += (a.changes || 0) + (b.changes || 0);
    }
    if (tot > 0) {
      log.info(`vecchio link del bot migrato → socialbot.live (${tot} testi)`);
    }
  } catch { /* best-effort */ }
})();

// Pulizia UNA-TANTUM della conoscenza 'auto' inquinata. Il vecchio
// pre-addestramento scaricava l'HTML della SPA (SITE_URL/u/<login>), che per
// qualsiasi login restituisce lo stesso guscio dell'app coi meta/social
// GENERICI del sito (di fatto del proprietario). Risultato: in OGNI canale
// erano finite come 'auto' la descrizione e i social dell'owner ("per il bot
// erano tutti andryxify"). Qui cancelliamo TUTTE le voci 'auto' una sola
// volta: il nuovo pre-addestramento (che legge l'API JSON per-streamer) le
// riseminerà corrette. Guardato da un flag persistente così gira una volta
// sola e non ricancella i dati appena riseminati ad ogni riavvio.
(() => {
  try {
    const FLAG = 'purge_auto_owner_v1';
    const gia = db.prepare("SELECT 1 FROM facts WHERE channel='__migrazioni__' AND key=?").get(FLAG);
    if (gia) return;
    const r = db.prepare("DELETE FROM knowledge WHERE fonte='auto'").run();
    db.prepare(`INSERT INTO facts (channel, key, value, ts) VALUES ('__migrazioni__', ?, ?, ?)
      ON CONFLICT(channel, key) DO UPDATE SET value=excluded.value, ts=excluded.ts`)
      .run(FLAG, String(r.changes || 0), Date.now());
    if ((r.changes || 0) > 0) {
      log.info(`conoscenza 'auto' inquinata rimossa: ${r.changes} voci (verranno riseminate corrette per-streamer)`);
    }
  } catch { /* best-effort: non blocca l'avvio */ }
})();

// RINNOVO UNA-TANTUM DELLE CHIAVI DEGLI OVERLAY. Una scorciatoia pubblica ha
// consegnato per mesi il link dell'overlay con la chiave dentro a chiunque
// conoscesse il nome di uno streamer. Una chiave che e' stata pubblica non
// torna segreta chiudendo la porta: va cambiata. Si cambia qui, al primo avvio
// della versione che ha chiuso la porta, una volta sola, per ogni canale che
// ne aveva una — e senza che nessuno debba scrivere un comando su un server.
// Il link nuovo va rimesso nelle sorgenti del programma di regia: lo dicono
// le novita' all'ingresso e il manuale.
export function rinnovaChiaviOverlayUnaTantum() {
  const FLAG = 'overlay_key_rinnovo_v1';
  try {
    const gia = db.prepare("SELECT 1 FROM facts WHERE channel='__migrazioni__' AND key=?").get(FLAG);
    if (gia) return 0;
    const righe = db.prepare('SELECT login, settings FROM streamers').all();
    const scrivi = db.prepare('UPDATE streamers SET settings=? WHERE login=?');
    let n = 0;
    const giro = db.transaction(() => {
      for (const r of righe) {
        const s = safeJson(r.settings) || {};
        if (!s.overlayKey) continue;
        scrivi.run(JSON.stringify({ ...s, overlayKey: crypto.randomBytes(16).toString('hex') }), r.login);
        n++;
      }
      db.prepare(`INSERT INTO facts (channel, key, value, ts) VALUES ('__migrazioni__', ?, ?, ?)
        ON CONFLICT(channel, key) DO UPDATE SET value=excluded.value, ts=excluded.ts`).run(FLAG, String(n), Date.now());
    });
    giro();
    if (n > 0) {
      log.info(`chiavi degli overlay rinnovate una tantum: ${n} canali (il link va rimesso nelle sorgenti di regia)`);
    }
    return n;
  } catch { return 0; /* best-effort: non blocca l'avvio */ }
}
rinnovaChiaviOverlayUnaTantum();

// IL MURO DELLE EMOTE SALVATO DAL MODULO VUOTO, riparato una volta sola
// (docs/MURO-EMOTE.md, «Il modulo che si salvava vuoto»). Il pannello non
// riempiva i campi del muro, e chi ne toccava uno salvava tutti gli altri al
// loro minimo, con le fonti spente: un muro che non mostra piu' niente. Il
// difetto e' chiuso nel pannello; qui si riparano i muri che ha gia' rotto, e
// solo quelli che ne portano l'impronta (`muroRotto`).
export function riparaMuriUnaTantum() {
  const FLAG = 'muro_modulo_vuoto_v1';
  try {
    const gia = db.prepare("SELECT 1 FROM facts WHERE channel='__migrazioni__' AND key=?").get(FLAG);
    if (gia) return 0;
    const righe = db.prepare('SELECT login, settings FROM streamers').all();
    const scrivi = db.prepare('UPDATE streamers SET settings=? WHERE login=?');
    let n = 0;
    db.transaction(() => {
      for (const r of righe) {
        const s = safeJson(r.settings) || {};
        if (!muroRotto(s.overlayMuro)) continue;
        scrivi.run(JSON.stringify({ ...s, overlayMuro: riparaMuro(s.overlayMuro) }), r.login);
        n++;
      }
      db.prepare(`INSERT INTO facts (channel, key, value, ts) VALUES ('__migrazioni__', ?, ?, ?)
        ON CONFLICT(channel, key) DO UPDATE SET value=excluded.value, ts=excluded.ts`).run(FLAG, String(n), Date.now());
    })();
    if (n > 0) log.info(`muri delle emote salvati vuoti dal pannello, riparati una tantum: ${n} canali`);
    return n;
  } catch { return 0; /* best-effort: non blocca l'avvio */ }
}
riparaMuriUnaTantum();

// Contatori: colonna `overlay` (JSON aspetto/posizione del widget) sui DB esistenti.
(() => {
  try {
    const cols = db.prepare('PRAGMA table_info(contatori)').all();
    if (!cols.some((c) => c.name === 'overlay')) db.exec("ALTER TABLE contatori ADD COLUMN overlay TEXT NOT NULL DEFAULT ''");
    if (!cols.some((c) => c.name === 'verbi')) db.exec("ALTER TABLE contatori ADD COLUMN verbi TEXT NOT NULL DEFAULT ''");
  } catch { /* best-effort */ }
})();

// Pagina link: colonne del customizer completo sui DB che hanno già la tabella.
(() => {
  try {
    const cols = db.prepare('PRAGMA table_info(link_page)').all();
    if (cols.length) {
      for (const c of ['avatar', 'tema', 'blocchi']) {
        if (!cols.some((x) => x.name === c)) db.exec(`ALTER TABLE link_page ADD COLUMN ${c} TEXT NOT NULL DEFAULT ''`);
      }
    }
  } catch { /* best-effort */ }
})();

const now = () => Date.now();

// ---------------------------------------------------------------- amicizia (globale)
// L'unica cosa condivisa tra i canali sulle persone: un'affinità che cresce
// con le interazioni. MAI contenuti, MAI in quale canale (compartimenti stagni).
export const friends = {
  touch(user, peso = 0.3) {
    const u = String(user || '').toLowerCase();
    if (!u) return;
    const t = now();
    db.prepare(`INSERT INTO friends (user, affinity, interactions, first_seen, last_seen)
      VALUES (?, ?, 1, ?, ?)
      ON CONFLICT(user) DO UPDATE SET
        affinity = MIN(100, friends.affinity + ?),
        interactions = friends.interactions + 1,
        last_seen = ?`).run(u, peso, t, t, peso, t);
  },
  get(user) {
    const u = String(user || '').toLowerCase();
    const r = db.prepare('SELECT * FROM friends WHERE user=?').get(u);
    return r || { user: u, affinity: 0, interactions: 0, first_seen: 0, last_seen: 0 };
  },
  top(n = 10) { return db.prepare('SELECT * FROM friends ORDER BY affinity DESC LIMIT ?').all(n); },
  count() { return db.prepare('SELECT COUNT(*) c FROM friends').get().c; },
};

// ---------------------------------------------------------------- monete (minigiochi)
// Le due gare. Non sono due economie: le monete si guadagnano allo stesso modo
// per tutti. E' il CONFRONTO a essere diverso — un moderatore e' in chat ogni
// sera per mestiere, quindi in una classifica mista sta in cima sempre e la
// classifica smette di dire qualcosa a chi guarda.
// 'tutti' resta disponibile per chi vuole la vecchia vista unica.
export const CLASSIFICHE = ['pubblico', 'staff', 'tutti'];
const FILTRO_CLASSIFICA = { pubblico: " AND ruolo=''", staff: " AND ruolo='staff'", tutti: '' };

// IL PADRONE NON CORRE NELLA SUA GARA.
//
// Una classifica del canale che mette primo lo streamer non dice niente a
// nessuno: lui c'e' sempre, per mestiere, e le ore guardate le vince per
// definizione. Il nome da lasciar fuori e' quello con cui scrive IN CHAT, che
// non e' sempre il login del canale: un canale Kick si chiama `kick.giada` ma
// in chat lei e' `giada`.
export const padroneDi = (channel) => nomeSu(String(channel || '').toLowerCase());

// ---------------------------------------------------------------- i lotti
// QUANTO DURANO LE MONETE (docs/ECONOMIA.md). Il saldo (points.monete) e' la
// somma dei lotti che valgono, PER COSTRUZIONE: lo scrivono solo queste
// funzioni, e sempre insieme ai lotti, dentro la stessa transazione.
// Si spende prima quello che scade prima (i lotti senza scadenza per ultimi);
// spendere da' una ricevuta, e un rimborso rimette proprio quei lotti.
const _lotti = {
  valgono: db.prepare(`SELECT scade, quanti FROM monete_lotti WHERE channel=? AND user=? AND quanti>0 AND (scade=0 OR scade>?)
    ORDER BY CASE WHEN scade=0 THEN 1 ELSE 0 END, scade`),
  metti: db.prepare(`INSERT INTO monete_lotti (channel, user, scade, quanti) VALUES (?,?,?,?)
    ON CONFLICT(channel, user, scade) DO UPDATE SET quanti = monete_lotti.quanti + excluded.quanti`),
  scala: db.prepare('UPDATE monete_lotti SET quanti = quanti - ? WHERE channel=? AND user=? AND scade=?'),
  vuoti: db.prepare('DELETE FROM monete_lotti WHERE channel=? AND user=? AND quanti<=0'),
  saldo: db.prepare(`INSERT INTO points (channel, user, monete, ruolo, ts) VALUES (?,?,MAX(0,?),COALESCE(?,''),?)
    ON CONFLICT(channel, user) DO UPDATE SET monete = MAX(0, points.monete + ?), ruolo = COALESCE(?, points.ruolo), ts=?`),
};
const _ruolo = (r) => (r === null || r === undefined ? null : (r === 'staff' ? 'staff' : ''));
// LE MONETE IN CIRCOLAZIONE (docs/ECONOMIA.md): ogni moneta nasce, si spende,
// torna o scade passando da qui sotto, e qui si conta, giorno per giorno. Un
// regalo o un furto sono una spesa e una resa uguali: fanno zero da soli.
const _giorno = db.prepare(`INSERT INTO monete_giorno (channel, giorno, nate, spese, rese, scadute) VALUES (?,?,?,?,?,?)
  ON CONFLICT(channel, giorno) DO UPDATE SET nate = nate + excluded.nate, spese = spese + excluded.spese, rese = rese + excluded.rese, scadute = scadute + excluded.scadute`);
const _conta = (ch, ora, { nate = 0, spese = 0, rese = 0, scadute = 0 }) => {
  if (nate || spese || rese || scadute) _giorno.run(ch, new Date(ora).toISOString().slice(0, 10), nate, spese, rese, scadute);
};
// Una moneta nasce in un lotto. Una gia' scaduta non nasce: non ci sarebbe.
// `nuova` e' falso quando torna da una ricevuta (_rendi): quella non nasce.
function _crea(ch, u, n, scade, ruolo = null, ora = now(), nuova = true) {
  const q = Math.trunc(Number(n) || 0);
  const s = msIntero(scade);
  const d = q > 0 && !(s > 0 && s <= ora) ? q : 0;
  if (d) { _lotti.metti.run(ch, u, s, d); if (nuova) _conta(ch, ora, { nate: d }); }
  const r = _ruolo(ruolo);
  if (d || r !== null) _lotti.saldo.run(ch, u, d, r, ora, d, r, ora);
  return d;
}
// Si spende prima quello che scade prima. Con `tutto` o tutte o niente (null);
// senza, quante ce ne sono. Torna { tolte, ricevuta: [{ scade, quanti }] }.
function _spendi(ch, u, n, { tutto = true, ora = now() } = {}) {
  const voluto = Math.max(0, Math.trunc(Number(n) || 0));
  const lotti = _lotti.valgono.all(ch, u, ora);
  const ha = lotti.reduce((t, l) => t + l.quanti, 0);
  if (tutto && ha < voluto) return null;
  let resta = Math.min(voluto, ha);
  const ricevuta = [];
  for (const l of lotti) {
    if (resta <= 0) break;
    const q = Math.min(l.quanti, resta);
    _lotti.scala.run(q, ch, u, l.scade);
    ricevuta.push({ scade: l.scade, quanti: q });
    resta -= q;
  }
  const tolte = ricevuta.reduce((t, x) => t + x.quanti, 0);
  if (tolte) {
    _lotti.vuoti.run(ch, u);
    _lotti.saldo.run(ch, u, -tolte, null, ora, -tolte, null, ora);
    _conta(ch, ora, { spese: tolte });
  }
  return { tolte, ricevuta };
}
// Rimette i lotti di una ricevuta: tutti, o `quante` cominciando da quelli
// che scadono dopo. Chi riceve meno di quanto ha dato ha perso quelle che
// scadevano prima: e' come averle spese, e si spende prima quello che scade
// prima. Un lotto scaduto nel frattempo non torna: non c'e' piu'.
function _rendi(ch, u, ricevuta, quante = Infinity, ora = now()) {
  let resta = quante;
  let rese = 0;
  for (const l of [...(Array.isArray(ricevuta) ? ricevuta : [])].reverse()) {
    if (resta <= 0) break;
    const q = Math.min(Math.trunc(Number(l?.quanti) || 0), resta);
    if (q <= 0) continue;
    rese += _crea(ch, u, q, l.scade, null, ora, false);
    resta -= q;
  }
  _conta(ch, ora, { rese });
  return rese;
}
// LE SCADUTE ESCONO PRIMA DI OGNI LETTURA. Un lotto scade a mezzanotte, e da
// quell'istante non c'e': chi legge un saldo (il gioco, la classifica, il
// negozio, il pannello) passa prima da qui, che toglie dal saldo i lotti
// scaduti di tutti. Con niente di scaduto e' una sola lettura sull'indice
// delle scadenze. Torna quante monete sono scadute.
const _scaduti = {
  quali: db.prepare('SELECT channel, user, SUM(quanti) q FROM monete_lotti WHERE scade>0 AND scade<=? GROUP BY channel, user'),
  via: db.prepare('DELETE FROM monete_lotti WHERE scade>0 AND scade<=?'),
};
const _scadute = db.transaction((ora = now()) => {
  const righe = _scaduti.quali.all(ora);
  if (!righe.length) return 0;
  for (const r of righe) { _lotti.saldo.run(r.channel, r.user, -r.q, null, ora, -r.q, null, ora); _conta(r.channel, ora, { scadute: r.q }); }
  _scaduti.via.run(ora);
  return righe.reduce((t, r) => t + r.q, 0);
});
const _somma = (ricevuta) => (Array.isArray(ricevuta) ? ricevuta : []).reduce((t, l) => t + (Math.trunc(Number(l?.quanti) || 0)), 0);

export const points = {
  get(channel, user) {
    _scadute();
    const r = db.prepare('SELECT monete FROM points WHERE channel=? AND user=?').get(channel, String(user).toLowerCase());
    return r ? r.monete : 0;
  },
  // LE MONETE SI MUOVONO SOLO DA QUI (docs/ECONOMIA.md, «Quanto durano le
  // monete»), e nessuno le chiama direttamente: passano da features/economia.js,
  // che sa la durata di ogni modo di guadagnare. `ruolo` va passato SOLO quando
  // lo si conosce davvero ('' o 'staff'): null lascia quello registrato.
  //
  // Nascono: `scade` e' l'istante in cui scadono (0 = mai). Torna il saldo.
  dai(channel, user, n, { scade = 0, ruolo = null, ora = now() } = {}) {
    const u = String(user).toLowerCase();
    db.transaction(() => _crea(channel, u, n, scade, ruolo, ora))();
    return this.get(channel, u);
  },
  // Si tolgono, quante ce ne sono fino a `n`: { tolte, ricevuta }.
  togli(channel, user, n, { ora = now() } = {}) {
    const u = String(user).toLowerCase();
    return db.transaction(() => _spendi(channel, u, n, { tutto: false, ora }))();
  },
  // Una posta: tutte o niente. La ricevuta, o null se non bastano.
  punta(channel, user, n, { ora = now() } = {}) {
    const u = String(user).toLowerCase();
    return db.transaction(() => _spendi(channel, u, n, { tutto: true, ora }))();
  },
  // Com'e' finita una posta: `ritorno` e' quanto torna in tutto. La posta
  // torna coi suoi lotti; solo la parte in piu' nasce, con `scade` (la durata
  // di «giocando»). Torna il saldo.
  chiudiPuntata(channel, user, ricevuta, ritorno, { scade = 0, ora = now() } = {}) {
    const u = String(user).toLowerCase();
    const posta = _somma(ricevuta);
    const r = Math.max(0, Math.trunc(Number(ritorno) || 0));
    db.transaction(() => {
      if (r >= posta) { _rendi(channel, u, ricevuta, Infinity, ora); _crea(channel, u, r - posta, scade, null, ora); }
      else _rendi(channel, u, ricevuta, r, ora);
    })();
    return this.get(channel, u);
  },
  // Da una persona a un'altra, coi loro lotti: un duello, un furto, un regalo.
  // Passano quante ce ne sono fino a `n`; torna quante sono passate.
  passa(channel, da, a, n, { ora = now() } = {}) {
    const x = String(da).toLowerCase();
    const y = String(a).toLowerCase();
    return db.transaction(() => {
      const s = _spendi(channel, x, n, { tutto: false, ora });
      _rendi(channel, y, s.ricevuta, Infinity, ora);
      return s.tolte;
    })();
  },
  // Un rimborso: i lotti della ricevuta tornano com'erano. Torna il saldo.
  rendi(channel, user, ricevuta, { ora = now() } = {}) {
    const u = String(user).toLowerCase();
    db.transaction(() => _rendi(channel, u, ricevuta, Infinity, ora))();
    return this.get(channel, u);
  },
  // I lotti scaduti escono dal saldo (lo fa gia' ogni lettura). Torna quante
  // monete sono scadute in tutto.
  scadi(ora = now()) {
    return _scadute(ora);
  },
  // PER GIOCARE BISOGNA ESSERCI (docs/ECONOMIA.md): ogni messaggio che conta
  // mette da parte un passo, fino a `tetto`; un gioco ne spende `n`, tutti o
  // niente. Stanno nella riga: un riavvio non li azzera e non li regala.
  passo(channel, user, tetto) {
    const t = Math.max(0, Math.trunc(Number(tetto) || 0));
    db.prepare(`INSERT INTO points (channel, user, monete, ruolo, ts, parlato) VALUES (?,?,0,'',?,MIN(1,?))
      ON CONFLICT(channel, user) DO UPDATE SET parlato = MIN(?, points.parlato + 1)`).run(channel, String(user).toLowerCase(), now(), t, t);
  },
  passi(channel, user) {
    return db.prepare('SELECT parlato FROM points WHERE channel=? AND user=?').get(channel, String(user).toLowerCase())?.parlato || 0;
  },
  spendiPassi(channel, user, n) {
    const q = Math.max(0, Math.trunc(Number(n) || 0));
    return db.prepare('UPDATE points SET parlato = parlato - ? WHERE channel=? AND user=? AND parlato >= ?')
      .run(q, channel, String(user).toLowerCase(), q).changes === 1;
  },
  // Le prime che scadono: { scade, quanti }, o null se nessuna scade.
  prossimaScadenza(channel, user, ora = now()) {
    return db.prepare('SELECT scade, quanti FROM monete_lotti WHERE channel=? AND user=? AND quanti>0 AND scade>? ORDER BY scade LIMIT 1')
      .get(channel, String(user).toLowerCase(), ora) || null;
  },
  // Le monete del canale che non scadono: { persone, monete }.
  senzaScadenza(channel) {
    const r = db.prepare('SELECT COUNT(*) persone, COALESCE(SUM(quanti),0) monete FROM monete_lotti WHERE channel=? AND scade=0 AND quanti>0').get(channel);
    return { persone: r.persone, monete: r.monete };
  },
  // Una data anche alle monete che non scadevano: lo decide lo streamer, con
  // un tasto. Il saldo non cambia: cambia solo quando scadono.
  scadenzaAlleVecchie(channel, scade) {
    const s = msIntero(scade);
    if (!(s > now())) return { persone: 0, monete: 0 };
    return db.transaction(() => {
      const righe = db.prepare('SELECT user, quanti FROM monete_lotti WHERE channel=? AND scade=0 AND quanti>0').all(channel);
      db.prepare('DELETE FROM monete_lotti WHERE channel=? AND scade=0').run(channel);
      for (const r of righe) _lotti.metti.run(channel, r.user, s, r.quanti);
      return { persone: righe.length, monete: righe.reduce((t, r) => t + r.quanti, 0) };
    })();
  },
  ruoloDi(channel, user) {
    const r = db.prepare('SELECT ruolo FROM points WHERE channel=? AND user=?').get(channel, String(user).toLowerCase());
    return r ? (r.ruolo || '') : '';
  },
  // Riscrive il ruolo di TUTTE le righe di un canale da un elenco autorevole
  // (i moderatori secondo Twitch, piu' lo streamer). Retroattivo di proposito:
  // un moderatore che non scrive da mesi deve stare nella gara giusta lo stesso.
  // Chi non e' nell'elenco torna pubblico, che e' l'altra meta' della verita'.
  riallineaRuoli(channel, staff) {
    const elenco = [...new Set((staff || []).map((u) => String(u).toLowerCase()).filter(Boolean))];
    const segnaposto = elenco.length ? elenco.map(() => '?').join(',') : "''";
    const su = db.prepare(`UPDATE points SET ruolo='staff' WHERE channel=? AND ruolo!='staff' AND user IN (${segnaposto})`);
    const giu = db.prepare(`UPDATE points SET ruolo='' WHERE channel=? AND ruolo='staff' AND user NOT IN (${segnaposto})`);
    const dentro = db.transaction(() => ({
      saliti: su.run(channel, ...elenco).changes,
      scesi: giu.run(channel, ...elenco).changes,
    }));
    return dentro();
  },
  // A che posto sta uno NELLA SUA gara. 0 = non e' in classifica (nessuna
  // moneta). Confrontarlo con chi corre in un'altra gara non direbbe niente.
  posizione(channel, user) {
    _scadute();
    const u = String(user).toLowerCase();
    const r = db.prepare('SELECT monete, ruolo FROM points WHERE channel=? AND user=?').get(channel, u);
    if (!r) return 0;
    const q = db.prepare("SELECT COUNT(*) c FROM points WHERE channel=? AND ruolo=? AND user<>? AND user NOT LIKE '[%' AND monete>?")
      .get(channel, r.ruolo || '', padroneDi(channel), r.monete);
    return q.c + 1;
  },
  // Utente → { monete, importate } di tutto il canale: l'anteprima di
  // un'importazione dice a ognuno quante ne ha e quante ne avra'.
  saldi(channel) {
    _scadute();
    const m = new Map();
    for (const r of db.prepare('SELECT user, monete, importate FROM points WHERE channel=?').iterate(channel)) {
      m.set(r.user, { monete: r.monete, importate: r.importate });
    }
    return m;
  },
  // I PUNTI DI UN ALTRO BOT, UNA VOLTA SOLA. `voci` = [{ utente, monete }], le
  // monete gia' convertite. Ognuno riceve la differenza fra quanto porta questa
  // importazione e quanto aveva portato la precedente, sopra a quello che ha
  // guadagnato qui: lo stesso file due volte non cambia niente, un file
  // aggiornato cambia solo quello che e' cambiato. Chi non e' nel file non si
  // tocca. Il conto si fa qui dentro, sulla riga di adesso, non su quella vista
  // nell'anteprima.
  // Le monete importate nascono dallo staff: `scade` e' la loro durata.
  importa(channel, voci, { scade = 0, ora = now() } = {}) {
    const leggi = db.prepare('SELECT importate FROM points WHERE channel=? AND user=?');
    const segna = db.prepare('UPDATE points SET importate = ? WHERE channel=? AND user=?');
    const esito = { nuovi: 0, aggiornati: 0, invariati: 0 };
    db.transaction(() => {
      for (const v of voci || []) {
        const u = String(v?.utente || '').toLowerCase();
        const n = Math.max(0, Math.floor(Number(v?.monete) || 0));
        if (!u) continue;
        const r = leggi.get(channel, u);
        if (!r) {
          if (n > 0) { _crea(channel, u, n, scade, '', ora); segna.run(n, channel, u); esito.nuovi++; } else esito.invariati++;
          continue;
        }
        if (r.importate === n) { esito.invariati++; continue; }
        const d = n - r.importate;
        if (d > 0) _crea(channel, u, d, scade, null, ora); else _spendi(channel, u, -d, { tutto: false, ora });
        segna.run(n, channel, u);
        esito.aggiornati++;
      }
    })();
    return esito;
  },
  top(channel, n = 5, chi = 'pubblico') {
    _scadute();
    const filtro = FILTRO_CLASSIFICA[chi] ?? FILTRO_CLASSIFICA.pubblico;
    return db.prepare(`SELECT user, monete, ruolo FROM points WHERE channel=? AND user<>? AND user NOT LIKE '[%' AND monete>0${filtro} ORDER BY monete DESC LIMIT ?`).all(channel, padroneDi(channel), n);
  },
  // L'ECONOMIA legge e scrive a blocchi: un giro di presenza tocca tutti quelli
  // che sono in chat, e una scrittura per persona fuori da una transazione
  // costerebbe un fsync a testa. Chi non ha una riga non c'e' nella mappa.
  economiaDi(channel, utenti) {
    _scadute();
    const out = new Map();
    const tutti = [...new Set((utenti || []).map((u) => String(u).toLowerCase()).filter(Boolean))];
    for (let i = 0; i < tutti.length; i += 400) {
      const pezzo = tutti.slice(i, i + 400);
      const q = db.prepare(`SELECT user, monete, ruolo, visto, zitto_giri, zitto_ts, diretta, guadagno_diretta FROM points WHERE channel=? AND user IN (${pezzo.map(() => '?').join(',')})`);
      for (const r of q.all(channel, ...pezzo)) out.set(r.user, r);
    }
    return out;
  },
  // Una riga per persona: `delta` (le monete in piu'), e i campi da scrivere;
  // un campo `null` resta com'e'. Una persona che non riceve niente (un bot no:
  // quello non arriva fin qui) ha comunque la riga, perche' il suo silenzio va
  // contato. `ts` cambia solo se cambiano le monete.
  // Le monete del giro nascono «stando in chat»: `scade` e' la loro durata.
  economiaScrivi(channel, righe, { scade = 0 } = {}) {
    const q = db.prepare(`INSERT INTO points (channel, user, monete, ruolo, ts, visto, zitto_giri, zitto_ts, diretta, guadagno_diretta)
      VALUES (?,?,MAX(0,?),COALESCE(?,''),?,COALESCE(?,0),COALESCE(?,0),COALESCE(?,0),COALESCE(?,''),COALESCE(?,0))
      ON CONFLICT(channel, user) DO UPDATE SET monete = MAX(0, points.monete + ?), ruolo = COALESCE(?, points.ruolo),
        ts = CASE WHEN ? <> 0 THEN ? ELSE points.ts END, visto = COALESCE(?, points.visto),
        zitto_giri = COALESCE(?, points.zitto_giri), zitto_ts = COALESCE(?, points.zitto_ts),
        diretta = COALESCE(?, points.diretta), guadagno_diretta = COALESCE(?, points.guadagno_diretta)`);
    const ora = now();
    db.transaction(() => {
      for (const r of righe || []) {
        const u = String(r.user || '').toLowerCase();
        if (!u) continue;
        const d = Math.max(0, Math.round(Number(r.delta) || 0));
        const ruolo = r.ruolo === null || r.ruolo === undefined ? null : (r.ruolo === 'staff' ? 'staff' : '');
        const v = (x) => (x === undefined ? null : x);
        q.run(channel, u, d, ruolo, ora, v(r.visto), v(r.zittoGiri), v(r.zittoTs), v(r.diretta), v(r.guadagno),
          d, ruolo, d, ora, v(r.visto), v(r.zittoGiri), v(r.zittoTs), v(r.diretta), v(r.guadagno));
        if (d > 0) { _lotti.metti.run(channel, u, msIntero(scade), d); _conta(channel, ora, { nate: d }); }
      }
    })();
  },
  // IL REGISTRO, LE ASSENZE, LE STAGIONI (docs/ECONOMIA.md, «Le monete che si
  // perdono»): letture e segni. Le monete si muovono sempre con le funzioni qui
  // sopra, da features/economia.js.
  // Le monete in circolazione: quante ce ne sono, quante persone ne hanno, e
  // negli ultimi `giorni` giorni quante sono nate e quante sono sparite (spese e
  // non tornate, o scadute).
  circolazione(channel, giorni = 7, ora = now()) {
    _scadute();
    const t = db.prepare('SELECT COUNT(*) persone, COALESCE(SUM(monete),0) monete FROM points WHERE channel=? AND monete>0').get(channel);
    const da = new Date(ora - (giorni - 1) * 86400_000).toISOString().slice(0, 10);
    const g = db.prepare('SELECT COALESCE(SUM(nate),0) nate, COALESCE(SUM(spese),0) spese, COALESCE(SUM(rese),0) rese, COALESCE(SUM(scadute),0) scadute FROM monete_giorno WHERE channel=? AND giorno>=?').get(channel, da);
    return { persone: t.persone, monete: t.monete, giorni, nate: g.nate, sparite: Math.max(0, g.spese - g.rese) + g.scadute };
  },
  // Chi non si vede da prima di `prima` e ha monete, e non ha gia' perso per
  // l'assenza dopo `settimana`. Chi non e' mai stato visto (righe di prima che
  // si contasse) comincia a contare adesso: nessuno perde per un dato che manca.
  assenti(channel, prima, ora = now()) {
    _scadute();
    db.prepare('UPDATE points SET visto=? WHERE channel=? AND visto=0 AND monete>0').run(ora, channel);
    return db.prepare('SELECT user, monete, visto, assenza_ts FROM points WHERE channel=? AND monete>0 AND visto>0 AND visto<? ORDER BY user')
      .all(channel, prima);
  },
  // L'ultimo segno di vita, a ogni messaggio, qualunque cosa dicano le regole
  // delle monete (spente, a canale spento, ogni N secondi): l'assenza deve
  // parlare di chi c'e', non di chi ha ricevuto. Al piu' una scrittura ogni
  // dieci minuti a persona, e solo per chi ha una riga.
  vistoOra(channel, user, ora = now()) {
    db.prepare('UPDATE points SET visto=? WHERE channel=? AND user=? AND visto<?').run(ora, channel, String(user).toLowerCase(), ora - 600_000);
  },
  segnaAssenza(channel, user, ora = now()) { db.prepare('UPDATE points SET assenza_ts=? WHERE channel=? AND user=?').run(ora, channel, String(user).toLowerCase()); },
  conMonete(channel) { _scadute(); return db.prepare('SELECT user, monete, ruolo FROM points WHERE channel=? AND monete>0 ORDER BY monete DESC, user').all(channel); },
};

// LA SERIE DELLA PRESENZA di Pewpewify (docs/COLPI.md). Le dirette si segnano
// dal giro delle ore guardate (ogni cinque minuti in onda) e a ogni presenza:
// una diretta in cui nessuno si e' presentato c'e' lo stesso, e chi l'ha
// saltata riparte da uno.
export const pewSerie = {
  segnaDiretta(channel, occasione, ora = now()) {
    if (occasione) db.prepare('INSERT OR IGNORE INTO pew_dirette (channel, occasione, ts) VALUES (?,?,?)').run(String(channel).toLowerCase(), String(occasione), ora);
  },
  // la diretta prima di questa, '' se non c'e'
  precedente(channel, occasione) {
    const ch = String(channel).toLowerCase();
    return db.prepare(`SELECT occasione FROM pew_dirette WHERE channel=? AND ts < (SELECT ts FROM pew_dirette WHERE channel=? AND occasione=?)
      ORDER BY ts DESC LIMIT 1`).get(ch, ch, String(occasione))?.occasione || '';
  },
  get(channel, chi) { return db.prepare('SELECT ultima, serie, record, totale, ts FROM pew_serie WHERE channel=? AND chi=?').get(String(channel).toLowerCase(), String(chi)) || null; },
  metti(channel, chi, { ultima, serie, record, totale = 0, ts = now() }) {
    db.prepare(`INSERT INTO pew_serie (channel, chi, ultima, serie, record, totale, ts) VALUES (?,?,?,?,?,?,?)
      ON CONFLICT(channel, chi) DO UPDATE SET ultima=excluded.ultima, serie=excluded.serie, record=excluded.record, totale=excluded.totale, ts=excluded.ts`)
      .run(String(channel).toLowerCase(), String(chi), String(ultima), Math.trunc(serie) || 0, Math.trunc(record) || 0, Math.trunc(totale) || 0, ts);
  },
  pulisci(ora = now()) { db.prepare('DELETE FROM pew_dirette WHERE ts<?').run(ora - 400 * 86400_000); },
};

// CHI E' PRESENTE (docs/COLPI.md, «La presenza come porta»): l'ultima diretta
// in cui ha scritto la frase, per ognuno dei suoi nomi. `segna` dice se e' la
// prima volta in questa diretta.
export const presenti = {
  segna(channel, chi, occasione, ora = now()) {
    const ch = String(channel).toLowerCase(), occ = String(occasione);
    let nuova = false;
    for (const c of [...new Set(chi.map(String).filter(Boolean))]) {
      const r = db.prepare(`INSERT INTO presenti (channel, chi, occasione, ts) VALUES (?,?,?,?)
        ON CONFLICT(channel, chi) DO UPDATE SET occasione=excluded.occasione, ts=excluded.ts WHERE presenti.occasione<>excluded.occasione`).run(ch, c, occ, ora);
      if (r.changes) nuova = true;
    }
    return nuova;
  },
  e(channel, chi, occasione) {
    const ch = String(channel).toLowerCase();
    return chi.map(String).filter(Boolean).some((c) => db.prepare('SELECT 1 FROM presenti WHERE channel=? AND chi=? AND occasione=?').get(ch, c, String(occasione)));
  },
  pulisci(ora = now()) { db.prepare('DELETE FROM presenti WHERE ts<?').run(ora - 400 * 86400_000); },
};

// I BIT DA SPENDERE sulla pagina di Pewpewify (docs/COLPI.md). Si muovono solo
// da qui, e ogni movimento ha un riferimento unico per canale: lo stesso
// cheer, la stessa spesa, lo stesso rimborso entrano una volta sola, anche se
// arrivano due volte. Il saldo e' la somma dei lotti vivi: un lotto scaduto non
// c'e' piu' dall'istante in cui scade, senza aspettare nessuna pulizia. Si
// spende prima quello che scade prima, tutto o niente, con la ricevuta dei lotti.
const _pb = {
  vivi: db.prepare('SELECT scade, quanti FROM pew_bit_lotti WHERE channel=? AND chi=? AND quanti>0 AND (scade=0 OR scade>?) ORDER BY scade=0, scade'),
  lotto: db.prepare(`INSERT INTO pew_bit_lotti (channel, chi, scade, quanti) VALUES (?,?,?,?)
    ON CONFLICT(channel, chi, scade) DO UPDATE SET quanti=quanti+excluded.quanti`),
  togli: db.prepare('UPDATE pew_bit_lotti SET quanti=quanti-? WHERE channel=? AND chi=? AND scade=?'),
  vuoti: db.prepare('DELETE FROM pew_bit_lotti WHERE channel=? AND chi=? AND quanti<=0'),
  mov: db.prepare('INSERT OR IGNORE INTO pew_bit_mov (channel, rif, chi, delta, ts) VALUES (?,?,?,?,?)'),
  chi: db.prepare(`INSERT INTO pew_bit (channel, chi, nome, ts) VALUES (?,?,?,?)
    ON CONFLICT(channel, chi) DO UPDATE SET nome=CASE WHEN excluded.nome='' THEN nome ELSE excluded.nome END, ts=excluded.ts`),
};
const _pbSaldo = (ch, c, ora) => _pb.vivi.all(ch, c, ora).reduce((t, l) => t + l.quanti, 0);
// «inattivo»: ogni movimento sposta tutti i lotti vivi alla stessa scadenza
function _pbRinnova(ch, c, scade, ora) {
  const n = _pbSaldo(ch, c, ora);
  db.prepare('DELETE FROM pew_bit_lotti WHERE channel=? AND chi=? AND (scade=0 OR scade>?)').run(ch, c, ora);
  if (n > 0) _pb.lotto.run(ch, c, scade, n);
}
// IL LIBRO DELLA SUBATHON (docs/SUBATHON.md). `scrivi` torna vero solo se la
// riga e' entrata: chi muove l'orologio lo fa dentro la stessa transazione, e
// con un id gia' visto non muove niente.
const _sb = {
  scrivi: db.prepare(`INSERT OR IGNORE INTO subathon_righe (channel, id, sessione, ts, fonte, chi, quanti, livello, per, chiesti, messi, tagliati, mano, perche, storno)
    VALUES (@channel, @id, @sessione, @ts, @fonte, @chi, @quanti, @livello, @per, @chiesti, @messi, @tagliati, @mano, @perche, @storno)`),
  sessione: db.prepare('SELECT * FROM subathon_righe WHERE channel=? AND sessione=? ORDER BY ts, rowid'),
  ultime: db.prepare('SELECT * FROM subathon_righe WHERE channel=? AND sessione=? ORDER BY ts DESC, rowid DESC LIMIT ?'),
  riga: db.prepare('SELECT * FROM subathon_righe WHERE channel=? AND id=?'),
};
export const subathonLibro = {
  scrivi(channel, r) {
    const riga = {
      channel: String(channel).toLowerCase(), id: String(r.id || '').slice(0, 160), sessione: Math.trunc(Number(r.sessione) || 0),
      ts: Math.trunc(Number(r.ts) || now()), fonte: String(r.fonte || '').slice(0, 20), chi: String(r.chi || '').slice(0, 40),
      quanti: Number(r.quanti) || 0, livello: Math.trunc(Number(r.livello) || 0), per: Math.trunc(Number(r.per) || 1),
      chiesti: Math.round(Number(r.chiesti) || 0), messi: Math.round(Number(r.messi) || 0), tagliati: Math.round(Number(r.tagliati) || 0),
      mano: String(r.mano || '').slice(0, 40), perche: String(r.perche || '').slice(0, 120), storno: String(r.storno || '').slice(0, 160),
    };
    if (!riga.id || !riga.fonte) return false;
    return _sb.scrivi.run(riga).changes === 1;
  },
  sessione(channel, sessione) { return _sb.sessione.all(String(channel).toLowerCase(), Math.trunc(Number(sessione) || 0)); },
  ultime(channel, sessione, n = 30) { return _sb.ultime.all(String(channel).toLowerCase(), Math.trunc(Number(sessione) || 0), Math.max(1, Math.min(200, Math.trunc(Number(n) || 30)))); },
  riga(channel, id) { return _sb.riga.get(String(channel).toLowerCase(), String(id || '')) || null; },
  // tutto insieme o niente: la riga e l'orologio
  insieme(fn) { return db.transaction(fn)(); },
};

// IL WALK-ON (docs/WALKON.md). Le garanzie stanno nello schema: una riga per
// persona per canale (UNIQUE), una entrata per diretta (la chiave primaria di
// walkon_entrate), una decisione solo sulla versione vista (WHERE versione=?).
// La mail sta in walkon_posta e la legge solo `decidi`, che la toglie nella
// stessa transazione: nessun'altra funzione qui la nomina.
const _wo = {
  riga: db.prepare('SELECT * FROM walkon WHERE channel=? AND persona=?'),
  perId: db.prepare('SELECT * FROM walkon WHERE channel=? AND id=?'),
  salva: db.prepare(`INSERT INTO walkon (channel, persona, piattaforma, login, nome, lingua, scelta, effetto, file, file_tipo, file_durata, testo, stato, sospeso, versione, verificato, motivo, creato, aggiornato, deciso, deciso_da)
    VALUES (@channel, @persona, @piattaforma, @login, @nome, @lingua, @scelta, @effetto, @file, @file_tipo, @file_durata, @testo, @stato, 0, 1, @verificato, '', @ora, @ora, @deciso, @deciso_da)
    ON CONFLICT(channel, persona) DO UPDATE SET piattaforma=excluded.piattaforma, login=excluded.login, nome=excluded.nome, lingua=excluded.lingua,
      scelta=excluded.scelta, effetto=excluded.effetto, file=excluded.file, file_tipo=excluded.file_tipo, file_durata=excluded.file_durata, testo=excluded.testo,
      stato=excluded.stato, sospeso=0, versione=walkon.versione+1, verificato=excluded.verificato, motivo='', aggiornato=excluded.aggiornato,
      deciso=excluded.deciso, deciso_da=excluded.deciso_da`),
  decidi: db.prepare(`UPDATE walkon SET stato=@stato, motivo=@motivo, deciso=@ora, deciso_da=@chi,
    file=CASE WHEN @stato='rifiutato' THEN '' ELSE file END, file_tipo=CASE WHEN @stato='rifiutato' THEN '' ELSE file_tipo END
    WHERE channel=@channel AND id=@id AND versione=@versione AND (stato='attesa' OR (stato='approvato' AND @stato='rifiutato'))`),
  togli: db.prepare('DELETE FROM walkon WHERE channel=? AND persona=?'),
  sospendi: db.prepare('UPDATE walkon SET sospeso=? WHERE channel=? AND persona=? AND sospeso<>?'),
  verificato: db.prepare('UPDATE walkon SET verificato=1 WHERE channel=? AND persona=? AND verificato=0'),
  elenco: db.prepare('SELECT * FROM walkon WHERE channel=? ORDER BY (stato=\'attesa\' AND sospeso=0) DESC, aggiornato DESC LIMIT ?'),
  conta: db.prepare(`SELECT SUM(stato='attesa' AND sospeso=0) attesa, SUM(stato='approvato' AND sospeso=0) approvato, SUM(stato='rifiutato' AND sospeso=0) rifiutato,
    SUM(sospeso=1) sospeso FROM walkon WHERE channel=?`),
  attese: db.prepare('SELECT COUNT(*) n FROM walkon WHERE channel=? AND stato=\'attesa\''),
  file: db.prepare('SELECT file FROM walkon WHERE channel=? AND file<>\'\''),
  inScena: db.prepare('SELECT 1 FROM walkon WHERE channel=? AND file=? AND stato=\'approvato\' AND sospeso=0'),
  entra: db.prepare('INSERT OR IGNORE INTO walkon_entrate (channel, occasione, persona, ts) VALUES (?,?,?,?)'),
  entrate: db.prepare('SELECT COUNT(*) n FROM walkon_entrate WHERE channel=? AND occasione=?'),
  entrato: db.prepare('SELECT 1 FROM walkon_entrate WHERE channel=? AND occasione=? AND persona=?'),
  scrivi: db.prepare('INSERT INTO walkon_registro (channel, persona, nome, versione, azione, chi, motivo, ts) VALUES (?,?,?,?,?,?,?,?)'),
  pota: db.prepare('DELETE FROM walkon_registro WHERE channel=? AND id <= (SELECT id FROM walkon_registro WHERE channel=? ORDER BY id DESC LIMIT 1 OFFSET 500)'),
  registro: db.prepare('SELECT nome, versione, azione, chi, motivo, ts FROM walkon_registro WHERE channel=? ORDER BY id DESC LIMIT ?'),
  posta: db.prepare(`INSERT INTO walkon_posta (channel, persona, versione, busta, ts) VALUES (?,?,?,?,?)
    ON CONFLICT(channel, persona) DO UPDATE SET versione=excluded.versione, busta=excluded.busta, ts=excluded.ts`),
  haPosta: db.prepare('SELECT 1 FROM walkon_posta WHERE channel=? AND persona=? AND versione=?'),
  prendiPosta: db.prepare('SELECT busta FROM walkon_posta WHERE channel=? AND persona=? AND versione=?'),
  togliPosta: db.prepare('DELETE FROM walkon_posta WHERE channel=? AND persona=?'),
  pulisciEntrate: db.prepare('DELETE FROM walkon_entrate WHERE ts<?'),
};
const _woDove = (ch, persona) => ({ tabella: 'walkon_posta', colonna: 'busta', riga: ch + '/' + persona });
const _woReg = (ch, persona, nome, versione, azione, chi = '', motivo = '', ora = now()) => {
  _wo.scrivi.run(ch, String(persona), String(nome || '').slice(0, 40), Math.trunc(versione) || 0, azione, String(chi || '').slice(0, 40), String(motivo || '').slice(0, 300), ora);
  _wo.pota.run(ch, ch);
};
export const walkon = {
  get(channel, persona) { return _wo.riga.get(String(channel).toLowerCase(), String(persona || '')) || null; },
  perId(channel, id) { return _wo.perId.get(String(channel).toLowerCase(), Math.trunc(Number(id)) || 0) || null; },
  elenco(channel, limite = 300) { return _wo.elenco.all(String(channel).toLowerCase(), Math.max(1, Math.min(1000, Math.trunc(limite) || 300))); },
  conta(channel) {
    const r = _wo.conta.get(String(channel).toLowerCase()) || {};
    return { attesa: r.attesa || 0, approvato: r.approvato || 0, rifiutato: r.rifiutato || 0, sospeso: r.sospeso || 0 };
  },
  inAttesa(channel) { return _wo.attese.get(String(channel).toLowerCase()).n; },
  // i nomi dei file che una riga usa: quelli della cartella che nessuno nomina sono orfani
  fileUsati(channel) { return new Set(_wo.file.all(String(channel).toLowerCase()).map((r) => r.file)); },
  // un file che l'overlay puo' chiedere: di un walk-on approvato e non sospeso
  inScena(channel, file) { return !!file && !!_wo.inScena.get(String(channel).toLowerCase(), String(file)); },
  // Salva (o sostituisce) il walk-on di una persona: una versione nuova, in
  // attesa (o approvata, se la regola dello streamer lo dice), senza segno di
  // sospeso. La mail di prima vale per la versione di prima: se ne va, e resta
  // solo quella data adesso. Torna { riga, vecchioFile }.
  salva(channel, persona, d, { approvato = false, chi = '', mail = '', ora = now() } = {}) {
    const ch = String(channel).toLowerCase(), p = String(persona || '');
    if (!ch || !p) return null;
    return db.transaction(() => {
      const prima = _wo.riga.get(ch, p) || null;
      _wo.salva.run({
        channel: ch, persona: p, piattaforma: d.piattaforma === 'kick' ? 'kick' : 'twitch', login: String(d.login || '').slice(0, 40), nome: String(d.nome || '').slice(0, 40),
        lingua: ['it', 'en', 'es'].includes(d.lingua) ? d.lingua : 'it', scelta: d.scelta === 'effetto' ? 'effetto' : 'file', effetto: String(d.effetto || '').slice(0, 40),
        file: String(d.file || ''), file_tipo: String(d.fileTipo || ''), file_durata: Math.max(0, Math.round(Number(d.fileDurata) || 0)), testo: String(d.testo || '').slice(0, 200),
        stato: approvato ? 'approvato' : 'attesa', verificato: d.verificato ? 1 : 0, ora, deciso: approvato ? ora : 0, deciso_da: approvato ? String(chi || '').slice(0, 40) : '',
      });
      const riga = _wo.riga.get(ch, p);
      _wo.togliPosta.run(ch, p);
      if (mail) _wo.posta.run(ch, p, riga.versione, cifra(String(mail), _woDove(ch, p)), ora);
      _woReg(ch, p, riga.nome, riga.versione, 'salvato', riga.nome, '', ora);
      if (approvato) _woReg(ch, p, riga.nome, riga.versione, 'approvato', chi, '', ora);
      return { riga, vecchioFile: prima?.file && prima.file !== riga.file ? prima.file : '' };
    })();
  },
  // La decisione, sulla versione vista. { ok, riga, vecchioFile, mail }: la
  // mail esce di qui una volta sola, e nello stesso momento non c'e' piu'.
  decidi(channel, id, versione, esito, { motivo = '', chi = '', ora = now() } = {}) {
    const ch = String(channel).toLowerCase();
    if (!['approvato', 'rifiutato'].includes(esito)) return { ok: false, perche: 'esito' };
    return db.transaction(() => {
      const prima = _wo.perId.get(ch, Math.trunc(Number(id)) || 0);
      if (!prima) return { ok: false, perche: 'manca' };
      const r = _wo.decidi.run({ stato: esito, motivo: String(motivo || '').slice(0, 300), ora, chi: String(chi || '').slice(0, 40), channel: ch, id: prima.id, versione: Math.trunc(Number(versione)) || 0 });
      // una versione che non e' piu' quella vista, o una decisione che non si puo'
      // prendere (un rifiutato e' chiuso: il file non c'e' piu'; si revoca solo un approvato)
      if (!r.changes) return { ok: false, perche: prima.versione !== Math.trunc(Number(versione)) ? 'cambiato' : 'gia' };
      const busta = _wo.prendiPosta.get(ch, prima.persona, prima.versione)?.busta || '';
      _wo.togliPosta.run(ch, prima.persona);
      _woReg(ch, prima.persona, prima.nome, prima.versione, esito, chi, motivo, ora);
      return { ok: true, riga: _wo.perId.get(ch, prima.id), vecchioFile: esito === 'rifiutato' ? prima.file : '', mail: busta ? decifra(busta, _woDove(ch, prima.persona)) : '' };
    })();
  },
  // Toglie il walk-on (e la sua mail): torna il file da togliere dal disco.
  togli(channel, persona, { chi = '', ora = now() } = {}) {
    const ch = String(channel).toLowerCase(), p = String(persona || '');
    return db.transaction(() => {
      const prima = _wo.riga.get(ch, p);
      if (!prima) return null;
      _wo.togli.run(ch, p);
      _wo.togliPosta.run(ch, p);
      _woReg(ch, p, prima.nome, prima.versione, 'tolto', chi || prima.nome, '', ora);
      return { file: prima.file };
    })();
  },
  // Il segno di chi non ha piu' i requisiti (o li ha di nuovo). Vero se e' cambiato.
  sospendi(channel, persona, si, { ora = now() } = {}) {
    const ch = String(channel).toLowerCase(), p = String(persona || '');
    return db.transaction(() => {
      const v = si ? 1 : 0;
      if (!_wo.sospendi.run(v, ch, p, v).changes) return false;
      const r = _wo.riga.get(ch, p);
      _woReg(ch, p, r.nome, r.versione, si ? 'sospeso' : 'ripreso', '', '', ora);
      return true;
    })();
  },
  verificato(channel, persona) { return _wo.verificato.run(String(channel).toLowerCase(), String(persona || '')).changes === 1; },
  // ENTRARE IN SCENA: una volta per diretta, sotto il tetto. Vero se e' entrato.
  entra(channel, occasione, persona, { tetto = 0, ora = now() } = {}) {
    const ch = String(channel).toLowerCase(), occ = String(occasione || ''), p = String(persona || '');
    if (!ch || !occ || !p) return false;
    return db.transaction(() => {
      if (tetto > 0 && _wo.entrate.get(ch, occ).n >= tetto) return false;
      return _wo.entra.run(ch, occ, p, ora).changes === 1;
    })();
  },
  entrato(channel, occasione, persona) { return !!_wo.entrato.get(String(channel).toLowerCase(), String(occasione || ''), String(persona || '')); },
  entrate(channel, occasione) { return _wo.entrate.get(String(channel).toLowerCase(), String(occasione || '')).n; },
  registro(channel, n = 60) { return _wo.registro.all(String(channel).toLowerCase(), Math.max(1, Math.min(500, Math.trunc(n) || 60))); },
  // La mail per la versione di adesso: la mette o la toglie la persona.
  mettiPosta(channel, persona, versione, indirizzo, ora = now()) {
    const ch = String(channel).toLowerCase(), p = String(persona || '');
    if (!indirizzo) { _wo.togliPosta.run(ch, p); return true; }
    return _wo.posta.run(ch, p, Math.trunc(versione) || 0, cifra(String(indirizzo), _woDove(ch, p)), ora).changes === 1;
  },
  // c'e' o non c'e' (per la pagina di chi l'ha data): mai l'indirizzo
  haPosta(channel, persona, versione) { return !!_wo.haPosta.get(String(channel).toLowerCase(), String(persona || ''), Math.trunc(versione) || 0); },
  pulisci(ora = now()) { _wo.pulisciEntrate.run(ora - 400 * 86400_000); },
};

export const pewBit = {
  saldo(channel, chi, ora = now()) { return _pbSaldo(String(channel).toLowerCase(), String(chi), ora); },
  // il lotto vivo che scade per primo: { scade, quanti }, o null se nessuno scade
  prossima(channel, chi, ora = now()) { return _pb.vivi.all(String(channel).toLowerCase(), String(chi), ora).find((l) => l.scade > 0) || null; },
  // Bit nuovi: `n`, che scadono a `scade` (0 = mai). `tetto`: il saldo non va
  // oltre (0 = nessuno). `rinnova`: la scadenza nuova di tutti i suoi lotti
  // («inattivo»). Torna quanti ne sono entrati (0 se il riferimento c'era gia').
  entra(channel, chi, n, rif, { nome = '', scade = 0, tetto = 0, rinnova = 0, ora = now() } = {}) {
    const ch = String(channel).toLowerCase(), c = String(chi || '');
    let q = Math.max(0, Math.trunc(Number(n) || 0));
    if (!c || !q || !rif) return 0;
    return db.transaction(() => {
      if (tetto > 0) q = Math.min(q, Math.max(0, tetto - _pbSaldo(ch, c, ora)));
      if (!q || !_pb.mov.run(ch, String(rif).slice(0, 160), c, q, ora).changes) return 0;
      _pb.lotto.run(ch, c, Math.max(0, Math.trunc(Number(scade) || 0)), q);
      _pb.chi.run(ch, c, String(nome || '').toLowerCase().slice(0, 40), ora);
      if (rinnova > 0) _pbRinnova(ch, c, rinnova, ora);
      return q;
    })();
  },
  // Una spesa: tutti o niente. La ricevuta ([{ scade, quanti }]), o null.
  spendi(channel, chi, n, rif, { rinnova = 0, ora = now() } = {}) {
    const ch = String(channel).toLowerCase(), c = String(chi || '');
    const q = Math.max(0, Math.trunc(Number(n) || 0));
    if (!c || !q || !rif) return null;
    return db.transaction(() => {
      const lotti = _pb.vivi.all(ch, c, ora);
      if (lotti.reduce((t, l) => t + l.quanti, 0) < q) return null;
      if (!_pb.mov.run(ch, String(rif).slice(0, 160), c, -q, ora).changes) return null;
      const ricevuta = [];
      let resta = q;
      for (const l of lotti) {
        if (!resta) break;
        const x = Math.min(resta, l.quanti);
        _pb.togli.run(x, ch, c, l.scade);
        ricevuta.push({ scade: l.scade, quanti: x });
        resta -= x;
      }
      _pb.vuoti.run(ch, c);
      _pb.chi.run(ch, c, '', ora);
      if (rinnova > 0) _pbRinnova(ch, c, rinnova, ora);
      return ricevuta;
    })();
  },
  // Una ricevuta torna: gli stessi lotti, con le loro scadenze; uno che intanto
  // e' scaduto (o scade prima di `almeno`) vale fino ad `almeno`. Torna quanti.
  rendi(channel, chi, ricevuta, rif, { almeno = 0, rinnova = 0, ora = now() } = {}) {
    const ch = String(channel).toLowerCase(), c = String(chi || '');
    const lotti = (Array.isArray(ricevuta) ? ricevuta : []).map((l) => ({ scade: Math.max(0, Math.trunc(Number(l?.scade) || 0)), quanti: Math.max(0, Math.trunc(Number(l?.quanti) || 0)) })).filter((l) => l.quanti > 0);
    const n = lotti.reduce((t, l) => t + l.quanti, 0);
    if (!c || !n || !rif) return 0;
    return db.transaction(() => {
      if (!_pb.mov.run(ch, String(rif).slice(0, 160), c, n, ora).changes) return 0;
      for (const l of lotti) _pb.lotto.run(ch, c, l.scade && l.scade < Math.max(almeno, ora + 1) ? Math.max(almeno, ora + 1) : l.scade, l.quanti);
      _pb.chi.run(ch, c, '', ora);
      if (rinnova > 0) _pbRinnova(ch, c, rinnova, ora);
      return n;
    })();
  },
  // Lo streamer corregge un saldo: in su nasce un lotto con `scade`, in giu' si
  // toglie prima quello che scade prima. Torna il saldo nuovo.
  imposta(channel, chi, n, rif, { scade = 0, ora = now() } = {}) {
    const ch = String(channel).toLowerCase(), c = String(chi || '');
    const voluto = Math.max(0, Math.trunc(Number(n) || 0));
    const d = voluto - _pbSaldo(ch, c, ora);
    if (d > 0) this.entra(ch, c, d, rif, { scade, ora });
    else if (d < 0) this.spendi(ch, c, -d, rif, { ora });
    return _pbSaldo(ch, c, ora);
  },
  totali(channel, ora = now()) {
    const r = db.prepare('SELECT COUNT(DISTINCT chi) AS persone, COALESCE(SUM(quanti),0) AS bit FROM pew_bit_lotti WHERE channel=? AND quanti>0 AND (scade=0 OR scade>?)').get(String(channel).toLowerCase(), ora);
    return { persone: r.persone, bit: r.bit };
  },
  primi(channel, n = 10, ora = now()) {
    return db.prepare(`SELECT l.chi, COALESCE(p.nome,'') AS nome, SUM(l.quanti) AS saldo FROM pew_bit_lotti l LEFT JOIN pew_bit p ON p.channel=l.channel AND p.chi=l.chi
      WHERE l.channel=? AND l.quanti>0 AND (l.scade=0 OR l.scade>?) GROUP BY l.chi ORDER BY saldo DESC, nome LIMIT ?`).all(String(channel).toLowerCase(), ora, Math.max(1, Math.min(100, n | 0)));
  },
  // i lotti scaduti escono (il saldo li ignora gia'), e i riferimenti vecchi:
  // servono contro i doppioni, che arrivano in pochi secondi
  pulisci(ora = now()) {
    db.prepare('DELETE FROM pew_bit_lotti WHERE (scade>0 AND scade<=?) OR quanti<=0').run(ora);
    db.prepare('DELETE FROM pew_bit_mov WHERE ts<?').run(ora - 400 * 86400_000);
  },
};

export const registroMonete = {
  metti(channel, user, delta, motivo, { chi = '', ricevuta = null, ora = now() } = {}) {
    const d = Math.trunc(Number(delta) || 0);
    if (!d) return 0;
    return Number(db.prepare('INSERT INTO monete_mov (channel, user, delta, motivo, chi, ricevuta, ts) VALUES (?,?,?,?,?,?,?)')
      .run(channel, String(user).toLowerCase(), d, String(motivo).slice(0, 40), String(chi || '').toLowerCase().slice(0, 40), ricevuta ? JSON.stringify(ricevuta) : '', ora).lastInsertRowid);
  },
  _leggi(r) { if (!r) return null; let ricevuta = null; try { ricevuta = r.ricevuta ? JSON.parse(r.ricevuta) : null; } catch { ricevuta = null; } return { ...r, ricevuta }; },
  get(channel, id) { return this._leggi(db.prepare('SELECT * FROM monete_mov WHERE channel=? AND id=?').get(channel, Math.trunc(Number(id) || 0))); },
  ultimi(channel, { n = 50, user = '' } = {}) {
    const lim = Math.max(1, Math.min(200, Math.trunc(Number(n) || 50)));
    const righe = user
      ? db.prepare('SELECT * FROM monete_mov WHERE channel=? AND user=? ORDER BY id DESC LIMIT ?').all(channel, String(user).toLowerCase(), lim)
      : db.prepare('SELECT * FROM monete_mov WHERE channel=? ORDER BY id DESC LIMIT ?').all(channel, lim);
    return righe.map((r) => this._leggi(r));
  },
  // una volta sola: vince il primo che ci riesce
  annullato(channel, id, chi = '', ora = now()) {
    return db.prepare('UPDATE monete_mov SET annullato_ts=?, annullato_da=? WHERE channel=? AND id=? AND annullato_ts=0')
      .run(ora, String(chi || '').toLowerCase().slice(0, 40), channel, Math.trunc(Number(id) || 0)).changes === 1;
  },
  pulisci(ora = now()) {
    db.prepare('DELETE FROM monete_mov WHERE ts<?').run(ora - 90 * 86400_000);
    db.prepare('DELETE FROM monete_giorno WHERE giorno<?').run(new Date(ora - 90 * 86400_000).toISOString().slice(0, 10));
  },
};

export const stagioniMonete = {
  archivia(channel, chiave, classifica, ora = now()) {
    db.prepare('INSERT OR IGNORE INTO monete_stagioni (channel, chiave, ts, classifica) VALUES (?,?,?,?)').run(channel, String(chiave), ora, JSON.stringify(classifica || []));
  },
  ultime(channel, n = 6) {
    return db.prepare('SELECT chiave, ts, classifica FROM monete_stagioni WHERE channel=? ORDER BY ts DESC LIMIT ?').all(channel, Math.max(1, Math.min(24, n)))
      .map((r) => { let c = []; try { c = JSON.parse(r.classifica); } catch { c = []; } return { chiave: r.chiave, ts: r.ts, classifica: c }; });
  },
};

// ---------------------------------------------------------------- ore guardate (watchtime)
export const watchtime = {
  get(channel, user) {
    const r = db.prepare('SELECT seconds FROM watchtime WHERE channel=? AND user=?').get(channel, String(user).toLowerCase());
    return r ? r.seconds : 0;
  },
  // aggiunge secondi (per un utente), aggiornando il nome mostrato se fornito.
  add(channel, user, deltaSec, display = '') {
    const u = String(user).toLowerCase();
    const d = String(display || '');
    db.prepare(`INSERT INTO watchtime (channel, user, display, seconds, ts) VALUES (?,?,?,MAX(0,?),?)
      ON CONFLICT(channel, user) DO UPDATE SET
        seconds = MAX(0, watchtime.seconds + ?),
        display = CASE WHEN ?<>'' THEN ? ELSE watchtime.display END,
        ts=?`)
      .run(channel, u, d, deltaSec, now(), deltaSec, d, d, now());
    return this.get(channel, u);
  },
  // accredita gli stessi secondi a una lista di utenti (una transazione).
  addMany(channel, users, deltaSec) {
    const tx = db.transaction((lista) => { for (const u of lista) this.add(channel, u, deltaSec); });
    tx(users || []);
  },
  top(channel, n = 5) {
    return db.prepare("SELECT user, display, seconds FROM watchtime WHERE channel=? AND user<>? AND user NOT LIKE '[%' ORDER BY seconds DESC LIMIT ?").all(channel, padroneDi(channel), n);
  },
};

// ---------------------------------------------------------------- PRESENZE (diretta dopo diretta)
// Lo store e' muto: la regola (cos'e' una diretta, quando una presenza conta,
// come cresce la serie) sta in features/presenze.js. I tempi sono millisecondi:
// un `| 0` li avrebbe schiacciati a 32 bit, e una data del 2026 sarebbe
// diventata un numero negativo.
const msIntero = (v) => Math.trunc(Number(v)) || 0;
export const presenze = {
  get(channel, user) {
    return db.prepare('SELECT * FROM presenze WHERE channel=? AND user=?').get(String(channel).toLowerCase(), String(user).toLowerCase()) || null;
  },
  // scrive solo i campi passati; la riga nasce se non c'e'
  set(channel, user, campi = {}) {
    const ch = String(channel).toLowerCase(), u = String(user).toLowerCase();
    const prima = this.get(ch, u) || { dirette: 0, serie: 0, record: 0, ultima: '', ultima_ts: 0, prima_ts: 0, ultimo_msg: 0, salutato: 0 };
    const r = { ...prima, ...campi };
    db.prepare(`INSERT INTO presenze (channel, user, dirette, serie, record, ultima, ultima_ts, prima_ts, ultimo_msg, salutato)
      VALUES (?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(channel, user) DO UPDATE SET dirette=excluded.dirette, serie=excluded.serie, record=excluded.record,
        ultima=excluded.ultima, ultima_ts=excluded.ultima_ts, prima_ts=excluded.prima_ts, ultimo_msg=excluded.ultimo_msg, salutato=excluded.salutato`)
      .run(ch, u, msIntero(r.dirette), msIntero(r.serie), msIntero(r.record), String(r.ultima || ''), msIntero(r.ultima_ts), msIntero(r.prima_ts), msIntero(r.ultimo_msg), r.salutato ? 1 : 0);
    return this.get(ch, u);
  },
  top(channel, n = 5) {
    const ch = String(channel).toLowerCase();
    return db.prepare(`SELECT user, dirette, serie, record FROM presenze WHERE channel=? AND user<>? AND serie>0 AND user NOT LIKE '[%'
      ORDER BY serie DESC, dirette DESC, record DESC, user LIMIT ?`).all(ch, padroneDi(ch), n);
  },
  diretta(channel) {
    return db.prepare('SELECT * FROM dirette_viste WHERE channel=?').get(String(channel).toLowerCase()) || null;
  },
  setDiretta(channel, { corrente = '', corrente_ts = 0, precedente = '', ultimo_tick = 0 } = {}) {
    db.prepare(`INSERT INTO dirette_viste (channel, corrente, corrente_ts, precedente, ultimo_tick) VALUES (?,?,?,?,?)
      ON CONFLICT(channel) DO UPDATE SET corrente=excluded.corrente, corrente_ts=excluded.corrente_ts, precedente=excluded.precedente, ultimo_tick=excluded.ultimo_tick`)
      .run(String(channel).toLowerCase(), String(corrente || ''), msIntero(corrente_ts), String(precedente || ''), msIntero(ultimo_tick));
  },
  azzera(channel) {
    const ch = String(channel).toLowerCase();
    db.prepare('DELETE FROM presenze WHERE channel=?').run(ch);
    db.prepare('DELETE FROM dirette_viste WHERE channel=?').run(ch);
  },
};

// ---------------------------------------------------------------- VOCE: il giro delle frasi
// Una riga per canale e momento. Si legge e si scrive a ogni frase detta:
// e' il motivo per cui, dopo un riavvio, il canale riprende dalla frase dopo
// e non ricomincia da capo (features/voce.js).
export const voceGiri = {
  get(channel, momento) {
    const r = db.prepare('SELECT giro, usate, ultima FROM voce_giri WHERE channel=? AND momento=?')
      .get(String(channel).toLowerCase(), String(momento));
    if (!r) return { giro: 0, usate: [], ultima: '' };
    let usate = [];
    try { usate = JSON.parse(r.usate); } catch { usate = []; }
    return { giro: Number(r.giro) || 0, usate: Array.isArray(usate) ? usate.map(String) : [], ultima: String(r.ultima || '') };
  },
  salva(channel, momento, { giro = 0, usate = [], ultima = '' } = {}) {
    db.prepare(`INSERT INTO voce_giri (channel, momento, giro, usate, ultima, ts) VALUES (?,?,?,?,?,?)
      ON CONFLICT(channel, momento) DO UPDATE SET giro=excluded.giro, usate=excluded.usate, ultima=excluded.ultima, ts=excluded.ts`)
      .run(String(channel).toLowerCase(), String(momento), Math.max(0, Math.floor(Number(giro) || 0)),
        JSON.stringify((Array.isArray(usate) ? usate : []).map(String).slice(0, 200)), String(ultima || ''), now());
  },
};

// ---------------------------------------------------------------- RAPPORTI di fine diretta
export const rapporti = {
  salva(channel, { inizio = 0, fine = 0, dati = {} } = {}) {
    const r = db.prepare('INSERT INTO rapporti (channel, inizio, fine, dati, letto, inviato, ts) VALUES (?,?,?,?,0,\'\',?)')
      .run(String(channel).toLowerCase(), msIntero(inizio), msIntero(fine), JSON.stringify(dati || {}), now());
    return Number(r.lastInsertRowid);
  },
  elenco(channel, n = 30) {
    return db.prepare('SELECT * FROM rapporti WHERE channel=? ORDER BY fine DESC, id DESC LIMIT ?').all(String(channel).toLowerCase(), n)
      .map((r) => ({ ...r, dati: safeJson(r.dati) || {}, letto: !!r.letto }));
  },
  nuovi(channel) {
    return db.prepare('SELECT COUNT(*) c FROM rapporti WHERE channel=? AND letto=0').get(String(channel).toLowerCase()).c;
  },
  segnaLetti(channel) {
    db.prepare('UPDATE rapporti SET letto=1 WHERE channel=? AND letto=0').run(String(channel).toLowerCase());
  },
  segnaInviato(id, via) {
    const r = db.prepare('SELECT inviato FROM rapporti WHERE id=?').get(id);
    if (!r) return;
    const lista = new Set(String(r.inviato || '').split(',').filter(Boolean)); lista.add(String(via));
    db.prepare('UPDATE rapporti SET inviato=? WHERE id=?').run([...lista].join(','), id);
  },
};

// ---------------------------------------------------------------- POSTA dello streamer
// Un indirizzo vale solo confermato: il codice della conferma non si conserva,
// si conserva il suo calco (sha256), e scade.
export const postaStreamer = {
  get(channel) { return db.prepare('SELECT * FROM posta_streamer WHERE channel=?').get(String(channel).toLowerCase()) || null; },
  proponi(channel, email, impronta, scade) {
    db.prepare(`INSERT INTO posta_streamer (channel, email, confermata, impronta, scade, ts) VALUES (?,?,0,?,?,?)
      ON CONFLICT(channel) DO UPDATE SET email=excluded.email, confermata=0, impronta=excluded.impronta, scade=excluded.scade, ts=excluded.ts`)
      .run(String(channel).toLowerCase(), String(email).trim().toLowerCase(), String(impronta), msIntero(scade), now());
    return this.get(channel);
  },
  conferma(impronta, ora = now()) {
    const r = db.prepare('SELECT * FROM posta_streamer WHERE impronta=? AND impronta<>\'\' AND scade>=?').get(String(impronta), ora);
    if (!r) return null;
    db.prepare("UPDATE posta_streamer SET confermata=1, impronta='', scade=0, ts=? WHERE channel=?").run(now(), r.channel);
    return this.get(r.channel);
  },
  togli(channel) { db.prepare('DELETE FROM posta_streamer WHERE channel=?').run(String(channel).toLowerCase()); },
};

// ---------------------------------------------------------------- VIP (con scadenza)
export const vips = {
  set(channel, { user, userId = '', display = '', until = 0, dirette = 0, motivo = '' }) {
    const u = String(user).toLowerCase();
    db.prepare(`INSERT INTO vips (channel, user, user_id, display, until, dirette, motivo, ts)
      VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(channel, user) DO UPDATE SET user_id=excluded.user_id, display=excluded.display,
        until=excluded.until, dirette=excluded.dirette, motivo=excluded.motivo, ts=excluded.ts`)
      .run(channel, u, userId, display, until, msIntero(dirette), motivo, now());
  },
  get(channel, user) { return db.prepare('SELECT * FROM vips WHERE channel=? AND user=?').get(channel, String(user).toLowerCase()) || null; },
  remove(channel, user) { db.prepare('DELETE FROM vips WHERE channel=? AND user=?').run(channel, String(user).toLowerCase()); },
  list(channel) { return db.prepare('SELECT * FROM vips WHERE channel=? ORDER BY ts DESC').all(channel); },
  // VIP scaduti su TUTTI i canali (until>0 e già passato): per la rimozione automatica
  scaduti() { return db.prepare('SELECT * FROM vips WHERE until>0 AND until<?').all(now()); },
  // UNA DIRETTA E' FINITA, e il conto di chi ha vinto un premio scende di uno.
  //
  // Si scala alla FINE della diretta, non all'inizio: scalando all'inizio un
  // premio da una diretta sparirebbe la sera dopo, prima di essere stato
  // addosso a qualcuno per una serata intera.
  //
  // Chi era all'ultima diretta non si cancella qui: diventa SCADUTO (una
  // scadenza nel passato), e da li' in poi se ne occupa la ronda che toglie i
  // VIP scaduti — che sa gia' parlare con Twitch e sa gia' riprovare se Twitch
  // non risponde. Una strada sola per togliere un VIP, non due che devono
  // restare d'accordo.
  scalaDiretta(channel) {
    const ch = String(channel).toLowerCase();
    const giro = db.transaction(() => {
      const finiti = db.prepare('UPDATE vips SET dirette=0, until=1 WHERE channel=? AND dirette=1').run(ch).changes;
      db.prepare('UPDATE vips SET dirette = dirette - 1 WHERE channel=? AND dirette>1').run(ch);
      return finiti;
    });
    return giro();
  },
};

// ---------------------------------------------------------------- anima (condivisa)
export const anima = {
  get() {
    const r = db.prepare('SELECT data FROM anima WHERE id=1').get();
    return r ? safeJson(r.data) : {};
  },
  set(obj) {
    db.prepare(`INSERT INTO anima (id, data, ts) VALUES (1, ?, ?)
      ON CONFLICT(id) DO UPDATE SET data=excluded.data, ts=excluded.ts`)
      .run(JSON.stringify(obj || {}), now());
  },
};

// ------------------------------------------------------- i campi segreti
//
// Ogni segreto entra ed esce dalla BUSTA (src/segreti.js): chiave propria per
// ogni valore, chiusa a sua volta con la maestra, e legata al posto in cui
// abita — tabella, colonna, riga. Una busta spostata da una riga all'altra non
// si apre, quindi chi riesce a scrivere nel database non puo' copiarsi addosso
// il segreto di un altro. Il modello per esteso: docs/SEGRETI.md.
//
// Sta qui e non nei singoli accessori perche' il posto va costruito dove si sa
// qual e' la riga, e perche' scritto una volta non puo' divergere.
const _dove = (tabella, colonna, riga) => ({ tabella, colonna, riga: String(riga == null ? '' : riga).toLowerCase() });

function chiudiSegreti(tabella, riga, dati, campi) {
  const out = { ...dati };
  for (const c of campi) if (out[c] != null) out[c] = cifra(String(out[c]), _dove(tabella, c, riga));
  return out;
}

function apriSegreti(tabella, riga, r, campi) {
  if (!r) return r;
  const out = { ...r };
  for (const c of campi) if (out[c]) out[c] = decifra(out[c], _dove(tabella, c, riga));
  return out;
}

// ---------------------------------------------------------------- token
export const tokens = {
  save(kind, login, t) {
    db.prepare(`INSERT INTO tokens (kind, login, user_id, access_token, refresh_token, scopes, expires_at, updated_at)
      VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(kind, login) DO UPDATE SET user_id=excluded.user_id, access_token=excluded.access_token,
        refresh_token=excluded.refresh_token, scopes=excluded.scopes, expires_at=excluded.expires_at, updated_at=excluded.updated_at`)
      .run(kind, login.toLowerCase(), t.userId || '',
        cifra(t.accessToken, _dove('tokens', 'access_token', kind + '/' + login)),
        cifra(t.refreshToken || '', _dove('tokens', 'refresh_token', kind + '/' + login)),
        (t.scopes || []).join(' '), t.expiresAt || 0, now());
  },
  get(kind, login) {
    const r = db.prepare('SELECT * FROM tokens WHERE kind=? AND login=?').get(kind, login.toLowerCase());
    if (!r) return null;
    return { userId: r.user_id,
      accessToken: decifra(r.access_token, _dove('tokens', 'access_token', kind + '/' + login)),
      refreshToken: decifra(r.refresh_token, _dove('tokens', 'refresh_token', kind + '/' + login)),
      scopes: r.scopes ? r.scopes.split(' ') : [], expiresAt: r.expires_at };
  },
  // il token del bot è unico: il primo (e unico) con kind='bot'
  getBot() {
    const r = db.prepare("SELECT * FROM tokens WHERE kind='bot' ORDER BY updated_at DESC LIMIT 1").get();
    if (!r) return null;
    return { login: r.login, userId: r.user_id,
      accessToken: decifra(r.access_token, _dove('tokens', 'access_token', 'bot/' + r.login)),
      refreshToken: decifra(r.refresh_token, _dove('tokens', 'refresh_token', 'bot/' + r.login)),
      scopes: r.scopes ? r.scopes.split(' ') : [], expiresAt: r.expires_at };
  },
  delete(kind, login) { db.prepare('DELETE FROM tokens WHERE kind=? AND login=?').run(kind, login.toLowerCase()); },
  // Chi è, da noi, l'utente con QUESTO id sulla piattaforma. Serve ai webhook:
  // l'evento dice «broadcaster 12345», e noi dobbiamo sapere di chi è il canale.
  loginPerUserId(kind, userId) {
    const u = String(userId || '');
    if (!u) return '';
    return db.prepare('SELECT login FROM tokens WHERE kind=? AND user_id=? LIMIT 1').get(kind, u)?.login || '';
  },
  // Tutti i collegati a una piattaforma (per iscrizioni e manutenzione).
  logins(kind) {
    return db.prepare('SELECT login FROM tokens WHERE kind=? ORDER BY login').all(kind).map((r) => r.login);
  },
};

// I segreti che devono stare nella busta, tabella per tabella. È anche l'elenco
// che il cancello (scripts/verifica-segreti.mjs) confronta con lo schema: una
// colonna nuova che sa di segreto e non è qui dentro non passa.
export const CAMPI_SEGRETI = {
  tokens: ['access_token', 'refresh_token'],
  telegram: ['token'],
  spotify_tokens: ['access', 'refresh', 'client_secret'],
  tiktok_tokens: ['access', 'refresh'],
  seventv_tokens: ['token'],
  conti_donazioni: ['chiave'],
  conti_satispay: ['chiave'],
  diretta_dest: ['chiave'],
  studio_scene: ['dati'],
  studio_dispositivi: ['nome'],
  discord_ruoli: ['token'],
  ingresso_fattori: ['segreto'],
  ingresso_iscrizioni: ['segreto', 'segreto_parola'],
  ingresso_aiuti: ['segreto'],
};

// Come si chiama la riga, tabella per tabella. Serve alla busta: è il «dove
// abita», e senza non si potrebbe né chiudere né riaprire.
const RIGA_SEGRETI = {
  tokens: (r) => r.kind + '/' + r.login,
  telegram: (r) => r.channel,
  spotify_tokens: (r) => r.login,
  tiktok_tokens: (r) => r.login,
  seventv_tokens: (r) => r.login,
  conti_donazioni: (r) => r.login,
  conti_satispay: (r) => r.login,
  diretta_dest: (r) => r.login + '/' + r.id,
  studio_scene: (r) => r.login,
  studio_dispositivi: (r) => r.login + '/' + r.id,
  discord_ruoli: (r) => r.channel,
  ingresso_fattori: (r) => r.login + '/' + r.tipo,
  ingresso_iscrizioni: (r) => r.id,
  ingresso_aiuti: (r) => r.pratica,
};
const CHIAVE_SEGRETI = {
  tokens: ['kind', 'login'],
  telegram: ['channel'],
  spotify_tokens: ['login'],
  tiktok_tokens: ['login'],
  seventv_tokens: ['login'],
  conti_donazioni: ['login'],
  conti_satispay: ['login'],
  diretta_dest: ['login', 'id'],
  studio_scene: ['login'],
  studio_dispositivi: ['login', 'id'],
  discord_ruoli: ['channel'],
  ingresso_fattori: ['login', 'tipo', 'attivo'],
  ingresso_iscrizioni: ['id'],
  ingresso_aiuti: ['pratica'],
};

// Porta nella busta di ADESSO tutto quello che è rimasto indietro: il chiaro di
// prima, e le buste di un anello precedente. Idempotente, e non lancia mai —
// un avvio che cade per colpa di una migrazione della cifratura sarebbe il modo
// più elegante di spegnere il servizio. Ritorna quante righe ha riscritto.
export function migraSegreti() {
  let n = 0;
  for (const [tabella, campi] of Object.entries(CAMPI_SEGRETI)) {
    try {
      const chiave = CHIAVE_SEGRETI[tabella];
      const nomeRiga = RIGA_SEGRETI[tabella];
      const righe = db.prepare(`SELECT ${[...chiave, ...campi].join(', ')} FROM ${tabella}`).all();
      const upd = db.prepare(`UPDATE ${tabella} SET ${campi.map((c) => c + '=?').join(', ')} `
        + `WHERE ${chiave.map((c) => c + '=?').join(' AND ')}`);
      for (const r of righe) {
        const riga = nomeRiga(r);
        let daFare = false;
        const nuovi = campi.map((c) => {
          const v = r[c] || '';
          if (!v) return v;
          if (eAttuale(v)) return v;                       // già nella busta di adesso
          const chiaro = decifra(v, _dove(tabella, c, riga));
          if (!chiaro) return v;                           // non si apre: meglio vecchio che perso
          daFare = true;
          return cifra(chiaro, _dove(tabella, c, riga));
        });
        if (!daFare) continue;
        upd.run(...nuovi, ...chiave.map((c) => r[c]));
        n++;
      }
    } catch { /* una tabella che non c'è ancora non è un errore */ }
  }
  return n;
}

// Migrazione una-tantum: cifra a riposo i token ancora in chiaro. Idempotente
// (salta quelli già cifrati). Gira all'avvio, come le altre migrazioni del DB.
export function migraTokenCifratura() {
  try {
    const righe = db.prepare('SELECT kind, login, access_token, refresh_token FROM tokens').all();
    const upd = db.prepare('UPDATE tokens SET access_token=?, refresh_token=? WHERE kind=? AND login=?');
    let n = 0;
    for (const r of righe) {
      const a = r.access_token || '', b = r.refresh_token || '';
      if ((eCifrato(a) || !a) && (eCifrato(b) || !b)) continue;
      upd.run(cifra(a), cifra(b), r.kind, r.login);
      n++;
    }
    return n;
  } catch (e) { return 0; }
}

// ---------------------------------------------------------------- streamer
export const streamers = {
  request(login, display, userId) {
    db.prepare(`INSERT INTO streamers (login, display, user_id, status, requested_at) VALUES (?,?,?,'pending',?)
      ON CONFLICT(login) DO UPDATE SET display=excluded.display, user_id=excluded.user_id`)
      .run(login.toLowerCase(), display, userId, now());
  },
  get(login) {
    const r = db.prepare('SELECT * FROM streamers WHERE login=?').get(login.toLowerCase());
    if (!r) return null;
    return { ...r, settings: safeJson(r.settings), botEnabled: !!r.bot_enabled, community: !!r.community };
  },
  list() {
    return db.prepare('SELECT * FROM streamers ORDER BY requested_at DESC').all()
      .map(r => ({ ...r, settings: safeJson(r.settings), botEnabled: !!r.bot_enabled, community: !!r.community }));
  },
  // MEMBRI COMMUNITY CONFERMATI, adesso. È l'unico posto dove si decide chi
  // conta come membro: registrato su Twitch (user_id), approvato, verificato dal
  // pass di andryxify.it (community=1) e ANCORA nella lista del sito — chi è in
  // periodo di grazia è sparito dalla lista, quindi non conta più. Chi ha solo
  // comprato un piano o si e' iscritto gratis non ha community=1 e resta fuori.
  // Gli account gestiti a mano dall'admin (manuale=1) li decide l'admin.
  membriCommunity(escludi = '') {
    return db.prepare(`SELECT login, display, avatar FROM streamers
      WHERE community=1 AND status='approved' AND user_id<>'' AND login<>?
        AND (manuale=1 OR grazia_fino<=0)
      ORDER BY display COLLATE NOCASE, login`).all(String(escludi || '').toLowerCase());
  },
  // canali dove il bot deve stare adesso: approvati + accesi
  active() {
    return db.prepare("SELECT * FROM streamers WHERE status='approved' AND bot_enabled=1").all()
      .map(r => ({ ...r, settings: safeJson(r.settings), botEnabled: true }));
  },
  setStatus(login, status) {
    db.prepare('UPDATE streamers SET status=?, approved_at=CASE WHEN ?=\'approved\' THEN ? ELSE approved_at END WHERE login=?')
      .run(status, status, now(), login.toLowerCase());
  },
  // periodo di grazia: timestamp (ms) di scadenza; 0 = nessuna grazia, -1 = consumata
  setGrazia(login, ts) {
    db.prepare('UPDATE streamers SET grazia_fino=? WHERE login=?').run(Math.round(Number(ts) || 0), login.toLowerCase());
  },
  // controllo manuale dell'admin: 1 = il sync col sito non tocca più questo streamer
  setManuale(login, on) {
    db.prepare('UPDATE streamers SET manuale=? WHERE login=?').run(on ? 1 : 0, login.toLowerCase());
  },
  // Registra/aggiorna uno streamer già APPROVATO dal sito (andryxify.it è la
  // fonte di verità: chi arriva con un pass valido è per definizione abilitato).
  // Non tocca bot_enabled se lo streamer esiste già (rispetta il suo on/off).
  upsertApproved(login, display, userId = '') {
    const l = login.toLowerCase();
    db.prepare(`INSERT INTO streamers (login, display, user_id, status, requested_at, approved_at)
      VALUES (?,?,?,'approved',?,?)
      ON CONFLICT(login) DO UPDATE SET
        display=excluded.display,
        user_id=CASE WHEN excluded.user_id!='' THEN excluded.user_id ELSE streamers.user_id END,
        status='approved',
        approved_at=COALESCE(streamers.approved_at, excluded.approved_at)`)
      .run(l, display, userId, now(), now());
  },
  setEnabled(login, enabled) {
    db.prepare('UPDATE streamers SET bot_enabled=? WHERE login=?').run(enabled ? 1 : 0, login.toLowerCase());
  },
  // Marca uno streamer come MEMBRO COMMUNITY (verificato da andryxify.it): lo si
  // chiama solo dall'ingresso col pass del sito (/entra). Gli abbonati/promo NON
  // passano di qui, così restano distinguibili da chi ha accesso "di diritto".
  markCommunity(login) {
    db.prepare('UPDATE streamers SET community=1 WHERE login=?').run(login.toLowerCase());
  },
  // il sito non lo conferma piu': torna all'Essenziale, il canale resta
  unmarkCommunity(login) {
    db.prepare('UPDATE streamers SET community=0 WHERE login=?').run(login.toLowerCase());
  },
  setSettings(login, settings) {
    db.prepare('UPDATE streamers SET settings=? WHERE login=?').run(JSON.stringify(settings || {}), login.toLowerCase());
  },
  // Foto profilo di Twitch (profile_image_url). Accetta solo https e solo se il
  // record esiste già: è una cache, non un motivo per creare uno streamer.
  setAvatar(login, url) {
    const u = String(url || '').trim();
    if (u && !/^https:\/\/[^\s]+$/i.test(u)) return;
    db.prepare('UPDATE streamers SET avatar=? WHERE login=?').run(u.slice(0, 500), login.toLowerCase());
  },
  remove(login) { db.prepare('DELETE FROM streamers WHERE login=?').run(login.toLowerCase()); },
};

// ---------------------------------------------------------------- giochi (manche)
// Giochi personalizzati creati dallo streamer: set di trivia (domanda→risposte)
// o di "parole veloci". Vengono pescati a caso dalle manche automatiche.
function rowToGioco(r) { return { id: r.id, tipo: r.tipo, nome: r.nome, config: safeJson(r.config), attivo: !!r.attivo }; }
export const giochi = {
  list(channel) {
    return db.prepare('SELECT * FROM giochi WHERE channel=? ORDER BY ts DESC').all(String(channel).toLowerCase()).map(rowToGioco);
  },
  listAttivi(channel) { return this.list(channel).filter((g) => g.attivo); },
  save(channel, { id, tipo, nome, config, attivo = true }) {
    const ch = String(channel).toLowerCase();
    const cfg = JSON.stringify(config || {});
    if (id) {
      db.prepare('UPDATE giochi SET tipo=?, nome=?, config=?, attivo=? WHERE channel=? AND id=?')
        .run(tipo, String(nome || '').slice(0, 60), cfg, attivo ? 1 : 0, ch, id);
      return id;
    }
    const r = db.prepare('INSERT INTO giochi (channel, tipo, nome, config, attivo, ts) VALUES (?,?,?,?,?,?)')
      .run(ch, tipo, String(nome || '').slice(0, 60), cfg, attivo ? 1 : 0, now());
    return r.lastInsertRowid;
  },
  remove(channel, id) { db.prepare('DELETE FROM giochi WHERE channel=? AND id=?').run(String(channel).toLowerCase(), id); },
  count(channel) { return db.prepare('SELECT COUNT(*) c FROM giochi WHERE channel=?').get(String(channel).toLowerCase()).c; },
};

// ---------------------------------------------------------------- voce parlata
// Frasi che lo streamer DICE in diretta (trascritte dal suo microfono, nel suo
// browser: l'audio non arriva mai qui, solo il testo). Sono la sua voce vera →
// ottimo materiale di stile per il cervello. Teniamo solo le ultime per canale.
export const voceStreamer = {
  add(channel, testo) {
    const ch = String(channel).toLowerCase();
    const t = String(testo || '').replace(/\s+/g, ' ').trim().slice(0, 200);
    if (t.length < 12) return;
    db.prepare('INSERT INTO voce_streamer (channel, testo, ts) VALUES (?,?,?)').run(ch, t, now());
    // oblio: tieni solo le ultime 60 frasi per canale
    db.prepare(`DELETE FROM voce_streamer WHERE channel=? AND id NOT IN
      (SELECT id FROM voce_streamer WHERE channel=? ORDER BY ts DESC LIMIT 60)`).run(ch, ch);
  },
  recent(channel, n = 8) {
    return db.prepare('SELECT testo FROM voce_streamer WHERE channel=? ORDER BY ts DESC LIMIT ?')
      .all(String(channel).toLowerCase(), n).map((r) => r.testo);
  },
};

// ---------------------------------------------------------------- abbonamenti
// Stato dell'abbonamento self-service (Stripe) di uno streamer. Il tier decide
// quali funzioni sono sbloccate; lo status se l'accesso è attivo. Aggiornato dal
// webhook Stripe. Chi è abilitato dal sito (community) non passa di qui.
// Gli accessi decisi a mano dal proprietario (e, domani, dal controllo delle
// norme): una riga per canale che si SOMMA al piano («tutto», «scelte») o gli
// TOGLIE qualcosa («blocco»), con scadenza facoltativa, nota e motivo. Ogni
// cambio lascia una riga di storia: chi, quando, prima e dopo. Cosa ne fa il
// calcolo dei diritti sta in features/accesso.js, in un posto solo.
export const MODI_ACCESSO = ['tutto', 'scelte', 'blocco'];
export const accessi = {
  _riga(r) {
    if (!r) return null;
    let funzioni = {};
    try { funzioni = r.funzioni ? JSON.parse(r.funzioni) : {}; } catch { funzioni = {}; }
    return { login: r.login, modo: r.modo, funzioni: funzioni && typeof funzioni === 'object' ? funzioni : {},
      scade: r.scade || 0, nota: r.nota || '', motivo: r.motivo || 'manuale', chi: r.chi || '', ts: r.ts || 0 };
  },
  get(login) { return this._riga(db.prepare('SELECT * FROM accessi WHERE login=?').get(String(login || '').toLowerCase())); },
  // vale adesso? (c'e', ha un modo noto, e non e' scaduta)
  attiva(r, ora = now()) { return !!r && MODI_ACCESSO.includes(r.modo) && (!r.scade || r.scade > ora); },
  elenco() { return db.prepare('SELECT * FROM accessi ORDER BY ts DESC').all().map((r) => this._riga(r)); },
  set(login, { modo, funzioni, scade, nota, motivo } = {}, chi = '') {
    const l = String(login || '').toLowerCase();
    // la forma dei canali e' una sola (identita.js): un canale di Kick,
    // YouTube o Discord ha il prefisso col punto, e qui non era previsto
    if (!eLoginNostro(l)) throw new Error('login non valido');
    if (!MODI_ACCESSO.includes(modo)) throw new Error('modo non valido');
    const prima = this.get(l);
    const f = {};
    for (const [k, v] of Object.entries(funzioni && typeof funzioni === 'object' ? funzioni : {})) {
      if (!/^[a-zA-Z]{1,30}$/.test(k)) continue;
      if (v === true) f[k] = true;
      else if (typeof v === 'number' && Number.isFinite(v) && v >= 0) f[k] = Math.round(v);
    }
    const riga = { modo, funzioni: f, scade: Math.max(0, Math.round(Number(scade) || 0)), nota: String(nota || '').slice(0, 300),
      motivo: motivo === 'norme' ? 'norme' : 'manuale', chi: String(chi || '').slice(0, 60), ts: now() };
    db.prepare(`INSERT INTO accessi (login, modo, funzioni, scade, nota, motivo, chi, ts) VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET modo=excluded.modo, funzioni=excluded.funzioni, scade=excluded.scade,
        nota=excluded.nota, motivo=excluded.motivo, chi=excluded.chi, ts=excluded.ts`)
      .run(l, riga.modo, JSON.stringify(riga.funzioni), riga.scade, riga.nota, riga.motivo, riga.chi, riga.ts);
    this._storia(l, riga.chi, riga.motivo, prima, { ...riga, login: l });
    return this.get(l);
  },
  togli(login, chi = '', motivo = 'manuale') {
    const l = String(login || '').toLowerCase();
    const prima = this.get(l);
    if (!prima) return false;
    db.prepare('DELETE FROM accessi WHERE login=?').run(l);
    this._storia(l, chi, motivo, prima, null);
    return true;
  },
  _storia(login, chi, motivo, prima, dopo) {
    db.prepare('INSERT INTO accessi_storia (login, chi, motivo, prima, dopo, ts) VALUES (?,?,?,?,?,?)')
      .run(login, String(chi || '').slice(0, 60), motivo === 'norme' ? 'norme' : 'manuale', prima ? JSON.stringify(prima) : '', dopo ? JSON.stringify(dopo) : '', now());
    db.prepare('DELETE FROM accessi_storia WHERE login=? AND id NOT IN (SELECT id FROM accessi_storia WHERE login=? ORDER BY ts DESC, id DESC LIMIT 50)').run(login, login);
  },
  storia(login, n = 20) {
    const j = (s) => { try { return s ? JSON.parse(s) : null; } catch { return null; } };
    return db.prepare('SELECT * FROM accessi_storia WHERE login=? ORDER BY ts DESC, id DESC LIMIT ?')
      .all(String(login || '').toLowerCase(), Math.max(1, Math.min(50, n | 0)))
      .map((r) => ({ id: r.id, chi: r.chi, motivo: r.motivo, prima: j(r.prima), dopo: j(r.dopo), ts: r.ts }));
  },
};

export const subscriptions = {
  get(login) {
    return db.prepare('SELECT * FROM subscriptions WHERE login=?').get(String(login).toLowerCase()) || null;
  },
  set(login, { tier, pacchetti, status, customerId = '', subId = '', periodEnd = 0 } = {}) {
    const l = String(login).toLowerCase();
    // pacchetti: se non passato (undefined) NON lo tocchiamo; stringa/array → CSV normalizzato
    const csv = pacchetti === undefined ? null
      : (Array.isArray(pacchetti) ? pacchetti : String(pacchetti || '').split(','))
          .map((s) => String(s || '').trim().toLowerCase()).filter(Boolean).join(',');
    db.prepare(`INSERT INTO subscriptions (login, tier, pacchetti, status, stripe_customer, stripe_sub, current_period_end, updated_at)
      VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET
        tier=excluded.tier, status=excluded.status,
        pacchetti=CASE WHEN ? THEN excluded.pacchetti ELSE subscriptions.pacchetti END,
        stripe_customer=CASE WHEN excluded.stripe_customer!='' THEN excluded.stripe_customer ELSE subscriptions.stripe_customer END,
        stripe_sub=CASE WHEN excluded.stripe_sub!='' THEN excluded.stripe_sub ELSE subscriptions.stripe_sub END,
        current_period_end=excluded.current_period_end, updated_at=excluded.updated_at`)
      .run(l, tier || 'free', csv || '', status || 'none', customerId, subId, periodEnd, now(), csv === null ? 0 : 1);
    return this.get(l);
  },
  // abbonamento operativo (accesso attivo). Una prova vale finche' dura: lo
  // decide la data, non la ronda che poi la chiude.
  attivo(login, ora = now()) {
    const s = this.get(login);
    if (!s) return false;
    if (s.status === 'active') return true;
    return s.status === 'trialing' && !(s.current_period_end > 0 && s.current_period_end < ora);
  },
  // trial (promo) scaduti da revocare: quelli in prova con periodo finito.
  // I paganti (active) li gestisce il webhook Stripe, non questo.
  scaduti(ora = now()) {
    return db.prepare("SELECT * FROM subscriptions WHERE status='trialing' AND current_period_end>0 AND current_period_end<?")
      .all(ora);
  },
  // la riga del cliente Stripe: le fatture dicono il cliente, non il login
  perCliente(customerId) {
    const c = String(customerId || '');
    return c ? db.prepare('SELECT * FROM subscriptions WHERE stripe_customer=? ORDER BY updated_at DESC').get(c) || null : null;
  },
  // prove che finiscono fra `da` e `a`: quelle da avvisare prima che finiscano
  inScadenza(da, a) {
    return db.prepare("SELECT * FROM subscriptions WHERE status='trialing' AND current_period_end>=? AND current_period_end<?")
      .all(da, a);
  },
};

// ---------------------------------------------------------------- Donazioni (conto Stripe e registro)
// Il conto Stripe dello streamer: suo, aperto da solo e gestito da solo. Qui
// sta solo la chiave con restrizioni che ci ha affidato, nella busta come
// ogni altro token, e l'id del prodotto «Donazione» creato nel suo conto.
// ---------------------------------------------------------------- la bolla
// Cosa entra nella bolla di chi l'ha creata (docs/BOLLA.md). Mai quello che
// serve al bot e a Lia per lavorare in chat: i token delle piattaforme e tutto
// il resto restano solo nella busta. 'base' entra sempre, 'extra' (le chiavi
// dei pagamenti) solo se l'utente lo sceglie.
export const IN_BOLLA = Object.freeze({
  diretta_dest: { livello: 'base', riga: (r) => r.login + '/' + r.id },
  conti_donazioni: { livello: 'extra', riga: (r) => r.login },
  conti_satispay: { livello: 'extra', riga: (r) => r.login },
});

const _bollaDi = (l) => db.prepare('SELECT * FROM bolle WHERE login=?').get(l) || null;
const _entra = (l, tabella) => {
  const b = _bollaDi(l);
  return !!b && (IN_BOLLA[tabella].livello === 'base' || !!b.extra);
};

// Si legge guardando il valore, non il registro: un valore sigillato resta
// sigillato finche' non lo si apre, comunque sia cambiata la bolla nel frattempo.
function _apriDaBolla(l, chiaro, dove) {
  if (!bolla.eSigillato(chiaro)) return { v: chiaro, chiusa: false };
  const k = bolla.memoria.chiave(l);
  return k ? { v: bolla.dissigilla(k, l, chiaro, dove), chiusa: false } : { v: '', chiusa: true };
}

// Si scrive guardando il registro. A bolla chiusa: un valore che non cambia
// resta com'era (la sua busta, intatta); uno nuovo non si puo' scrivere, perche'
// finirebbe fuori dalla bolla senza che l'utente lo sappia.
function _scriviInBolla(l, tabella, chiaro, grezzaDaTenere, dove) {
  if (grezzaDaTenere) return grezzaDaTenere;
  if (!chiaro || !_entra(l, tabella)) return cifra(chiaro, dove);
  const k = bolla.memoria.chiave(l);
  if (!k) throw new bolla.BollaChiusa();
  return cifra(bolla.sigilla(k, l, chiaro, dove), dove);
}

// Quello che c'era prima, per riscrivere la riga: a bolla chiusa i campi veri
// dal database (non quelli mascherati da get) e la busta della chiave da tenere.
function _primaPerScrivere(tabella, l, letta) {
  if (!letta?.chiusa) return letta || {};
  const r = db.prepare(`SELECT * FROM ${tabella} WHERE login=?`).get(l);
  return { ...r, chiave: '', grezza: r.chiave };
}

// Rifa' i sigilli di tutte le righe dell'utente secondo la bolla di adesso.
// Serve aperta: un valore sigillato che non si puo' aprire ferma tutto, prima
// di aver scritto qualcosa.
function _risigilla(l) {
  const righe = [];
  for (const [tabella] of Object.entries(IN_BOLLA)) {
    for (const r of db.prepare(`SELECT * FROM ${tabella} WHERE login=?`).all(l)) {
      if (!r.chiave) continue;
      const dove = _dove(tabella, 'chiave', IN_BOLLA[tabella].riga(r));
      const { v, chiusa } = _apriDaBolla(l, decifra(r.chiave, dove), dove);
      if (chiusa) throw new bolla.BollaChiusa();
      righe.push({ tabella, r, v, dove });
    }
  }
  const scrivi = db.transaction(() => {
    for (const { tabella, r, v, dove } of righe) {
      const chiave = _scriviInBolla(l, tabella, v, null, dove);
      if (tabella === 'diretta_dest') db.prepare('UPDATE diretta_dest SET chiave=? WHERE login=? AND id=?').run(chiave, l, r.id);
      else db.prepare(`UPDATE ${tabella} SET chiave=? WHERE login=?`).run(chiave, l);
    }
  });
  scrivi();
}

const CON_ID = new Set(['passkey', 'dispositivo']);
export const bolle = {
  di(login) {
    const r = _bollaDi(String(login).toLowerCase());
    if (!r) return null;
    const serrature = JSON.parse(decifra(r.serrature, _dove('bolle', 'serrature', r.login)) || '[]');
    return { login: r.login, sale: r.sale, extra: !!r.extra, creata: r.creata, serrature };
  },
  aperta(login) { return !!bolla.memoria.chiave(login); },
  _salva(l, { sale, serrature, extra, creata }) {
    db.prepare(`INSERT INTO bolle (login, sale, serrature, extra, creata) VALUES (?,?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET sale=excluded.sale, serrature=excluded.serrature, extra=excluded.extra`)
      .run(l, sale, cifra(JSON.stringify(serrature), _dove('bolle', 'serrature', l)), extra ? 1 : 0, creata || now());
  },
  // La crea con la parola (sempre) e la passkey (se il dispositivo sa dare il
  // suo segreto). Torna il codice di riserva, che non si rivede piu'.
  crea(login, { parola, passkey = null, extra = false }) {
    const l = String(login).toLowerCase();
    if (_bollaDi(l)) throw new Error('bolla: esiste gia\'');
    const k = bolla.nuovaChiave();
    const riserva = bolla.nuovoCodiceRiserva();
    const serrature = [bolla.serratura(l, k, 'parola', parola), bolla.serratura(l, k, 'riserva', bolla.segretoRiserva(riserva))];
    if (passkey) serrature.push(bolla.serratura(l, k, 'passkey', passkey.segreto, passkey.id));
    bolla.memoria.metti(l, k);
    db.transaction(() => { this._salva(l, { sale: bolla.nuovoSale(), serrature, extra }); _risigilla(l); })();
    return riserva;
  },
  // Prova un modo di aprirla. Torna vero se si e' aperta.
  apri(login, { tipo, segreto, id = '' }) {
    const b = this.di(login);
    if (!b) return false;
    const segretoVero = tipo === 'riserva' ? bolla.segretoRiserva(segreto) : segreto;
    for (const s of b.serrature.filter((x) => x.t === tipo && (!CON_ID.has(tipo) || x.id === id))) {
      const k = bolla.provaSerratura(b.login, s, segretoVero);
      if (k) { bolla.memoria.metti(b.login, k); return true; }
    }
    return false;
  },
  chiudi(login, come) { bolla.memoria.togli(login, come); },
  chiusaApposta(login) { return bolla.memoria.apposta(login); },
  // Finita la live: chi l'ha chiesto la ritrova chiusa, e «l'ho chiusa io» vale
  // solo per la live in cui l'ha detto.
  fineLive(login, richiudi) { if (richiudi) bolla.memoria.togli(login); else bolla.memoria.dimentica(login); },
  // Cambia i modi di aprirla: serve aperta. `via` toglie le serrature che
  // soddisfano la condizione, `aggiungi` ne mette una nuova.
  serrature(login, { via = () => false, aggiungi = null } = {}) {
    const b = this.di(login);
    const k = b && bolla.memoria.chiave(b.login);
    if (!k) throw new bolla.BollaChiusa();
    const nuove = b.serrature.filter((s) => !via(s));
    if (aggiungi) nuove.push(bolla.serratura(b.login, k, aggiungi.tipo, aggiungi.segreto, aggiungi.id || '', aggiungi.altro));
    this._salva(b.login, { ...b, serrature: nuove });
  },
  nuovaRiserva(login) {
    const codice = bolla.nuovoCodiceRiserva();
    this.serrature(login, { via: (s) => s.t === 'riserva', aggiungi: { tipo: 'riserva', segreto: bolla.segretoRiserva(codice) } });
    return codice;
  },
  extra(login, si) {
    const b = this.di(login);
    if (!b || !bolla.memoria.chiave(b.login)) throw new bolla.BollaChiusa();
    db.transaction(() => { this._salva(b.login, { ...b, extra: si }); _risigilla(b.login); })();
  },
  // La toglie: i dati escono dalla bolla e tornano solo nella busta.
  togli(login) {
    const l = String(login).toLowerCase();
    if (!_bollaDi(l)) return;
    if (!bolla.memoria.chiave(l)) throw new bolla.BollaChiusa();
    db.transaction(() => { db.prepare('DELETE FROM bolle WHERE login=?').run(l); _risigilla(l); })();
    bolla.memoria.togli(l);
  },
};

export const contiDonazioni = {
  get(login) {
    const l = String(login).toLowerCase();
    const r = db.prepare('SELECT * FROM conti_donazioni WHERE login=?').get(l);
    if (!r) return null;
    const { v: chiave, chiusa } = _apriDaBolla(l, decifra(r.chiave, _dove('conti_donazioni', 'chiave', l)), _dove('conti_donazioni', 'chiave', l));
    return chiusa ? { ...r, chiave: '', coda: '', pronto: 0, chiusa } : { ...r, chiave, coda: chiave.slice(-4) };
  },
  set(login, { chiave, prodotto, pronto, verificato, nota, rimborsi } = {}) {
    const l = String(login).toLowerCase();
    const prima = _primaPerScrivere('conti_donazioni', l, this.get(l));
    const ch = chiave !== undefined ? String(chiave || '') : (prima.chiave || '');
    // una chiave nuova non eredita il permesso dei rimborsi della vecchia: si riprova
    const rim = rimborsi !== undefined ? !!rimborsi : (chiave !== undefined && ch !== prima.chiave ? false : !!prima.rimborsi);
    db.prepare(`INSERT INTO conti_donazioni (login, chiave, prodotto, pronto, verificato_at, updated_at, nota, rimborsi)
      VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET chiave=excluded.chiave, prodotto=excluded.prodotto,
        pronto=excluded.pronto, verificato_at=excluded.verificato_at, updated_at=excluded.updated_at, nota=excluded.nota, rimborsi=excluded.rimborsi`)
      .run(l, _scriviInBolla(l, 'conti_donazioni', ch, chiave === undefined && prima.grezza, _dove('conti_donazioni', 'chiave', l)), prodotto ?? prima.prodotto ?? '',
        (pronto ?? !!prima.pronto) ? 1 : 0, verificato ? now() : (prima.verificato_at || 0), now(),
        nota !== undefined ? String(nota || '').slice(0, 300) : (prima.nota || ''), rim ? 1 : 0);
    return this.get(l);
  },
  togli(login) { db.prepare('DELETE FROM conti_donazioni WHERE login=?').run(String(login).toLowerCase()); },
};

// Il conto Satispay Business dello streamer: il KeyId e la chiave privata con
// cui si firmano le richieste, nella busta. Il conto e' suo; noi firmiamo.
export const contiSatispay = {
  get(login) {
    const l = String(login).toLowerCase();
    const r = db.prepare('SELECT * FROM conti_satispay WHERE login=?').get(l);
    if (!r) return null;
    const { v: chiave, chiusa } = _apriDaBolla(l, decifra(r.chiave, _dove('conti_satispay', 'chiave', l)), _dove('conti_satispay', 'chiave', l));
    return chiusa ? { ...r, chiave: '', coda: String(r.key_id || '').slice(-4), pronto: 0, chiusa } : { ...r, chiave, coda: String(r.key_id || '').slice(-4) };
  },
  set(login, { keyId, chiave, pronto, verificato, nota } = {}) {
    const l = String(login).toLowerCase();
    const prima = _primaPerScrivere('conti_satispay', l, this.get(l));
    const ch = chiave !== undefined ? String(chiave || '') : (prima.chiave || '');
    db.prepare(`INSERT INTO conti_satispay (login, key_id, chiave, pronto, nota, verificato_at, updated_at)
      VALUES (?,?,?,?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET key_id=excluded.key_id, chiave=excluded.chiave, pronto=excluded.pronto,
        nota=excluded.nota, verificato_at=excluded.verificato_at, updated_at=excluded.updated_at`)
      .run(l, keyId ?? prima.key_id ?? '', _scriviInBolla(l, 'conti_satispay', ch, chiave === undefined && prima.grezza, _dove('conti_satispay', 'chiave', l)), (pronto ?? !!prima.pronto) ? 1 : 0,
        nota !== undefined ? String(nota || '').slice(0, 300) : (prima.nota || ''), verificato ? now() : (prima.verificato_at || 0), now());
    return this.get(l);
  },
  togli(login) { db.prepare('DELETE FROM conti_satispay WHERE login=?').run(String(login).toLowerCase()); },
};

// Le destinazioni della diretta dallo Studio. La chiave entra nella busta e ne
// esce solo per chi trasmette (diretta.js): l'elenco per il pannello non la
// porta mai, ne' intera ne' in parte.
export const MAX_DESTINAZIONI = 6;
export const direttaDest = {
  elenco(login) {
    const l = String(login).toLowerCase(), bollaChiusa = !!_bollaDi(l) && !bolla.memoria.chiave(l);
    return db.prepare('SELECT id, nome, server, attiva FROM diretta_dest WHERE login=? ORDER BY updated_at').all(l)
      .map((r) => ({ id: r.id, nome: r.nome, server: r.server, attiva: !!r.attiva, ...(bollaChiusa && this.conChiave(l, r.id)?.chiusa ? { chiusa: true } : {}) }));
  },
  conChiave(login, id) {
    const l = String(login).toLowerCase();
    const r = db.prepare('SELECT * FROM diretta_dest WHERE login=? AND id=?').get(l, String(id));
    if (!r) return null;
    const dove = _dove('diretta_dest', 'chiave', l + '/' + r.id);
    const { v: chiave, chiusa } = _apriDaBolla(l, decifra(r.chiave, dove), dove);
    return { id: r.id, nome: r.nome, server: r.server, attiva: !!r.attiva, chiave, ...(chiusa ? { chiusa, grezza: r.chiave } : {}) };
  },
  salva(login, { id, nome, server, chiave, attiva = true }) {
    const l = String(login).toLowerCase();
    const i = String(id);
    const prima = this.conChiave(l, i);
    const ch = chiave ? String(chiave) : (prima?.chiave || '');
    const tieni = !chiave && prima?.chiusa ? prima.grezza : null;
    db.prepare(`INSERT INTO diretta_dest (login, id, nome, server, chiave, attiva, updated_at) VALUES (?,?,?,?,?,?,?)
      ON CONFLICT(login, id) DO UPDATE SET nome=excluded.nome, server=excluded.server, chiave=excluded.chiave, attiva=excluded.attiva, updated_at=excluded.updated_at`)
      .run(l, i, String(nome || '').slice(0, 40), String(server || ''), _scriviInBolla(l, 'diretta_dest', ch, tieni, _dove('diretta_dest', 'chiave', l + '/' + i)), attiva ? 1 : 0, now());
    return this.elenco(l);
  },
  togli(login, id) { db.prepare('DELETE FROM diretta_dest WHERE login=? AND id=?').run(String(login).toLowerCase(), String(id)); },
  quante(login) { return db.prepare('SELECT COUNT(*) n FROM diretta_dest WHERE login=?').get(String(login).toLowerCase()).n; },
};

// Le scene dello Studio: un documento per canale, nella busta. `salva` vuole
// la versione su cui il documento e' nato: se nel frattempo un'altra finestra
// ha salvato, dice di no e rimanda quella attuale.
export const studioScene = {
  leggi(login) {
    const l = String(login).toLowerCase();
    const r = db.prepare('SELECT dati, versione, updated_at FROM studio_scene WHERE login=?').get(l);
    if (!r || !r.dati) return { doc: null, versione: 0, quando: 0 };
    let doc = null;
    try { doc = JSON.parse(decifra(r.dati, _dove('studio_scene', 'dati', l))); } catch { doc = null; }
    return { doc, versione: r.versione, quando: r.updated_at };
  },
  salva(login, doc, prima) {
    const l = String(login).toLowerCase();
    const r = db.prepare('SELECT versione FROM studio_scene WHERE login=?').get(l);
    const attuale = r ? r.versione : 0;
    if (Number(prima) !== attuale) return { ok: false, versione: attuale };
    const versione = attuale + 1;
    db.prepare(`INSERT INTO studio_scene (login, dati, versione, updated_at) VALUES (?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET dati=excluded.dati, versione=excluded.versione, updated_at=excluded.updated_at`)
      .run(l, cifra(JSON.stringify(doc), _dove('studio_scene', 'dati', l)), versione, now());
    return { ok: true, versione };
  },
};

// I dispositivi dello Studio: il nome nella busta, della chiave solo
// l'impronta. L'archivio del salotto (features/studio-dispositivi.js).
const _vestiDispositivo = (l, r) => ({ id: r.id, nome: decifra(r.nome, _dove('studio_dispositivi', 'nome', l + '/' + r.id)), impronta: r.impronta, comanda: !!r.comanda, creato: r.creato, visto: r.visto });
export const studioDispositivi = {
  elenco(login) {
    const l = String(login).toLowerCase();
    return db.prepare('SELECT * FROM studio_dispositivi WHERE login=?').all(l).map((r) => _vestiDispositivo(l, r));
  },
  trova(login, id) {
    const l = String(login).toLowerCase();
    const r = db.prepare('SELECT * FROM studio_dispositivi WHERE login=? AND id=?').get(l, String(id));
    return r ? _vestiDispositivo(l, r) : null;
  },
  salva(login, { id, nome, impronta, comanda, creato, visto }) {
    const l = String(login).toLowerCase(), i = String(id);
    db.prepare(`INSERT INTO studio_dispositivi (login, id, nome, impronta, comanda, creato, visto) VALUES (?,?,?,?,?,?,?)
      ON CONFLICT(login, id) DO UPDATE SET nome=excluded.nome, impronta=excluded.impronta, comanda=excluded.comanda, visto=excluded.visto`)
      .run(l, i, cifra(String(nome || '').slice(0, 40), _dove('studio_dispositivi', 'nome', l + '/' + i)), String(impronta || ''), comanda ? 1 : 0, Number(creato) || now(), Number(visto) || now());
  },
  aggiorna(login, id, { nome, comanda } = {}) {
    const r = this.trova(login, id);
    if (!r) return;
    this.salva(login, { ...r, nome: nome ?? r.nome, comanda: comanda ?? r.comanda });
  },
  visto(login, id, t) { db.prepare('UPDATE studio_dispositivi SET visto=? WHERE login=? AND id=?').run(Number(t) || now(), String(login).toLowerCase(), String(id)); },
  togli(login, id) { db.prepare('DELETE FROM studio_dispositivi WHERE login=? AND id=?').run(String(login).toLowerCase(), String(id)); },
};

// I giri del costruttore Discord. Si scrive SEMPRE, anche quando non si e'
// tolto niente: un registro che compare solo quando si cancella e' un registro
// che non dice se quel giorno era stato fatto anche altro.
export const dcGiri = {
  segna(channel, { chi = '', distruttivo = false, impronta = '', creati = 0, sistemati = 0, tolti = 0,
    ruoliCreati = 0, ruoliSistemati = 0, ruoliTolti = 0, nomi = [], errori = [] }) {
    db.prepare(`INSERT INTO dcserver_giri (channel, quando, chi, distruttivo, impronta, creati, sistemati, tolti,
        ruoli_creati, ruoli_sistemati, ruoli_tolti, nomi, errori)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run(String(channel).toLowerCase(), now(), String(chi || '').slice(0, 40), distruttivo ? 1 : 0,
        String(impronta || '').slice(0, 32), creati | 0, sistemati | 0, tolti | 0,
        ruoliCreati | 0, ruoliSistemati | 0, ruoliTolti | 0,
        (Array.isArray(nomi) ? nomi : []).slice(0, 80).join(', ').slice(0, 2000),
        (Array.isArray(errori) ? errori : []).join(' · ').slice(0, 500));
  },
  ultimi(channel, quanti = 20) {
    return db.prepare('SELECT * FROM dcserver_giri WHERE channel=? ORDER BY quando DESC LIMIT ?')
      .all(String(channel).toLowerCase(), Math.max(1, Math.min(100, quanti | 0)));
  },
};

// Le recensioni. Qui si legge e si scrive e basta: cosa si puo' salvare e in
// che stato lo decide features/recensioni.js.
const _motivo = (t) => { try { return t ? JSON.parse(t) : null; } catch { return null; } };
const _recensione = (r) => (r ? { motivo: _motivo(r.motivo), login: r.login, stelle: r.stelle, testo: r.testo || '', lingua: r.lingua || 'it',
  conNome: !!r.con_nome, stato: r.stato, creata: r.creata || 0, aggiornata: r.aggiornata || 0, display: r.display || '' } : null);
// Le cose del sito che non sono di nessun canale (il destinatario del
// promemoria della licenza, le soglie gia' mandate): una riga per chiave nella
// tabella dei fatti, sotto un canale che nessuno puo' avere.
export const sito = {
  get(chiave) { const r = db.prepare("SELECT value FROM facts WHERE channel='__sito__' AND key=?").get(String(chiave)); return r ? r.value : null; },
  set(chiave, valore) {
    db.prepare(`INSERT INTO facts (channel, key, value, ts) VALUES ('__sito__', ?, ?, ?)
      ON CONFLICT(channel, key) DO UPDATE SET value=excluded.value, ts=excluded.ts`).run(String(chiave), String(valore ?? ''), now());
  },
};

// Le campagne. `prendi` fa tutto in UNA transazione: guarda se il
// canale l'ha gia' presa, conta i posti, scrive la riga e fa il regalo. SQLite
// esegue una transazione alla volta, quindi due richieste sull'ultimo posto non
// passano tutte e due: il tetto e' una proprieta' del database, non una speranza.
const _campagna = (r) => (r ? { id: r.id, dati: safeJson(r.dati) || {}, creata: r.creata, aggiornata: r.aggiornata } : null);
export const campagneDb = {
  elenco() { return db.prepare('SELECT * FROM campagne ORDER BY creata, id').all().map(_campagna); },
  get(id) { return _campagna(db.prepare('SELECT * FROM campagne WHERE id=?').get(String(id || '').toLowerCase())); },
  salva(id, dati, ora = now()) {
    db.prepare(`INSERT INTO campagne (id, dati, creata, aggiornata) VALUES (?,?,?,?)
      ON CONFLICT(id) DO UPDATE SET dati=excluded.dati, aggiornata=excluded.aggiornata`).run(String(id), JSON.stringify(dati || {}), ora, ora);
    return this.get(id);
  },
  // Una campagna con delle prese non si cancella: quelle righe dicono chi ha
  // avuto il regalo. Si spegne.
  togli(id) {
    const c = String(id || '');
    return db.transaction(() => {
      if (this.presi(c) > 0) return 'prese';
      return db.prepare('DELETE FROM campagne WHERE id=?').run(c).changes ? 'tolta' : 'assente';
    })();
  },
  // Le campagne di partenza nascono UNA volta: se l'admin poi ne cancella una,
  // al riavvio non torna.
  semina(lista, ora = now()) {
    const FLAG = 'campagne_seme_v1';
    if (db.prepare("SELECT 1 FROM facts WHERE channel='__migrazioni__' AND key=?").get(FLAG)) return 0;
    let n = 0;
    db.transaction(() => {
      for (const { id, dati } of lista) if (!this.get(id)) { this.salva(id, dati, ora); n++; }
      db.prepare(`INSERT INTO facts (channel, key, value, ts) VALUES ('__migrazioni__', ?, ?, ?)
        ON CONFLICT(channel, key) DO UPDATE SET value=excluded.value, ts=excluded.ts`).run(FLAG, String(n), ora);
    })();
    return n;
  },
  presi(campagna) { return db.prepare('SELECT COUNT(*) AS n FROM campagne_prese WHERE campagna=?').get(String(campagna)).n; },
  di(campagna, channel) { return db.prepare('SELECT * FROM campagne_prese WHERE campagna=? AND channel=?').get(String(campagna), String(channel || '').toLowerCase()) || null; },
  prendi(campagna, channel, { tetto, ora = now(), regala }) {
    const c = String(campagna), ch = String(channel || '').toLowerCase();
    return db.transaction(() => {
      if (this.di(c, ch)) return 'gia';
      if (this.presi(c) >= tetto) return 'piena';
      db.prepare('INSERT INTO campagne_prese (campagna, channel, ts) VALUES (?,?,?)').run(c, ch, ora);
      regala();
      return 'presa';
    })();
  },
};

export const recensioni = {
  di(login) {
    return _recensione(db.prepare('SELECT * FROM recensioni WHERE login=?').get(String(login || '').toLowerCase()));
  },
  salva(login, { stelle, testo = '', lingua = 'it', conNome = false, stato }) {
    const l = String(login || '').toLowerCase();
    const ora = now();
    db.prepare(`INSERT INTO recensioni (login, stelle, testo, lingua, con_nome, stato, creata, aggiornata) VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET stelle=excluded.stelle, testo=excluded.testo, lingua=excluded.lingua,
        con_nome=excluded.con_nome, stato=excluded.stato, aggiornata=excluded.aggiornata`)
      .run(l, stelle, testo, lingua, conNome ? 1 : 0, stato, ora, ora);
    return this.di(l);
  },
  togli(login) {
    return db.prepare('DELETE FROM recensioni WHERE login=?').run(String(login || '').toLowerCase()).changes > 0;
  },
  // Cosa non va, detto in privato da chi ha dato un voto basso.
  spiega(login, motivo) {
    return db.prepare('UPDATE recensioni SET motivo=? WHERE login=?').run(motivo ? JSON.stringify(motivo) : '', String(login || '').toLowerCase()).changes > 0;
  },
  modera(login, stato) {
    return db.prepare('UPDATE recensioni SET stato=? WHERE login=?').run(stato, String(login || '').toLowerCase()).changes > 0;
  },
  elenco() {
    return db.prepare(`SELECT r.*, s.display FROM recensioni r LEFT JOIN streamers s ON s.login = r.login
      ORDER BY (r.stato = 'attesa') DESC, r.aggiornata DESC LIMIT 200`).all().map(_recensione);
  },
  // Solo di canali che ci sono ancora e sono approvati: chi e' stato tolto dal
  // proprietario non parla piu' nella pagina iniziale.
  pubblicate() {
    return db.prepare(`SELECT r.*, s.display FROM recensioni r JOIN streamers s ON s.login = r.login
      WHERE r.stato = 'pubblicata' AND s.status = 'approved' ORDER BY r.aggiornata DESC LIMIT 60`).all().map(_recensione);
  },
};

// Il registro dei sostegni al progetto. Piccolo apposta: apri, paga, scadi,
// leggi. Niente rimborsi da qui (si fanno dal Dashboard di Stripe, dove i
// soldi stanno davvero) e niente media: un sostegno non va in onda da nessuna
// parte, quindi non c'e' niente da approvare.
export const sostegni = {
  apri(id, { importo = 0, valuta = 'EUR', nome = '', messaggio = '' }) {
    return db.prepare(`INSERT OR IGNORE INTO sostegni (id, stato, importo, valuta, nome, messaggio, created_at)
      VALUES (?, 'attesa', ?, ?, ?, ?, ?)`)
      .run(String(id), Math.max(0, Math.round(Number(importo) || 0)),
        String(valuta || 'EUR').toUpperCase().slice(0, 3), String(nome || '').slice(0, 60),
        String(messaggio || '').slice(0, 300), now()).changes > 0;
  },
  get(id) { return db.prepare('SELECT * FROM sostegni WHERE id=?').get(String(id)) || null; },
  // Il passaggio attesa → pagato avviene UNA volta sola: torna vero solo a chi
  // ci arriva per primo, cosi' il ritorno sulla pagina e la ronda non contano
  // due volte lo stesso pagamento.
  paga(id, importo, riferimento = '') {
    const r = db.prepare("UPDATE sostegni SET stato='pagato', pagato_at=?, importo=?, riferimento=? WHERE id=? AND stato='attesa'")
      .run(now(), Math.max(0, Math.round(Number(importo) || 0)), String(riferimento || '').slice(0, 80), String(id));
    return r.changes > 0;
  },
  scadi(id) { db.prepare("UPDATE sostegni SET stato='scaduto' WHERE id=? AND stato='attesa'").run(String(id)); },
  inAttesa(prima) {
    return db.prepare("SELECT * FROM sostegni WHERE stato='attesa' AND created_at<? ORDER BY created_at LIMIT 40").all(msIntero(prima));
  },
  ultimi(quanti = 50) {
    return db.prepare("SELECT * FROM sostegni WHERE stato='pagato' ORDER BY pagato_at DESC LIMIT ?").all(Math.max(1, Math.min(200, quanti | 0)));
  },
  quanto() {
    const r = db.prepare("SELECT COUNT(*) n, COALESCE(SUM(importo),0) tot FROM sostegni WHERE stato='pagato'").get();
    return { quanti: Number(r?.n) || 0, totale: Number(r?.tot) || 0 };
  },
  // Quanto si tiene, come dice l'informativa: un sostegno pagato e' un
  // movimento di cassa e resta dieci anni dal pagamento; uno mai pagato non lo
  // e', e il nome e il messaggio di chi non ha concluso non hanno motivo di
  // restare oltre una settimana. Torna quante righe ha tolto.
  pota(ora = now()) {
    const dieci = new Date(msIntero(ora)); dieci.setUTCFullYear(dieci.getUTCFullYear() - 10);
    const pagati = db.prepare("DELETE FROM sostegni WHERE stato='pagato' AND pagato_at<?").run(dieci.getTime()).changes;
    const mai = db.prepare("DELETE FROM sostegni WHERE stato='scaduto' AND created_at<?").run(msIntero(ora) - SOSTEGNO_MAI_PAGATO_MS).changes;
    return pagati + mai;
  },
};
export const SOSTEGNO_MAI_PAGATO_MS = 7 * 24 * 3600 * 1000;

// Il registro dei colpi (docs/COLPI.md). Una mira entra in attesa col suo
// codice; si spara una volta sola (attesa → sparata, in un passaggio). Una mira
// con un pagamento in corso (riferimento) non scade da sola: la fa scadere la
// ronda dei pagamenti, quando scade la sessione. Le altre scadono col tempo.
export const registroColpi = {
  apri(m) {
    try {
      return db.prepare(`INSERT INTO colpi (id, login, codice, voce, comando, nome, x, y, scala, chi, prezzi, stato, creata, scade, spettatore, dopo) VALUES (?,?,?,?,?,?,?,?,?,?,?,'attesa',?,?,?,?)`)
        .run(String(m.id), String(m.login).toLowerCase(), String(m.codice), String(m.voce), String(m.comando), String(m.nome || '').slice(0, 40),
          Number(m.x), Number(m.y), Math.round(Number(m.scala) || 100), String(m.chi || '').slice(0, 60), JSON.stringify(m.prezzi || {}), Number(m.creata) || now(), Number(m.scade) || now(),
          String(m.spettatore || '').slice(0, 40), m.dopo ? 1 : 0).changes > 0;
    } catch (e) { if (/UNIQUE/.test(String(e?.message))) return false; throw e; }
  },
  // La presenza dalla chat: nasce gia' da consegnare (gratis, niente codice).
  // false se quello spettatore ne ha gia' una in questa diretta: lo dice l'indice.
  presenza(m, ora = now()) {
    try {
      return db.prepare(`INSERT INTO colpi (id, login, codice, voce, comando, nome, x, y, scala, chi, prezzi, stato, metodo, riferimento, creata, scade, pagata_at) VALUES (?,?,'',?,?,?,?,?,?,?,'{}','pagata','presenza',?,?,?,?)`)
        .run(String(m.id), String(m.login).toLowerCase(), String(m.voce), String(m.comando), String(m.nome || '').slice(0, 40), Number(m.x), Number(m.y),
          Math.round(Number(m.scala) || 100), String(m.chi || '').slice(0, 60), String(m.riferimento).slice(0, 120), ora, ora, ora).changes > 0;
    } catch (e) { if (/UNIQUE/.test(String(e?.message))) return false; throw e; }
  },
  _leggi(r) {
    if (!r) return null;
    let prezzi = {}, ricevuta = null, acconto = null, versanti = [];
    try { prezzi = JSON.parse(r.prezzi || '{}'); } catch { prezzi = {}; }
    try { ricevuta = r.ricevuta ? JSON.parse(r.ricevuta) : null; } catch { ricevuta = null; }
    try { acconto = r.acconto ? JSON.parse(r.acconto) : null; } catch { acconto = null; }
    try { versanti = r.versanti ? JSON.parse(r.versanti) : []; } catch { versanti = []; }
    if (!Array.isArray(versanti)) versanti = [];
    return { ...r, prezzi, ricevuta, acconto, versanti };
  },
  get(id) { return this._leggi(db.prepare('SELECT * FROM colpi WHERE id=?').get(String(id))); },
  getDi(login, id) { return this._leggi(db.prepare('SELECT * FROM colpi WHERE id=? AND login=?').get(String(id), String(login).toLowerCase())); },
  // la mira aperta con quel codice: per i Bit e i punti, che arrivano col codice.
  // Una mira gia' legata a un pagamento in euro non si paga anche col codice;
  // una con dei Bit gia' arrivati aspetta il resto anche dopo la scadenza.
  perCodice(login, codice, ora = now()) {
    return this._leggi(db.prepare("SELECT * FROM colpi WHERE login=? AND codice=? AND stato='attesa' AND riferimento='' AND (scade>? OR versati>0)").get(String(login).toLowerCase(), String(codice || '').toUpperCase(), ora));
  },
  // l'ultima mira ancora aperta di uno spettatore che ha fatto l'accesso: il suo
  // cheer o il suo riscatto la pagano senza codice (stesse regole di perCodice)
  apertaDi(login, spettatore, ora = now()) {
    if (!spettatore) return null;
    return this._leggi(db.prepare("SELECT * FROM colpi WHERE login=? AND spettatore=? AND stato='attesa' AND riferimento='' AND (scade>? OR versati>0) ORDER BY creata DESC LIMIT 1")
      .get(String(login).toLowerCase(), String(spettatore), ora));
  },
  perRiferimento(riferimento) { return riferimento ? this._leggi(db.prepare("SELECT * FROM colpi WHERE riferimento=?").get(String(riferimento))) : null; },
  // il pagamento in euro aperto per questa mira: da qui in poi la scadenza la decide lui
  lega(id, riferimento) { return db.prepare("UPDATE colpi SET riferimento=? WHERE id=? AND stato='attesa' AND riferimento=''").run(String(riferimento).slice(0, 120), String(id)).changes > 0; },
  // attesa → pagata: true per chi ci riesce, false per tutti gli altri. Da
  // pagata si esce solo in due modi: l'overlay l'ha mostrata, o e' rimborsata.
  // `ancheScaduta`: un pagamento in euro che arriva comunque vale piu' della
  // scadenza della mira (i soldi ci sono: o il colpo, o il rimborso).
  // `ricevuta`: con le monete, i lotti spesi (per il rimborso).
  paga(id, metodo, riferimento = '', ora = now(), premio = '', ancheScaduta = false, ricevuta = null) {
    return db.prepare(`UPDATE colpi SET stato='pagata', metodo=?, pagata_at=?, premio=?, ricevuta=?, riferimento=CASE WHEN ?='' THEN riferimento ELSE ? END WHERE id=? AND stato IN ('attesa'${ancheScaduta ? ",'scaduta'" : ''})`)
      .run(String(metodo), ora, String(premio).slice(0, 200), ricevuta ? JSON.stringify(ricevuta) : '', String(riferimento), String(riferimento).slice(0, 120), String(id)).changes > 0;
  },
  tentata(id, ora = now()) { db.prepare("UPDATE colpi SET tentata_at=? WHERE id=? AND stato='pagata'").run(ora, String(id)); },
  // pagata → sparata: l'overlay ha detto di averla mostrata
  consegnata(id, ora = now()) { return db.prepare("UPDATE colpi SET stato='sparata', sparata_at=? WHERE id=? AND stato='pagata'").run(ora, String(id)).changes > 0; },
  rimborsata(id) { return db.prepare("UPDATE colpi SET stato='rimborsata' WHERE id=? AND stato='pagata'").run(String(id)).changes > 0; },
  // L'acconto di un modo misto: una volta sola, su una mira ancora aperta e senza
  // un pagamento in euro in corso. true per chi ci riesce.
  acconto(id, a) {
    return db.prepare("UPDATE colpi SET acconto=? WHERE id=? AND stato='attesa' AND acconto='' AND riferimento=''").run(JSON.stringify(a), String(id)).changes > 0;
  },
  // le mire con un acconto che non si pagheranno piu': la ronda rende le monete e le chiude
  accontiScaduti(ora = now()) {
    return db.prepare("SELECT * FROM colpi WHERE stato='attesa' AND acconto<>'' AND ((scade<? AND versati=0) OR creata<?)").all(ora, ora - 86400_000).map((r) => this._leggi(r));
  },
  // una presenza che non si e' vista in tempo: non c'e' niente da rimborsare, e il momento e' passato
  lasciata(id) { return db.prepare("UPDATE colpi SET stato='scaduta' WHERE id=? AND stato='pagata' AND metodo='presenza'").run(String(id)).changes > 0; },
  daConsegnare() { return db.prepare("SELECT * FROM colpi WHERE stato='pagata' ORDER BY pagata_at").all().map((r) => this._leggi(r)); },
  // il riferimento cambia solo se e' ancora quello atteso: la presa «apre:…» diventa il pagamento vero, o torna libera
  // (qualunque sia lo stato: un pagamento appena aperto deve restare legato alla sua mira anche se nel frattempo e' scaduta)
  rilega(id, da, a) { return db.prepare("UPDATE colpi SET riferimento=? WHERE id=? AND riferimento=?").run(String(a).slice(0, 120), String(id), String(da)).changes > 0; },
  scadi(id) { return db.prepare("UPDATE colpi SET stato='scaduta' WHERE id=? AND stato='attesa'").run(String(id)).changes > 0; },
  // i Bit di un cheer si sommano a quelli gia' arrivati, in coda col nome di chi
  // li manda ('-' se anonimo; `da` 'p' se vengono dal saldo della pagina, con
  // la `ricevuta` dei lotti spesi): torna il totale, o null se la mira non e' piu' aperta
  // `valuta`: quella di chi versa. Una mira raccoglie in una valuta sola: un
  // versamento dell'altra si rifiuta (null) e resta a chi l'ha mandato.
  versa(id, bit, chi = '-', da = '', ricevuta = null, valuta = 'bit') {
    const n = Math.max(0, Math.round(Number(bit) || 0));
    const vl = valuta === 'kicks' ? 'kicks' : 'bit';
    return db.transaction(() => {
      const r = this._leggi(db.prepare("SELECT * FROM colpi WHERE id=? AND stato='attesa'").get(String(id)));
      if (!r) return null;
      if (n && (r.valuta || (r.versati > 0 ? 'bit' : vl)) !== vl) return null;
      const v = r.versanti, k = String(chi || '-').slice(0, 40), ultimo = v[v.length - 1];
      if (n && !da && ultimo && ultimo[0] === k && !ultimo[2]) ultimo[1] += n;
      else if (n) v.push(da ? [k, n, da, ...(ricevuta ? [ricevuta] : [])] : [k, n]);
      db.prepare('UPDATE colpi SET versati=versati+?, versanti=?, valuta=? WHERE id=?').run(n, JSON.stringify(v), n ? vl : r.valuta, String(id));
      return r.versati + n;
    })();
  },
  // i Bit di troppo di una mira appena pagata sono tornati: restano quelli che l'hanno pagata
  riparti(id, versanti) {
    const v = Array.isArray(versanti) ? versanti : [];
    db.prepare('UPDATE colpi SET versati=?, versanti=? WHERE id=?').run(v.reduce((t, x) => t + (Number(x[1]) || 0), 0), JSON.stringify(v), String(id));
  },
  // le mire scadute con dei Bit dentro: la ronda li rende come Bit da spendere
  versatiPersi() { return db.prepare("SELECT * FROM colpi WHERE stato='scaduta' AND versati>0").all().map((r) => this._leggi(r)); },
  // i Bit di una mira scaduta si prendono una volta sola: true per chi ci riesce
  svuota(id) { return db.prepare("UPDATE colpi SET versati=0 WHERE id=? AND stato='scaduta' AND versati>0").run(String(id)).changes > 0; },
  // quante mire ha aperto questo canale nell'ultimo minuto, e quante da quella stessa persona
  // (le presenze no: un raid che si presenta non toglie il posto a chi paga)
  // i lanci aperti dal momento dato: un acquisto per dopo non e' un lancio
  aperteDa(login, da) { return db.prepare("SELECT COUNT(*) AS n FROM colpi WHERE login=? AND creata>=? AND metodo<>'presenza' AND dopo=0").get(String(login).toLowerCase(), da).n; },
  presenzeDa(login, da) { return db.prepare("SELECT COUNT(*) AS n FROM colpi WHERE login=? AND creata>=? AND metodo='presenza'").get(String(login).toLowerCase(), da).n; },
  ultimi(login, n = 30) { return db.prepare("SELECT * FROM colpi WHERE login=? AND stato IN ('pagata','sparata','rimborsata','zaino') ORDER BY pagata_at DESC LIMIT ?").all(String(login).toLowerCase(), Math.max(1, Math.min(200, n | 0))).map((r) => this._leggi(r)); },
  pulisci(ora = now()) {
    db.prepare("UPDATE colpi SET stato='scaduta' WHERE stato='attesa' AND riferimento='' AND acconto='' AND scade<? AND (versati=0 OR creata<?)").run(ora, ora - 86400_000);
    db.prepare("UPDATE colpi SET stato='scaduta' WHERE stato='attesa' AND riferimento LIKE 'apre:%' AND scade<?").run(ora);
    db.prepare("UPDATE colpi SET stato='scaduta' WHERE stato='attesa' AND riferimento IN (SELECT id FROM donazioni WHERE stato='scaduta')").run();
    db.prepare("DELETE FROM colpi WHERE stato='scaduta' AND creata<? AND (versati=0 OR creata<?)").run(ora - 86400_000, ora - 7 * 86400_000);
    db.prepare("DELETE FROM colpi WHERE stato IN ('sparata','rimborsata') AND creata<?").run(ora - 90 * 86400_000);
  },
  rimuovi(login) { db.prepare('DELETE FROM colpi WHERE login=?').run(String(login).toLowerCase()); },
  // pagata → zaino, e l'oggetto nasce: insieme, una volta sola (true per chi ci riesce)
  nelloZaino(id, oggetto) {
    return db.transaction(() => {
      if (!db.prepare("UPDATE colpi SET stato='zaino' WHERE id=? AND stato='pagata' AND dopo=1").run(String(id)).changes) return false;
      db.prepare('INSERT INTO pew_zaino (id, channel, chi, nome, voce, stato, mira, comprato, scade) VALUES (?,?,?,?,?,\'pieno\',?,?,?)')
        .run(String(oggetto.id), String(oggetto.channel).toLowerCase(), String(oggetto.chi), String(oggetto.nome || '').toLowerCase().slice(0, 40), String(oggetto.voce),
          String(id), Number(oggetto.comprato) || now(), Math.max(0, Math.trunc(Number(oggetto.scade) || 0)));
      return true;
    })();
  },
  // le mire per dopo ancora aperte di una persona: tengono il posto nello zaino
  dopoAperte(login, spettatore, ora = now()) {
    return db.prepare("SELECT voce FROM colpi WHERE login=? AND spettatore=? AND dopo=1 AND stato IN ('attesa','pagata') AND (scade>? OR versati>0 OR riferimento<>'' OR acconto<>'')")
      .all(String(login).toLowerCase(), String(spettatore), ora).map((r) => r.voce);
  },
};

// LO ZAINO di Pewpewify (docs/COLPI.md, «Lo zaino»). Un oggetto nasce solo con
// la sua mira pagata (registroColpi.nelloZaino); si usa una volta, prima quello
// che scade prima; torna pieno solo se il lancio che l'ha usato non e' comparso.
// Uno scaduto non c'e' piu' dall'istante in cui scade.
export const pewZaino = {
  contenuto(channel, chi, ora = now()) {
    return db.prepare("SELECT id, voce, scade, comprato FROM pew_zaino WHERE channel=? AND chi=? AND stato='pieno' AND (scade=0 OR scade>?) ORDER BY scade=0, scade, comprato")
      .all(String(channel).toLowerCase(), String(chi), ora);
  },
  // il lancio prende un oggetto di quella voce: l'id, o null. Con `punti` (il
  // prezzo in punti della voce per chi lancia), se di quella voce non ce n'e',
  // un buono che basta (docs/COLPI.md, «I premi a punti canale finiscono nello
  // zaino»): il piu' piccolo, il primo che scade
  prendi(channel, chi, voce, mira, ora = now(), punti = 0) {
    return db.transaction(() => {
      const ch = String(channel).toLowerCase();
      let o = db.prepare("SELECT id FROM pew_zaino WHERE channel=? AND chi=? AND voce=? AND stato='pieno' AND (scade=0 OR scade>?) ORDER BY scade=0, scade, comprato LIMIT 1")
        .get(ch, String(chi), String(voce), ora);
      if (!o && punti > 0) {
        o = db.prepare("SELECT id FROM pew_zaino WHERE channel=? AND chi=? AND voce LIKE '@punti:%' AND CAST(substr(voce, 8) AS INTEGER)>=? AND stato='pieno' AND (scade=0 OR scade>?) ORDER BY CAST(substr(voce, 8) AS INTEGER), scade=0, scade, comprato LIMIT 1")
          .get(ch, String(chi), Math.trunc(punti), ora);
      }
      if (!o) return null;
      db.prepare("UPDATE pew_zaino SET stato='usato', usato_da=?, usato_at=? WHERE id=? AND stato='pieno'").run(String(mira), ora, o.id);
      return o.id;
    })();
  },
  // il lancio non e' comparso: l'oggetto torna pieno, una volta sola
  // (uno che intanto e' scaduto, o scade prima di `almeno`, vale fino ad `almeno`)
  rimetti(id, mira, almeno = 0) {
    return db.prepare("UPDATE pew_zaino SET stato='pieno', usato_da='', usato_at=0, scade=CASE WHEN scade>0 AND scade<? THEN ? ELSE scade END WHERE id=? AND stato='usato' AND usato_da=?")
      .run(almeno, almeno, String(id), String(mira)).changes > 0;
  },
  get(id) { return db.prepare('SELECT * FROM pew_zaino WHERE id=?').get(String(id)) || null; },
  // «inattivo»: un acquisto o un lancio porta tutti i suoi colpi vivi alla stessa scadenza
  rinnova(channel, chi, scade, ora = now()) {
    db.prepare("UPDATE pew_zaino SET scade=? WHERE channel=? AND chi=? AND stato='pieno' AND (scade=0 OR scade>?)").run(Math.max(0, Math.trunc(Number(scade) || 0)), String(channel).toLowerCase(), String(chi), ora);
  },
  scaduti(ora = now()) { return db.prepare("SELECT * FROM pew_zaino WHERE stato='pieno' AND scade>0 AND scade<=?").all(ora); },
  // pieno → scaduto: true per chi ci riesce
  scadi(id) { return db.prepare("UPDATE pew_zaino SET stato='scaduto' WHERE id=? AND stato='pieno'").run(String(id)).changes > 0; },
  // quanti ne ha una persona (pieni e vivi), in tutto e per voce
  conta(channel, chi, ora = now()) {
    const r = db.prepare("SELECT voce, COUNT(*) AS n FROM pew_zaino WHERE channel=? AND chi=? AND stato='pieno' AND (scade=0 OR scade>?) GROUP BY voce").all(String(channel).toLowerCase(), String(chi), ora);
    return { tutti: r.reduce((t, x) => t + x.n, 0), voci: Object.fromEntries(r.map((x) => [x.voce, x.n])) };
  },
  totali(channel, ora = now()) {
    const r = db.prepare("SELECT COUNT(*) AS colpi, COUNT(DISTINCT chi) AS persone FROM pew_zaino WHERE channel=? AND stato='pieno' AND (scade=0 OR scade>?)").get(String(channel).toLowerCase(), ora);
    return { colpi: r.colpi, persone: r.persone };
  },
  // gli oggetti finiti (usati da tempo, scaduti) escono dopo 90 giorni, con le loro mire
  pulisci(ora = now()) {
    const vecchi = ora - 90 * 86400_000;
    db.prepare("DELETE FROM colpi WHERE stato='zaino' AND id IN (SELECT mira FROM pew_zaino WHERE stato IN ('usato','scaduto') AND MAX(comprato, usato_at)<?)").run(vecchi);
    db.prepare("DELETE FROM pew_zaino WHERE stato IN ('usato','scaduto') AND MAX(comprato, usato_at)<?").run(vecchi);
  },
};

// Il registro delle donazioni. Una riga per pagamento, con l'id che gli da' chi
// lo porta (la sessione di Stripe, l'avviso di Ko-fi): la stessa donazione
// non entra due volte, e il passaggio attesa → pagata avviene una volta sola,
// qualunque sia il numero di richieste che lo chiedono nello stesso istante.
export const registroDonazioni = {
  _riga(id, { login, fonte = 'stripe', importo = 0, valuta = 'EUR', nome = '', messaggio = '', riferimento = '', media = null }, stato) {
    const t = now();
    const m = media && media.file ? media : null;
    return db.prepare(`INSERT OR IGNORE INTO donazioni (id, login, fonte, stato, importo, valuta, nome, messaggio, created_at, pagata_at, riferimento, media, media_tipo, media_durata, media_stato)
      VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`)
      .run(String(id), String(login).toLowerCase(), fonte, stato, Math.max(0, Math.round(Number(importo) || 0)),
        String(valuta || 'EUR').toUpperCase().slice(0, 3), String(nome || '').slice(0, 60), String(messaggio || '').slice(0, 200),
        t, stato === 'pagata' ? t : 0, String(riferimento || '').slice(0, 80),
        m ? String(m.file).slice(0, 120) : '', m ? (m.tipo === 'video' ? 'video' : 'immagine') : '',
        m ? Math.max(0, Math.round(Number(m.durata) || 0)) : 0, m ? 'attesa' : '').changes > 0;
  },
  // la riga di un pagamento, dal suo id presso chi lo ha mosso (la callback di Satispay porta solo quello)
  perRiferimento(login, riferimento) {
    if (!riferimento) return null;
    return db.prepare('SELECT * FROM donazioni WHERE login=? AND riferimento=?').get(String(login).toLowerCase(), String(riferimento)) || null;
  },
  // una sessione di pagamento aperta: entra in attesa
  apri(id, dati) { return this._riga(id, dati, 'attesa'); },
  // una donazione gia' avvenuta altrove (Ko-fi, chiave API): entra pagata; false se era gia' entrata
  segna(id, dati) { return this._riga(id, dati, 'pagata'); },
  get(id) { return db.prepare('SELECT * FROM donazioni WHERE id=?').get(String(id)) || null; },
  // attesa → pagata, in un passaggio solo: true per chi ci riesce, false per tutti gli altri
  paga(id, importo, riferimento) {
    return db.prepare(`UPDATE donazioni SET stato='pagata', pagata_at=?, importo=COALESCE(?, importo), riferimento=COALESCE(?, riferimento) WHERE id=? AND stato='attesa'`)
      .run(now(), Number.isFinite(importo) ? Math.round(importo) : null, riferimento ? String(riferimento).slice(0, 80) : null, String(id)).changes > 0;
  },
  getDi(login, id) {
    return db.prepare('SELECT * FROM donazioni WHERE id=? AND login=?').get(String(id), String(login).toLowerCase()) || null;
  },
  // le pagate, dalla piu' recente, a pagine: `prima` e' il pagata_at dell'ultima riga vista
  elenco(login, { prima = 0, n = 50 } = {}) {
    const l = String(login).toLowerCase();
    const lim = Math.max(1, Math.min(200, n | 0));
    return prima > 0
      ? db.prepare("SELECT * FROM donazioni WHERE login=? AND stato='pagata' AND pagata_at<? ORDER BY pagata_at DESC LIMIT ?").all(l, prima, lim)
      : db.prepare("SELECT * FROM donazioni WHERE login=? AND stato='pagata' ORDER BY pagata_at DESC LIMIT ?").all(l, lim);
  },
  // quanto e' arrivato oggi, negli ultimi trenta giorni, nell'anno e da sempre,
  // valuta per valuta (centesimi), senza le rimborsate
  riepilogo(login, ora = now()) {
    const l = String(login).toLowerCase();
    const mezzanotte = new Date(ora); mezzanotte.setHours(0, 0, 0, 0);
    const q = db.prepare("SELECT valuta, SUM(importo) AS somma, COUNT(*) AS quante FROM donazioni WHERE login=? AND stato='pagata' AND rimborsata_at=0 AND pagata_at>=? GROUP BY valuta");
    return {
      oggi: q.all(l, mezzanotte.getTime()),
      mese: q.all(l, ora - 30 * 86400_000),
      anno: q.all(l, ora - 365 * 86400_000),
      sempre: q.all(l, 0),
    };
  },
  rimborsa(login, id) {
    return db.prepare("UPDATE donazioni SET rimborsata_at=? WHERE id=? AND login=? AND stato='pagata' AND rimborsata_at=0")
      .run(now(), String(id), String(login).toLowerCase()).changes > 0;
  },
  elimina(login, id) {
    return db.prepare('DELETE FROM donazioni WHERE id=? AND login=?').run(String(id), String(login).toLowerCase()).changes > 0;
  },
  // una sessione mai pagata: scade, e l'immagine allegata non ha piu' ragione di restare
  // (il file lo toglie chi chiama, che ha la riga in mano)
  scadi(id) {
    return db.prepare("UPDATE donazioni SET stato='scaduta', media='', media_stato='' WHERE id=? AND stato='attesa'").run(String(id)).changes > 0;
  },
  // ── l'immagine di chi dona ──
  // quante aspettano (un pagamento o una decisione) su un canale: il tetto vale per costruzione
  mediaInAttesa(login) {
    return db.prepare("SELECT COUNT(*) AS n FROM donazioni WHERE login=? AND media!='' AND media_stato='attesa'").get(String(login).toLowerCase()).n;
  },
  // le pagate con un'immagine che aspetta l'ok dello streamer, dalla piu' vecchia
  mediaDaApprovare(login) {
    return db.prepare("SELECT * FROM donazioni WHERE login=? AND stato='pagata' AND media!='' AND media_stato='attesa' ORDER BY pagata_at ASC LIMIT 50").all(String(login).toLowerCase());
  },
  // mandata in onda (dallo streamer, o da sola): attesa → ok, una volta sola
  mediaOk(login, id) {
    return db.prepare("UPDATE donazioni SET media_stato='ok', media_at=? WHERE id=? AND login=? AND stato='pagata' AND media!='' AND media_stato='attesa'")
      .run(now(), String(id), String(login).toLowerCase()).changes > 0;
  },
  // scartata (dallo streamer, o sotto la soglia pagata): la riga resta, il file
  // no. Torna { login, media } a chi deve cancellare il file, null se non c'era.
  mediaVia(id) {
    const r = db.prepare("SELECT login, media FROM donazioni WHERE id=? AND media!=''").get(String(id));
    if (!r) return null;
    db.prepare("UPDATE donazioni SET media='', media_stato='no', media_at=? WHERE id=?").run(now(), String(id));
    return r;
  },
  inAttesa() {
    return db.prepare("SELECT * FROM donazioni WHERE stato='attesa' ORDER BY created_at ASC LIMIT 200").all();
  },
  ultime(login, n = 10) {
    return db.prepare("SELECT * FROM donazioni WHERE login=? AND stato='pagata' ORDER BY pagata_at DESC LIMIT ?")
      .all(String(login).toLowerCase(), Math.max(1, Math.min(50, n | 0)));
  },
  // Il blocco «Chi ha donato» della pagina: gli ultimi (senza le rimborsate;
  // chi non ha scritto un nome compare come qualcuno) e i primi per somma
  // (solo con un nome, stesso nome in maiuscolo o minuscolo = stessa persona),
  // del mese o di sempre. Centesimi, come tutto il registro.
  donatori(login, n = 20) {
    const l = String(login).toLowerCase();
    const lim = Math.max(1, Math.min(50, n | 0));
    const ultimi = db.prepare("SELECT nome, importo, valuta, pagata_at FROM donazioni WHERE login=? AND stato='pagata' AND rimborsata_at=0 ORDER BY pagata_at DESC LIMIT ?").all(l, lim);
    const primi = (da) => db.prepare("SELECT MIN(nome) AS nome, valuta, SUM(importo) AS somma, COUNT(*) AS quante FROM donazioni WHERE login=? AND stato='pagata' AND rimborsata_at=0 AND nome!='' AND pagata_at>=? GROUP BY lower(nome), valuta ORDER BY somma DESC, quante DESC LIMIT ?").all(l, da, lim);
    return { ultimi, mese: primi(now() - 30 * 86400_000), sempre: primi(0) };
  },
  // quanto e' arrivato, valuta per valuta (centesimi), e quante donazioni
  totali(login) {
    return db.prepare("SELECT valuta, SUM(importo) AS somma, COUNT(*) AS quante FROM donazioni WHERE login=? AND stato='pagata' GROUP BY valuta")
      .all(String(login).toLowerCase());
  },
  // le sessioni scadute non dicono piu' niente dopo un giorno; le donazioni si tengono un anno
  // Torna { login, media } delle righe tolte che avevano ancora un file: il
  // file lo cancella chi chiama.
  pulisci() {
    const t = now();
    const via = db.prepare("SELECT login, media FROM donazioni WHERE media!='' AND ((stato='scaduta' AND created_at<?) OR (stato='pagata' AND pagata_at<?))").all(t - 86400_000, t - 365 * 86400_000);
    db.prepare("DELETE FROM donazioni WHERE stato='scaduta' AND created_at<?").run(t - 86400_000);
    db.prepare("DELETE FROM donazioni WHERE stato='pagata' AND pagata_at<?").run(t - 365 * 86400_000);
    return via;
  },
  rimuovi(login) { db.prepare('DELETE FROM donazioni WHERE login=?').run(String(login).toLowerCase()); },
};

// ---------------------------------------------------------------- Spotify (richieste musicali)
// Token OAuth di Spotify per canale (connettore "richieste musicali"). Solo per
// aggiungere brani alla coda del broadcaster: nessun dato personale oltre ai token.
export const spotifyTokens = {
  get(login) {
    const l = String(login).toLowerCase();
    const r = db.prepare('SELECT * FROM spotify_tokens WHERE login=?').get(l) || null;
    return apriSegreti('spotify_tokens', l, r, ['access', 'refresh', 'client_secret']);
  },
  set(login, { access = '', refresh = '', scadenza = 0 } = {}) {
    const l = String(login).toLowerCase();
    ({ access, refresh } = chiudiSegreti('spotify_tokens', l, { access, refresh }, ['access', 'refresh']));
    db.prepare(`INSERT INTO spotify_tokens (login, access, refresh, scadenza, updated_at)
      VALUES (?,?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET
        access=excluded.access,
        refresh=CASE WHEN excluded.refresh!='' THEN excluded.refresh ELSE spotify_tokens.refresh END,
        scadenza=excluded.scadenza, updated_at=excluded.updated_at`)
      .run(l, access, refresh, scadenza, now());
    return this.get(l);
  },
  // Salva le credenziali dell'app Spotify DELLO STREAMER (Client ID/Secret).
  // Cambiare app invalida i token OAuth esistenti: li azzeriamo (serve ri-collegare).
  setConfig(login, { clientId = '', clientSecret = '' } = {}) {
    const l = String(login).toLowerCase();
    clientSecret = cifra(String(clientSecret || ''), _dove('spotify_tokens', 'client_secret', l));
    db.prepare(`INSERT INTO spotify_tokens (login, client_id, client_secret, access, refresh, scadenza, updated_at)
      VALUES (?,?,?,'','',0,?)
      ON CONFLICT(login) DO UPDATE SET
        client_id=excluded.client_id, client_secret=excluded.client_secret,
        access='', refresh='', scadenza=0, updated_at=excluded.updated_at`)
      .run(l, clientId, clientSecret, now());
    return this.get(l);
  },
  // Scollega solo l'account (azzera i token OAuth), tenendo le credenziali dell'app.
  scollega(login) {
    db.prepare("UPDATE spotify_tokens SET access='', refresh='', scadenza=0, updated_at=? WHERE login=?")
      .run(now(), String(login).toLowerCase());
  },
  remove(login) { db.prepare('DELETE FROM spotify_tokens WHERE login=?').run(String(login).toLowerCase()); },
};

// ---------------------------------------------------------------- TikTok (Display API)
// Token OAuth per l'avviso "nuovo post su TikTok". L'app TikTok è UNICA (globale,
// dell'operatore): qui salviamo solo i token del singolo canale collegato.
export const tiktokTokens = {
  get(login) {
    const l = String(login).toLowerCase();
    const r = db.prepare('SELECT * FROM tiktok_tokens WHERE login=?').get(l) || null;
    return apriSegreti('tiktok_tokens', l, r, ['access', 'refresh']);
  },
  set(login, { access = '', refresh = '', scadenza = 0, refreshScadenza = 0, openId, username } = {}) {
    const l = String(login).toLowerCase();
    ({ access, refresh } = chiudiSegreti('tiktok_tokens', l, { access, refresh }, ['access', 'refresh']));
    const cur = this.get(l) || {};
    db.prepare(`INSERT INTO tiktok_tokens (login, access, refresh, scadenza, refresh_scadenza, open_id, username, updated_at)
      VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET
        access=excluded.access,
        refresh=CASE WHEN excluded.refresh!='' THEN excluded.refresh ELSE tiktok_tokens.refresh END,
        scadenza=excluded.scadenza,
        refresh_scadenza=CASE WHEN excluded.refresh_scadenza>0 THEN excluded.refresh_scadenza ELSE tiktok_tokens.refresh_scadenza END,
        open_id=CASE WHEN excluded.open_id!='' THEN excluded.open_id ELSE tiktok_tokens.open_id END,
        username=CASE WHEN excluded.username!='' THEN excluded.username ELSE tiktok_tokens.username END,
        updated_at=excluded.updated_at`)
      .run(l, access, refresh, scadenza, refreshScadenza,
        openId !== undefined ? String(openId || '') : (cur.open_id || ''),
        username !== undefined ? String(username || '') : (cur.username || ''), now());
    return this.get(l);
  },
  scollega(login) { db.prepare('DELETE FROM tiktok_tokens WHERE login=?').run(String(login).toLowerCase()); },
};

// ---------------------------------------------------------------- 7TV (emote)
// Token dell'account 7TV dello streamer per gestire (aggiungere/togliere/rinominare)
// le emote del suo set attivo. Ogni campo passato con '' non tocca quello salvato,
// così possiamo aggiornare solo il set_id senza reincollare il token.
export const seventvTokens = {
  get(login) {
    const l = String(login).toLowerCase();
    const r = db.prepare('SELECT * FROM seventv_tokens WHERE login=?').get(l) || null;
    return apriSegreti('seventv_tokens', l, r, ['token']);
  },
  set(login, { token, userId, username, setId } = {}) {
    const l = String(login).toLowerCase();
    const cur = this.get(l) || {};
    db.prepare(`INSERT INTO seventv_tokens (login, token, user_id, username, set_id, updated_at)
      VALUES (?,?,?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET
        token=CASE WHEN excluded.token!='' THEN excluded.token ELSE seventv_tokens.token END,
        user_id=CASE WHEN excluded.user_id!='' THEN excluded.user_id ELSE seventv_tokens.user_id END,
        username=CASE WHEN excluded.username!='' THEN excluded.username ELSE seventv_tokens.username END,
        set_id=CASE WHEN excluded.set_id!='' THEN excluded.set_id ELSE seventv_tokens.set_id END,
        updated_at=excluded.updated_at`)
      .run(l,
        cifra(token !== undefined ? String(token || '') : (cur.token || ''), _dove('seventv_tokens', 'token', l)),
        userId !== undefined ? String(userId || '') : (cur.user_id || ''),
        username !== undefined ? String(username || '') : (cur.username || ''),
        setId !== undefined ? String(setId || '') : (cur.set_id || ''), now());
    return this.get(l);
  },
  scollega(login) { db.prepare('DELETE FROM seventv_tokens WHERE login=?').run(String(login).toLowerCase()); },
};

// ---------------------------------------------------------------- Login Telegram
// Mappa id-utente-Telegram → canale twitch, per "Accedi con Telegram" e la Mini
// App. Il collegamento si crea una volta sola da loggati (con un codice usa-e-getta).
export const tgLogin = {
  getByTg(tgId) {
    return db.prepare('SELECT * FROM telegram_login WHERE tg_id=?').get(String(tgId)) || null;
  },
  getByLogin(login) {
    return db.prepare('SELECT * FROM telegram_login WHERE login=? ORDER BY created_at DESC').get(String(login).toLowerCase()) || null;
  },
  // Collega tg_id ↔ login. Un tg_id → un solo canale (PK), un canale può avere
  // più tg_id (es. più dispositivi): sostituiamo l'eventuale tg_id già presente.
  link(tgId, login, { username = '', nome = '' } = {}) {
    db.prepare(`INSERT INTO telegram_login (tg_id, login, username, nome, created_at)
      VALUES (?,?,?,?,?)
      ON CONFLICT(tg_id) DO UPDATE SET login=excluded.login, username=excluded.username, nome=excluded.nome`)
      .run(String(tgId), String(login).toLowerCase(), String(username || ''), String(nome || ''), now());
    return this.getByTg(tgId);
  },
  unlinkByLogin(login) { db.prepare('DELETE FROM telegram_login WHERE login=?').run(String(login).toLowerCase()); },
  unlinkByTg(tgId) { db.prepare('DELETE FROM telegram_login WHERE tg_id=?').run(String(tgId)); },
};

// CHI ENTRA CON DISCORD E BASTA.
//
// Il canale si chiama `dc.<nome>`, ma chi torna si riconosce dall'ID, non dal
// nome: su Discord il nome si cambia, e chi lo cambia deve ritrovare il suo
// server, non trovarne uno nuovo e vuoto. E' la stessa regola di Kick e
// YouTube, scritta dove serve per Discord.
export const dcAccesso = {
  perDc(dcId) {
    return db.prepare('SELECT * FROM discord_accesso WHERE dc_id=?').get(String(dcId)) || null;
  },
  perLogin(login) {
    return db.prepare('SELECT * FROM discord_accesso WHERE login=?').get(String(login).toLowerCase()) || null;
  },
  lega(dcId, login, { nome = '' } = {}) {
    db.prepare(`INSERT INTO discord_accesso (dc_id, login, nome, created_at)
      VALUES (?,?,?,?)
      ON CONFLICT(dc_id) DO UPDATE SET login=excluded.login, nome=excluded.nome`)
      .run(String(dcId), String(login).toLowerCase(), String(nome || '').slice(0, 120), now());
    return this.perDc(dcId);
  },
  scorda(login) { db.prepare('DELETE FROM discord_accesso WHERE login=?').run(String(login).toLowerCase()); },
};

// ---------------------------------------------------------------- IA locale (modello)
// Il modello auto-addestrato di ciascun canale (vocabolario + vettori semantici).
// Solo dati derivati dalla chat: si può cancellare senza perdere nulla di vero.
export const models = {
  get(channel) { return db.prepare('SELECT data FROM brain_model WHERE channel=?').get(String(channel).toLowerCase())?.data || null; },
  set(channel, data) {
    db.prepare(`INSERT INTO brain_model (channel, data, ts) VALUES (?,?,?)
      ON CONFLICT(channel) DO UPDATE SET data=excluded.data, ts=excluded.ts`)
      .run(String(channel).toLowerCase(), String(data || ''), now());
  },
  remove(channel) { db.prepare('DELETE FROM brain_model WHERE channel=?').run(String(channel).toLowerCase()); },
};

// ---------------------------------------------------------------- passkey (WebAuthn)
export const passkeys = {
  add({ login, credId, publicKey, alg = -7, signCount = 0, nome = '' }) {
    db.prepare(`INSERT INTO passkeys (login, cred_id, public_key, alg, sign_count, nome, created_at, last_used)
      VALUES (?,?,?,?,?,?,?,0)`)
      .run(String(login).toLowerCase(), credId, JSON.stringify(publicKey), alg, signCount, String(nome || '').slice(0, 40), now());
  },
  byLogin(login) {
    return db.prepare('SELECT * FROM passkeys WHERE login=? ORDER BY created_at DESC').all(String(login).toLowerCase());
  },
  byCredId(credId) {
    const r = db.prepare('SELECT * FROM passkeys WHERE cred_id=?').get(String(credId));
    if (!r) return null;
    return { ...r, publicKey: safeJson(r.public_key) };
  },
  bumpCounter(credId, signCount) {
    db.prepare('UPDATE passkeys SET sign_count=?, last_used=? WHERE cred_id=?').run(signCount, now(), String(credId));
  },
  remove(login, id) { db.prepare('DELETE FROM passkeys WHERE login=? AND id=?').run(String(login).toLowerCase(), id); },
  count(login) { return db.prepare('SELECT COUNT(*) c FROM passkeys WHERE login=?').get(String(login).toLowerCase()).c; },
};

// ---------------------------------------------------------------- l'accesso sicuro
// docs/ACCESSO-SICURO.md. Qui solo lo schema in azione: le garanzie stanno nelle
// righe di SQL (la chiave primaria della sfida, il WHERE usato=0 dei codici, il
// passo dell'app che cresce soltanto, la sessione che vale solo se aperta e non
// scaduta). Le decisioni (chi, come, quando) stanno in features/ingresso.js.
const _l = (x) => String(x || '').toLowerCase();
const _rigaFattore = (login, tipo) => _l(login) + '/' + tipo;
export const ingressoDb = {
  // Una sfida della prova di lavoro: la prima volta entra, la seconda no.
  brucia(sfida, scade) {
    try { db.prepare('INSERT INTO ingresso_sfide (sfida, scade) VALUES (?,?)').run(String(sfida), Math.round(scade)); return true; }
    catch { return false; }
  },
  pulisci(ora = now()) {
    db.prepare('DELETE FROM ingresso_sfide WHERE scade < ?').run(ora);
    db.prepare('DELETE FROM ingresso_sessioni WHERE scade < ?').run(ora);
    db.prepare('DELETE FROM ingresso_codici WHERE (scade > 0 AND scade < ?) OR (tipo=\'mail\' AND usato<>0)').run(ora - 86_400_000);
    db.prepare('DELETE FROM ingresso_registro WHERE ts < ?').run(ora - 90 * 86_400_000);
    db.prepare('DELETE FROM ingresso_iscrizioni WHERE scade < ?').run(ora);
    db.prepare('DELETE FROM ingresso_aiuti WHERE creata < ?').run(ora - 90 * 86_400_000);
  },

  // LE RICHIESTE DI AIUTO (passo 5). Quello che e' scritto sta nella busta.
  // Una aperta per conto: lo dice l'indice; il doppione si conserva senza conto.
  nuovoAiuto({ pratica, login, scritto, problema, ora = now() }) {
    const busta = (pr) => cifra(JSON.stringify(scritto), _dove('ingresso_aiuti', 'segreto', pr));
    const ins = db.prepare('INSERT INTO ingresso_aiuti (pratica, login, segreto, problema, stato, doppione_di, creata) VALUES (?,?,?,?,?,?,?)');
    try { ins.run(pratica, _l(login), busta(pratica), problema, 'aperta', '', ora); return 'aperta'; }
    catch (e) {
      if (!/UNIQUE/.test(String(e?.message)) || !login) throw e;
      const aperta = db.prepare('SELECT pratica FROM ingresso_aiuti WHERE login=? AND stato=\'aperta\'').get(_l(login))?.pratica || '';
      ins.run(pratica, '', busta(pratica), problema, 'doppione', aperta, ora);
      return 'doppione';
    }
  },
  aiutoQuanti(da) { return db.prepare('SELECT COUNT(*) c FROM ingresso_aiuti WHERE creata >= ?').get(da).c; },
  _aiuto(r) {
    if (!r) return null;
    let scritto = {};
    try { scritto = JSON.parse(decifra(r.segreto, _dove('ingresso_aiuti', 'segreto', r.pratica)) || '{}'); } catch { scritto = {}; }
    const { segreto, impronta, ...resto } = r;
    return { ...resto, scritto };
  },
  aiuto(id) { return this._aiuto(db.prepare('SELECT * FROM ingresso_aiuti WHERE id=?').get(Number(id) || 0)); },
  aiutoPerPratica(pratica) { return this._aiuto(db.prepare('SELECT * FROM ingresso_aiuti WHERE pratica=?').get(String(pratica || ''))); },
  aiuti(quanti = 100) { return db.prepare('SELECT * FROM ingresso_aiuti ORDER BY (stato=\'aperta\') DESC, creata DESC LIMIT ?').all(quanti).map((r) => this._aiuto(r)); },
  // Decidere una volta sola: lo dice il WHERE stato='aperta'.
  sblocca(id, { chi, nota, persi = '', impronta, scade, ora = now() }) {
    return db.prepare(`UPDATE ingresso_aiuti SET stato='sbloccata', decisa=?, chi=?, nota=?, persi=?, impronta=?, scade=?
      WHERE id=? AND stato='aperta' AND login<>''`).run(ora, chi, nota, persi, impronta, scade, Number(id) || 0).changes === 1;
  },
  rifiuta(id, { chi, nota = '', risposta = '', ora = now() }) {
    return db.prepare(`UPDATE ingresso_aiuti SET stato='rifiutata', decisa=?, chi=?, nota=?, risposta=? WHERE id=? AND stato IN ('aperta','doppione')`)
      .run(ora, chi, nota, risposta, Number(id) || 0).changes === 1;
  },
  // Il link vale una volta, per 24 ore: lo dice l'UPDATE. Torna il conto, o ''.
  usaLink(impronta, ora = now()) {
    if (!impronta) return '';
    const r = db.prepare('SELECT id, login FROM ingresso_aiuti WHERE impronta=? AND stato=\'sbloccata\'').get(impronta);
    if (!r) return '';
    const ok = db.prepare('UPDATE ingresso_aiuti SET usato=? WHERE id=? AND usato=0 AND scade > ?').run(ora, r.id, ora).changes === 1;
    return ok ? r.login : '';
  },
  // Cercare un conto da quello che ha scritto chi chiede: solo se ne esce uno.
  contoDiNome(nome) {
    const n = String(nome || '').trim().toLowerCase();
    if (!n) return '';
    const p = n.replace(/^@/, '').replace(/[^a-z0-9_.]/g, '');
    for (const l of [p, 'kick.' + p, 'yt.' + p, 'dc.' + p]) if (p && db.prepare('SELECT 1 FROM streamers WHERE login=?').get(l)) return l;
    const r = db.prepare('SELECT login FROM streamers WHERE lower(display)=? LIMIT 2').all(n);
    return r.length === 1 ? r[0].login : '';
  },

  // LE ISCRIZIONI con la mail, prima della conferma. La mail e il calco della
  // password stanno nella busta; il codice per confermarla sta in ingresso_codici
  // come tutti gli altri (login «iscr.<id>», che non e' la forma di nessun canale).
  nuovaIscrizione({ id, mail, impronta, parola = '', lingua = 'it', scade, ora = now() }) {
    db.prepare('INSERT INTO ingresso_iscrizioni (id, segreto, impronta, segreto_parola, lingua, scade, creata) VALUES (?,?,?,?,?,?,?)')
      .run(id, cifra(String(mail), _dove('ingresso_iscrizioni', 'segreto', id)), impronta,
        parola ? cifra(String(parola), _dove('ingresso_iscrizioni', 'segreto_parola', id)) : '', lingua, scade, ora);
  },
  iscrizione(id, ora = now()) {
    const r = id ? db.prepare('SELECT * FROM ingresso_iscrizioni WHERE id=? AND scade > ?').get(String(id), ora) : null;
    if (!r) return null;
    return { ...r, mail: decifra(r.segreto, _dove('ingresso_iscrizioni', 'segreto', r.id)),
      parola: r.segreto_parola ? decifra(r.segreto_parola, _dove('ingresso_iscrizioni', 'segreto_parola', r.id)) : '' };
  },
  // La conferma consuma l'iscrizione: una volta sola, lo dice il DELETE.
  chiudiIscrizione(id) { return db.prepare('DELETE FROM ingresso_iscrizioni WHERE id=?').run(String(id)).changes === 1; },

  apriSessione({ sid, login, motore, sistema, rete, via, prova = 0, provaTs = 0, ora = now(), scade }) {
    db.prepare(`INSERT INTO ingresso_sessioni (sid, login, motore, sistema, rete, via, prova, prova_ts, creata, vista, scade)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)`).run(sid, _l(login), motore, sistema, rete, String(via || '').slice(0, 20), prova ? 1 : 0, provaTs, ora, ora, scade);
  },
  sessione(sid) { return sid ? db.prepare('SELECT * FROM ingresso_sessioni WHERE sid=?').get(String(sid)) || null : null; },
  // vale solo se c'e', e' aperta e non e' scaduta: la domanda si fa nello schema
  sessioneViva(sid, ora = now()) {
    return sid ? db.prepare('SELECT * FROM ingresso_sessioni WHERE sid=? AND chiusa=0 AND scade > ?').get(String(sid), ora) || null : null;
  },
  vista(sid, rete, ora = now()) { db.prepare('UPDATE ingresso_sessioni SET rete=?, vista=? WHERE sid=? AND chiusa=0').run(rete, ora, String(sid)); },
  provata(sid, ts = now()) { return db.prepare('UPDATE ingresso_sessioni SET prova=1, prova_ts=MAX(prova_ts, ?) WHERE sid=? AND chiusa=0').run(ts, String(sid)).changes === 1; },
  // Chiusa, la riga perde famiglia e rete: resta solo di chi, quando e perche'.
  chiudi(sid, motivo, ora = now()) {
    return db.prepare(`UPDATE ingresso_sessioni SET chiusa=?, motivo=?, motore='', sistema='', rete='' WHERE sid=? AND chiusa=0`)
      .run(ora, String(motivo || ''), String(sid)).changes === 1;
  },
  chiudiAltre(login, tranne, motivo, ora = now()) {
    return db.prepare(`UPDATE ingresso_sessioni SET chiusa=?, motivo=?, motore='', sistema='', rete='' WHERE login=? AND sid<>? AND chiusa=0`)
      .run(ora, String(motivo || ''), _l(login), String(tranne || '')).changes;
  },
  aperte(login, ora = now()) {
    return db.prepare('SELECT sid, motore, sistema, rete, via, creata, vista, scade FROM ingresso_sessioni WHERE login=? AND chiusa=0 AND scade > ? AND prova=1 ORDER BY vista DESC')
      .all(_l(login), ora);
  },

  persona(login) {
    return db.prepare('SELECT * FROM ingresso_persone WHERE login=?').get(_l(login)) || { login: _l(login), durata: 30, avviso_passkey: 0, proposta_mail: 0 };
  },
  aggiornaPersona(login, campi) {
    const p = { ...this.persona(login), ...campi };
    db.prepare(`INSERT INTO ingresso_persone (login, durata, avviso_passkey, proposta_mail) VALUES (?,?,?,?)
      ON CONFLICT(login) DO UPDATE SET durata=excluded.durata, avviso_passkey=excluded.avviso_passkey, proposta_mail=excluded.proposta_mail`)
      .run(_l(login), p.durata, p.avviso_passkey, p.proposta_mail);
    return p;
  },

  // I fattori che valgono (attivo=1). Il segreto esce solo da `segretoDi`.
  fattori(login) {
    return db.prepare('SELECT id, tipo, creato FROM ingresso_fattori WHERE login=? AND attivo=1').all(_l(login));
  },
  fattore(login, tipo, attivo = 1) {
    const r = db.prepare('SELECT * FROM ingresso_fattori WHERE login=? AND tipo=? AND attivo=?').get(_l(login), tipo, attivo ? 1 : 0);
    return r ? { ...r, segreto: decifra(r.segreto, _dove('ingresso_fattori', 'segreto', _rigaFattore(login, tipo))) } : null;
  },
  // Si comincia ad attivare: la riga «in prova» prende il posto di una vecchia in prova.
  prepara(login, tipo, segreto, impronta = '', ora = now()) {
    db.prepare('DELETE FROM ingresso_fattori WHERE login=? AND tipo=? AND attivo=0').run(_l(login), tipo);
    db.prepare('INSERT INTO ingresso_fattori (login, tipo, segreto, impronta, passo, attivo, creato) VALUES (?,?,?,?,0,0,?)')
      .run(_l(login), tipo, cifra(String(segreto), _dove('ingresso_fattori', 'segreto', _rigaFattore(login, tipo))), impronta, ora);
  },
  // La riga in prova diventa quella che vale (e quella di prima se ne va), tutto insieme.
  conferma: db.transaction((login, tipo, passo = 0) => {
    const l = _l(login);
    const r = db.prepare('SELECT id FROM ingresso_fattori WHERE login=? AND tipo=? AND attivo=0').get(l, tipo);
    if (!r) return false;
    db.prepare('DELETE FROM ingresso_fattori WHERE login=? AND tipo=? AND attivo=1').run(l, tipo);
    db.prepare('UPDATE ingresso_fattori SET attivo=1, passo=? WHERE id=?').run(passo, r.id);
    return true;
  }),
  // la stessa, ma una mail gia' di un altro non passa: lo dice l'indice, e non cambia niente
  confermaSeLibera(login, tipo, passo = 0) {
    try { return this.conferma(login, tipo, passo) ? 'ok' : 'no'; }
    catch (e) { if (/UNIQUE/.test(String(e?.message))) return 'presa'; throw e; }
  },
  // Il passo dell'app cresce soltanto: lo stesso codice non vale due volte.
  usaPasso(login, passo, attivo = 1) {
    return db.prepare('UPDATE ingresso_fattori SET passo=? WHERE login=? AND tipo=\'totp\' AND attivo=? AND passo < ?')
      .run(passo, _l(login), attivo ? 1 : 0, passo).changes === 1;
  },
  // Di chi e' questa mail (per entrare con la mail): una sola persona, lo dice l'indice.
  perMail(impronta) { return impronta ? db.prepare('SELECT login FROM ingresso_fattori WHERE tipo=\'mail\' AND attivo=1 AND impronta=?').get(impronta)?.login || '' : ''; },
  togliFattore(login, tipo) { return db.prepare('DELETE FROM ingresso_fattori WHERE login=? AND tipo=?').run(_l(login), tipo).changes; },

  // I codici: si conservano come impronta; uno nuovo per mail brucia quelli di prima.
  nuovoCodiceMail(login, scopo, impronta, scade, ora = now()) {
    const l = _l(login);
    db.prepare('UPDATE ingresso_codici SET usato=-1 WHERE login=? AND tipo=\'mail\' AND usato=0').run(l);
    db.prepare('INSERT INTO ingresso_codici (login, tipo, scopo, impronta, scade, creato) VALUES (?,\'mail\',?,?,?,?)').run(l, scopo, impronta, scade, ora);
  },
  codiciMailQuanti(login, da) {
    return db.prepare('SELECT COUNT(*) c FROM ingresso_codici WHERE login=? AND tipo=\'mail\' AND creato >= ?').get(_l(login), da).c;
  },
  // i candidati buoni ADESSO: il confronto lo fa chi chiama, a tempo costante
  candidati(login, tipo, scopo = null, ora = now()) {
    return db.prepare(`SELECT id, impronta, tentativi FROM ingresso_codici WHERE login=? AND tipo=? AND usato=0
      AND (scade=0 OR scade > ?) ${scopo === null ? '' : 'AND scopo=?'}`).all(...[_l(login), tipo, ora, ...(scopo === null ? [] : [scopo])]);
  },
  // Un codice vale una volta: lo dice l'UPDATE, non chi lo chiama.
  usaCodice(id, ora = now()) {
    return db.prepare('UPDATE ingresso_codici SET usato=? WHERE id=? AND usato=0 AND (scade=0 OR scade > ?)').run(ora, id, ora).changes === 1;
  },
  // Un tentativo sbagliato sul codice per mail: al quinto il codice e' bruciato.
  sbagliato(login, max = 5) {
    const l = _l(login);
    db.prepare('UPDATE ingresso_codici SET tentativi=tentativi+1 WHERE login=? AND tipo=\'mail\' AND usato=0').run(l);
    db.prepare('UPDATE ingresso_codici SET usato=-1 WHERE login=? AND tipo=\'mail\' AND usato=0 AND tentativi >= ?').run(l, max);
  },
  nuoveRiserve: db.transaction((login, impronte, ora = now()) => {
    const l = _l(login);
    db.prepare('DELETE FROM ingresso_codici WHERE login=? AND tipo=\'riserva\'').run(l);
    const ins = db.prepare('INSERT INTO ingresso_codici (login, tipo, impronta, scade, creato) VALUES (?,\'riserva\',?,0,?)');
    for (const i of impronte) ins.run(l, i, ora);
  }),
  riserveRimaste(login) { return db.prepare('SELECT COUNT(*) c FROM ingresso_codici WHERE login=? AND tipo=\'riserva\' AND usato=0').get(_l(login)).c; },

  annota(login, evento, { motore = '', sistema = '', rete = '', nota = '' } = {}, ora = now()) {
    db.prepare('INSERT INTO ingresso_registro (login, ts, evento, motore, sistema, rete, nota) VALUES (?,?,?,?,?,?,?)')
      .run(_l(login), ora, evento, motore, sistema, rete, String(nota || '').slice(0, 80));
  },
  registro(login, quanti = 30) {
    return db.prepare('SELECT ts, evento, motore, sistema, rete, nota FROM ingresso_registro WHERE login=? ORDER BY ts DESC, id DESC LIMIT ?').all(_l(login), quanti);
  },

  // Il primo avvio di questa versione: da li' i cookie senza `sid` valgono ancora 30 giorni.
  avvio(ora = now()) {
    const r = db.prepare('SELECT value FROM facts WHERE channel=\'__migrazioni__\' AND key=\'ingresso_avvio\'').get();
    if (r) return Number(r.value) || ora;
    db.prepare('INSERT OR IGNORE INTO facts (channel, key, value, ts) VALUES (\'__migrazioni__\', \'ingresso_avvio\', ?, ?)').run(String(ora), ora);
    return ora;
  },
};

// ---------------------------------------------------------------- citazioni (!cita)
// Le battute del canale. Come le citazioni per la forma, diverse per il verso:
// una citazione la si cerca, una battuta la si tira fuori — e non due volte di
// fila. Per questo qui c'e' `usata_ts`: si pesca fra quelle dette meno di
// recente invece che a caso, se no in una serata la stessa esce tre volte.
export const battute = {
  add(channel, testo, by = '', fonte = 'mano', schema = '') {
    const ch = String(channel).toLowerCase();
    const t = String(testo || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (t.length < 3) return null;
    const norm = (x) => x.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
    const testi = db.prepare('SELECT testo FROM battute WHERE channel=?').all(ch).map((r) => norm(r.testo));
    if (testi.includes(norm(t))) return null;          // gia' c'e': non si duplica
    const n = (db.prepare('SELECT MAX(n) m FROM battute WHERE channel=?').get(ch).m || 0) + 1;
    // Le fonti sono un ELENCO, non un si'/no. Prima qui c'era `fonte === 'ia' ? 'ia'
    // : 'mano'`: una fonte nuova sarebbe diventata 'mano' in silenzio, e le battute
    // del motore avrebbero detto di essere state scritte a mano.
    const FONTI = new Set(['mano', 'ia', 'motore', 'lei']);
    const f = FONTI.has(String(fonte)) ? String(fonte) : 'mano';
    db.prepare('INSERT INTO battute (channel, n, testo, added_by, fonte, schema, usata_ts, ts) VALUES (?,?,?,?,?,?,?,?)')
      .run(ch, n, t, String(by).toLowerCase(), f, String(schema || '').slice(0, 40), 0, now());
    return n;
  },
  // Come sta andando un MODO di costruire battute su questo canale: quante volte
  // le sue battute sono state dette e quante hanno fatto ridere davvero.
  perSchema(channel, schema) {
    const r = db.prepare(
      'SELECT COALESCE(SUM(dette),0) dette, COALESCE(SUM(risate),0) risate FROM battute WHERE channel=? AND schema=?',
    ).get(String(channel).toLowerCase(), String(schema || ''));
    return { dette: Number(r?.dette) || 0, risate: Number(r?.risate) || 0 };
  },
  get(channel, n) {
    return db.prepare('SELECT * FROM battute WHERE channel=? AND n=?').get(String(channel).toLowerCase(), Number(n) || 0) || null;
  },
  // Quale battuta esce. Due cose insieme, e nessuna delle due e' il caso:
  //
  //  · la meno detta di RECENTE, se no in una serata la stessa esce tre volte e
  //    sembra che il bot ne sappia una sola;
  //  · quella che ha fatto ridere DAVVERO. La presa sul pubblico non e'
  //    un'impressione: dopo averla detta si conta chi ride, e il conto resta.
  //
  // Una battuta mai provata parte con un credito (le si da' il beneficio del
  // dubbio, se no le nuove non uscirebbero mai e il serbatoio si fossilizza sulle
  // prime tre). Una che e' stata detta piu' volte e non ha fatto ridere nessuno
  // scende in fondo da sola, senza che nessuno debba toglierla.
  prossima(channel) {
    const ch = String(channel).toLowerCase();
    const tutte = db.prepare('SELECT * FROM battute WHERE channel=?').all(ch);
    if (!tutte.length) return null;
    const adesso = now();
    const voto = (b) => {
      const presa = (b.risate + 1) / (b.dette + 2);          // credito iniziale per le mai provate
      const riposo = Math.min(1, (adesso - b.usata_ts) / (6 * 3600_000));   // sei ore per tornare fresca
      return presa * (0.25 + 0.75 * riposo);
    };
    const scelta = tutte.map((b) => ({ b, v: voto(b) })).sort((x, y) => y.v - x.v)[0].b;
    return scelta;
  },
  // IL BOT L'HA DETTA. Il conto sta QUI e non dentro `prossima`, perche' `prossima`
  // e' solo una delle strade: quella del serbatoio. Le battute che il motore
  // costruisce sul momento non passano di li', e col conto dentro `prossima`
  // sarebbero rimaste «mai dette» per sempre — con le loro risate divise per zero,
  // cioe' con lo schema che le ha fatte che non imparava niente. Un evento solo,
  // un posto solo: chi dice una battuta chiama questa, da qualunque strada venga.
  segnaDetta(channel, n) {
    db.prepare('UPDATE battute SET usata_ts=?, dette=dette+1 WHERE channel=? AND n=?')
      .run(now(), String(channel).toLowerCase(), Number(n) || 0);
  },
  // La chat ha riso: si segna sulla battuta, non da qualche parte in generale.
  haFattoRidere(channel, n) {
    db.prepare('UPDATE battute SET risate=risate+1 WHERE channel=? AND n=?')
      .run(String(channel).toLowerCase(), Number(n) || 0);
  },
  list(channel) { return db.prepare('SELECT * FROM battute WHERE channel=? ORDER BY n').all(String(channel).toLowerCase()); },
  remove(channel, n) { db.prepare('DELETE FROM battute WHERE channel=? AND n=?').run(String(channel).toLowerCase(), Number(n) || 0); },
  count(channel) { return db.prepare('SELECT COUNT(*) c FROM battute WHERE channel=?').get(String(channel).toLowerCase()).c; },
};

export const quotes = {
  add(channel, text, by = '', meta = {}) {
    const ch = String(channel).toLowerCase();
    const n = (db.prepare('SELECT MAX(n) m FROM quotes WHERE channel=?').get(ch).m || 0) + 1;
    db.prepare('INSERT INTO quotes (channel, n, text, added_by, autore, data, ts) VALUES (?,?,?,?,?,?,?)')
      .run(ch, n, String(text).slice(0, 400), String(by).toLowerCase(),
           String(meta.autore || '').slice(0, 60), String(meta.data || '').slice(0, 20), now());
    return n;
  },
  get(channel, n) {
    return db.prepare('SELECT * FROM quotes WHERE channel=? AND n=?').get(String(channel).toLowerCase(), n) || null;
  },
  random(channel) {
    return db.prepare('SELECT * FROM quotes WHERE channel=? ORDER BY RANDOM() LIMIT 1').get(String(channel).toLowerCase()) || null;
  },
  list(channel) { return db.prepare('SELECT * FROM quotes WHERE channel=? ORDER BY n').all(String(channel).toLowerCase()); },
  remove(channel, n) { db.prepare('DELETE FROM quotes WHERE channel=? AND n=?').run(String(channel).toLowerCase(), n); },
  count(channel) { return db.prepare('SELECT COUNT(*) c FROM quotes WHERE channel=?').get(String(channel).toLowerCase()).c; },
  // import in blocco: salta i doppioni (confronto normalizzato) sia con l'esistente
  // sia dentro il lotto. Accetta stringhe OPPURE oggetti {testo, autore, data}
  // (per l'import x.la con nome utente e data). Ritorna { aggiunte, saltate }.
  addMany(channel, elementi, by = '') {
    const ch = String(channel).toLowerCase();
    const norm = (s) => String(s || '').toLowerCase().replace(/^[“"'«\s]+|[”"'»\s]+$/g, '').replace(/\s+/g, ' ').trim();
    const gia = new Set(this.list(ch).map((q) => norm(q.text)));
    const visti = new Set();
    let aggiunte = 0, saltate = 0;
    for (const raw of (Array.isArray(elementi) ? elementi : [])) {
      const o = (raw && typeof raw === 'object') ? raw : { testo: raw };
      const t = String(o.testo || o.text || '').replace(/^[“"'«\s]+|[”"'»\s]+$/g, '').trim().slice(0, 400);
      const k = norm(t);
      if (!k) { continue; }
      if (gia.has(k) || visti.has(k)) { saltate++; continue; }
      visti.add(k);
      this.add(ch, t, by, { autore: o.autore, data: o.data });
      aggiunte++;
    }
    return { aggiunte, saltate };
  },
};

// ---------------------------------------------------------------- l'emote dell'arena
// La scelta fatta in chat con !emote vale fra una partita e l'altra. L'url si
// tiene solo se viene da una delle due CDN che il bot sa leggere (Twitch e
// 7TV): finisce in un <img> dell'overlay, e un indirizzo qualunque sarebbe un
// modo di far caricare roba altrui in diretta.
export const EMOTE_URL_OK = /^https:\/\/(?:static-cdn\.jtvnw\.net\/emoticons\/v2\/[A-Za-z0-9_]{1,64}\/default\/dark\/2\.0|cdn\.7tv\.app\/emote\/[A-Za-z0-9]{20,32}\/2x\.webp)$/;
export const arenaEmote = {
  get(channel, user) {
    const r = db.prepare('SELECT nome, url FROM arena_emote WHERE channel=? AND user=?')
      .get(String(channel || '').toLowerCase(), String(user || '').toLowerCase());
    return r && EMOTE_URL_OK.test(r.url) ? { nome: r.nome, url: r.url } : null;
  },
  scegli(channel, user, emote) {
    const nome = String(emote?.nome || '').slice(0, 60);
    const url = String(emote?.url || '');
    if (!nome || !EMOTE_URL_OK.test(url)) return false;
    db.prepare(`INSERT INTO arena_emote (channel, user, nome, url, ts) VALUES (?,?,?,?,?)
      ON CONFLICT(channel, user) DO UPDATE SET nome=excluded.nome, url=excluded.url, ts=excluded.ts`)
      .run(String(channel || '').toLowerCase(), String(user || '').toLowerCase(), nome, url, now());
    return true;
  },
};

// ---------------------------------------------------------------- moderatori (gestori delegati)
// Un moderatore è una persona che lo streamer autorizza a gestire il suo bot
// dalla dashboard. Si invita con un link (l'identità la conferma Twitch); ha
// pieno accesso di gestione TRANNE le azioni da proprietario (permessi, lista
// moderatori, disconnessione). Uno stesso moderatore può gestire più canali.
export const managers = {
  // Cosa puo' fare, area per area (features/permessi-mod.js). Vuoto = com'e' di serie.
  mettiPermessi(channel, id, permessi) {
    return db.prepare('UPDATE managers SET permessi=? WHERE channel=? AND id=?').run(JSON.stringify(permessi), String(channel).toLowerCase(), id).changes === 1;
  },
  invita(channel, login, { display = '', invitedBy = '', token, expires, role = 'moderatore' }) {
    const ch = String(channel).toLowerCase(), l = String(login).toLowerCase();
    db.prepare(`INSERT INTO managers (channel, login, display, role, status, invite_token, invite_expires, invited_by, created_at)
      VALUES (?,?,?,?,'invitato',?,?,?,?)
      ON CONFLICT(channel, login) DO UPDATE SET
        display=CASE WHEN excluded.display!='' THEN excluded.display ELSE managers.display END,
        role=excluded.role, invite_token=excluded.invite_token, invite_expires=excluded.invite_expires,
        invited_by=excluded.invited_by,
        status=CASE WHEN managers.status='attivo' THEN 'attivo' ELSE 'invitato' END`)
      .run(ch, l, display, role, token, expires, String(invitedBy).toLowerCase(), now());
    return this.get(ch, l);
  },
  get(channel, login) {
    return db.prepare('SELECT * FROM managers WHERE channel=? AND login=?')
      .get(String(channel).toLowerCase(), String(login).toLowerCase()) || null;
  },
  byId(channel, id) {
    return db.prepare('SELECT * FROM managers WHERE channel=? AND id=?').get(String(channel).toLowerCase(), id) || null;
  },
  // I moderatori del canale: chi c'è (attivo) e chi è stato chiamato (invitato).
  // Le richieste non stanno qui: sono domande, non moderatori, e mescolarle
  // all'elenco vorrebbe dire mostrare come staff qualcuno a cui non si è ancora
  // detto sì. Si leggono con `richiesteByChannel`.
  listByChannel(channel) {
    return db.prepare("SELECT * FROM managers WHERE channel=? AND status IN ('attivo','invitato') ORDER BY status DESC, created_at")
      .all(String(channel).toLowerCase());
  },
  // canali che questo login gestisce ATTIVAMENTE (per lo switcher / login mod)
  attiviByLogin(login) {
    return db.prepare("SELECT * FROM managers WHERE login=? AND status='attivo' ORDER BY last_seen DESC")
      .all(String(login).toLowerCase());
  },
  // Inviti a moderatore ANCORA PENDENTI (non accettati) e non scaduti per un
  // login: servono per abbinare un moderatore appena fa login con Twitch, anche
  // senza usare il link d'invito.
  pendentiByLogin(login) {
    return db.prepare("SELECT * FROM managers WHERE login=? AND status='invitato' AND (invite_expires=0 OR invite_expires>?)")
      .all(String(login).toLowerCase(), now());
  },
  byInvite(token) {
    if (!token) return null;
    return db.prepare('SELECT * FROM managers WHERE invite_token=?').get(String(token)) || null;
  },
  attiva(channel, login, display = '') {
    db.prepare(`UPDATE managers SET status='attivo', invite_token='', invite_expires=0,
      display=CASE WHEN ?!='' THEN ? ELSE display END, last_seen=? WHERE channel=? AND login=?`)
      .run(display, display, now(), String(channel).toLowerCase(), String(login).toLowerCase());
    return this.get(channel, login);
  },
  touch(channel, login) {
    db.prepare('UPDATE managers SET last_seen=? WHERE channel=? AND login=?')
      .run(now(), String(channel).toLowerCase(), String(login).toLowerCase());
  },
  remove(channel, id) { db.prepare('DELETE FROM managers WHERE channel=? AND id=?').run(String(channel).toLowerCase(), id); },

  // --- la porta che si apre dall'altro lato: le richieste ------------------
  //
  // Un moderatore può chiedere lui l'accesso, invece di aspettare il link. La
  // richiesta NON è un moderatore: non dà accesso, non compare nei contesti (che
  // guardano solo `attivo`) e non occupa un posto del piano. È una domanda.
  //
  // `verificata` dice se la piattaforma ha confermato che quella persona modera
  // davvero quel canale. È un fatto, non una speranza: dove non si può chiedere,
  // resta 0 e lo streamer decide guardando il nome.

  // I posti del piano: attivi e invitati. Una richiesta in attesa non occupa
  // niente — se contasse, tre sconosciuti potrebbero riempire il piano di uno
  // streamer senza che lui abbia detto sì a nessuno.
  contaPosti(channel) { return this.listByChannel(channel).length; },

  // Quanto si aspetta prima di poter richiedere un canale che ha già detto no.
  ATTESA_DOPO_RIFIUTO: 30 * 86400000,

  // Si può chiedere? Ritorna il motivo per cui NON si può, oppure ''.
  perchePuoiNo(channel, login, ora = now()) {
    const m = this.get(channel, login);
    if (!m) return '';
    if (m.status === 'attivo') return 'gestisci già questo canale';
    if (m.status === 'invitato') return 'hai già un invito per questo canale: aprilo dal link che ti ha mandato';
    if (m.status === 'richiesto') return 'la tua richiesta è già in attesa';
    if (m.status === 'rifiutato') {
      const quando = m.deciso_at + this.ATTESA_DOPO_RIFIUTO;
      if (ora < quando) return 'questo canale ha già risposto di no: puoi richiedere più avanti';
    }
    return '';
  },

  // La riga di chi è già dentro (attivo) o già chiamato (invitato) NON viene
  // toccata: una richiesta non può retrocedere un accesso che c'è già. Sta nella
  // scrittura e non in un controllo prima, perché un controllo lo si può
  // dimenticare in una strada nuova — questo no.
  chiedi(channel, login, { display = '', nota = '', verificata = false } = {}) {
    const ch = String(channel).toLowerCase(), l = String(login).toLowerCase();
    db.prepare(`INSERT INTO managers (channel, login, display, role, status, invite_token, invite_expires, invited_by, created_at, chiesto_at, nota, verificata)
      VALUES (?,?,?,'moderatore','richiesto','',0,'',?,?,?,?)
      ON CONFLICT(channel, login) DO UPDATE SET
        display=CASE WHEN excluded.display!='' THEN excluded.display ELSE managers.display END,
        status='richiesto', chiesto_at=excluded.chiesto_at, deciso_at=0,
        nota=excluded.nota, verificata=excluded.verificata
        WHERE managers.status NOT IN ('attivo','invitato')`)
      .run(ch, l, display, now(), now(), String(nota).slice(0, 300), verificata ? 1 : 0);
    return this.get(ch, l);
  },

  richiesteByChannel(channel) {
    return db.prepare("SELECT * FROM managers WHERE channel=? AND status='richiesto' ORDER BY chiesto_at")
      .all(String(channel).toLowerCase());
  },

  // Le richieste di una persona, in qualunque stato siano finite: chi ha chiesto
  // deve poter vedere anche il no, altrimenti aspetta per sempre una risposta
  // che è già arrivata.
  richiesteByLogin(login) {
    return db.prepare("SELECT * FROM managers WHERE login=? AND status IN ('richiesto','rifiutato') ORDER BY chiesto_at DESC")
      .all(String(login).toLowerCase());
  },

  contaRichiesteDi(login) {
    return db.prepare("SELECT COUNT(*) n FROM managers WHERE login=? AND status='richiesto'")
      .get(String(login).toLowerCase()).n;
  },

  rifiuta(channel, id) {
    db.prepare("UPDATE managers SET status='rifiutato', deciso_at=?, invite_token='', invite_expires=0 WHERE channel=? AND id=? AND status='richiesto'")
      .run(now(), String(channel).toLowerCase(), id);
    return this.byId(channel, id);
  },

  // Ritirare la propria richiesta: sparisce e basta. Chi ritira non ha ricevuto
  // un no, quindi non deve aspettare trenta giorni per riprovare.
  ritira(channel, login) {
    db.prepare("DELETE FROM managers WHERE channel=? AND login=? AND status='richiesto'")
      .run(String(channel).toLowerCase(), String(login).toLowerCase());
  },
};

// ---------------------------------------------------------------- notifiche Telegram
// Config per canale del bot Telegram PROPRIO dello streamer (token + gruppo).
// Il token è un segreto: non esce MAI verso il browser (vedi /api/me).
// Config notifiche Discord (webhook) per canale. Vive dentro streamers.settings
// (chiave `discord`), così non serve una tabella dedicata. Campi:
//   { webhook, messaggio, nome_bot, avatar, attivo, ultima_live }
export const dcConf = {
  get(channel) {
    const s = streamers.get(channel);
    return (s && s.settings && s.settings.discord) ? s.settings.discord : null;
  },
  set(channel, campi = {}) {
    const c = String(channel).toLowerCase();
    const s = streamers.get(c);
    // `canale` e' la strada nuova: il bot sta gia' nel server, quindi l'avviso
    // lo scrive lui li' dentro. `webhook` resta per chi ce l'ha gia' — toglierlo
    // vorrebbe dire spegnere gli avvisi a chi li aveva, per un miglioramento.
    const cur = (s && s.settings && s.settings.discord) || { webhook: '', canale: '', messaggio: '', nome_bot: '', avatar: '', attivo: 0, ultima_live: '' };
    const v = {
      webhook: campi.webhook !== undefined ? String(campi.webhook) : cur.webhook,
      canale: campi.canale !== undefined ? String(campi.canale || '').replace(/[^0-9]/g, '') : (cur.canale || ''),
      messaggio: campi.messaggio !== undefined ? String(campi.messaggio) : cur.messaggio,
      nome_bot: campi.nomeBot !== undefined ? String(campi.nomeBot) : cur.nome_bot,
      avatar: campi.avatar !== undefined ? String(campi.avatar) : cur.avatar,
      attivo: campi.attivo !== undefined ? (campi.attivo ? 1 : 0) : cur.attivo,
      ultima_live: campi.ultimaLive !== undefined ? String(campi.ultimaLive) : (cur.ultima_live || ''),
      migrato: campi.migrato !== undefined ? String(campi.migrato) : (cur.migrato || ''),
    };
    const settings = (s && s.settings) || {};
    streamers.setSettings(c, { ...settings, discord: v });
    return v;
  },
  setUltimaLive(channel, streamId) { this.set(channel, { ultimaLive: String(streamId || '') }); },
};

// ---------------------------------------------------------------- Discord: i ruoli
// Il gestore dei privilegi ha una tabella sua e non `settings` per una ragione
// sola: dentro c'e' un TOKEN, e i segreti stanno nella busta (src/segreti.js).
// Il token non esce mai verso il browser (vedi la porta, non manda mai `token`).
export const dcRuoli = {
  get(channel) {
    const c = String(channel).toLowerCase();
    const r = db.prepare('SELECT * FROM discord_ruoli WHERE channel=?').get(c) || null;
    if (!r) return null;
    const v = apriSegreti('discord_ruoli', c, r, ['token']);
    return { ...v, regole: safeJson(v.regole) || [], ultimo_esito: safeJson(v.ultimo_esito) || {}, preset: safeJson(v.preset) || null, frasi: safeJson(v.frasi) || {} };
  },
  set(channel, campi = {}) {
    const c = String(channel).toLowerCase();
    const cur = this.get(c) || { token: '', guild: '', guild_nome: '', bot_nome: '', attivo: 0, regole: [], ultimo_giro: 0, ultimo_esito: {}, preset: null, frasi: {} };
    const v = {
      token: cifra(campi.token !== undefined ? String(campi.token) : String(cur.token || ''), _dove('discord_ruoli', 'token', c)),
      guild: campi.guild !== undefined ? String(campi.guild).replace(/[^0-9]/g, '').slice(0, 24) : cur.guild,
      guild_nome: campi.guildNome !== undefined ? String(campi.guildNome).slice(0, 120) : cur.guild_nome,
      bot_nome: campi.botNome !== undefined ? String(campi.botNome).slice(0, 120) : cur.bot_nome,
      attivo: campi.attivo !== undefined ? (campi.attivo ? 1 : 0) : (cur.attivo ? 1 : 0),
      regole: JSON.stringify(campi.regole !== undefined ? (campi.regole || []) : (cur.regole || [])),
      ultimo_giro: campi.ultimoGiro !== undefined ? msIntero(campi.ultimoGiro) : msIntero(cur.ultimo_giro),
      ultimo_esito: JSON.stringify(campi.ultimoEsito !== undefined ? (campi.ultimoEsito || {}) : (cur.ultimo_esito || {})),
      preset: campi.preset !== undefined ? (campi.preset ? JSON.stringify(campi.preset) : '') : (cur.preset ? JSON.stringify(cur.preset) : ''),
      frasi: campi.frasi !== undefined ? JSON.stringify(campi.frasi || {}) : JSON.stringify(cur.frasi || {}),
    };
    db.prepare(`INSERT INTO discord_ruoli (channel, token, guild, guild_nome, bot_nome, attivo, regole, ultimo_giro, ultimo_esito, preset, frasi, ts)
      VALUES (@channel, @token, @guild, @guild_nome, @bot_nome, @attivo, @regole, @ultimo_giro, @ultimo_esito, @preset, @frasi, @ts)
      ON CONFLICT(channel) DO UPDATE SET token=excluded.token, guild=excluded.guild, guild_nome=excluded.guild_nome,
        bot_nome=excluded.bot_nome, attivo=excluded.attivo, regole=excluded.regole,
        ultimo_giro=excluded.ultimo_giro, ultimo_esito=excluded.ultimo_esito, preset=excluded.preset,
        frasi=excluded.frasi, ts=excluded.ts`)
      .run({ channel: c, ...v, ts: now() });
    return this.get(c);
  },
  // I canali su cui il giro dei ruoli ha qualcosa da fare: acceso, e con un
  // server. IL TOKEN QUI NON SI GUARDA, ed e' il punto: col bot della casa la
  // riga non ne ha uno suo — parla quello della piattaforma — e un filtro
  // «token non vuoto» lasciava fuori proprio loro, cioe' quasi tutti. Il giro
  // non partiva mai, e dal pannello sembrava che i ruoli non funzionassero.
  // Quale token usare lo decide `tokenDi`, in un posto solo; se non ce n'e'
  // nessuno, e' il giro stesso a fermarsi.
  attivi() {
    return db.prepare("SELECT channel FROM discord_ruoli WHERE attivo=1 AND guild<>''").all().map((r) => r.channel);
  },
  // I canali che hanno un server, e basta. Serve a chi ha un interruttore suo
  // (gli appuntamenti sul calendario): l'interruttore dei ruoli non c'entra, e
  // legarli insieme vorrebbe dire che spegnendo i ruoli si spegne il calendario.
  conServer() {
    return db.prepare("SELECT channel FROM discord_ruoli WHERE guild<>''").all().map((r) => r.channel);
  },
  esito(channel, esito) { this.set(channel, { ultimoGiro: now(), ultimoEsito: esito || {} }); },
  scorda(channel) {
    const c = String(channel).toLowerCase();
    db.prepare('DELETE FROM discord_ruoli WHERE channel=?').run(c);
    db.prepare('DELETE FROM discord_link WHERE channel=?').run(c);
  },
};

// CHI HA DETTO «QUESTO ACCOUNT DISCORD SONO IO», e per QUALE canale.
//
// Il consenso e' per canale apposta: collegarsi al server di uno streamer non
// vuol dire farsi riconoscere da tutti gli altri. Chi si scollega sparisce da
// qui, e da quel momento il giro non lo tocca piu' — ne' per dare ne' per
// togliere: i ruoli che ha restano suoi.
export const dcLink = {
  metti(channel, { login, userId = '', dcId, dcNome = '' } = {}) {
    const c = String(channel).toLowerCase(), l = String(login || '').toLowerCase();
    const d = String(dcId || '');
    if (!c || !l || !d) return null;
    db.prepare(`INSERT INTO discord_link (channel, login, user_id, dc_id, dc_nome, ts) VALUES (?,?,?,?,?,?)
      ON CONFLICT(channel, login) DO UPDATE SET user_id=excluded.user_id, dc_id=excluded.dc_id, dc_nome=excluded.dc_nome, ts=excluded.ts`)
      .run(c, l, String(userId || ''), d, String(dcNome || '').slice(0, 64), now());
    return this.prendi(c, l);
  },
  prendi(channel, login) {
    return db.prepare('SELECT * FROM discord_link WHERE channel=? AND login=?')
      .get(String(channel).toLowerCase(), String(login || '').toLowerCase()) || null;
  },
  perDc(channel, dcId) {
    return db.prepare('SELECT * FROM discord_link WHERE channel=? AND dc_id=?')
      .get(String(channel).toLowerCase(), String(dcId || '')) || null;
  },
  lista(channel, limite = 500) {
    return db.prepare('SELECT * FROM discord_link WHERE channel=? ORDER BY ts ASC LIMIT ?')
      .all(String(channel).toLowerCase(), Math.max(1, Math.min(2000, limite | 0)));
  },
  quanti(channel) {
    return db.prepare('SELECT COUNT(*) n FROM discord_link WHERE channel=?').get(String(channel).toLowerCase())?.n || 0;
  },
  togli(channel, login) {
    db.prepare('DELETE FROM discord_link WHERE channel=? AND login=?')
      .run(String(channel).toLowerCase(), String(login || '').toLowerCase());
  },
};

// CHI STA PER COLLEGARSI. Un codice vive dieci minuti, vale per un canale solo
// e muore appena viene usato. Sta nel database e non in memoria per lo stesso
// motivo del cancello di Telegram: un riavvio non deve lasciare una persona a
// meta' strada con un codice che non vale piu' niente e nessuno che glielo dica.
export const dcAttesa = {
  metti({ codice, channel, dcId, dcNome = '', scad = 0 }) {
    db.prepare(`INSERT INTO discord_attesa (codice, channel, dc_id, dc_nome, scad) VALUES (?,?,?,?,?)
      ON CONFLICT(codice) DO UPDATE SET channel=excluded.channel, dc_id=excluded.dc_id, dc_nome=excluded.dc_nome, scad=excluded.scad`)
      .run(String(codice), String(channel).toLowerCase(), String(dcId), String(dcNome || '').slice(0, 64), msIntero(scad));
  },
  prendi(codice) { return db.prepare('SELECT * FROM discord_attesa WHERE codice=?').get(String(codice || '')) || null; },
  consuma(codice) { db.prepare('DELETE FROM discord_attesa WHERE codice=?').run(String(codice || '')); },
  scordaDi(channel, dcId) {
    db.prepare('DELETE FROM discord_attesa WHERE channel=? AND dc_id=?').run(String(channel).toLowerCase(), String(dcId || ''));
  },
  pulisci(ora = now()) { db.prepare('DELETE FROM discord_attesa WHERE scad<=?').run(msIntero(ora)); },
};

// L'impronta corta di un indirizzo, per usarla come chiave del posto. Non e'
// un segreto da proteggere: e' solo un modo perche' lo stesso webhook messo due
// volte resti UN posto, e due diversi restino due.
const _improntaCorta = (t) => {
  let h = 2166136261;
  for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
  return (h >>> 0).toString(36);
};

const _csv = (x) => (Array.isArray(x) ? x : String(x || '').split(','))
  .map((v) => String(v || '').trim().toLowerCase()).filter(Boolean);
const _inCsv = (campo, valore) => {
  const l = _csv(campo);
  return !l.length || l.includes(String(valore || '').toLowerCase());
};

// DOVE mandare le notifiche: piu gruppi/canali, ognuno con il suo topic e i suoi
// filtri (quali eventi, quali streamer). Vuoto = nessun filtro, cioe tutto.
export const tgDest = {
  lista(channel) {
    return db.prepare('SELECT * FROM telegram_dest WHERE channel=? ORDER BY id').all(String(channel).toLowerCase());
  },
  get(channel, id) {
    return db.prepare('SELECT * FROM telegram_dest WHERE channel=? AND id=?').get(String(channel).toLowerCase(), Number(id) || 0) || null;
  },
  // le destinazioni a cui questo evento, per questo streamer, deve arrivare
  perEvento(channel, evento, streamerLogin) {
    return this.lista(channel).filter((d) => d.attivo
      && _inCsv(d.eventi, evento)
      && _inCsv(d.streamer, streamerLogin || channel));
  },
  aggiungi({ channel, chatId, titolo = '', tipo = 'group', threadId = '', threadNome = '', eventi = '', streamer = '', pin = 0, attivo = 1 }) {
    const ch = String(channel).toLowerCase();
    const info = db.prepare(`INSERT INTO telegram_dest (channel, chat_id, titolo, tipo, thread_id, thread_nome, eventi, streamer, pin, attivo, ts)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(channel, chat_id, thread_id) DO UPDATE SET titolo=excluded.titolo, tipo=excluded.tipo,
        thread_nome=excluded.thread_nome, attivo=excluded.attivo, ts=excluded.ts`)
      .run(ch, String(chatId), String(titolo).slice(0, 120), String(tipo), String(threadId || ''), String(threadNome || '').slice(0, 80),
        _csv(eventi).join(','), _csv(streamer).join(','), pin ? 1 : 0, attivo ? 1 : 0, Date.now());
    return info.lastInsertRowid
      || (db.prepare('SELECT id FROM telegram_dest WHERE channel=? AND chat_id=? AND thread_id=?')
        .get(ch, String(chatId), String(threadId || ''))?.id || 0);
  },
  aggiorna(channel, id, campi = {}) {
    const d = this.get(channel, id);
    if (!d) return null;
    const v = {
      titolo: campi.titolo !== undefined ? String(campi.titolo).slice(0, 120) : d.titolo,
      thread_id: campi.threadId !== undefined ? String(campi.threadId || '') : d.thread_id,
      thread_nome: campi.threadNome !== undefined ? String(campi.threadNome || '').slice(0, 80) : d.thread_nome,
      eventi: campi.eventi !== undefined ? _csv(campi.eventi).join(',') : d.eventi,
      streamer: campi.streamer !== undefined ? _csv(campi.streamer).join(',') : d.streamer,
      pin: campi.pin !== undefined ? (campi.pin ? 1 : 0) : d.pin,
      attivo: campi.attivo !== undefined ? (campi.attivo ? 1 : 0) : d.attivo,
    };
    db.prepare(`UPDATE telegram_dest SET titolo=@titolo, thread_id=@thread_id, thread_nome=@thread_nome,
      eventi=@eventi, streamer=@streamer, pin=@pin, attivo=@attivo, ts=@ts WHERE id=@id`)
      .run({ ...v, id: d.id, ts: Date.now() });
    return this.get(channel, id);
  },
  rimuovi(channel, id) {
    return db.prepare('DELETE FROM telegram_dest WHERE channel=? AND id=?')
      .run(String(channel).toLowerCase(), Number(id) || 0).changes > 0;
  },
  setMsgId(id, msgId) {
    db.prepare('UPDATE telegram_dest SET msg_id=? WHERE id=?').run(String(msgId || ''), Number(id) || 0);
  },
  // Migrazione dal modello a UNA destinazione: il gruppo collegato diventa la
  // prima destinazione UNA volta, quando arriva, e solo se non c'e' gia' un
  // altro posto. `migrato_chat` ricorda quale gruppo e' gia' stato guardato:
  // senza, chi toglie tutte le destinazioni se lo ritroverebbe alla lettura
  // dopo, perche' «nessuna destinazione» e «mai migrato» sembrerebbero la
  // stessa cosa. Un gruppo nuovo si guarda di nuovo. Gira a ogni lettura.
  migra(channel, conf) {
    const ch = String(channel).toLowerCase();
    const chat = String(conf?.chat_id || '');
    if (!chat) return;
    const gia = db.prepare('SELECT migrato_chat FROM telegram WHERE channel=?').get(ch)?.migrato_chat || '';
    if (gia === chat) return;
    const n = db.prepare('SELECT COUNT(*) c FROM telegram_dest WHERE channel=?').get(ch)?.c || 0;
    if (n === 0) this.aggiungi({ channel: ch, chatId: chat, titolo: conf.chat_titolo || '', tipo: 'group', pin: conf.pin_live ? 1 : 0 });
    db.prepare('UPDATE telegram SET migrato_chat=? WHERE channel=?').run(chat, ch);
  },
};

// E la stessa cosa per Discord. La gemella sta QUI, attaccata alla sorella, e
// non nel quartiere di Discord: un avviso e' il prodotto di CHI va in diretta
// per DOVE deve arrivare, e quel prodotto non cambia forma a seconda del
// trasporto. Due modelli vorrebbero dire due matrici nel pannello e due posti
// dove ricordarsi le stesse regole — cioe' uno dove dimenticarsele.
export const dcDest = {
  lista(channel) {
    return db.prepare('SELECT * FROM discord_dest WHERE channel=? ORDER BY id').all(String(channel).toLowerCase());
  },
  get(channel, id) {
    return db.prepare('SELECT * FROM discord_dest WHERE channel=? AND id=?')
      .get(String(channel).toLowerCase(), Number(id) || 0) || null;
  },
  perEvento(channel, evento, streamerLogin) {
    return this.lista(channel).filter((d) => d.attivo
      && _inCsv(d.eventi, evento)
      && _inCsv(d.streamer, streamerLogin || channel));
  },
  // Un posto e' un canale del server OPPURE un webhook: chi aveva la strada
  // vecchia non deve rifare niente, e non ha senso tenergli un binario a parte.
  // La chiave resta `canale`, e per un webhook e' la sua impronta: due webhook
  // diversi sono due posti diversi, lo stesso due volte e' lo stesso posto.
  aggiungi({ channel, canale, canaleNome = '', webhook = '', eventi = '', streamer = '', messaggio = '', ruolo = '', chiudi = 0, attivo = 1 }) {
    const ch = String(channel).toLowerCase();
    const wh = String(webhook || '').trim();
    const cn = wh ? 'w' + _improntaCorta(wh) : String(canale || '').replace(/[^0-9]/g, '');
    if (!ch || !cn) return 0;
    const info = db.prepare(`INSERT INTO discord_dest (channel, canale, canale_nome, webhook, eventi, streamer, messaggio, ruolo, chiudi, attivo, ts)
      VALUES (?,?,?,?,?,?,?,?,?,?,?)
      ON CONFLICT(channel, canale) DO UPDATE SET canale_nome=excluded.canale_nome, webhook=excluded.webhook, attivo=excluded.attivo, ts=excluded.ts`)
      .run(ch, cn, String(canaleNome || '').slice(0, 120), wh.slice(0, 300), _csv(eventi).join(','), _csv(streamer).join(','),
        String(messaggio || '').slice(0, 1800), String(ruolo || '').replace(/[^0-9]/g, ''),
        chiudi ? 1 : 0, attivo ? 1 : 0, Date.now());
    return info.lastInsertRowid
      || (db.prepare('SELECT id FROM discord_dest WHERE channel=? AND canale=?').get(ch, cn)?.id || 0);
  },
  aggiorna(channel, id, campi = {}) {
    const d = this.get(channel, id);
    if (!d) return null;
    const v = {
      canale_nome: campi.canaleNome !== undefined ? String(campi.canaleNome).slice(0, 120) : d.canale_nome,
      eventi: campi.eventi !== undefined ? _csv(campi.eventi).join(',') : d.eventi,
      streamer: campi.streamer !== undefined ? _csv(campi.streamer).join(',') : d.streamer,
      messaggio: campi.messaggio !== undefined ? String(campi.messaggio).slice(0, 1800) : d.messaggio,
      ruolo: campi.ruolo !== undefined ? String(campi.ruolo || '').replace(/[^0-9]/g, '') : d.ruolo,
      chiudi: campi.chiudi !== undefined ? (campi.chiudi ? 1 : 0) : d.chiudi,
      attivo: campi.attivo !== undefined ? (campi.attivo ? 1 : 0) : d.attivo,
    };
    db.prepare(`UPDATE discord_dest SET canale_nome=@canale_nome, eventi=@eventi, streamer=@streamer,
      messaggio=@messaggio, ruolo=@ruolo, chiudi=@chiudi, attivo=@attivo, ts=@ts WHERE id=@id`)
      .run({ ...v, id: d.id, ts: Date.now() });
    return this.get(channel, id);
  },
  rimuovi(channel, id) {
    return db.prepare('DELETE FROM discord_dest WHERE channel=? AND id=?')
      .run(String(channel).toLowerCase(), Number(id) || 0).changes > 0;
  },
  setMsgId(id, msgId) {
    db.prepare('UPDATE discord_dest SET msg_id=? WHERE id=?').run(String(msgId || ''), Number(id) || 0);
  },
  // Chi aveva gia' l'avviso acceso se lo ritrova come destinazione numero uno,
  // senza rifare niente — sia che avesse un canale, sia che avesse un webhook.
  // Il webhook era la strada vecchia e continua a funzionare: toglierlo
  // vorrebbe dire spegnere gli avvisi a qualcuno in cambio di un miglioramento
  // che non ha chiesto. Come per Telegram, una volta per posto: `migrato`
  // ricorda quale canale o webhook e' gia' stato guardato (del webhook solo
  // l'impronta, che il segreto resti in un posto solo), cosi' chi toglie
  // tutte le destinazioni non se le ritrova. Gira a ogni lettura.
  migra(channel, conf) {
    const ch = String(channel).toLowerCase();
    if (!conf?.canale && !conf?.webhook) return;
    const posto = conf.canale ? 'c:' + conf.canale : 'w:' + _improntaCorta(conf.webhook);
    if (conf.migrato === posto) return;
    const n = db.prepare('SELECT COUNT(*) c FROM discord_dest WHERE channel=?').get(ch)?.c || 0;
    dcConf.set(ch, { migrato: posto });
    if (n > 0) return;
    this.aggiungi({
      channel: ch,
      canale: conf.canale || '',
      webhook: conf.canale ? '' : (conf.webhook || ''),
      canaleNome: conf.canale ? '' : 'webhook',
      messaggio: conf.messaggio || '',
      attivo: conf.attivo ? 1 : 0,
    });
  },
};

// Gli avvisi mandati su Discord, per destinazione E per streamer: senza questo,
// la diretta di un amico che finisce cancellerebbe l'avviso della mia.
export const dcMsg = {
  segna(channel, destId, streamer, msgId) {
    db.prepare(`INSERT INTO discord_msg (channel, dest_id, streamer, msg_id, ts) VALUES (?,?,?,?,?)
      ON CONFLICT(channel, dest_id, streamer) DO UPDATE SET msg_id=excluded.msg_id, ts=excluded.ts`)
      .run(String(channel).toLowerCase(), Number(destId) || 0, String(streamer).toLowerCase(), String(msgId || ''), Date.now());
  },
  perStreamer(channel, streamer) {
    return db.prepare('SELECT * FROM discord_msg WHERE channel=? AND streamer=? AND msg_id<>\'\'')
      .all(String(channel).toLowerCase(), String(streamer).toLowerCase());
  },
  pulisci(channel, streamer) {
    db.prepare('DELETE FROM discord_msg WHERE channel=? AND streamer=?')
      .run(String(channel).toLowerCase(), String(streamer).toLowerCase());
  },
};

// I RECAPITI: un avviso in un posto, con lo stato (docs/DISCORD-AVVISI.md).
// La chiave e' la regola: lo stesso avviso, nello stesso posto, una volta sola,
// anche dopo un riavvio. Chi decide quando ritentare e cosa e' un errore che
// non passa e' features/recapiti.js; qui si scrive e si legge e basta.
const _rec = (r) => (r ? { ...r, dati: (() => { try { return JSON.parse(r.dati || '{}'); } catch { return {}; } })() } : null);
export const recapiti = {
  // Torna il recapito nuovo, oppure null se c'era gia' (e allora non si manda).
  nuovo({ channel, trasporto, destId, streamer, piattaforma, diretta, dati = {}, ora = now() }) {
    const info = db.prepare(`INSERT OR IGNORE INTO avvisi_recapiti (channel, trasporto, dest_id, streamer, piattaforma, diretta, dati, prossimo, ts)
      VALUES (?,?,?,?,?,?,?,?,?)`)
      .run(String(channel).toLowerCase(), String(trasporto), Number(destId) || 0, String(streamer).toLowerCase(),
        String(piattaforma), String(diretta), JSON.stringify(dati || {}), msIntero(ora), msIntero(ora));
    return info.changes ? _rec(db.prepare('SELECT * FROM avvisi_recapiti WHERE id=?').get(info.lastInsertRowid)) : null;
  },
  get(id) { return _rec(db.prepare('SELECT * FROM avvisi_recapiti WHERE id=?').get(Number(id) || 0)); },
  mandato(id, { msgId = '', corpo = '', ora = now() } = {}) {
    db.prepare("UPDATE avvisi_recapiti SET stato='mandato', msg_id=?, corpo=?, errore='', aggiornato=? WHERE id=?")
      .run(String(msgId || ''), String(corpo || ''), msIntero(ora), Number(id) || 0);
  },
  riprova(id, { prossimo, errore = '' }) {
    db.prepare("UPDATE avvisi_recapiti SET stato='attesa', tentativi=tentativi+1, prossimo=?, errore=? WHERE id=?")
      .run(msIntero(prossimo), String(errore).slice(0, 200), Number(id) || 0);
  },
  perso(id, errore = '') {
    db.prepare("UPDATE avvisi_recapiti SET stato='perso', errore=? WHERE id=?").run(String(errore).slice(0, 200), Number(id) || 0);
  },
  chiuso(id) { db.prepare("UPDATE avvisi_recapiti SET stato='chiuso' WHERE id=?").run(Number(id) || 0); },
  aggiornato(id, { dati, ora = now() }) {
    db.prepare('UPDATE avvisi_recapiti SET dati=?, aggiornato=? WHERE id=?').run(JSON.stringify(dati || {}), msIntero(ora), Number(id) || 0);
  },
  dovuti(trasporto, ora = now()) {
    return db.prepare("SELECT * FROM avvisi_recapiti WHERE trasporto=? AND stato='attesa' AND prossimo<=? ORDER BY id LIMIT 200")
      .all(String(trasporto), msIntero(ora)).map(_rec);
  },
  daAggiornare(trasporto, primaDi) {
    return db.prepare("SELECT * FROM avvisi_recapiti WHERE trasporto=? AND stato='mandato' AND msg_id<>'' AND aggiornato<? ORDER BY id LIMIT 200")
      .all(String(trasporto), msIntero(primaDi)).map(_rec);
  },
  // Gli avvisi ancora aperti di una diretta: mandati o in attesa.
  aperti(channel, trasporto, streamer, piattaforma) {
    return db.prepare("SELECT * FROM avvisi_recapiti WHERE channel=? AND trasporto=? AND streamer=? AND piattaforma=? AND stato IN ('attesa','mandato')")
      .all(String(channel).toLowerCase(), String(trasporto), String(streamer).toLowerCase(), String(piattaforma)).map(_rec);
  },
  pulisci(primaDi) { return db.prepare('DELETE FROM avvisi_recapiti WHERE ts<?').run(msIntero(primaDi)).changes; },
  // gli ultimi recapiti del canale, per il pannello (dove e' arrivato un avviso, dove no)
  recenti(channel, limite = 40) {
    return db.prepare('SELECT * FROM avvisi_recapiti WHERE channel=? ORDER BY id DESC LIMIT ?')
      .all(String(channel).toLowerCase(), Math.max(1, Math.min(200, Math.trunc(limite) || 40))).map(_rec);
  },
};

// Chat e topic che il bot ha visto passare. Serve quando il webhook e acceso:
// in quel caso getUpdates e vietato da Telegram, ma ogni messaggio arriva
// comunque a noi — quindi i posti li impariamo da li, senza spegnere niente.
export const tgVisti = {
  segna({ channel, chatId, threadId = '', titolo = '', tipo = 'group', threadNome = '' }) {
    if (!channel || !chatId) return;
    const ch = String(channel).toLowerCase();
    const tid = String(threadId || '');
    const prec = db.prepare('SELECT thread_nome FROM telegram_visto WHERE channel=? AND chat_id=? AND thread_id=?')
      .get(ch, String(chatId), tid);
    db.prepare(`INSERT INTO telegram_visto (channel, chat_id, thread_id, titolo, tipo, thread_nome, ts)
      VALUES (?,?,?,?,?,?,?)
      ON CONFLICT(channel, chat_id, thread_id) DO UPDATE SET titolo=excluded.titolo, tipo=excluded.tipo,
        thread_nome=excluded.thread_nome, ts=excluded.ts`)
      .run(ch, String(chatId), tid, String(titolo || '').slice(0, 120), String(tipo || 'group'),
        String(threadNome || prec?.thread_nome || (tid ? 'topic ' + tid : '')).slice(0, 80), Date.now());
  },
  lista(channel) {
    return db.prepare('SELECT * FROM telegram_visto WHERE channel=? ORDER BY ts DESC LIMIT 60')
      .all(String(channel).toLowerCase());
  },
  pulisci(channel) {
    db.prepare('DELETE FROM telegram_visto WHERE channel=?').run(String(channel).toLowerCase());
  },
};

// I feed da cui accorgersi dei post nuovi. Una PRESA generica: qualunque cosa
// sappia produrre un RSS, un Atom o un JSON Feed diventa una sorgente.
export const feedFonti = {
  lista(channel) {
    return db.prepare('SELECT * FROM feed_fonte WHERE channel=? ORDER BY id').all(String(channel).toLowerCase());
  },
  get(channel, id) {
    return db.prepare('SELECT * FROM feed_fonte WHERE channel=? AND id=?')
      .get(String(channel).toLowerCase(), Number(id) || 0) || null;
  },
  attivi() {
    return db.prepare('SELECT * FROM feed_fonte WHERE attivo=1').all();
  },
  aggiungi({ channel, nome = '', evento = 'ig', url, messaggio = '' }) {
    const info = db.prepare('INSERT INTO feed_fonte (channel, nome, evento, url, messaggio, attivo, ts) VALUES (?,?,?,?,?,1,?)')
      .run(String(channel).toLowerCase(), String(nome || '').slice(0, 60), String(evento || 'ig'),
        String(url).slice(0, 500), String(messaggio || '').slice(0, 600), Date.now());
    return info.lastInsertRowid;
  },
  aggiorna(channel, id, campi = {}) {
    const f = this.get(channel, id);
    if (!f) return null;
    db.prepare('UPDATE feed_fonte SET nome=?, evento=?, messaggio=?, attivo=?, ts=? WHERE id=?')
      .run(campi.nome !== undefined ? String(campi.nome).slice(0, 60) : f.nome,
        campi.evento !== undefined ? String(campi.evento) : f.evento,
        campi.messaggio !== undefined ? String(campi.messaggio).slice(0, 600) : f.messaggio,
        campi.attivo !== undefined ? (campi.attivo ? 1 : 0) : f.attivo,
        Date.now(), f.id);
    return this.get(channel, id);
  },
  rimuovi(channel, id) {
    return db.prepare('DELETE FROM feed_fonte WHERE channel=? AND id=?')
      .run(String(channel).toLowerCase(), Number(id) || 0).changes > 0;
  },
  // esito di un controllo: cosa abbiamo visto e, se e andata male, perche
  segnaEsito(id, { ultimoId, titolo = '', url = '', errore = '' } = {}) {
    const f = db.prepare('SELECT * FROM feed_fonte WHERE id=?').get(Number(id) || 0);
    if (!f) return;
    db.prepare('UPDATE feed_fonte SET ultimo_id=?, ultimo_titolo=?, ultimo_url=?, visto_ts=?, errore=? WHERE id=?')
      .run(ultimoId !== undefined ? String(ultimoId || '') : f.ultimo_id,
        titolo ? String(titolo).slice(0, 200) : f.ultimo_titolo,
        url ? String(url).slice(0, 400) : f.ultimo_url,
        Date.now(), String(errore || '').slice(0, 200), f.id);
  },
};

// Gli avvisi live gia mandati, per destinazione E per streamer: senza questo,
// la diretta di un amico che finisce cancellerebbe l'avviso della mia.
export const tgMsg = {
  segna(channel, destId, streamer, msgId) {
    db.prepare(`INSERT INTO telegram_msg (channel, dest_id, streamer, msg_id, ts) VALUES (?,?,?,?,?)
      ON CONFLICT(channel, dest_id, streamer) DO UPDATE SET msg_id=excluded.msg_id, ts=excluded.ts`)
      .run(String(channel).toLowerCase(), Number(destId) || 0, String(streamer).toLowerCase(), String(msgId || ''), Date.now());
  },
  perStreamer(channel, streamer) {
    return db.prepare('SELECT * FROM telegram_msg WHERE channel=? AND streamer=? AND msg_id<>\'\'')
      .all(String(channel).toLowerCase(), String(streamer).toLowerCase());
  },
  pulisci(channel, streamer) {
    db.prepare('DELETE FROM telegram_msg WHERE channel=? AND streamer=?')
      .run(String(channel).toLowerCase(), String(streamer).toLowerCase());
  },
};

// LE PREFERENZE DEGLI AVVISI che non appartengono a nessun trasporto.
//
// «Segui le dirette della community» stava dentro la configurazione di Telegram,
// e li' dentro voleva dire una cosa sola: chi non aveva un bot Telegram non
// poteva accenderla. Chi ha solo Discord non ha nemmeno la riga — quindi per lui
// la levetta non esisteva proprio, ed e' esattamente la persona a cui serve.
//
// La migrazione si fa LEGGENDO: finche' nessuno salva qui, vale la vecchia
// levetta di Telegram. Nessun dato si sposta, e chi l'aveva accesa la ritrova accesa.
//
// La levetta e' PER TRASPORTO, non una sola per tutti: accenderla su Discord non
// deve far partire gli annunci anche nel gruppo Telegram. Le due sezioni si
// guardano la stessa lista ma decidono da sole chi far entrare.
export const TRASPORTI = ['telegram', 'discord'];

//
// `risalto` e' «la tua diretta in primo piano» (features/rilievo.js), anche lei
// per trasporto e accesa di serie: chi non l'ha mai toccata la trova accesa,
// perche' e' quello che uno si aspetta da un gruppo che e' suo.
export const LEVETTE_AVVISI = ['community', 'risalto'];

//
// IL CASSETTO E' SUO: `settings.avvisiConf`. Prima stava in `settings.avvisi`,
// lo stesso cassetto dove i piccoli avvisi su cosa manca (features/cosa-manca.js)
// tengono le risposte, e ognuno dei due, salvando, buttava via l'altro: un
// «non mostrare piu'» spegneva gli annunci della community su Discord, e una
// levetta della community faceva tornare gli avvisi gia' chiusi. Il trasloco si
// fa una volta all'avvio (separaLevetteAvvisiUnaTantum); la lettura del posto
// vecchio resta solo come rete, se il trasloco non fosse riuscito.
const _levetteDi = (settings) => {
  if (settings?.avvisiConf && typeof settings.avvisiConf === 'object') return settings.avvisiConf;
  const vecchio = settings?.avvisi?.community;
  return vecchio && typeof vecchio === 'object' ? { community: vecchio } : null;
};

export const avvisiConf = {
  get(channel) {
    const c = String(channel).toLowerCase();
    const a = _levetteDi(streamers.get(c)?.settings);
    const vecchia = !!tgConf.get(c)?.community_live;
    const di = (k) => (a && a[k] && typeof a[k] === 'object' ? a[k] : null);
    const com = di('community');
    const ris = di('risalto');
    return {
      community: {
        // finche' nessuno salva qui, per Telegram vale la vecchia levetta
        telegram: com && com.telegram !== undefined ? !!com.telegram : vecchia,
        discord: com && com.discord !== undefined ? !!com.discord : false,
      },
      risalto: {
        telegram: ris && ris.telegram !== undefined ? !!ris.telegram : true,
        discord: ris && ris.discord !== undefined ? !!ris.discord : true,
      },
    };
  },
  // Ogni levetta e' l'oggetto per trasporto: si passa solo quello che cambia,
  // e quello che non si passa resta com'era. Si salva tutto, ogni volta: una
  // levetta che si scrive da sola cancellerebbe le altre.
  set(channel, campi = {}) {
    const c = String(channel).toLowerCase();
    const cur = this.get(c);
    const settings = streamers.get(c)?.settings || {};
    const v = {};
    for (const k of LEVETTE_AVVISI) {
      const nuovi = campi[k] || {};
      v[k] = {};
      for (const t of TRASPORTI) v[k][t] = (nuovi[t] !== undefined ? !!nuovi[t] : !!cur[k][t]) ? 1 : 0;
    }
    streamers.setSettings(c, { ...settings, avvisiConf: v });
    return this.get(c);
  },
  // qualcuno, da qualche parte, vuole le dirette della community?
  vuoleCommunity(channel) {
    const com = this.get(channel).community;
    return TRASPORTI.some((t) => com[t]);
  },
};

// IL TRASLOCO DELLE LEVETTE, una volta sola: da `settings.avvisi.community`
// a `settings.avvisiConf.community`, e in `settings.avvisi` restano solo le
// risposte ai piccoli avvisi. Chi ha gia' il cassetto nuovo non si tocca.
export function separaLevetteAvvisiUnaTantum() {
  const FLAG = 'levette_avvisi_separate_v1';
  try {
    if (db.prepare("SELECT 1 FROM facts WHERE channel='__migrazioni__' AND key=?").get(FLAG)) return 0;
    const righe = db.prepare('SELECT login, settings FROM streamers').all();
    const scrivi = db.prepare('UPDATE streamers SET settings=? WHERE login=?');
    let n = 0;
    db.transaction(() => {
      for (const r of righe) {
        const s = safeJson(r.settings) || {};
        const vecchio = s.avvisi && typeof s.avvisi === 'object' ? s.avvisi.community : undefined;
        if (vecchio === undefined) continue;
        const { community: _via, ...risposte } = s.avvisi;
        const nuovo = { ...s, avvisi: risposte };
        if (!(s.avvisiConf && typeof s.avvisiConf === 'object') && vecchio && typeof vecchio === 'object') nuovo.avvisiConf = { community: vecchio };
        scrivi.run(JSON.stringify(nuovo), r.login);
        n++;
      }
      db.prepare(`INSERT INTO facts (channel, key, value, ts) VALUES ('__migrazioni__', ?, ?, ?)
        ON CONFLICT(channel, key) DO UPDATE SET value=excluded.value, ts=excluded.ts`).run(FLAG, String(n), Date.now());
    })();
    if (n > 0) log.info(`levette degli avvisi separate dalle risposte ai piccoli avvisi: ${n} canali`);
    return n;
  } catch { return 0; /* best-effort: non blocca l'avvio */ }
}
separaLevetteAvvisiUnaTantum();

// ALTRI streamer di cui annunciare la diretta (oltre alla propria).
//
// La tabella si chiama ancora `telegram_amico` perche' i dati stanno li' dentro
// da sempre e spostarli non aggiungerebbe niente. Il NOME invece contava: questa
// lista non e' di Telegram, e' di chiunque annunci — Telegram, Discord, e quel
// che verra'. Chiamarla `tgAmici` faceva dire una bugia a ogni richiamo.
export const amici = {
  lista(channel) {
    return db.prepare('SELECT * FROM telegram_amico WHERE channel=? ORDER BY login').all(String(channel).toLowerCase());
  },
  attivi(channel) { return this.lista(channel).filter((a) => a.attivo); },
  aggiungi({ channel, login, display = '', messaggio = '' }) {
    const ch = String(channel).toLowerCase();
    const lg = String(login || '').trim().toLowerCase().replace(/^@/, '');
    if (!lg) return 0;
    db.prepare(`INSERT INTO telegram_amico (channel, login, display, messaggio, attivo, ts) VALUES (?,?,?,?,1,?)
      ON CONFLICT(channel, login) DO UPDATE SET display=excluded.display, messaggio=excluded.messaggio, ts=excluded.ts`)
      .run(ch, lg, String(display || lg).slice(0, 60), String(messaggio || '').slice(0, 600), Date.now());
    return db.prepare('SELECT id FROM telegram_amico WHERE channel=? AND login=?').get(ch, lg)?.id || 0;
  },
  aggiorna(channel, id, campi = {}) {
    const ch = String(channel).toLowerCase();
    const a = db.prepare('SELECT * FROM telegram_amico WHERE channel=? AND id=?').get(ch, Number(id) || 0);
    if (!a) return null;
    db.prepare('UPDATE telegram_amico SET messaggio=?, attivo=?, ts=? WHERE id=?')
      .run(campi.messaggio !== undefined ? String(campi.messaggio).slice(0, 600) : a.messaggio,
        campi.attivo !== undefined ? (campi.attivo ? 1 : 0) : a.attivo, Date.now(), a.id);
    return db.prepare('SELECT * FROM telegram_amico WHERE id=?').get(a.id);
  },
  rimuovi(channel, id) {
    return db.prepare('DELETE FROM telegram_amico WHERE channel=? AND id=?')
      .run(String(channel).toLowerCase(), Number(id) || 0).changes > 0;
  },
  setUltimaLive(channel, login, streamId) {
    db.prepare('UPDATE telegram_amico SET ultima_live=? WHERE channel=? AND login=?')
      .run(String(streamId || ''), String(channel).toLowerCase(), String(login).toLowerCase());
  },
  // tutti i canali che hanno almeno un amico attivo (per il giro di controllo)
  canaliConAmici() {
    return db.prepare('SELECT DISTINCT channel FROM telegram_amico WHERE attivo=1').all().map((r) => r.channel);
  },
  // Allinea la lista automatica ai membri della community: chi entra compare, chi
  // esce sparisce. Non tocca chi hai aggiunto a mano (fonte='mano'), e non
  // aggiunge mai te stesso. Idempotente: girarla mille volte non cambia nulla.
  sincronizzaCommunity(channel, membri) {
    const ch = String(channel).toLowerCase();
    const voluti = new Map();
    for (const m of (membri || [])) {
      const lg = String(m.login || '').toLowerCase();
      if (!lg || lg === ch) continue;
      voluti.set(lg, String(m.display || lg).slice(0, 60));
    }
    const ora = db.prepare("SELECT login FROM telegram_amico WHERE channel=? AND fonte='community'").all(ch).map((r) => r.login);
    for (const l of ora) if (!voluti.has(l)) db.prepare("DELETE FROM telegram_amico WHERE channel=? AND login=? AND fonte='community'").run(ch, l);
    for (const [lg, disp] of voluti) {
      db.prepare(`INSERT INTO telegram_amico (channel, login, display, messaggio, attivo, fonte, ts) VALUES (?,?,?,'',1,'community',?)
        ON CONFLICT(channel, login) DO UPDATE SET display=excluded.display`)
        .run(ch, lg, disp, Date.now());
    }
    return voluti.size;
  },
  // Da dove viene questo amico: l'ha aggiunto lui a mano, o e' entrato con la
  // community? Serve a ogni sezione per decidere se annunciarlo: la lista e'
  // una sola, ma «anche la community» lo si accende dove si vuole.
  fonteDi(channel, login) {
    return db.prepare('SELECT fonte FROM telegram_amico WHERE channel=? AND login=?')
      .get(String(channel).toLowerCase(), String(login || '').toLowerCase())?.fonte || '';
  },
  // Tutti gli streamer da guardare per questo canale: quelli a mano + la community
  // (se il canale l'ha accesa). La distinzione la porta la colonna `fonte`.
  daGuardare(channel) {
    return this.attivi(channel);
  },
};

// LA CARTA DELLA DIRETTA. Ha un posto suo e non una colonna dentro la riga di
// Telegram: la stessa immagine servirà a Discord e a chiunque altro annunci la
// diretta, e una grafica che vive dentro la configurazione di UN canale di
// annuncio è una grafica che il secondo canale dovrà copiarsi.
// La locandina è ACCESA finché nessuno dice il contrario. Non è una preferenza
// nascosta: è che una riga in questa tabella nasce solo quando qualcuno tocca la
// levetta o salva un disegno, e prima di allora «non ho deciso» e «no» sono due
// cose diverse. Trattarle uguali vorrebbe dire che la grafica esiste ma non la
// vede nessuno finché non la scopre nel pannello.
//
// Il valore sta scritto QUI e in nessun altro posto: il DEFAULT della colonna
// non viene mai letto, perché `set` passa sempre un valore esplicito.
export const ACCESA_SENZA_RISPOSTA = true;

export const carteLive = {
  get(channel) {
    const r = db.prepare('SELECT * FROM carte_live WHERE channel=?').get(String(channel).toLowerCase());
    if (!r) return { attiva: ACCESA_SENZA_RISPOSTA, dati: null, ts: 0, mai: true };
    let dati = null;
    try { dati = r.dati ? JSON.parse(r.dati) : null; } catch { dati = null; }
    return { attiva: !!r.attiva, dati, ts: r.ts, mai: false };
  },
  set(channel, { attiva, dati }) {
    const c = String(channel).toLowerCase();
    const cur = this.get(c);
    const a = attiva !== undefined ? (attiva ? 1 : 0) : (cur.attiva ? 1 : 0);
    const d = dati !== undefined ? JSON.stringify(dati || null) : (cur?.dati ? JSON.stringify(cur.dati) : '');
    db.prepare(`INSERT INTO carte_live (channel, attiva, dati, ts) VALUES (?,?,?,?)
      ON CONFLICT(channel) DO UPDATE SET attiva=excluded.attiva, dati=excluded.dati, ts=excluded.ts`)
      .run(c, a, d, now());
    return this.get(c);
  },
  cancella(channel) { db.prepare('DELETE FROM carte_live WHERE channel=?').run(String(channel).toLowerCase()); },
};

// L'anteprima del link, rifatta dallo streamer: una per pagina (link, dona,
// negozio). Niente riga = standard (la carta vestita col colore della pagina).
// Le pagine che hanno un'anteprima del link: le stesse di TEMI_PAGINA
// (carta-disegno.js), e un contratto lo controlla.
export const QUALI_CARTA_PAGINA = ['link', 'dona', 'negozio', 'telegram'];
export const cartePagina = {
  _quale: (q) => (QUALI_CARTA_PAGINA.includes(q) ? q : 'link'),
  get(channel, quale) {
    const r = db.prepare('SELECT * FROM carte_pagina WHERE channel=? AND quale=?').get(String(channel).toLowerCase(), this._quale(quale));
    if (!r) return null;
    let dati = null;
    try { dati = r.dati ? JSON.parse(r.dati) : null; } catch { dati = null; }
    return dati && Array.isArray(dati.elementi) && dati.elementi.length ? { dati, ts: r.ts } : null;
  },
  set(channel, quale, dati) {
    const c = String(channel).toLowerCase(), q = this._quale(quale);
    if (!dati) { db.prepare('DELETE FROM carte_pagina WHERE channel=? AND quale=?').run(c, q); return null; }
    db.prepare(`INSERT INTO carte_pagina (channel, quale, dati, ts) VALUES (?,?,?,?)
      ON CONFLICT(channel, quale) DO UPDATE SET dati=excluded.dati, ts=excluded.ts`).run(c, q, JSON.stringify(dati), now());
    return this.get(c, q);
  },
};

export const tgConf = {
  get(channel) {
    const c = String(channel).toLowerCase();
    const r = db.prepare('SELECT * FROM telegram WHERE channel=?').get(c) || null;
    return apriSegreti('telegram', c, r, ['token']);
  },
  set(channel, campi = {}) {
    const c = String(channel).toLowerCase();
    const cur = this.get(c) || { token: '', chat_id: '', chat_titolo: '', bot_username: '', attivo: 0, messaggio: '', ultima_live: '', pin_live: 1, msg_id: '', msg_id_tk: '' };
    const v = {
      token: cifra(campi.token !== undefined ? String(campi.token) : String(cur.token || ''), _dove('telegram', 'token', c)),
      chat_id: campi.chatId !== undefined ? String(campi.chatId) : cur.chat_id,
      community_live: campi.communityLive !== undefined ? (campi.communityLive ? 1 : 0) : (cur.community_live || 0),
      chat_titolo: campi.chatTitolo !== undefined ? String(campi.chatTitolo) : cur.chat_titolo,
      bot_username: campi.botUsername !== undefined ? String(campi.botUsername) : cur.bot_username,
      attivo: campi.attivo !== undefined ? (campi.attivo ? 1 : 0) : cur.attivo,
      messaggio: campi.messaggio !== undefined ? String(campi.messaggio) : cur.messaggio,
      ultima_live: campi.ultimaLive !== undefined ? String(campi.ultimaLive) : cur.ultima_live,
      pin_live: campi.pinLive !== undefined ? (campi.pinLive ? 1 : 0) : (cur.pin_live ?? 1),
      msg_id: campi.msgId !== undefined ? String(campi.msgId) : (cur.msg_id ?? ''),
      msg_id_tk: campi.msgIdTk !== undefined ? String(campi.msgIdTk) : (cur.msg_id_tk ?? ''),
    };
    db.prepare(`INSERT INTO telegram (channel, token, chat_id, chat_titolo, bot_username, attivo, messaggio, ultima_live, pin_live, msg_id, msg_id_tk, community_live, ts)
      VALUES (@channel, @token, @chat_id, @chat_titolo, @bot_username, @attivo, @messaggio, @ultima_live, @pin_live, @msg_id, @msg_id_tk, @community_live, @ts)
      ON CONFLICT(channel) DO UPDATE SET token=excluded.token, chat_id=excluded.chat_id, chat_titolo=excluded.chat_titolo, community_live=excluded.community_live,
        bot_username=excluded.bot_username, attivo=excluded.attivo, messaggio=excluded.messaggio,
        ultima_live=excluded.ultima_live, pin_live=excluded.pin_live, msg_id=excluded.msg_id, msg_id_tk=excluded.msg_id_tk, ts=excluded.ts`)
      .run({ channel: c, ...v, ts: now() });
    return this.get(c);
  },
  setUltimaLive(channel, streamId) {
    db.prepare('UPDATE telegram SET ultima_live=? WHERE channel=?').run(String(streamId || ''), String(channel).toLowerCase());
  },
  setYtUltimo(channel, videoId) {
    db.prepare('UPDATE telegram SET yt_ultimo=? WHERE channel=?').run(String(videoId || ''), String(channel).toLowerCase());
  },
  setIgUltimo(channel, postId) {
    db.prepare('UPDATE telegram SET ig_ultimo=? WHERE channel=?').run(String(postId || ''), String(channel).toLowerCase());
  },
  setTkUltimo(channel, postId) {
    db.prepare('UPDATE telegram SET tk_ultimo=? WHERE channel=?').run(String(postId || ''), String(channel).toLowerCase());
  },
  // salva (o azzera) il message_id dell'avviso live Twitch, per poterlo eliminare
  setMsgId(channel, msgId) {
    db.prepare('UPDATE telegram SET msg_id=? WHERE channel=?').run(String(msgId || ''), String(channel).toLowerCase());
  },
  // idem per l'avviso live TikTok (message_id separato: Twitch e TikTok possono
  // essere live insieme, quindi non devono sovrascriversi a vicenda)
  setMsgIdTk(channel, msgId) {
    db.prepare('UPDATE telegram SET msg_id_tk=? WHERE channel=?').run(String(msgId || ''), String(channel).toLowerCase());
  },
  // modalità interattiva (webhook): accende/spegne e memorizza il segreto del path
  // Il cancello del gruppo. Un setter suo: il salvataggio grande di qui sopra
  // riscrive ogni campo che tocca, e infilarci dentro anche questi vorrebbe dire
  // che ogni salvataggio di un'altra cosa passa di qui.
  setIngresso(channel, campi = {}) {
    const c = String(channel).toLowerCase();
    const cur = db.prepare('SELECT ingresso, ingresso_minuti, ingresso_scaduto, ingresso_testo, ingresso_tasto FROM telegram WHERE channel=?').get(c) || {};
    const v = {
      ingresso: campi.attivo !== undefined ? (campi.attivo ? 1 : 0) : (cur.ingresso || 0),
      minuti: campi.minuti !== undefined ? Math.max(1, Math.min(60, Math.round(Number(campi.minuti) || 5))) : (cur.ingresso_minuti || 5),
      scaduto: campi.scaduto !== undefined ? (campi.scaduto === 'muto' ? 'muto' : 'caccia') : (cur.ingresso_scaduto || 'caccia'),
      testo: campi.testo !== undefined ? String(campi.testo).slice(0, 400) : (cur.ingresso_testo || ''),
      tasto: campi.tasto !== undefined ? String(campi.tasto).slice(0, 64) : (cur.ingresso_tasto || ''),
    };
    db.prepare('UPDATE telegram SET ingresso=?, ingresso_minuti=?, ingresso_scaduto=?, ingresso_testo=?, ingresso_tasto=? WHERE channel=?')
      .run(v.ingresso, v.minuti, v.scaduto, v.testo, v.tasto, c);
    return this.get(c);
  },
  // Lo scudo all'ingresso: le impostazioni arrivano gia' normalizzate.
  setScudo(channel, scudo) {
    db.prepare('UPDATE telegram SET scudo=? WHERE channel=?').run(JSON.stringify(scudo || {}), String(channel).toLowerCase());
  },
  setInvito(channel, invito) {
    db.prepare('UPDATE telegram SET scudo_invito=? WHERE channel=?')
      .run(invito ? JSON.stringify({ chat: String(invito.chat || ''), url: String(invito.url || ''), richiesta: !!invito.richiesta }) : '', String(channel).toLowerCase());
  },
  setInterattivo(channel, attivo, secret) {
    db.prepare('UPDATE telegram SET interattivo=?, webhook_secret=? WHERE channel=?')
      .run(attivo ? 1 : 0, String(secret || ''), String(channel).toLowerCase());
  },
  // chat privata: risponde SOLO al proprietario ('me') o è spenta ('off'). Mai ad
  // altri (in privato il bot è accessibile solo da me). Default 'me'.
  setDmModo(channel, modo) {
    const m = modo === 'off' ? 'off' : 'me';
    db.prepare('UPDATE telegram SET dm_modo=? WHERE channel=?').run(m, String(channel).toLowerCase());
  },
  // lega (o slega, con id vuoto) l'account Telegram del proprietario per il "solo me"
  setOwnerTg(channel, tgId, nome) {
    db.prepare('UPDATE telegram SET owner_tg_id=?, owner_tg_nome=? WHERE channel=?')
      .run(String(tgId || ''), String(nome || '').slice(0, 60), String(channel).toLowerCase());
  },
  // trova il canale dal segreto del webhook (per instradare gli update in arrivo)
  getBySecret(secret) {
    const s = String(secret || '');
    if (!s) return null;
    const r = db.prepare('SELECT * FROM telegram WHERE webhook_secret=? AND interattivo=1').get(s) || null;
    return apriSegreti('telegram', r?.channel, r, ['token']);
  },
  // tutti i canali con la modalità interattiva accesa e un token: servono per
  // ri-registrare il webhook all'avvio (es. dopo un cambio di dominio/baseUrl).
  listInterattivi() {
    return db.prepare("SELECT * FROM telegram WHERE interattivo=1 AND token<>'' AND webhook_secret<>''").all()
      .map((r) => apriSegreti('telegram', r.channel, r, ['token']));
  },
  remove(channel) { db.prepare('DELETE FROM telegram WHERE channel=?').run(String(channel).toLowerCase()); },
};

// ---------------------------------------------------------------- compleanni
// Compleanni dei membri del gruppo Telegram (per gli auguri automatici).
export const compleanni = {
  set(channel, tgUserId, nome, giorno, mese) {
    db.prepare(`INSERT INTO compleanni (channel, tg_user_id, nome, giorno, mese, last_auguri, ts)
      VALUES (?,?,?,?,?,0,?)
      ON CONFLICT(channel, tg_user_id) DO UPDATE SET nome=excluded.nome, giorno=excluded.giorno, mese=excluded.mese`)
      .run(String(channel).toLowerCase(), String(tgUserId), String(nome || ''), giorno | 0, mese | 0, now());
    return this.get(channel, tgUserId);
  },
  get(channel, tgUserId) {
    return db.prepare('SELECT * FROM compleanni WHERE channel=? AND tg_user_id=?')
      .get(String(channel).toLowerCase(), String(tgUserId)) || null;
  },
  list(channel) {
    return db.prepare('SELECT * FROM compleanni WHERE channel=? ORDER BY mese, giorno')
      .all(String(channel).toLowerCase());
  },
  oggi(channel, giorno, mese) {
    return db.prepare('SELECT * FROM compleanni WHERE channel=? AND giorno=? AND mese=?')
      .all(String(channel).toLowerCase(), giorno | 0, mese | 0);
  },
  remove(channel, tgUserId) {
    db.prepare('DELETE FROM compleanni WHERE channel=? AND tg_user_id=?')
      .run(String(channel).toLowerCase(), String(tgUserId));
  },
  // Il gruppo e la chat hanno ognuno il suo segno: gli auguri in un posto non
  // spengono quelli nell'altro.
  markAuguri(channel, tgUserId, anno, dove = 'gruppo') {
    const colonna = dove === 'chat' ? 'last_auguri_chat' : 'last_auguri';
    db.prepare(`UPDATE compleanni SET ${colonna}=? WHERE channel=? AND tg_user_id=?`)
      .run(anno | 0, String(channel).toLowerCase(), String(tgUserId));
  },
};

// ---------------------------------------------------------------- membri Telegram
// Roster dei membri visti scrivere nel gruppo (Telegram non espone l'elenco
// completo: lo costruiamo dai messaggi + dagli amministratori su richiesta).
export const membri = {
  touch(channel, tgUserId, nome, username) {
    const id = String(tgUserId || '');
    if (!id) return;
    db.prepare(`INSERT INTO tg_membri (channel, tg_user_id, nome, username, ultimo)
      VALUES (?,?,?,?,?)
      ON CONFLICT(channel, tg_user_id) DO UPDATE SET
        nome=excluded.nome, username=excluded.username, ultimo=excluded.ultimo`)
      .run(String(channel).toLowerCase(), id, String(nome || ''), String(username || ''), now());
  },
  list(channel, limit = 200) {
    return db.prepare('SELECT * FROM tg_membri WHERE channel=? ORDER BY ultimo DESC LIMIT ?')
      .all(String(channel).toLowerCase(), limit | 0);
  },
};

// CHI E' IN ATTESA AL CANCELLO del gruppo Telegram.
//
// Sta nel database e non in memoria per una ragione sola: un riavvio non deve
// lasciare della gente muta per sempre. Chi e' entrato l'abbiamo silenziato noi,
// e il dovere di riaprirgli la bocca non puo' dipendere dal fatto che il
// processo sia rimasto acceso.
export const tgAttesa = {
  metti({ channel, chatId, userId, nome = '', msgId = '', scad = 0 }) {
    db.prepare(`INSERT INTO tg_attesa (channel, chat_id, tg_user_id, nome, msg_id, scad)
      VALUES (?,?,?,?,?,?)
      ON CONFLICT(channel, chat_id, tg_user_id) DO UPDATE SET
        nome=excluded.nome, msg_id=excluded.msg_id, scad=excluded.scad`)
      .run(String(channel).toLowerCase(), String(chatId), String(userId), String(nome || '').slice(0, 64), String(msgId || ''), Number(scad) || 0);
  },
  prendi(channel, chatId, userId) {
    return db.prepare('SELECT * FROM tg_attesa WHERE channel=? AND chat_id=? AND tg_user_id=?')
      .get(String(channel).toLowerCase(), String(chatId), String(userId)) || null;
  },
  // chi preme il tasto puo' averlo premuto in un gruppo qualsiasi fra i suoi: il
  // dato del tasto porta l'id della persona, il gruppo arriva dal messaggio.
  togli(channel, chatId, userId) {
    db.prepare('DELETE FROM tg_attesa WHERE channel=? AND chat_id=? AND tg_user_id=?')
      .run(String(channel).toLowerCase(), String(chatId), String(userId));
  },
  scaduti(ora = now(), limite = 50) {
    return db.prepare('SELECT * FROM tg_attesa WHERE scad>0 AND scad<=? ORDER BY scad LIMIT ?')
      .all(Number(ora) || now(), limite | 0);
  },
  quanti(channel) {
    return db.prepare('SELECT COUNT(*) n FROM tg_attesa WHERE channel=?').get(String(channel).toLowerCase())?.n || 0;
  },
};

// CHI HA CHIESTO DI ENTRARE e passa dalla pagina dello scudo (tg-scudo.js).
//
// Nel database e non in memoria: una richiesta va chiusa anche se il processo
// si riavvia nel mezzo, e nessuna deve restare appesa.
//
// Il cambio di stato e' UNO: `chiudi` passa da 'attesa' a un esito solo se la
// riga e' ancora in attesa (confronto e scrittura nella stessa istruzione).
// Due invii insieme, o un invio e la scadenza, non danno due esiti: il secondo
// trova la riga gia' chiusa e non fa niente.
const _tgs = (r) => (r ? { ...r } : null);
// Quante prove (immagini) al massimo per richiesta: lo stesso numero di
// tg-scudo.js (IMMAGINI), ripetuto qui perche' il database non importa le
// regole; una prova lo tiene allineato.
export const PROVE_SCUDO = 3;
export const tgScudo = {
  apri({ channel, chatId, userId, nome = '', titolo = '', lingua = '', queryId = '', scad = 0, ora = now(), via = '' }) {
    db.prepare(`INSERT INTO tg_scudo (channel, chat_id, tg_user_id, nome, titolo, lingua, query_id, stato, motivo, codice, tentativi, immagini, scad, ts, fine, via, invito)
      VALUES (?,?,?,?,?,?,?,'attesa','','',0,0,?,?,0,?,'')
      ON CONFLICT(channel, chat_id, tg_user_id) DO UPDATE SET nome=excluded.nome, titolo=excluded.titolo, lingua=excluded.lingua, query_id=excluded.query_id,
        stato='attesa', motivo='', codice='', tentativi=0, immagini=0, scad=excluded.scad, ts=excluded.ts, fine=0, via=excluded.via, invito=''`)
      .run(String(channel).toLowerCase(), String(chatId), String(userId), String(nome || '').slice(0, 64), String(titolo || '').slice(0, 128),
        String(lingua || '').slice(0, 2), String(queryId || ''), Number(scad) || 0, Number(ora) || now(), via === 'web' ? 'web' : '');
    return this.prendi(channel, chatId, userId);
  },
  // Una persona che e' gia' passata da una porta (la prova sulla porta, o il
  // link degli amministratori): la sua riga nasce chiusa, con com'e' andata.
  // Il cancello la legge per non farla passare due volte.
  finita({ channel, chatId, userId, nome = '', titolo = '', stato, motivo = '', ora = now() }) {
    db.prepare(`INSERT INTO tg_scudo (channel, chat_id, tg_user_id, nome, titolo, lingua, query_id, stato, motivo, codice, tentativi, immagini, scad, ts, fine, via, invito)
      VALUES (?,?,?,?,?,'','',?,?,'',0,0,0,?,?,'','')
      ON CONFLICT(channel, chat_id, tg_user_id) DO UPDATE SET nome=excluded.nome, titolo=excluded.titolo, query_id='',
        stato=excluded.stato, motivo=excluded.motivo, codice='', scad=0, ts=excluded.ts, fine=excluded.fine, via='', invito=''`)
      .run(String(channel).toLowerCase(), String(chatId), String(userId), String(nome || '').slice(0, 64), String(titolo || '').slice(0, 128),
        String(stato), String(motivo || '').slice(0, 40), Number(ora) || now(), Number(ora) || now());
    return this.prendi(channel, chatId, userId);
  },
  // La prova della porta che ha dato questo link, se c'e'.
  conInvito(channel, url) {
    if (!url) return null;
    return _tgs(db.prepare("SELECT * FROM tg_scudo WHERE channel=? AND invito=? AND via='web'").get(String(channel).toLowerCase(), String(url)));
  },
  // Il link personale di una prova della porta, e fino a quando vale.
  segnaInvito(channel, chatId, userId, url, scad) {
    return db.prepare("UPDATE tg_scudo SET invito=?, scad=? WHERE channel=? AND chat_id=? AND tg_user_id=? AND via='web' AND invito=''")
      .run(String(url), Number(scad) || 0, String(channel).toLowerCase(), String(chatId), String(userId)).changes === 1;
  },
  // Da uno stato chiuso a un altro, una volta sola (il link personale usato).
  passa(channel, chatId, userId, da, a, motivo = '') {
    return db.prepare('UPDATE tg_scudo SET stato=?, motivo=? WHERE channel=? AND chat_id=? AND tg_user_id=? AND stato=?')
      .run(String(a), String(motivo || '').slice(0, 40), String(channel).toLowerCase(), String(chatId), String(userId), String(da)).changes === 1;
  },
  prendi(channel, chatId, userId) {
    return _tgs(db.prepare('SELECT * FROM tg_scudo WHERE channel=? AND chat_id=? AND tg_user_id=?')
      .get(String(channel).toLowerCase(), String(chatId), String(userId)));
  },
  // una prova nuova: codice nuovo, tentativi da capo, un'immagine in piu'
  nuovaProva(channel, chatId, userId, codice) {
    return db.prepare(`UPDATE tg_scudo SET codice=?, tentativi=0, immagini=immagini+1
      WHERE channel=? AND chat_id=? AND tg_user_id=? AND stato='attesa' AND immagini<?`)
      .run(String(codice), String(channel).toLowerCase(), String(chatId), String(userId), PROVE_SCUDO).changes === 1;
  },
  // un tentativo sbagliato; `spento` toglie il codice (tentativi finiti su quell'immagine)
  sbagliato(channel, chatId, userId, tentativi, spento) {
    db.prepare(`UPDATE tg_scudo SET tentativi=?${spento ? ", codice=''" : ''}
      WHERE channel=? AND chat_id=? AND tg_user_id=? AND stato='attesa'`)
      .run(Number(tentativi) || 0, String(channel).toLowerCase(), String(chatId), String(userId));
  },
  chiudi(channel, chatId, userId, stato, motivo = '', ora = now()) {
    return db.prepare(`UPDATE tg_scudo SET stato=?, motivo=?, codice='', fine=?
      WHERE channel=? AND chat_id=? AND tg_user_id=? AND stato='attesa'`)
      .run(String(stato), String(motivo || '').slice(0, 40), Number(ora) || now(), String(channel).toLowerCase(), String(chatId), String(userId)).changes === 1;
  },
  // dopo la chiusura: com'e' andata davvero con Telegram (errore se non ha voluto)
  esito(channel, chatId, userId, stato, motivo = '') {
    db.prepare('UPDATE tg_scudo SET stato=?, motivo=? WHERE channel=? AND chat_id=? AND tg_user_id=?')
      .run(String(stato), String(motivo || '').slice(0, 40), String(channel).toLowerCase(), String(chatId), String(userId));
  },
  scaduti(ora = now(), limite = 50) {
    return db.prepare("SELECT * FROM tg_scudo WHERE stato='attesa' AND scad>0 AND scad<=? ORDER BY scad LIMIT ?")
      .all(Number(ora) || now(), limite | 0).map(_tgs);
  },
  // Le richieste da mostrare nel pannello. Una prova della porta lasciata a
  // meta' (aperta e mai finita, o scaduta) non e' una richiesta: nessuno ha
  // chiesto di entrare. Si vedono quelle che hanno detto qualcosa. Quelle che
  // aspettano te stanno in un elenco a parte (daDecidere), non due volte.
  recenti(channel, limite = 20) {
    return db.prepare(`SELECT channel, chat_id, tg_user_id, nome, stato, motivo, ts, fine, via FROM tg_scudo
      WHERE channel=? AND NOT (via='web' AND (stato='attesa' OR motivo='scaduta'))
        AND NOT (via='' AND stato='admin') ORDER BY ts DESC LIMIT ?`)
      .all(String(channel).toLowerCase(), limite | 0);
  },
  inAttesa(channel) {
    return db.prepare("SELECT COUNT(*) n FROM tg_scudo WHERE channel=? AND stato='attesa' AND via=''").get(String(channel).toLowerCase())?.n || 0;
  },
  // LE RICHIESTE CHE DECIDI TU (docs/TELEGRAM.md, «Decidi tu»): una persona
  // vera (via ''), con la sua richiesta in coda in Telegram, che aspetta un
  // si' o un no. Una prova della porta (via 'web') non e' una richiesta.
  daDecidere(channel, limite = 50) {
    return db.prepare(`SELECT chat_id, tg_user_id, nome, titolo, motivo, ts, fine FROM tg_scudo
      WHERE channel=? AND stato='admin' AND via='' ORDER BY fine DESC, ts DESC LIMIT ?`)
      .all(String(channel).toLowerCase(), limite | 0);
  },
  quanteDaDecidere(channel) {
    return db.prepare("SELECT COUNT(*) n FROM tg_scudo WHERE channel=? AND stato='admin' AND via=''").get(String(channel).toLowerCase())?.n || 0;
  },
  // Quante persone vere (via '') sono passate dalla porta da `dal`, per esito:
  // il riepilogo della carta «Gli altri scudi» nella sezione Scudo e attacchi.
  conti(channel, dal = now() - 7 * 86_400_000) {
    const righe = db.prepare("SELECT stato, COUNT(*) n FROM tg_scudo WHERE channel=? AND via='' AND ts>=? GROUP BY stato")
      .all(String(channel).toLowerCase(), msIntero(dal));
    return Object.fromEntries(righe.map((r) => [r.stato, r.n]));
  },
  // Il si' o il no, una volta sola: da 'admin' a un esito, nella stessa
  // istruzione. Pannello, messaggio in privato e un amministratore in
  // Telegram che arrivano insieme non danno due esiti.
  decidi(channel, chatId, userId, stato, motivo = '', ora = now()) {
    return db.prepare(`UPDATE tg_scudo SET stato=?, motivo=?, fine=?
      WHERE channel=? AND chat_id=? AND tg_user_id=? AND stato='admin' AND via=''`)
      .run(String(stato), String(motivo || '').slice(0, 40), Number(ora) || now(), String(channel).toLowerCase(), String(chatId), String(userId)).changes === 1;
  },
  // Telegram non ha voluto (rete, permessi): la decisione non c'e' stata, e la
  // richiesta torna da decidere com'era.
  riapri(channel, chatId, userId, daStato, motivo = '', fine = 0) {
    return db.prepare(`UPDATE tg_scudo SET stato='admin', motivo=?, fine=?
      WHERE channel=? AND chat_id=? AND tg_user_id=? AND stato=? AND via=''`)
      .run(String(motivo || '').slice(0, 40), Number(fine) || 0, String(channel).toLowerCase(), String(chatId), String(userId), String(daStato)).changes === 1;
  },
  segnaAvviso(channel, chatId, userId, avviso) {
    db.prepare("UPDATE tg_scudo SET avviso=? WHERE channel=? AND chat_id=? AND tg_user_id=? AND via=''")
      .run(String(avviso || ''), String(channel).toLowerCase(), String(chatId), String(userId));
  },
  // le richieste finite si tengono una settimana: abbastanza per vederle nel
  // pannello, non di piu'. Quelle che aspettano una decisione restano finche'
  // qualcuno decide, ma non per sempre: un mese.
  pota(prima, primaDaDecidere = prima - 23 * 86_400_000) {
    return db.prepare(`DELETE FROM tg_scudo WHERE stato<>'attesa' AND ts<?
      AND NOT (stato='admin' AND via='' AND ts>=?)`).run(Number(prima) || 0, Number(primaDaDecidere) || 0).changes;
  },
};

// LA LIBRERIA DELLE SCHERMATE. E' l'unica cosa in tutto il bot che uno streamer
// scrive e un altro legge, quindi qui c'e' una regola che altrove non serve: una
// riga non si aggiorna MAI. Chi migliora una scheda ne scrive una nuova che
// dichiara da quale viene, e la vecchia resta dov'e'. Non c'e' un UPDATE sulle
// firme perche' non deve esistere: se esistesse, un giorno qualcuno lo userebbe e
// romperebbe le dirette di chi quella scheda ce l'aveva gia' e gli funzionava.
export const mortiSchede = {
  pubblica({ id, radice = '', da = '', versione = 1, gioco, giocoNome = '', lingua = 'nessuna', firme = [], autore = '' }) {
    const rad = radice || id;
    db.prepare(`INSERT INTO morti_schede (id, radice, da, versione, gioco, gioco_nome, lingua, firme, autore, nato)
      VALUES (?,?,?,?,?,?,?,?,?,?)`)
      .run(String(id), String(rad), String(da || ''), Number(versione) || 1, String(gioco || ''),
        String(giocoNome || '').slice(0, 60), String(lingua || 'nessuna'), JSON.stringify(firme || []),
        String(autore || '').toLowerCase(), now());
    return this.prendi(id);
  },
  _riga(r) {
    if (!r) return null;
    let firme = [];
    try { firme = JSON.parse(r.firme); } catch { firme = []; }
    return { id: r.id, radice: r.radice, da: r.da, versione: r.versione, gioco: r.gioco,
      giocoNome: r.gioco_nome, lingua: r.lingua, firme: Array.isArray(firme) ? firme : [],
      autore: r.autore, nato: r.nato, presa: r.presa };
  },
  prendi(id) {
    return this._riga(db.prepare('SELECT * FROM morti_schede WHERE id=? AND tolta=0').get(String(id || '')));
  },
  // L'ultima versione di una cosa. Se l'ultima e' stata tolta, vale quella prima:
  // una scheda tolta non deve portarsi dietro anche le versioni buone.
  ultima(radice) {
    return this._riga(db.prepare('SELECT * FROM morti_schede WHERE radice=? AND tolta=0 ORDER BY versione DESC LIMIT 1')
      .get(String(radice || '')));
  },
  versioni(radice) {
    return db.prepare('SELECT * FROM morti_schede WHERE radice=? AND tolta=0 ORDER BY versione DESC')
      .all(String(radice || '')).map((r) => this._riga(r));
  },
  // Cerca per nome. Solo l'ultima versione di ogni cosa: le vecchie esistono per
  // chi ce l'ha gia', non per chi sta scegliendo adesso.
  cerca({ gioco = '', lingua = '', limite = 40 } = {}) {
    const q = String(gioco || '').trim();
    const righe = db.prepare(`SELECT * FROM morti_schede m WHERE tolta=0
        AND (? = '' OR m.gioco LIKE ?)
        AND (? = '' OR m.lingua = ?)
        AND m.versione = (SELECT MAX(versione) FROM morti_schede v WHERE v.radice = m.radice AND v.tolta=0)
      ORDER BY m.presa DESC, m.nato DESC LIMIT ?`)
      .all(q, `%${q}%`, String(lingua || ''), String(lingua || ''), limite | 0);
    return righe.map((r) => this._riga(r));
  },
  // Tutte le impronte in giro, per cercare una schermata senza sapere che gioco e'.
  impronte(limite = 4000) {
    return db.prepare(`SELECT * FROM morti_schede m WHERE tolta=0
        AND m.versione = (SELECT MAX(versione) FROM morti_schede v WHERE v.radice = m.radice AND v.tolta=0)
      ORDER BY m.presa DESC LIMIT ?`).all(limite | 0).map((r) => this._riga(r));
  },
  quante(autore) {
    return db.prepare('SELECT COUNT(*) n FROM morti_schede WHERE autore=? AND tolta=0').get(String(autore || '').toLowerCase())?.n || 0;
  },
  daQuando(autore, da) {
    return db.prepare('SELECT COUNT(*) n FROM morti_schede WHERE autore=? AND nato>=?').get(String(autore || '').toLowerCase(), Number(da) || 0)?.n || 0;
  },
  usata(id) {
    db.prepare('UPDATE morti_schede SET presa=presa+1 WHERE id=?').run(String(id || ''));
  },
  togli(id) {
    db.prepare('UPDATE morti_schede SET tolta=1 WHERE id=?').run(String(id || ''));
  },
  ultime(limite = 50) {
    return db.prepare('SELECT * FROM morti_schede WHERE tolta=0 ORDER BY nato DESC LIMIT ?').all(limite | 0).map((r) => this._riga(r));
  },
};

// I GIOCHI CHE PARLANO DA SOLI: dove ci si ricorda a che punto erano.
//
// Sta nel database e non in memoria per un motivo solo, ed e' quello che conta:
// se stesse in memoria, il primo messaggio dopo un riavvio del bot troverebbe un
// ricordo vuoto e conterebbe di colpo tutte le morti della partita in corso.
export const gsiStato = {
  prendi(channel) {
    const r = db.prepare('SELECT partita, morti, quando FROM gsi_stato WHERE channel=?')
      .get(String(channel).toLowerCase());
    return r ? { partita: r.partita, morti: r.morti, quando: r.quando } : null;
  },
  metti(channel, { partita = '', morti = 0, quando = now() } = {}) {
    db.prepare(`INSERT INTO gsi_stato (channel, partita, morti, quando) VALUES (?,?,?,?)
      ON CONFLICT(channel) DO UPDATE SET partita=excluded.partita, morti=excluded.morti, quando=excluded.quando`)
      .run(String(channel).toLowerCase(), String(partita || ''), Number(morti) || 0, Number(quando) || now());
  },
  scorda(channel) {
    db.prepare('DELETE FROM gsi_stato WHERE channel=?').run(String(channel).toLowerCase());
  },
};

// ---------------------------------------------------------------- memoria
export const memory = {
  // `quando` serve a chi ricostruisce una storia invece di viverla: il
  // simulatore che rigioca un attacco, un'importazione. Senza, ogni messaggio
  // nasce adesso e «da quanto uno sta qui» non si può nemmeno mettere alla
  // prova.
  logMessage(channel, user, display, text, fromBot = false, quando = 0) {
    db.prepare('INSERT INTO messages (channel, user, display, text, from_bot, ts) VALUES (?,?,?,?,?,?)')
      .run(channel, user, display, text, fromBot ? 1 : 0, Number(quando) || now());
  },
  recentMessages(channel, limit = 40) {
    return db.prepare('SELECT * FROM messages WHERE channel=? ORDER BY ts DESC LIMIT ?').all(channel, limit).reverse();
  },

  // Da quanto una persona sta in questo canale, e quanto ci ha parlato. È la
  // materia prima della fiducia: chi scrive qui da mesi non è un account che
  // si giudica con un'euristica sui nomi.
  storiaDi(channel, user) {
    const r = db.prepare('SELECT COUNT(*) quanti, MIN(ts) primo, MAX(ts) ultimo FROM messages WHERE channel=? AND user=? AND from_bot=0')
      .get(channel, String(user || '').toLowerCase());
    return { quanti: r?.quanti || 0, primo: r?.primo || 0, ultimo: r?.ultimo || 0 };
  },

  // La stessa cosa per molte persone insieme. Durante un'ondata i nomi da
  // guardare sono centinaia, e una query per ciascuno sarebbe un modo di
  // rallentare la difesa proprio mentre serve.
  storiaDiMolti(channel, users = []) {
    const l = [...new Set(users.map((u) => String(u || '').toLowerCase()).filter(Boolean))];
    const fuori = new Map();
    if (!l.length) return fuori;
    for (let i = 0; i < l.length; i += 400) {
      const pezzo = l.slice(i, i + 400);
      const segni = pezzo.map(() => '?').join(',');
      const righe = db.prepare(
        `SELECT user, COUNT(*) quanti, MIN(ts) primo, MAX(ts) ultimo FROM messages
         WHERE channel=? AND from_bot=0 AND user IN (${segni}) GROUP BY user`,
      ).all(channel, ...pezzo);
      for (const r of righe) fuori.set(r.user, { quanti: r.quanti, primo: r.primo, ultimo: r.ultimo });
    }
    return fuori;
  },

  // Ha scritto, questa persona, dopo un certo momento? Serve allo scudo per
  // misurare i propri errori: un account segnato come «probabile macchina» che
  // poi si mette a parlare in chat era una persona, e quel conto va tenuto.
  haScrittoDopo(channel, user, da) {
    const r = db.prepare('SELECT 1 FROM messages WHERE channel=? AND user=? AND from_bot=0 AND ts>? LIMIT 1')
      .get(channel, String(user || '').toLowerCase(), Number(da) || 0);
    return !!r;
  },
  messagesSince(channel, sinceTs) {
    return db.prepare('SELECT * FROM messages WHERE channel=? AND ts>=? ORDER BY ts').all(channel, sinceTs);
  },
  // Quante righe hanno scritto gli altri da allora, comandi esclusi. Oltre `max`
  // non si conta: a chi chiede basta sapere che sono abbastanza.
  righeDopo(channel, ts, max = 80) {
    return db.prepare(`SELECT COUNT(*) c FROM (SELECT 1 FROM messages
      WHERE channel=? AND ts>? AND from_bot=0 AND text NOT LIKE '!%' AND user NOT LIKE '[%' LIMIT ?)`).get(channel, Number(ts) || 0, max).c;
  },
  messageRate(channel, windowMs = 30000) {   // messaggi al minuto nell'ultima finestra (per rilevare hype)
    const n = db.prepare('SELECT COUNT(*) c FROM messages WHERE channel=? AND ts>=? AND from_bot=0').get(channel, now() - windowMs).c;
    return n * (60000 / windowMs);
  },
  // chatter recenti (persone che hanno scritto), più recenti prima: serve alla
  // predizione del nick del comando vocale ("vip a chiara" → chiara_3008).
  recentChatters(channel, sinceMs = 6 * 3600_000, limit = 400) {
    return db.prepare(`SELECT user, MAX(display) display, MAX(ts) ts FROM messages
      WHERE channel=? AND ts>=? AND from_bot=0 AND user NOT LIKE '[%'
      GROUP BY user ORDER BY ts DESC LIMIT ?`).all(channel, now() - sinceMs, limit);
  },
  addUserMemory(channel, user, note) {
    db.prepare('INSERT INTO user_memories (channel, user, note, ts) VALUES (?,?,?,?)').run(channel, user.toLowerCase(), note, now());
    // tiene al massimo 30 ricordi per utente per canale
    db.prepare(`DELETE FROM user_memories WHERE channel=? AND user=? AND id NOT IN
      (SELECT id FROM user_memories WHERE channel=? AND user=? ORDER BY ts DESC LIMIT 30)`)
      .run(channel, user.toLowerCase(), channel, user.toLowerCase());
  },
  userMemories(channel, user, limit = 10) {
    return db.prepare('SELECT note, ts FROM user_memories WHERE channel=? AND user=? ORDER BY ts DESC LIMIT ?')
      .all(channel, user.toLowerCase(), limit);
  },
  addLesson(channel, text) {
    db.prepare('INSERT INTO lessons (channel, text, ts) VALUES (?,?,?)').run(channel, text, now());
    db.prepare(`DELETE FROM lessons WHERE channel=? AND id NOT IN
      (SELECT id FROM lessons WHERE channel=? ORDER BY ts DESC LIMIT 50)`).run(channel, channel);
  },
  lessons(channel, limit = 15) {
    return db.prepare('SELECT id, text, ts FROM lessons WHERE channel=? ORDER BY ts DESC LIMIT ?').all(channel, limit);
  },
  // Un ricordo sbagliato si toglie da solo, senza azzerare tutto. Sempre dentro
  // il canale: l'id di una lezione di un altro canale non tocca niente.
  togliLezione(channel, id) {
    return db.prepare('DELETE FROM lessons WHERE channel=? AND id=?').run(channel, Number(id)).changes > 0;
  },
  togliFatto(channel, key) {
    return db.prepare('DELETE FROM facts WHERE channel=? AND key=?').run(channel, String(key)).changes > 0;
  },
  setFact(channel, key, value) {
    db.prepare(`INSERT INTO facts (channel, key, value, ts) VALUES (?,?,?,?)
      ON CONFLICT(channel, key) DO UPDATE SET value=excluded.value, ts=excluded.ts`).run(channel, key, value, now());
  },
  facts(channel) { return db.prepare('SELECT key, value FROM facts WHERE channel=?').all(channel); },
  setStreamContext(channel, description) {
    db.prepare(`INSERT INTO stream_context (channel, description, ts) VALUES (?,?,?)
      ON CONFLICT(channel) DO UPDATE SET description=excluded.description, ts=excluded.ts`).run(channel, description, now());
  },
  streamContext(channel, maxAgeMs = 10 * 60 * 1000) {
    const r = db.prepare('SELECT description, ts FROM stream_context WHERE channel=?').get(channel);
    if (!r || now() - r.ts > maxAgeMs) return null;
    return r.description;
  },
};

// ---------------------------------------------------------------- contatori a comando
// Contatori configurabili (morti, tentativi, parole…): valore incrementabile da
// comando chat (mod/streamer), da parola automatica in chat, o da riscatto punti.
// ── Pagina link pubblica /u/<login> ─────────────────────────────────────────
// Vive QUI, non su andryxify.it: la pagina è di SocialBot, quindi i dati stanno
// nel nostro DB e la serviamo noi. Prima erano sul sito e servivano un token
// Twitch a ogni salvataggio, l'abilitazione "approved" e uno schema doppio
// v1/v2 — tre modi diversi di non funzionare per chi voleva solo dei link.
//
// Il contenuto è una lista di BLOCCHI in ordine (non solo link), e l'aspetto è
// un TEMA con colori, sfondo, font e forme: così lo streamer può costruire la
// pagina come la immagina invece di riempire cinque campi fissi.
export const TEMPLATE_LINKPAGE = ['minimal', 'neon', 'retro', 'sunset', 'glass', 'brutal', 'pastello',
  'cyber', 'vapor', 'oro', 'oceano', 'foresta', 'ghiaccio', 'lava', 'bubblegum'];
export const PESI_LINKPAGE = ['leggero', 'medio', 'marcato'];

// IL CSS LIBERO DELLA PAGINA LINK.
//
// Serve perche' nessun elenco di manopole sara' mai abbastanza: sotto c'e'
// sempre una cosa che chi la usa vuole spostare di due pixel. Questa e' la via
// d'uscita, e non ha fondo.
//
// Ma la pagina link e' PUBBLICA — la aprono sconosciuti — e per questo qui non
// vale la regola dell'overlay, che invece e' la pagina privata dello streamer
// dentro OBS e puo' permettersi tutto. Si toglie quello che smette di essere
// stile e diventa altro:
//   @import        tira dentro un foglio intero di un altro sito, e quel foglio
//                  puo' tirarne altri: una catena che non si vede e non finisce
//   javascript:    esecuzione travestita da valore
//   expression(    la stessa cosa, con il nome vecchio
//   </style        la porta per uscire dal tag e scrivere HTML
//
// `url()` verso https resta ammesso di proposito: la pagina mostra gia'
// immagini di altri siti (la foto profilo, le copertine, lo sfondo). Vietarlo
// qui e permetterlo la' sarebbe una regola che non protegge niente e in cambio
// confonde chi la incontra.
//
// E si ripassa FINO A CHE NON CAMBIA PIU' NIENTE. Una passata sola non basta e
// non e' un dettaglio: `</sty</stylele>` non contiene `</style`, ma togliendo
// quello che c'e' in mezzo i due monconi si ricompongono ed esce `</style>`
// bello intero. Vale uguale per `@im@import;port` e per `javajavascript:script:`.
// Ogni passata accorcia, quindi il giro finisce; se dopo venti non si e' fermato
// non e' CSS di nessuno, e si butta via tutto.
const VIA_DAL_CSS = [/@import[^;{}]*[;{}]?/gi, /javascript\s*:/gi, /expression\s*\(/gi, /<\s*\/\s*style/gi];
export const cssPaginaSicuro = (s) => {
  let out = String(s || '').slice(0, 8000);
  for (let giro = 0; giro < 20; giro++) {
    const prima = out;
    for (const re of VIA_DAL_CSS) out = out.replace(re, '');
    if (out === prima) return out;
  }
  return '';
};
export const FONT_LINKPAGE = ['system', 'inter', 'mono', 'serif', 'condensato', 'tondo', 'manga'];
export const ICONE_LINKPAGE = ['link', 'twitch', 'youtube', 'instagram', 'tiktok', 'discord', 'spotify',
  'x', 'telegram', 'kick', 'github', 'reddit', 'threads', 'facebook', 'whatsapp', 'twitter',
  'cuore', 'stella', 'regalo', 'carrello', 'calendario', 'mail', 'musica', 'video', 'scarica', 'gioco', 'caffe', 'soldi'];
// `programma` e `comandi` sono VIVI: in pagina si scrivono quando la pagina si
// apre, dalla settimana e dai comandi del canale, non da una copia salvata.
export const TIPI_BLOCCO = ['link', 'titolo', 'testo', 'badge', 'separatore', 'spazio', 'social', 'embed', 'immagine', 'diretta', 'eroe', 'griglia', 'scritta', 'numeri', 'faq', 'conto', 'sostieni', 'donatori', 'programma', 'comandi'];
// I pezzi della pagina del negozio (docs/NEGOZIO.md, «La pagina»): i cinque suoi
// (l'intestazione, l'articolo in vetrina, la griglia, come si compra, il piede)
// e i pochi della pagina link che stanno bene in un negozio. Niente riquadri di
// altri siti: una pagina che vende non chiede il permesso per un video.
export const TIPI_PAGINA_NEGOZIO = ['intestazione', 'vetrina', 'articoli', 'comecompra', 'piede', 'titolo', 'testo', 'separatore', 'spazio', 'immagine'];
// I pezzi della porta del gruppo Telegram (docs/TELEGRAM.md, «La porta»): il
// gruppo col tasto per entrare, come funziona lo scudo, le regole del gruppo,
// il piede, e i pochi della pagina link che stanno bene su una porta.
export const TIPI_PAGINA_TELEGRAM = ['intestazione', 'gruppo', 'scudo', 'regole', 'piede', 'titolo', 'testo', 'link', 'separatore', 'spazio', 'immagine'];
export const FORMATI_ARTICOLO = ['quadrato', 'largo', 'alto', 'libero'];
// Quanto si MUOVE la pagina mentre la si scorre. "dolce" = i contenuti
// compaiono entrando. "cinema" = in più: la foto della copertina va in
// parallasse, i titoli si rivelano parola per parola, le immagini si
// riavvicinano. Tutto in CSS (animation-timeline), zero JavaScript.
export const MOVIMENTI = ['nessuno', 'dolce', 'cinema', 'crawl'];
// Ogni blocco può occupare tutta la riga o dividerla: è così che si mettono le
// cose UNA ACCANTO ALL'ALTRA invece che una sotto l'altra.
// Sono FRAZIONI ESATTE di una riga a 12 colonne: un terzo occupa un terzo e
// basta, e se accanto non c'è nient'altro lo spazio resta libero. (Prima
// crescevano per riempire la riga, quindi "un terzo" diventava metà o due terzi
// a seconda di quanti erano: imprevedibile.)
export const LARGHEZZE_BLOCCO = ['piena', 'treQuarti', 'dueTerzi', 'meta', 'terzo', 'quarto'];
// ...e può entrare a modo suo, invece di seguire l'animazione della pagina.
// Allineamento di una SEZIONE. Una sezione è un gruppo di blocchi consecutivi:
// si chiude con una riga divisoria, oppure quando cambia il tipo di contenuto o
// l'allineamento. Non aggiunge spazio — è solo il modo di dire "questi vanno
// insieme, e vanno messi così".
export const ALLINEAMENTI_BLOCCO = ['auto', 'sinistra', 'centro', 'destra'];
export const ENTRATE_BLOCCO = ['auto', 'nessuna', 'sfuma', 'sali', 'scala', 'sinistra', 'destra', 'ruota'];
// Come sono disposti i contenuti. "colonna" è la classica lista di bottoni;
// "rivista" li affianca in una griglia su schermo largo; "sezioni" li distanzia
// e li ingrandisce, per una pagina che si SCORRE invece di leggersi in un colpo.
export const DISPOSIZIONI = ['colonna', 'rivista', 'sezioni'];
// Come si incorpora un contenuto: 'auto' lo decide il provider (un brano Spotify
// è basso, uno short è verticale, un video è 16:9), gli altri li forza chi
// costruisce la pagina.
export const FORMATI_EMBED = ['auto', 'video', 'quadrato', 'verticale', 'alto', 'medio', 'compatto', 'pagina'];
// Blocco "diretta": il player del canale sempre presente. Così non serve
// accendere e spegnere un "sono live": quando la diretta parte si vede, quando
// è finita il player mostra da sé che il canale è offline.
export const PIATTAFORME_DIRETTA = ['twitch', 'kick', 'youtube'];
// I limiti arrivano anche al pannello, insieme alla pagina: un massimo scritto
// solo qui non puo' essere diverso di la', e una riga in piu' non sparisce al
// salvataggio senza che nessuno l'abbia vista andar via.
// voci: quante righe tiene un pezzo fatto di righe, per tipo di pezzo.
// altezzaEmbed: il massimo, in px, dell'altezza scelta a mano per un riquadro.
// LA PROVA DELLA PORTA DEL GRUPPO, come la veste lo streamer: le parole (ogni
// chiave col suo tetto), i colori dei puntini (quelli della pagina, o due
// scelti: se non si leggono, la pagina li rifiuta in coloriProva) e quanto e'
// grande il riquadro. Solo quello che c'e': una porta mai toccata resta
// {} e prende tutto di serie.
export const GRANDEZZE_PROVA = ['normale', 'grande', 'piena'];
export const PAROLE_PROVA = { titolo: 60, aiuto: 200, tasto: 60, fattoTitolo: 60, fattoTesto: 240, apri: 40, noTesto: 240, adminTesto: 240 };
function provaPorta(x, str) {
  const p = x && typeof x === 'object' && !Array.isArray(x) ? x : {};
  const out = {};
  for (const [k, max] of Object.entries(PAROLE_PROVA)) { const v = str(p[k], max); if (v) out[k] = v; }
  const c = p.colori && typeof p.colori === 'object' ? p.colori : null;
  const h6 = (v) => (/^#[0-9a-f]{6}$/i.test(String(v || '')) ? String(v).toLowerCase() : '');
  if (c && (c.modo === 'miei' || c.modo === 'pagina')) out.colori = { modo: c.modo, punti: h6(c.punti) || '#1d1a26', fondo: h6(c.fondo) || '#f6f3ee' };
  if (GRANDEZZE_PROVA.includes(p.grandezza) && p.grandezza !== 'normale') out.grandezza = p.grandezza;
  return out;
}

export const LIMITI_LINKPAGE = {
  headline: 80, tagline: 200, label: 60, sotto: 90, url: 500,
  blocchi: 40, testo: 500, titolo: 60,
  voci: { social: 12, griglia: 12, numeri: 6, faq: 12 },
  altezzaEmbed: 900,
};

// Riconosce la piattaforma dall'indirizzo: così l'icona giusta arriva da sé e
// nessuno deve scegliere un'emoji.
const DA_HOST = [
  [/(^|\.)twitch\.tv$/, 'twitch'], [/(^|\.)youtube\.com$|(^|\.)youtu\.be$/, 'youtube'],
  [/(^|\.)instagram\.com$/, 'instagram'], [/(^|\.)tiktok\.com$/, 'tiktok'],
  [/(^|\.)discord\.(gg|com)$/, 'discord'], [/(^|\.)spotify\.com$/, 'spotify'],
  [/(^|\.)(x\.com|twitter\.com)$/, 'x'], [/(^|\.)t\.me$|(^|\.)telegram\.(me|org)$/, 'telegram'],
  [/(^|\.)kick\.com$/, 'kick'], [/(^|\.)github\.com$/, 'github'],
  [/(^|\.)reddit\.com$/, 'reddit'], [/(^|\.)threads\.(net|com)$/, 'threads'],
  [/(^|\.)facebook\.com$/, 'facebook'], [/(^|\.)wa\.me$|(^|\.)whatsapp\.com$/, 'whatsapp'],
  [/(^|\.)(paypal\.(me|com)|streamlabs\.com|streamelements\.com)$/, 'soldi'],
  [/(^|\.)(ko-fi\.com|buymeacoffee\.com|patreon\.com)$/, 'caffe'],
  [/(^|\.)(amazon\.[a-z.]+|amzn\.to|etsy\.com|shopify\.com)$/, 'carrello'],
  [/(^|\.)steam(community|powered)\.com$/, 'gioco'],
];
export function iconaDaUrl(u) {
  try { const h = new URL(String(u)).hostname.toLowerCase().replace(/^www\./, '');
    for (const [re, ico] of DA_HOST) if (re.test(h)) return ico;
  } catch { /* url non valido */ }
  return 'link';
}

// Visite della pagina link: si contano e si riassumono, nient'altro.
export const visitePagina = {
  conta(channel) {
    const g = new Date().toISOString().slice(0, 10);
    db.prepare(`INSERT INTO link_page_visite (channel, giorno, viste) VALUES (?, ?, 1)
      ON CONFLICT(channel, giorno) DO UPDATE SET viste = viste + 1`).run(String(channel).toLowerCase(), g);
  },
  riassunto(channel) {
    const c = String(channel).toLowerCase();
    const giorno = (n) => new Date(Date.now() - n * 86400000).toISOString().slice(0, 10);
    const somma = (da) => db.prepare('SELECT COALESCE(SUM(viste),0) v FROM link_page_visite WHERE channel=? AND giorno>=?').get(c, da).v;
    return {
      oggi: somma(giorno(0)),
      settimana: somma(giorno(6)),
      mese: somma(giorno(29)),
      totale: db.prepare('SELECT COALESCE(SUM(viste),0) v FROM link_page_visite WHERE channel=?').get(c).v,
      // gli ultimi 14 giorni in ordine, per disegnare la strisciolina
      giorni: Array.from({ length: 14 }, (_, i) => {
        const g = giorno(13 - i);
        return { giorno: g, viste: db.prepare('SELECT COALESCE(viste,0) v FROM link_page_visite WHERE channel=? AND giorno=?').get(c, g)?.v || 0 };
      }),
    };
  },
};

// Le pagine pubbliche hanno una forma sola (testa, tema, blocchi) e piu'
// tavoli: la pagina link, la pagina delle donazioni, quella del negozio, la
// porta del gruppo Telegram e le pagine dietro i pannelli. Lo
// store e' uno, costruito sul nome della tabella: stessa pulizia, stesso
// salvataggio. Le donazioni e il negozio hanno una scelta in piu', `aspetto`:
// 'link' segue lo stile e il tema della pagina link, 'suo' tiene i suoi. Chi la
// mostra passa da aspettoDi (features/linkpagina.js). `tipi` sono i pezzi che
// quella pagina ammette: un pezzo che non e' suo non passa la pulizia.
const storePagina = (tabella, { conAspetto = false, tipi = TIPI_BLOCCO } = {}) => ({
  tabella,
  conAspetto,
  tipi,
  _riga(r) {
    const leggi = (s, def) => { try { const p = JSON.parse(s || 'null'); return p && typeof p === 'object' ? p : def; } catch { return def; } };
    // Il tema si legge passando dalla stessa pulizia del salvataggio: quello che
    // manca (una pagina salvata prima che un comando esistesse) prende il suo
    // valore di base, scritto una volta sola nella pulizia. Il pannello mostra
    // questo e la pagina si stampa da questo: non possono dire due cose diverse.
    const tema = this.pulisci({ tema: leggi(r.tema, {}) }).tema;
    let blocchi = leggi(r.blocchi, null);
    if (!Array.isArray(blocchi)) {
      // pagina salvata prima dei blocchi: i vecchi `links` diventano blocchi link
      let vecchi = []; try { const p = JSON.parse(r.links || '[]'); if (Array.isArray(p)) vecchi = p; } catch { vecchi = []; }
      blocchi = vecchi.map((l) => ({ tipo: 'link', icona: l.icona || iconaDaUrl(l.url), label: l.label || '', url: l.url || '', sotto: '', evidenzia: false }));
      if (!tema.accent && r.accent) tema.accent = r.accent;
      if (!tema.bg && r.bg) tema.bg = r.bg;
    }
    const out = { ...r, tema, blocchi, attiva: r.attiva !== 0 };
    if (this.conAspetto) out.aspetto = r.aspetto === 'link' ? 'link' : 'suo';
    return out;
  },
  get(channel) {
    const r = db.prepare(`SELECT * FROM ${this.tabella} WHERE channel=?`).get(String(channel).toLowerCase());
    return r ? this._riga(r) : null;
  },
  conDefault(channel, display) {
    const r = this.get(channel);
    if (r) return r;
    return { channel: String(channel).toLowerCase(), headline: display || channel, tagline: '',
      template: 'minimal', avatar: '', tema: this.pulisci({}).tema, blocchi: [], attiva: true, ts: 0, vuota: true,
      ...(this.conAspetto ? { aspetto: 'link' } : {}) };
  },
  esiste(channel) { return !!this.get(channel); },

  // Ripulisce e salva. È l'UNICO punto in cui si decide cosa è valido: se un
  // contenuto non passa da qui non finisce sulla pagina, e il chiamante può
  // dire quanti pezzi ha scartato invece di annunciare un successo che non c'è.
  // Sanifica SENZA scrivere: la usa l'anteprima, così vede esattamente ciò che
  // verrebbe salvato. salva() la richiama, quindi c'è una sola regola.
  pulisci(d = {}) {
    const L = LIMITI_LINKPAGE;
    const hex = (v) => (/^#[0-9a-f]{3,8}$/i.test(String(v || '')) ? String(v) : '');
    // Bottoni e bordi dei temi pronti sono velati (rgba): e' il loro aspetto,
    // non un errore. Si accetta solo la forma coi numeri, che nel CSS della
    // pagina non puo' diventare altro.
    const velato = (v) => {
      const m = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*(0|1|0?\.\d{1,3}|1\.0{1,3}))?\s*\)$/i.exec(String(v || '').trim());
      if (!m || [m[1], m[2], m[3]].some((x) => Number(x) > 255)) return hex(v);
      return m[4] === undefined ? `rgb(${m[1]},${m[2]},${m[3]})` : `rgba(${m[1]},${m[2]},${m[3]},${m[4]})`;
    };
    const str = (v, max) => String(v ?? '').trim().slice(0, max);
    // Se manca lo schema lo mettiamo noi: chi incolla "twitch.tv/tizio" intende
    // un indirizzo, non un errore. Scartare la riga era il modo piu rapido di
    // fargli perdere il lavoro.
    const urlOk = (v) => {
      let u = String(v || '').trim();
      if (!u) return '';
      if (!/^https?:\/\//i.test(u)) u = 'https://' + u.replace(/^\/+/, '');
      if (u.length > L.url || !/^https?:\/\/[^\s]+\.[^\s]/i.test(u)) return '';
      return u;
    };
    const scelta = (v, ammessi, def) => (ammessi.includes(v) ? v : def);
    const num = (v, min, max, def) => { const n = Number(v); return Number.isFinite(n) ? Math.min(max, Math.max(min, Math.round(n))) : def; };
    // Larghezza su altezza dell'immagine di sfondo, come la misura il pannello:
    // senza, la grandezza non si puo' calcolare e lo sfondo copre e basta.
    const rapporto = (v) => { const n = Number(v); return Number.isFinite(n) && n >= 0.1 && n <= 10 ? Math.round(n * 10000) / 10000 : 0; };
    // I colori lungo i bordi dell'immagine: sei per lato e i quattro angoli
    // (alto a sinistra, alto a destra, basso a sinistra, basso a destra), tutti
    // validi, o niente.
    const bordi = (v) => {
      if (!v || typeof v !== 'object') return null;
      const o = {};
      for (const [k, n] of [['su', 6], ['giu', 6], ['sx', 6], ['dx', 6], ['angoli', 4]]) {
        const l = Array.isArray(v[k]) ? v[k].map((x) => String(x || '')) : [];
        if (l.length !== n || !l.every((x) => /^#[0-9a-f]{6}$/i.test(x))) return null;
        o[k] = l.map((x) => x.toLowerCase());
      }
      return o;
    };

    const t = d.tema && typeof d.tema === 'object' ? d.tema : {};
    const tema = {
      sfondoTipo: scelta(t.sfondoTipo, ['tinta', 'gradiente', 'immagine'], 'tinta'),
      bg: hex(t.bg), bg2: hex(t.bg2), angolo: num(t.angolo, 0, 360, 160), sfondoUrl: urlOk(t.sfondoUrl),
      // l'immagine: il suo punto (X, Y) sta sullo stesso punto dello schermo, e
      // la grandezza e' rispetto a «copre lo schermo» (docs/SFONDO-PAGINA.md)
      sfondoX: num(t.sfondoX, 0, 100, 50), sfondoY: num(t.sfondoY, 0, 100, 50),
      sfondoScala: num(t.sfondoScala, 40, 200, 100),
      sfondoRapporto: rapporto(t.sfondoRapporto),
      sfondoRiempi: scelta(t.sfondoRiempi, ['bordi', 'tema'], 'bordi'),
      sfondoBordi: bordi(t.sfondoBordi),
      effetto: scelta(t.effetto, ['nessuno', 'aurora', 'maglia', 'grana', 'bolle', 'stelle', 'onde', 'griglia',
        'synthwave', 'neonpulse', 'particelle', 'matrix', 'nebulosa', 'scanline', 'raggi',
        // il retino stampato e le linee di concentrazione: due segni del disegno
        // a china, non due effetti di luce come quelli qui sopra
        'retino', 'concentrazione'], 'nessuno'),
      testo: hex(t.testo), accent: hex(t.accent), card: velato(t.card), bordo: velato(t.bordo),
      font: scelta(t.font, FONT_LINKPAGE, 'system'),
      fontTitoli: scelta(t.fontTitoli, FONT_LINKPAGE, ''),
      corpo: num(t.corpo, 80, 130, 100),
      peso: scelta(t.peso, PESI_LINKPAGE, 'marcato'),
      interlinea: num(t.interlinea, 120, 200, 150),
      spaziatura: num(t.spaziatura, 40, 220, 100),
      maiuscolo: scelta(t.maiuscolo, ['no', 'titoli', 'bottoni', 'tutto'], 'no'),
      testoBtn: hex(t.testoBtn),
      bordoSp: num(t.bordoSp, 0, 8, 0),
      css: cssPaginaSicuro(t.css),
      raggio: num(t.raggio, 0, 999, 14),
      stileBtn: scelta(t.stileBtn, ['pieno', 'contorno', 'vetro', 'inchiostro'], 'pieno'),
      ombra: t.ombra !== false,
      // "dura" = l'ombra piena e spostata, senza sfocatura: è la firma dei
      // bottoni delle pagine link (Linktree la chiama hard shadow).
      ombraTipo: scelta(t.ombraTipo, ['nessuna', 'morbida', 'dura'], t.ombra === false ? 'nessuna' : 'morbida'),
      ombraColore: hex(t.ombraColore),
      // Come si caricano i contenuti di altri siti. Di norma SUBITO: doverli
      // sbloccare uno a uno rende la pagina noiosa da sfogliare, ed è l'opposto
      // di quello che deve fare una pagina che sta in una bio. Chi preferisce
      // che partano solo su richiesta mette "chiedi"; l'informativa cambia da
      // sé e racconta quello che succede davvero nei due casi.
      consenso: scelta(t.consenso, ['chiedi', 'sempre'], 'sempre'),
      anim: scelta(t.anim, ['nessuna', 'fade', 'rise', 'pop'], 'rise'),
      avatarForma: scelta(t.avatarForma, ['cerchio', 'quadrato', 'nessuno'], 'cerchio'),
      larghezza: num(t.larghezza, 20, 46, 30),
      allinea: scelta(t.allinea, ['centro', 'sinistra'], 'centro'),
      // Il puntatore disegnato. Spento di norma: una pagina gia' pubblicata non
      // deve cambiare sotto il dito di nessuno perche' e' uscita una novita'.
      cursore: scelta(t.cursore, ['sistema', 'disegnato'], 'sistema'),
      disposizione: scelta(t.disposizione, DISPOSIZIONI, 'colonna'),
      movimento: scelta(t.movimento, MOVIMENTI, 'dolce'),
    };

    // I blocchi si CONSERVANO cosi come sono, anche se incompleti: quello che hai
    // scritto non si perde MAI salvando. E il renderer della pagina pubblica che
    // salta i blocchi non pubblicabili (vedi features/linkpagina.js), e l'editor
    // che te li segnala come "da completare".
    const blocchi = (Array.isArray(d.blocchi) ? d.blocchi : []).reduce((out, b) => {
      if (out.length >= L.blocchi || !b || typeof b !== 'object') return out;
      const tipo = scelta(b.tipo, this.tipi, null);
      if (!tipo) return out;
      const quanti = out.length;
      if (tipo === 'link') {
        const u = urlOk(b.url);
        out.push({ tipo, url: u, label: str(b.label, L.label), sotto: str(b.sotto, L.sotto),
          icona: scelta(b.icona, ICONE_LINKPAGE, null) || iconaDaUrl(u), evidenzia: b.evidenzia === true,
          // miniatura al posto dell'icona, e colori solo per QUESTO bottone
          img: urlOk(b.img), colore: hex(b.colore), coloreTesto: hex(b.coloreTesto) });
      } else if (tipo === 'titolo') {
        out.push({ tipo, testo: str(b.testo, L.titolo) });
      } else if (tipo === 'testo') {
        out.push({ tipo, testo: str(b.testo, L.testo) });
      } else if (tipo === 'badge') {
        out.push({ tipo, testo: str(b.testo, L.label) });
      } else if (tipo === 'separatore' || tipo === 'spazio') {
        out.push({ tipo });
      } else if (tipo === 'social') {
        const voci = (Array.isArray(b.voci) ? b.voci : []).slice(0, L.voci.social).map((sv) => {
          const u = urlOk(sv?.url);
          return { url: u, icona: scelta(sv?.icona, ICONE_LINKPAGE, null) || iconaDaUrl(u) };
        });
        out.push({ tipo, voci });
      } else if (tipo === 'embed') {
        // "risolto": l'indirizzo che il server ha ricavato da quello scritto a
        // mano (oggi serve per i canali YouTube: nessuno conosce il proprio id
        // UC…, tutti incollano youtube.com/@nome). Lo scrive il server al
        // salvataggio, così la pagina pubblica non deve risolvere niente.
        // altezza: 0 = quella di partenza del formato. Le piattaforme non ci
        // dicono quanto e alto il loro contenuto (sono riquadri di un altro
        // sito, non li possiamo misurare), quindi la decide chi fa la pagina:
        // e l'unico modo per non lasciare mai spazio vuoto sotto.
        out.push({ tipo, url: urlOk(b.url), risolto: urlOk(b.risolto),
          formato: scelta(b.formato, FORMATI_EMBED, 'auto'), altezza: num(b.altezza, 0, L.altezzaEmbed, 0),
          sfondo: hex(b.sfondo), titolo: str(b.titolo, L.label) });
      } else if (tipo === 'diretta') {
        // il nome del canale, non un indirizzo: il player lo costruiamo noi.
        // Vuoto = il canale di chi possiede la pagina.
        const canale = String(b.canale || '').trim().replace(/^.*\//, '').slice(0, 60);
        out.push({ tipo,
          piattaforma: scelta(b.piattaforma, PIATTAFORME_DIRETTA, 'twitch'),
          canale: /^[\w.-]{0,60}$/.test(canale) ? canale : '',
          chat: b.chat === true, autoplay: b.autoplay === true, muto: b.muto !== false,
          titolo: str(b.titolo, L.label) });
      } else if (tipo === 'immagine') {
        out.push({ tipo, url: urlOk(b.url), alt: str(b.alt, 140) });
      } else if (tipo === 'eroe') {
        // copertina: l'apertura della pagina, con immagine di sfondo e un invito
        out.push({ tipo, titolo: str(b.titolo, L.headline), sotto: str(b.sotto, L.tagline),
          img: urlOk(b.img), url: urlOk(b.url), etichetta: str(b.etichetta, L.label),
          altezza: scelta(b.altezza, ['media', 'piena', 'bassa'], 'media'), fissa: b.fissa === true });
      } else if (tipo === 'scritta') {
        out.push({ tipo, testo: str(b.testo, L.titolo), velocita: scelta(b.velocita, ['lenta', 'media', 'veloce'], 'media') });
      } else if (tipo === 'numeri') {
        const voci = (Array.isArray(b.voci) ? b.voci : []).slice(0, L.voci.numeri)
          .map((v) => ({ n: str(v?.n, 16), etichetta: str(v?.etichetta, 40) }));
        out.push({ tipo, voci });
      } else if (tipo === 'faq') {
        const voci = (Array.isArray(b.voci) ? b.voci : []).slice(0, L.voci.faq)
          .map((v) => ({ d: str(v?.d, L.titolo), r: str(v?.r, L.testo) }));
        out.push({ tipo, voci });
      } else if (tipo === 'conto') {
        // quando: data e ora ISO senza fuso (2026-08-12T21:00). Il fuso lo mette
        // il browser di chi guarda, che è l'unico che sappia il suo.
        const q = String(b.quando || '').trim();
        out.push({ tipo, titolo: str(b.titolo, L.label),
          quando: /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(q) ? q : '',
          finito: str(b.finito, L.label) });
      } else if (tipo === 'sostieni') {
        // il tasto delle donazioni: dove si dona e la valuta stanno nelle
        // impostazioni del canale (una configurazione sola); qui solo come si presenta
        out.push({ tipo, titolo: str(b.titolo, L.label), testo: str(b.testo, L.sotto), etichetta: str(b.etichetta, L.label), obiettivo: b.obiettivo !== false,
          icona: scelta(b.icona, ICONE_LINKPAGE, null) || 'cuore', pagina: b.pagina === true });
      } else if (tipo === 'donatori') {
        // chi ha donato: gli ultimi, o i primi per somma; i nomi arrivano dal
        // registro quando la pagina si stampa, qui solo come si presenta
        const quanti = Math.round(Number(b.quanti));
        out.push({ tipo, titolo: str(b.titolo, L.label), quanti: quanti >= 3 && quanti <= 20 ? quanti : 5,
          modo: scelta(b.modo, ['ultimi', 'top'], 'ultimi'), periodo: scelta(b.periodo, ['mese', 'sempre'], 'sempre') });
      } else if (tipo === 'programma') {
        // i giorni e le ore vengono dalla settimana del canale: qui solo il titolo
        out.push({ tipo, titolo: str(b.titolo, L.label), prossima: b.prossima !== false });
      } else if (tipo === 'comandi') {
        // i comandi che chiunque puo' usare, letti quando la pagina si apre
        out.push({ tipo, titolo: str(b.titolo, L.label), risposte: b.risposte !== false });
      } else if (tipo === 'griglia') {
        const voci = (Array.isArray(b.voci) ? b.voci : []).slice(0, L.voci.griglia).map((v) => ({
          img: urlOk(v?.img), titolo: str(v?.titolo, L.label), testo: str(v?.testo, L.sotto), url: urlOk(v?.url),
        }));
        out.push({ tipo, voci });
      } else if (tipo === 'intestazione') {
        // la testa della pagina (foto, titolo, sottotitolo) dove la metti tu;
        // quello che dice sta nei campi della testa, qui solo dove sta
        out.push({ tipo });
      } else if (tipo === 'vetrina') {
        // 0 = l'articolo piu' comprato, che cambia da solo; un numero = quello
        out.push({ tipo, titolo: str(b.titolo, L.label), articolo: num(b.articolo, 0, 2_000_000_000, 0) });
      } else if (tipo === 'articoli') {
        out.push({ tipo, titolo: str(b.titolo, L.label), colonne: num(b.colonne, 1, 3, 2),
          formato: scelta(b.formato, FORMATI_ARTICOLO, 'quadrato'),
          prezzo: b.prezzo !== false, scorte: b.scorte !== false, requisiti: b.requisiti !== false });
      } else if (tipo === 'comecompra') {
        out.push({ tipo, titolo: str(b.titolo, L.label), testo: str(b.testo, L.sotto) });
      } else if (tipo === 'piede') {
        out.push({ tipo, link: b.link !== false, canale: b.canale !== false });
      } else if (tipo === 'gruppo') {
        // il gruppo e il tasto per entrare: il link lo fa il bot, qui le parole.
        // `prova` e' la prova che il tasto apre quando lo scudo e' acceso
        // (docs/TELEGRAM.md, «Una porta sola»): le sue parole, i colori e la
        // grandezza. Una parola vuota e' quella di serie, nella lingua della pagina.
        out.push({ tipo, titolo: str(b.titolo, L.label), testo: str(b.testo, L.sotto), tasto: str(b.tasto, L.label), prova: provaPorta(b.prova, str) });
      } else if (tipo === 'scudo') {
        out.push({ tipo, titolo: str(b.titolo, L.label), testo: str(b.testo, L.sotto) });
      } else if (tipo === 'regole') {
        // il testo e' quello delle regole dello scudo: una cosa sola, in un posto
        out.push({ tipo, titolo: str(b.titolo, L.label) });
      }
      // valgono per QUALSIASI blocco: quanto è largo e come entra
      if (out.length > quanti) {
        const ul = out[out.length - 1];
        ul.larghezza = scelta(b.larghezza, LARGHEZZE_BLOCCO, 'piena');
        ul.entrata = scelta(b.entrata, ENTRATE_BLOCCO, 'auto');
        ul.allinea = scelta(b.allinea, ALLINEAMENTI_BLOCCO, 'auto');
      }
      return out;
    }, []);

    const av = String(d.avatar || '').trim();
    return {
      headline: str(d.headline, L.headline),
      tagline: str(d.tagline, L.tagline),
      template: scelta(d.template, TEMPLATE_LINKPAGE, 'minimal'),
      avatar: av === 'no' ? 'no' : (urlOk(av) || ''),
      tema, blocchi,
      attiva: d.attiva !== false,
      ...(this.conAspetto ? { aspetto: scelta(d.aspetto, ['link', 'suo'], 'suo') } : {}),
    };
  },

  salva(channel, d = {}) {
    const c = String(channel).toLowerCase();
    const p = this.pulisci(d);
    const v = {
      channel: c,
      headline: p.headline,
      tagline: p.tagline,
      template: p.template,
      accent: p.tema.accent, bg: p.tema.bg,        // copia per compatibilità
      links: '',                                   // sostituito dai blocchi
      avatar: p.avatar,
      tema: JSON.stringify(p.tema),
      blocchi: JSON.stringify(p.blocchi),
      attiva: p.attiva === false ? 0 : 1,
      ts: now(),
    };
    const colonne = ['channel', 'headline', 'tagline', 'template', 'accent', 'bg', 'links', 'avatar', 'tema', 'blocchi', 'attiva', 'ts'];
    if (this.conAspetto) { v.aspetto = p.aspetto; colonne.push('aspetto'); }
    db.prepare(`INSERT INTO ${this.tabella} (${colonne.join(', ')})
      VALUES (${colonne.map((c) => '@' + c).join(',')})
      ON CONFLICT(channel) DO UPDATE SET ${colonne.filter((c) => c !== 'channel').map((c) => `${c}=excluded.${c}`).join(', ')}`).run(v);
    return this.get(c);
  },
  rimuovi(channel) { db.prepare(`DELETE FROM ${this.tabella} WHERE channel=?`).run(String(channel).toLowerCase()); },
});
export const linkPage = storePagina('link_page');
export const paginaDona = storePagina('pagina_dona', { conAspetto: true });
export const paginaNegozio = storePagina('pagina_negozio', { conAspetto: true, tipi: TIPI_PAGINA_NEGOZIO });
export const paginaTelegram = storePagina('pagina_telegram', { conAspetto: true, tipi: TIPI_PAGINA_TELEGRAM });

// LE PAGINE DIETRO I PANNELLI (docs/STRUMENTI.md, «La pagina dietro il
// pannello»): una per pannello, con la pulizia e la lettura delle altre. La
// chiave e' il canale col pannello; `channel` resta una colonna sua, cosi'
// esportazione e cancellazione dell'account (features/esporta.js) le trovano
// come trovano tutto il resto.
const ID_PANNELLO = /^[a-z0-9-]{1,24}$/;
export const paginaPannello = Object.assign(storePagina('pagina_pannello', { conAspetto: true }), {
  idOk: (id) => ID_PANNELLO.test(String(id || '')),
  get(channel, id) {
    if (!this.idOk(id)) return null;
    const r = db.prepare('SELECT * FROM pagina_pannello WHERE channel=? AND pannello=?').get(String(channel).toLowerCase(), String(id));
    return r ? this._riga(r) : null;
  },
  conDefault(channel, id, display) {
    const r = this.get(channel, id);
    if (r) return r;
    return { channel: String(channel).toLowerCase(), pannello: String(id), headline: display || channel, tagline: '',
      template: 'minimal', avatar: '', tema: this.pulisci({}).tema, blocchi: [], attiva: true, ts: 0, vuota: true, aspetto: 'link' };
  },
  esiste(channel, id) { return !!this.get(channel, id); },
  salva(channel, id, d = {}) {
    if (!this.idOk(id)) return null;
    const c = String(channel).toLowerCase();
    const p = this.pulisci(d);
    db.prepare(`INSERT INTO pagina_pannello (channel, pannello, headline, tagline, template, accent, bg, links, avatar, tema, blocchi, attiva, aspetto, ts)
      VALUES (@channel, @pannello, @headline, @tagline, @template, @accent, @bg, '', @avatar, @tema, @blocchi, @attiva, @aspetto, @ts)
      ON CONFLICT(channel, pannello) DO UPDATE SET headline=excluded.headline, tagline=excluded.tagline, template=excluded.template,
        accent=excluded.accent, bg=excluded.bg, avatar=excluded.avatar, tema=excluded.tema, blocchi=excluded.blocchi,
        attiva=excluded.attiva, aspetto=excluded.aspetto, ts=excluded.ts`).run({
      channel: c, pannello: String(id), headline: p.headline, tagline: p.tagline, template: p.template,
      accent: p.tema.accent, bg: p.tema.bg, avatar: p.avatar, tema: JSON.stringify(p.tema), blocchi: JSON.stringify(p.blocchi),
      attiva: p.attiva === false ? 0 : 1, aspetto: p.aspetto, ts: now(),
    });
    return this.get(c, id);
  },
  // le pagine accese del canale, per sapere dove porta ogni pannello
  accese(channel) {
    return db.prepare('SELECT pannello, ts FROM pagina_pannello WHERE channel=? AND attiva=1').all(String(channel).toLowerCase());
  },
  rimuovi(channel, id) { db.prepare('DELETE FROM pagina_pannello WHERE channel=? AND pannello=?').run(String(channel).toLowerCase(), String(id)); },
});

// NB: distinto dai `counters` di sotto (store low-level usato dalle azioni dei moduli).
// I VERBI DI UN CONTATORE: quali parole fanno cosa, e chi puo'.
//
// Prima la grammatica stava scritta dentro il motore e la indovinava: «+», «-»,
// «reset», «set», piu' un elenco di una ventina di parole (ok, vai, via, go,
// start, stop, basta, ferma, down...) che accendevano e spegnevano il widget
// senza che nessuno le avesse mai viste. Chi voleva un comando diverso non
// poteva, e chi scriveva «!morti stop» si ritrovava il widget sparito.
//
// Adesso i verbi sono DEL CONTATORE. Il motore non conosce nessuna parola: legge
// queste e fa quello che dicono. I valori di partenza fanno esattamente quello
// che si faceva prima, cosi' chi i contatori ce li ha gia' non si accorge di
// niente — tranne che le cose rotte smettono di esserlo.
export const VERBI_CONT = ['leggi', 'piu', 'meno', 'azzera', 'imposta', 'mostra', 'nascondi'];
const VERBI_DEF = {
  leggi:    { parole: [], chi: 'tutti' },          // parole vuote = il nome nudo
  piu:      { parole: ['+', 'add'], chi: 'mod' },
  meno:     { parole: ['-', 'meno'], chi: 'mod' },
  azzera:   { parole: ['reset', 'azzera'], chi: 'mod' },
  imposta:  { parole: ['set'], chi: 'mod' },
  mostra:   { parole: ['on', 'mostra'], chi: 'mod' },
  nascondi: { parole: ['off', 'nascondi'], chi: 'mod' },
};
const LIV_CONT = ['tutti', 'sub', 'vip', 'mod'];

// Ripulisce quello che manda il pannello. Una parola vuota o doppia sparisce; un
// livello inventato torna a quello di fabbrica. Un verbo SENZA parole e senza
// default (cioe' tutti tranne «leggi») non si puo' piu' chiamare: e' spento, ed
// e' un modo legittimo di toglierlo.
export function normVerbiCont(x) {
  const out = {};
  const dato = (x && typeof x === 'object') ? x : {};
  for (const v of VERBI_CONT) {
    const d = VERBI_DEF[v];
    const r = (dato[v] && typeof dato[v] === 'object') ? dato[v] : null;
    const parole = r && Array.isArray(r.parole)
      ? [...new Set(r.parole.map((w) => String(w || '').toLowerCase().trim().slice(0, 20)).filter(Boolean))].slice(0, 6)
      : d.parole;
    const chi = r && LIV_CONT.includes(r.chi) ? r.chi : d.chi;
    out[v] = { parole, chi };
  }
  return out;
}

export const contatori = {
  list(channel) { return db.prepare('SELECT * FROM contatori WHERE channel=? ORDER BY comando').all(String(channel).toLowerCase()); },
  get(channel, comando) { return db.prepare('SELECT * FROM contatori WHERE channel=? AND comando=?').get(String(channel).toLowerCase(), String(comando).toLowerCase()) || null; },
  getByReward(channel, rewardId) {
    const r = String(rewardId || ''); if (!r) return null;
    return db.prepare('SELECT * FROM contatori WHERE channel=? AND reward_id=?').get(String(channel).toLowerCase(), r) || null;
  },
  autoParola(channel) { return this.list(channel).filter((c) => c.auto_parola); },
  // i verbi di questo contatore, con i valori di partenza dove non ha scelto.
  //
  // Chi aveva scritto delle parole sue per accendere e spegnere le trova al
  // posto giusto senza fare niente: erano nella configurazione del widget
  // (parolaOn/parolaOff) perche' li' era finita la vecchia lista magica, e da
  // qui in poi sono parole del verbo come tutte le altre. Si travasano solo
  // finche' i verbi non sono stati scritti a mano: dopo, comanda la sua scelta.
  verbiDi(row) {
    let v = {}; try { v = row && row.verbi ? JSON.parse(row.verbi) : {}; } catch { v = {}; }
    const fatti = normVerbiCont(v);
    if (row && !row.verbi) {
      const o = this.overlayDi(row);
      const extra = (x) => String(x || '').toLowerCase().split(/[\s,]+/).filter(Boolean);
      const piu = (verbo, parole) => {
        if (!parole.length) return;
        fatti[verbo].parole = [...new Set([...fatti[verbo].parole, ...parole])].slice(0, 6);
      };
      piu('mostra', extra(o.parolaOn));
      piu('nascondi', extra(o.parolaOff));
    }
    return fatti;
  },
  // config del widget a schermo, con default sensati
  overlayDi(row) {
    const def = { mostra: false, x: 4, y: 94, r: 0, colore: '#ffffff', sfondo: 'rgba(0,0,0,0.55)', dim: 40, grassetto: true, font: 'system', formato: '{emoji} {etichetta}: {valore}', parolaOn: '', parolaOff: '' };
    let o = {}; try { o = row && row.overlay ? JSON.parse(row.overlay) : {}; } catch { o = {}; }
    return { ...def, ...(o && typeof o === 'object' ? o : {}) };
  },
  // payload SSE per l'overlay (testo formattato + stile)
  payloadOverlay(row) {
    const o = this.overlayDi(row);
    const testo = String(o.formato || '{emoji} {etichetta}: {valore}')
      .replace(/\{emoji\}/g, row.emoji || '').replace(/\{etichetta\}/g, row.etichetta || row.comando).replace(/\{valore\}/g, String(row.valore ?? 0))
      .replace(/\s+/g, ' ').trim();
    return { tipo: 'contatore', comando: row.comando, mostra: !!o.mostra, testo, x: o.x, y: o.y, r: o.r, colore: o.colore, sfondo: o.sfondo, dim: o.dim, grassetto: !!o.grassetto, font: o.font };
  },
  // aggiorna SOLO la config overlay (merge), es. mostra on/off da chat
  patchOverlay(channel, comando, patch) {
    const c = String(channel).toLowerCase(), cmd = String(comando).toLowerCase();
    const cur = this.get(c, cmd); if (!cur) return null;
    const o = { ...this.overlayDi(cur), ...(patch || {}) };
    db.prepare('UPDATE contatori SET overlay=?, ts=? WHERE channel=? AND comando=?').run(JSON.stringify(o), now(), c, cmd);
    return this.get(c, cmd);
  },
  upsert(channel, { comando, etichetta, emoji, step, autoParola, rewardId, valore, overlay, verbi } = {}) {
    const c = String(channel).toLowerCase();
    const cmd = String(comando || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30);
    if (!cmd) return null;
    const cur = this.get(c, cmd);
    const v = {
      etichetta: etichetta !== undefined ? String(etichetta).slice(0, 40) : (cur?.etichetta || cmd),
      emoji: emoji !== undefined ? String(emoji).slice(0, 8) : (cur?.emoji || ''),
      step: step !== undefined ? Math.max(1, Math.min(1000, parseInt(step, 10) || 1)) : (cur?.step ?? 1),
      auto_parola: autoParola !== undefined ? String(autoParola).toLowerCase().slice(0, 40) : (cur?.auto_parola || ''),
      reward_id: rewardId !== undefined ? String(rewardId) : (cur?.reward_id || ''),
      valore: valore !== undefined ? (parseInt(valore, 10) || 0) : (cur?.valore ?? 0),
      // merge sulla config attuale (con default): così un overlay PARZIALE
      // (es. {mostra:true} da un pulsante) non azzera posizione/colori salvati.
      overlay: overlay !== undefined ? JSON.stringify({ ...this.overlayDi(cur), ...(overlay && typeof overlay === 'object' ? overlay : {}) }) : (cur?.overlay || ''),
      verbi: verbi !== undefined ? JSON.stringify(normVerbiCont(verbi)) : (cur?.verbi || ''),
    };
    db.prepare(`INSERT INTO contatori (channel, comando, etichetta, emoji, valore, step, auto_parola, reward_id, overlay, verbi, ts)
      VALUES (@channel,@comando,@etichetta,@emoji,@valore,@step,@auto_parola,@reward_id,@overlay,@verbi,@ts)
      ON CONFLICT(channel,comando) DO UPDATE SET etichetta=excluded.etichetta, emoji=excluded.emoji, valore=excluded.valore,
        step=excluded.step, auto_parola=excluded.auto_parola, reward_id=excluded.reward_id, overlay=excluded.overlay,
        verbi=excluded.verbi, ts=excluded.ts`)
      .run({ channel: c, comando: cmd, ...v, ts: now() });
    return this.get(c, cmd);
  },
  remove(channel, comando) { db.prepare('DELETE FROM contatori WHERE channel=? AND comando=?').run(String(channel).toLowerCase(), String(comando).toLowerCase()); },
  incrementa(channel, comando, delta) {
    const c = String(channel).toLowerCase(), cmd = String(comando).toLowerCase();
    db.prepare('UPDATE contatori SET valore = MAX(-1000000000, MIN(1000000000, valore + ?)), ts=? WHERE channel=? AND comando=?')
      .run(parseInt(delta, 10) || 0, now(), c, cmd);
    return this.get(c, cmd);
  },
  setValore(channel, comando, valore) {
    const c = String(channel).toLowerCase(), cmd = String(comando).toLowerCase();
    db.prepare('UPDATE contatori SET valore=?, ts=? WHERE channel=? AND comando=?').run(parseInt(valore, 10) || 0, now(), c, cmd);
    return this.get(c, cmd);
  },
};

// ---------------------------------------------------------------- comandi custom
// Quante volte sono cambiati i comandi di un canale. Serve a chi tiene una
// copia in memoria per non rileggere il database a ogni riga di chat: invece di
// una scadenza a tempo (che lascia una finestra in cui si risponde ancora alla
// vecchia maniera) si confronta questo numero. Vive QUI, accanto alle uniche
// funzioni che possono cambiarli, cosi' non c'e' un punto di aggiornamento da
// ricordarsi di chiamare.
const _revComandi = new Map();
const _cambiati = (channel) => {
  const ch = String(channel || '').toLowerCase();
  _revComandi.set(ch, (_revComandi.get(ch) || 0) + 1);
};
export function revisioneComandi(channel) {
  return _revComandi.get(String(channel || '').toLowerCase()) || 0;
}

export const commands = {
  list(channel) { return db.prepare('SELECT name, response FROM commands WHERE channel=? ORDER BY name').all(channel); },
  get(channel, name) { return db.prepare('SELECT response FROM commands WHERE channel=? AND name=?').get(channel, name.toLowerCase())?.response ?? null; },
  set(channel, name, response, by = '') {
    db.prepare(`INSERT INTO commands (channel, name, response, created_by, ts) VALUES (?,?,?,?,?)
      ON CONFLICT(channel, name) DO UPDATE SET response=excluded.response, created_by=excluded.created_by, ts=excluded.ts`)
      .run(channel, name.toLowerCase(), response, by, now());
    _cambiati(channel);
  },
  remove(channel, name) { db.prepare('DELETE FROM commands WHERE channel=? AND name=?').run(channel, name.toLowerCase()); _cambiati(channel); },
};

// ------------------------------------------------- dirette gia' annunciate
// A cosa serve: un avviso «e' live» non deve partire due volte per la stessa
// diretta. Il conteggio e' PER PIATTAFORMA, perche' si puo' essere in diretta
// su Twitch e su Kick insieme: se il ricordo fosse uno solo, il secondo avviso
// cancellerebbe il ricordo del primo e la prossima volta si ripeterebbe.
export const dirette = {
  gia(channel, piattaforma, direttaId) {
    const id = String(direttaId || '');
    if (!id) return false;                        // senza id non si puo' sapere: meglio avvisare
    const r = db.prepare('SELECT diretta_id FROM dirette_annunciate WHERE channel=? AND piattaforma=?')
      .get(String(channel).toLowerCase(), String(piattaforma));
    return r?.diretta_id === id;
  },
  segna(channel, piattaforma, direttaId) {
    const id = String(direttaId || '');
    if (!id) return;
    db.prepare(`INSERT INTO dirette_annunciate (channel, piattaforma, diretta_id, ts) VALUES (?,?,?,?)
      ON CONFLICT(channel, piattaforma) DO UPDATE SET diretta_id=excluded.diretta_id, ts=excluded.ts`)
      .run(String(channel).toLowerCase(), String(piattaforma), id, now());
  },
  dimentica(channel, piattaforma) {
    db.prepare('DELETE FROM dirette_annunciate WHERE channel=? AND piattaforma=?')
      .run(String(channel).toLowerCase(), String(piattaforma));
  },
};

// ---------------------------------------------------------------- clip
export const clips = {
  log(channel, clipId, url, reason) {
    db.prepare('INSERT INTO clips (channel, clip_id, url, reason, ts) VALUES (?,?,?,?,?)').run(channel, clipId, url, reason, now());
  },
  recent(channel, limit = 20) {
    return db.prepare('SELECT * FROM clips WHERE channel=? ORDER BY ts DESC LIMIT ?').all(channel, limit);
  },
  lastTs(channel) { return db.prepare('SELECT MAX(ts) t FROM clips WHERE channel=?').get(channel)?.t ?? 0; },
};

// ---------------------------------------------------------------- conoscenza
// -------------------------------------------------- la SCHEDA dello streamer
// Chi è, detto da lui. Non è conoscenza fra le altre: è il fondo su cui tutto il
// resto si appoggia, e per questo sta SEMPRE nel prompt in un blocco suo, senza
// gareggiare con le domande e risposte per un posto.
//
// Un campo per domanda vera, con un tetto stretto: due righe che il bot legge
// davvero valgono più di una biografia che gli riempie il contesto. `dove` è
// l'unico che va riportato alla lettera — dentro ci sono gli indirizzi.
export const SCHEDA_CAMPI = {
  chi: 240,
  faccio: 240,
  orari: 160,
  dove: 240,
  chiamami: 40,
  evita: 240,
};

export function schedaPulita(grezza) {
  const out = {};
  for (const [campo, max] of Object.entries(SCHEDA_CAMPI)) {
    const v = String((grezza || {})[campo] ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
    if (v) out[campo] = v;
  }
  return out;
}

export const QUANDO_CONOSCENZA = ['sempre', 'live', 'offline'];

export const knowledge = {
  add(channel, { domanda, risposta, fonte = 'manuale', quando = 'sempre', fissata = false }) {
    const q = QUANDO_CONOSCENZA.includes(quando) ? quando : 'sempre';
    db.prepare('INSERT INTO knowledge (channel, domanda, risposta, fonte, quando, fissata, ts) VALUES (?,?,?,?,?,?,?)')
      .run(channel, String(domanda).slice(0, 300), String(risposta).slice(0, 450), fonte, q, fissata ? 1 : 0, now());
    // massimo 500 voci per canale: si scartano le più vecchie non manuali, poi le più vecchie
    db.prepare(`DELETE FROM knowledge WHERE channel=? AND id NOT IN (
      SELECT id FROM knowledge WHERE channel=? ORDER BY (fonte='manuale') DESC, ts DESC LIMIT 500)`)
      .run(channel, channel);
  },
  list(channel) {
    // `ts` è in millisecondi: due voci aggiunte nello stesso istante hanno la
    // stessa data, e ordinare solo per data lascerebbe decidere al caso quale
    // viene prima. L'id spareggia, e "più recente" resta una cosa sola.
    return db.prepare('SELECT * FROM knowledge WHERE channel=? ORDER BY ts DESC, id DESC').all(channel)
      .map((r) => ({ ...r, fissata: !!r.fissata, quando: r.quando || 'sempre' }));
  },
  // Cambia l'AMBITO di una voce senza riscriverla: capita di sbagliare il
  // «quando», non la risposta — e riscrivere tutto per correggere un menù è il
  // modo di non correggerlo mai.
  setAmbito(channel, id, { quando, fissata } = {}) {
    const r = db.prepare('SELECT id FROM knowledge WHERE channel=? AND id=?').get(channel, Number(id) || 0);
    if (!r) return false;
    if (quando !== undefined && QUANDO_CONOSCENZA.includes(quando)) {
      db.prepare('UPDATE knowledge SET quando=? WHERE id=?').run(quando, r.id);
    }
    if (fissata !== undefined) db.prepare('UPDATE knowledge SET fissata=? WHERE id=?').run(fissata ? 1 : 0, r.id);
    return true;
  },
  remove(channel, id) { db.prepare('DELETE FROM knowledge WHERE channel=? AND id=?').run(channel, id); },
  clearBySource(channel, fonte) { db.prepare('DELETE FROM knowledge WHERE channel=? AND fonte=?').run(channel, fonte); },
  count(channel) { return db.prepare('SELECT COUNT(*) c FROM knowledge WHERE channel=?').get(channel).c; },
};

// La campanella del pannello (features/notifiche.js).
const NOTIFICHE_MAX = 60;
const NOTIFICHE_MS = 90 * 24 * 3600_000;
export const notificheDb = {
  segna(channel, { genere, gruppo, titolo, testo, vai, chiave, ora }) {
    db.prepare(`INSERT INTO notifiche (channel, gruppo, genere, titolo, testo, vai, volta, ts) VALUES (?,?,?,?,?,?,?,?)
      ON CONFLICT(channel, gruppo) DO UPDATE SET genere=excluded.genere, titolo=excluded.titolo, testo=excluded.testo, vai=excluded.vai,
        quante=CASE WHEN letta>0 THEN 1 ELSE quante+1 END, letta=0, volta=excluded.volta, ts=excluded.ts
      WHERE excluded.volta='' OR excluded.volta<>volta`)
      .run(channel, gruppo, genere, JSON.stringify(titolo ?? ''), JSON.stringify(testo ?? ''), vai, chiave, ora);
    db.prepare(`DELETE FROM notifiche WHERE channel=? AND (ts<? OR id NOT IN (SELECT id FROM notifiche WHERE channel=? ORDER BY ts DESC, id DESC LIMIT ?))`)
      .run(channel, ora - NOTIFICHE_MS, channel, NOTIFICHE_MAX);
  },
  elenco(channel) { return db.prepare('SELECT * FROM notifiche WHERE channel=? ORDER BY ts DESC, id DESC').all(channel); },
  lette(channel, ids, ora = now()) {
    const q = db.prepare('UPDATE notifiche SET letta=? WHERE channel=? AND id=? AND letta=0');
    for (const id of ids) q.run(ora, channel, id);
  },
  togli(channel, id) { return db.prepare('DELETE FROM notifiche WHERE channel=? AND id=?').run(channel, id).changes > 0; },
  svuota(channel) { db.prepare('DELETE FROM notifiche WHERE channel=? AND letta>0').run(channel); },
  risolvi(channel, gruppo) { return db.prepare('DELETE FROM notifiche WHERE channel=? AND gruppo=?').run(channel, gruppo).changes > 0; },
};

// I modi di chiedere imparati in chat (ai/intesa.js). Chi l'ha scritto non c'e'.
const MODI_MAX = 300;
const CANALI_PER_TUTTI = 3;
export const modiDiChiedere = {
  // Quelli del canale vincono; dove il canale non ha mai sentito niente vale
  // quello che hanno confermato almeno tre altri.
  leggi(channel, firma) {
    const out = new Map(db.prepare(`SELECT argomento, SUM(si) si, SUM(no) no FROM modi_chiesti
      WHERE firma=? AND comune=1 AND channel<>? GROUP BY argomento HAVING SUM(CASE WHEN si>no THEN 1 ELSE 0 END)>=?`)
      .all(firma, channel, CANALI_PER_TUTTI).filter((r) => r.si > r.no).map((r) => [r.argomento, r]));
    for (const r of db.prepare('SELECT argomento, si, no FROM modi_chiesti WHERE channel=? AND firma=?').all(channel, firma)) out.set(r.argomento, r);
    return out;
  },
  segna(channel, firma, { chiave, comune }, giusto) {
    if (!firma || !chiave) return;
    db.prepare(`INSERT INTO modi_chiesti (channel, firma, argomento, comune, si, no, ts) VALUES (?,?,?,?,?,?,?)
      ON CONFLICT(channel, firma, argomento) DO UPDATE SET si=si+excluded.si, no=no+excluded.no, ts=excluded.ts`)
      .run(channel, String(firma).slice(0, 160), String(chiave).slice(0, 160), comune ? 1 : 0, giusto ? 1 : 0, giusto ? 0 : 1, now());
    db.prepare(`DELETE FROM modi_chiesti WHERE channel=? AND rowid NOT IN (
      SELECT rowid FROM modi_chiesti WHERE channel=? ORDER BY ts DESC, rowid DESC LIMIT ?)`).run(channel, channel, MODI_MAX);
  },
  list(channel) {
    return db.prepare('SELECT rowid id, firma, argomento chiave, si, no, ts FROM modi_chiesti WHERE channel=? AND si>no ORDER BY ts DESC, rowid DESC').all(channel);
  },
  remove(channel, id) { db.prepare('DELETE FROM modi_chiesti WHERE channel=? AND rowid=?').run(channel, id); },
  clear(channel) { db.prepare('DELETE FROM modi_chiesti WHERE channel=?').run(channel); },
};

// -------------------------------------------------- linee guida (regole di "lia")
// I limiti/regole che lo streamer le dà (in privato o dalla dashboard): lei li
// SALVA e li rispetta sempre. Sono del proprietario, valgono su tutti i suoi modi.
const GUIDA_DOVE = ['ovunque', 'twitch', 'tg', 'tg-privato'];
// Quante regole arrivano al cervello, e quindi quante se ne possono tenere: una
// regola salvata e' una promessa («le rispetta sempre»), e una tredicesima che
// non arriva mai al modello sarebbe una promessa rotta senza dirlo.
export const GUIDE_MAX = 12;
const GUIDA_CONCHI = ['tutti', 'solo-me', 'tranne-me'];

export const guide = {
  list(channel) {
    return db.prepare('SELECT id, testo, dove, con_chi, ts FROM linee_guida WHERE channel=? ORDER BY ts ASC')
      .all(String(channel).toLowerCase());
  },
  testi(channel, max = GUIDE_MAX) {
    return this.list(channel).slice(-max).map((r) => r.testo);
  },
  // Solo le regole che valgono NEL CONTESTO attuale (piattaforma + con chi).
  // contesto = { piattaforma:'twitch'|'telegram', privato:bool, sonoIo:bool }
  applicabili(channel, contesto = {}, max = GUIDE_MAX) {
    const { piattaforma = 'twitch', privato = false, sonoIo = false } = contesto;
    const sue = this.list(channel).filter((g) => {
      const dove = g.dove || 'ovunque';
      let doveOk = true;
      if (dove === 'twitch') doveOk = piattaforma === 'twitch';
      else if (dove === 'tg') doveOk = piattaforma === 'telegram';
      else if (dove === 'tg-privato') doveOk = piattaforma === 'telegram' && privato && sonoIo;
      if (!doveOk) return false;
      const con = g.con_chi || 'tutti';
      if (con === 'solo-me') return sonoIo === true;
      if (con === 'tranne-me') return sonoIo === false;
      return true;
    }).slice(-max).map((g) => g.testo);   // chi ne aveva di piu' da prima: le piu' recenti
    // Il genere con cui il bot parla di se' non e' una regola che lo streamer
    // scrive: e' un'impostazione, e vale sempre. Sta QUI perche' qui nascono le
    // regole che arrivano al modello, e i punti che le chiedono sono sei: messa
    // in uno solo vale anche per il settimo, quando ci sara'.
    // In testa e fuori dal conto delle sue: se consumasse un posto, la
    // dodicesima regola dello streamer sparirebbe per far spazio a questa.
    const imp = streamers.get(channel)?.settings || {};
    const testa = [];
    // Il CARATTERE, scritto dallo streamer con parole sue: «sei tagliente e
    // sarcastica», «sei dolcissima e chiami tutti tesoro». Sta prima delle regole
    // perche' e' chi il bot E', mentre quelle sono cosa deve fare. Passa dalla
    // stessa strada del genere per la stessa ragione: sei punti chiedono le
    // regole al modello, e una cosa messa qui vale anche per il settimo.
    const car = String(imp.carattere || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (car) testa.push(`Il tuo carattere, deciso da chi ti ha creato: ${car}`);
    testa.push(istruzioneGenere(imp.genere));
    // In testa e fuori dal conto delle sue: se consumassero un posto, le ultime
    // regole dello streamer sparirebbero per far spazio a queste.
    return [...testa.filter(Boolean), ...sue];
  },
  // Torna { ok, id } o { ok: false, pieno: true } quando le regole sono gia'
  // GUIDE_MAX: si toglie prima una di quelle che ci sono, niente sparisce da solo.
  add(channel, testo, ambito = {}) {
    const t = String(testo || '').replace(/\s+/g, ' ').trim().slice(0, 300);
    if (t.length < 3) return { ok: false };
    const dove = GUIDA_DOVE.includes(ambito.dove) ? ambito.dove : 'ovunque';
    const con_chi = GUIDA_CONCHI.includes(ambito.con_chi) ? ambito.con_chi : 'tutti';
    const c = String(channel).toLowerCase();
    const gia = db.prepare('SELECT id FROM linee_guida WHERE channel=? AND lower(testo)=lower(?) LIMIT 1').get(c, t);
    if (gia) { db.prepare('UPDATE linee_guida SET dove=?, con_chi=? WHERE id=?').run(dove, con_chi, gia.id); return { ok: true, id: gia.id }; }
    if (this.count(c) >= GUIDE_MAX) return { ok: false, pieno: true };
    const info = db.prepare('INSERT INTO linee_guida(channel, testo, dove, con_chi, ts) VALUES(?,?,?,?,?)').run(c, t, dove, con_chi, now());
    return { ok: true, id: info.lastInsertRowid };
  },
  remove(channel, id) {
    db.prepare('DELETE FROM linee_guida WHERE channel=? AND id=?').run(String(channel).toLowerCase(), Number(id) || 0);
  },
  removeByIndex(channel, idx) {
    const item = this.list(channel)[Number(idx) - 1];
    if (item) this.remove(channel, item.id);
    return item || null;
  },
  count(channel) {
    return db.prepare('SELECT COUNT(*) c FROM linee_guida WHERE channel=?').get(String(channel).toLowerCase()).c;
  },
  // Deduce l'AMBITO da come è scritta la regola in linguaggio naturale.
  interpreta(testo) {
    const t = String(testo || '').toLowerCase();
    let dove = 'ovunque';
    const suTg = /\b(telegram|tg)\b/.test(t) || /\bqui\b/.test(t);
    const privato = /\bin privato\b|\bprivato\b|\bsolo (con|a) (me|te)\b/.test(t);
    if (/\btwitch\b|\bin diretta\b|\blive\b|\bin chat\b/.test(t)) dove = 'twitch';
    else if (suTg && privato) dove = 'tg-privato';
    else if (suTg) dove = 'tg';
    let con_chi = 'tutti';
    if (/\b(tranne|eccetto|a parte)\s+(me|te)\b|\bche non sia (io|me|te)\b|\bnon sia (io|me|te)\b|\ba nessun\w*\b|\b(gli|agli|con gli) altri\b|\bsconosciut\w*\b/.test(t)) con_chi = 'tranne-me';
    else if (/\b(solo|soltanto)\s+(con|a|per)\s+(me|te)\b|\bsolo io\b|\bsolo tu\b/.test(t)) con_chi = 'solo-me';
    if (con_chi === 'solo-me' && suTg && privato) dove = 'tg-privato';
    return { dove, con_chi };
  },
  // Descrizione umana dell'ambito (per la dashboard e le conferme su Telegram).
  descriviAmbito({ dove = 'ovunque', con_chi = 'tutti' } = {}) {
    const d = { ovunque: 'ovunque', twitch: 'in chat Twitch', tg: 'su Telegram', 'tg-privato': 'in privato su Telegram' }[dove] || 'ovunque';
    const c = { tutti: 'con tutti', 'solo-me': 'solo con te', 'tranne-me': 'con tutti tranne te' }[con_chi] || 'con tutti';
    return `${c}, ${d}`;
  },
};

// -------------------------------------------------- alert a punti canale (Twitch)
// Mappa un premio a punti canale (reward Twitch) a un alert: un effetto/suono e/o
// un messaggio in chat. Quando lo spettatore riscatta (spendendo i suoi punti),
// il bot spara l'alert. Per canale.
export const pointAlerts = {
  list(channel) {
    return db.prepare('SELECT reward_id, titolo, costo, effetto, suono, testo, opzioni, tempo, ts FROM point_alerts WHERE channel=? ORDER BY ts DESC')
      .all(String(channel).toLowerCase());
  },
  getByReward(channel, rewardId) {
    return db.prepare('SELECT reward_id, titolo, costo, effetto, suono, testo, opzioni, tempo FROM point_alerts WHERE channel=? AND reward_id=?')
      .get(String(channel).toLowerCase(), String(rewardId)) || null;
  },
  add(channel, { rewardId, titolo, costo, effetto, suono, testo, opzioni }) {
    db.prepare(`INSERT INTO point_alerts(channel, reward_id, titolo, costo, effetto, suono, testo, opzioni, ts)
      VALUES(?,?,?,?,?,?,?,?,?)
      ON CONFLICT(channel, reward_id) DO UPDATE SET titolo=excluded.titolo, costo=excluded.costo,
        effetto=excluded.effetto, suono=excluded.suono, testo=excluded.testo, opzioni=excluded.opzioni`)
      .run(String(channel).toLowerCase(), String(rewardId), String(titolo || '').slice(0, 60),
           Math.max(0, Math.round(Number(costo) || 0)), String(effetto || '').slice(0, 24),
           String(suono || '').slice(0, 24), String(testo || '').slice(0, 300),
           String(opzioni || '').slice(0, 400), now());
  },
  remove(channel, rewardId) {
    db.prepare('DELETE FROM point_alerts WHERE channel=? AND reward_id=?').run(String(channel).toLowerCase(), String(rewardId));
  },
  // L'effetto e il messaggio se ne vanno, la scelta del tempo resta: sono due
  // cose dello stesso premio, e toglierne una non deve cancellare l'altra.
  togliAvviso(channel, rewardId) {
    const ch = String(channel).toLowerCase();
    const r = this.getByReward(ch, rewardId);
    if (!r) return;
    if (r.tempo) db.prepare("UPDATE point_alerts SET effetto='', suono='', testo='', opzioni='' WHERE channel=? AND reward_id=?").run(ch, String(rewardId));
    else this.remove(ch, rewardId);
  },
  // LA SCELTA DEL TEMPO di un premio (premi-tempo.js, normTempo), senza
  // toccare effetto e messaggio. `tempo` null la toglie: il premio torna a
  // durare quanto dice il suo nome.
  impostaTempo(channel, { rewardId, titolo, costo, tempo }) {
    const ch = String(channel).toLowerCase();
    const id = String(rewardId);
    const json = tempo ? JSON.stringify(tempo).slice(0, 1000) : '';
    const r = this.getByReward(ch, id);
    if (!r) {
      if (!json) return;
      db.prepare(`INSERT INTO point_alerts(channel, reward_id, titolo, costo, effetto, suono, testo, opzioni, tempo, ts)
        VALUES(?,?,?,?,'','','','',?,?)`).run(ch, id, String(titolo || '').slice(0, 60), Math.max(0, Math.round(Number(costo) || 0)), json, now());
      return;
    }
    if (!json && !r.effetto && !r.suono && !r.testo) { this.remove(ch, id); return; }
    db.prepare('UPDATE point_alerts SET tempo=?, titolo=CASE WHEN ?<>\'\' THEN ? ELSE titolo END WHERE channel=? AND reward_id=?')
      .run(json, String(titolo || ''), String(titolo || '').slice(0, 60), ch, id);
  },
};

// -------------------------------------------------- diario di crescita di "lia"
// Il suo "percorso": a ogni risveglio (avvio del server) e ogni tanto si chiede
// cosa le manca per capire meglio, e se lo annota. È qui che tiene traccia dei
// suoi obiettivi e di ciò che via via impara. Solo del proprietario, per canale.
export const diario = {
  add(channel, tipo, testo) {
    const t = String(testo || '').replace(/\s+/g, ' ').trim().slice(0, 400);
    if (t.length < 3) return;
    const c = String(channel).toLowerCase();
    db.prepare('INSERT INTO diario(channel, tipo, testo, ts) VALUES(?,?,?,?)')
      .run(c, String(tipo || 'nota').slice(0, 20), t, now());
    db.prepare(`DELETE FROM diario WHERE channel=? AND id NOT IN (
      SELECT id FROM diario WHERE channel=? ORDER BY ts DESC LIMIT 100)`).run(c, c);
  },
  latest(channel) {
    return db.prepare('SELECT tipo, testo, ts FROM diario WHERE channel=? ORDER BY ts DESC LIMIT 1')
      .get(String(channel).toLowerCase()) || null;
  },
  list(channel, n = 20) {
    return db.prepare('SELECT tipo, testo, ts FROM diario WHERE channel=? ORDER BY ts DESC LIMIT ?')
      .all(String(channel).toLowerCase(), n);
  },
};

// ---------------------------------------------------------------- effetti & suoni

// Normalizza un comando effetto: minuscolo, solo [a-z0-9_], 1..24 caratteri.
export function normComando(s) {
  return String(s || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 24);
}

// Base di partenza per il comando, ricavata dal nome del file caricato: via
// l'estensione, i separatori diventano "_".
export function baseDaFile(nomeFile) {
  return normComando(String(nomeFile || '').replace(/\.[^.]+$/, '').replace(/[\s.\-]+/g, '_'));
}

const MAX_EFFETTI = 60;   // tetto di effetti per canale

// La LIBRERIA e' fatta di media: righe con un file. Un effetto disegnato e' un
// comando come gli altri, ma non e' un media, e quindi non si condivide, non
// si importa e non compare dove si sceglie un media.
export const TIPI_MEDIA = ['audio', 'immagine', 'video'];
const SOLO_MEDIA = " AND tipo IN ('audio','immagine','video')";
export const SCHERMI = ['', 'riempi', 'intero'];

const SIGLA_ALFABETO = 'ABCDEFGHJKMNPQRTUVWXY346789';
function nuovaSigla() {
  for (let i = 0; i < 50; i++) {
    const b = crypto.randomBytes(6);
    const s = [...b].map((x) => SIGLA_ALFABETO[x % SIGLA_ALFABETO.length]).join('');
    if (!db.prepare('SELECT 1 FROM effects WHERE sigla=?').get(s)) return s;
  }
  throw new Error('sigla: nessuna libera');
}
// «sb-K7QX3A» se l'effetto e' condiviso, «pincopallo02-K7QX3A» se e' solo suo
export const codiceEffetto = (e) => (e?.sigla ? `${e.pubblico ? 'sb' : e.channel}-${e.sigla}` : '');

export const effects = {
  // un effetto dal suo codice: un condiviso lo trova chiunque, uno privato solo il suo canale
  byCodice(codice, channel = '') {
    const t = String(codice || '').trim(), i = t.lastIndexOf('-');
    const chi = t.slice(0, i).toLowerCase(), sigla = t.slice(i + 1).toUpperCase();
    if (i < 2 || !/^[a-z0-9_]{2,25}$/.test(chi) || !/^[A-Z0-9]{6}$/.test(sigla)) return null;
    if (chi === 'sb') return db.prepare('SELECT * FROM effects WHERE sigla=? AND pubblico=1 AND attivo=1').get(sigla) || null;
    if (chi !== String(channel || '').toLowerCase()) return null;
    return db.prepare('SELECT * FROM effects WHERE sigla=? AND channel=? AND attivo=1').get(sigla, chi) || null;
  },
  // le righe senza sigla (nate prima delle sigle) ne prendono una
  siglaTutti() {
    const senza = db.prepare("SELECT id FROM effects WHERE sigla=''").all();
    for (const r of senza) db.prepare("UPDATE effects SET sigla=? WHERE id=? AND sigla=''").run(nuovaSigla(), r.id);
    return senza.length;
  },
  list(channel) {
    return db.prepare('SELECT * FROM effects WHERE channel=? ORDER BY comando').all(channel);
  },
  // solo effetti ATTIVI (usato dal trigger in chat)
  get(channel, comando) {
    const c = normComando(comando);
    if (!c) return null;
    return db.prepare('SELECT * FROM effects WHERE channel=? AND comando=? AND attivo=1').get(channel, c) || null;
  },
  count(channel) {
    return db.prepare('SELECT COUNT(*) c FROM effects WHERE channel=?').get(channel).c;
  },
  // Ogni media caricato entra nella libreria con una PROPRIA identità: il comando.
  // Da una base (nome file, nome nella libreria, comando d'origine) si conia un
  // comando libero nel canale, così un caricamento non ne cancella mai un altro.
  // `tieni` = comando già assegnato a quel campo: se la base coincide, lo si
  // riusa (ricaricare lo stesso file lo sostituisce, non ne accumula copie).
  comandoLibero(channel, base, tieni = '') {
    const b = normComando(base) || 'media';
    if (tieni && normComando(tieni) === b) return b;
    let c = b, n = 2;
    while (this.get(channel, c)) { c = normComando(b + '_' + n) || (b + String(n)); n++; if (n > 99) break; }
    return c;
  },
  // Inserisce o SOSTITUISCE (UPSERT su channel+comando). Se esisteva già,
  // ritorna il vecchio nome file (così il chiamante può cancellarlo dal disco),
  // altrimenti null. Applica il tetto MAX_EFFETTI solo ai comandi nuovi.
  add(channel, { comando, tipo, file, tier, cooldown, volume, durata }) {
    const c = normComando(comando);
    if (!c) throw new Error('comando non valido');
    const esistente = db.prepare('SELECT file FROM effects WHERE channel=? AND comando=?').get(channel, c);
    if (!esistente && this.count(channel) >= MAX_EFFETTI) {
      throw new Error(`hai raggiunto il massimo di ${MAX_EFFETTI} effetti`);
    }
    db.prepare(`INSERT INTO effects (channel, comando, tipo, file, tier, cooldown, volume, durata, attivo, ts, sigla)
      VALUES (?,?,?,?,?,?,?,?,1,?,?)
      ON CONFLICT(channel, comando) DO UPDATE SET
        tipo=excluded.tipo, file=excluded.file, tier=excluded.tier,
        cooldown=excluded.cooldown, volume=excluded.volume, durata=excluded.durata,
        disegno='', attivo=1, ts=excluded.ts`)
      .run(channel, c, tipo, file, tier, cooldown, volume, durata, now(), nuovaSigla());
    return esistente?.file || null;
  },
  // Un effetto DISEGNATO: nessun file, i parametri in `disegno` (JSON gia'
  // normalizzato dal chiamante). Un comando che e' gia' di un media non si
  // prende: sostituirlo cancellerebbe il file di qualcun altro senza dirlo.
  // Un effetto senza file: un disegno (a tutto schermo) o un lancio (docs/LANCI.md).
  // I parametri stanno nella colonna `disegno`, in JSON gia' normalizzato.
  addDisegno(channel, { comando, disegno, tier, cooldown, volume, durata }, tipo = 'disegno') {
    if (tipo !== 'disegno' && tipo !== 'lancio') throw new Error('tipo non valido');
    const c = normComando(comando);
    if (!c) throw new Error('comando non valido');
    const esistente = db.prepare('SELECT tipo FROM effects WHERE channel=? AND comando=?').get(channel, c);
    if (esistente && esistente.tipo !== tipo) throw new Error(`il comando !${c} è già di un altro effetto`);
    if (!esistente && this.count(channel) >= MAX_EFFETTI) throw new Error(`hai raggiunto il massimo di ${MAX_EFFETTI} effetti`);
    db.prepare(`INSERT INTO effects (channel, comando, tipo, file, tier, cooldown, volume, durata, disegno, schermo, attivo, ts, sigla)
      VALUES (?,?,?,'',?,?,?,?,?,'',1,?,?)
      ON CONFLICT(channel, comando) DO UPDATE SET
        tier=excluded.tier, cooldown=excluded.cooldown, volume=excluded.volume,
        durata=excluded.durata, disegno=excluded.disegno, attivo=1, ts=excluded.ts`)
      .run(channel, c, tipo, tier, cooldown, volume, durata, disegno, now(), nuovaSigla());
    return c;
  },
  addLancio(channel, dati) { return this.addDisegno(channel, dati, 'lancio'); },
  // Dove appare un media visivo. Solo immagini e video: un audio non si vede,
  // e un disegno nasce gia' a tutto schermo. true se l'ha cambiato.
  setSchermo(channel, id, schermo) {
    if (!SCHERMI.includes(schermo)) return false;
    const info = db.prepare("UPDATE effects SET schermo=? WHERE channel=? AND id=? AND tipo IN ('immagine','video')")
      .run(schermo, channel, id);
    return info.changes > 0;
  },
  // Lo scontorno di un video: '' lo toglie. true se l'ha cambiato.
  setChroma(channel, id, chroma) {
    const info = db.prepare("UPDATE effects SET chroma=? WHERE channel=? AND id=? AND tipo='video'").run(String(chroma || ''), channel, id);
    return info.changes > 0;
  },
  // Elimina un effetto e ritorna i nomi file da cancellare dal disco (media +
  // eventuale audio abbinato della COMBO), o null se non esisteva.
  remove(channel, id) {
    const r = db.prepare('SELECT file, suono_file FROM effects WHERE channel=? AND id=?').get(channel, id);
    if (!r) return null;
    db.prepare('DELETE FROM effects WHERE channel=? AND id=?').run(channel, id);
    return { file: r.file, suonoFile: r.suono_file || '' };
  },
  // Posizione/dimensione/rotazione a schermo di un effetto (gestite dall'Overlay
  // Studio). xy = { x, y, s, r } oppure null per rimetterlo al centro. Ritorna
  // true se l'effetto esiste. I valori arrivano già validati dal chiamante.
  setPos(channel, comando, xy) {
    const c = normComando(comando);
    if (!c) return false;
    const px = xy && xy.x != null ? Math.round(xy.x) : null;
    const py = xy && xy.y != null ? Math.round(xy.y) : null;
    const s = xy && xy.s != null ? Math.round(xy.s) : 100;
    const r = xy && xy.r != null ? Math.round(xy.r) : 0;
    const info = db.prepare('UPDATE effects SET posx=?, posy=?, scala=?, rot=? WHERE channel=? AND comando=?')
      .run(px, py, s, r, channel, c);
    return info.changes > 0;
  },

  // ---- Libreria condivisa ----------------------------------------------------
  // Rende un effetto pubblico/privato + titolo mostrato nella libreria. L'autore
  // (creatore originale) NON viene mai sovrascritto una volta impostato. true se esiste.
  setPubblico(channel, id, { pubblico, nome, autore } = {}) {
    const r = db.prepare('SELECT autore, tipo FROM effects WHERE channel=? AND id=?').get(channel, id);
    if (!r || !TIPI_MEDIA.includes(r.tipo)) return false;
    const aut = (r.autore && r.autore.trim()) ? r.autore : String(autore || channel).toLowerCase();
    db.prepare('UPDATE effects SET pubblico=?, nome=?, autore=? WHERE channel=? AND id=?')
      .run(pubblico ? 1 : 0, String(nome || '').slice(0, 60), aut, channel, id);
    return true;
  },
  // Aggancia (o toglie, con '') un audio abbinato a un'immagine/video (COMBO).
  attachSuono(channel, id, suonoFile) {
    const info = db.prepare('UPDATE effects SET suono_file=? WHERE channel=? AND id=?')
      .run(String(suonoFile || ''), channel, id);
    return info.changes > 0;
  },
  // Effetto per id in un canale (per pubblicare/combinare/eliminare da UI).
  byId(channel, id) {
    return db.prepare('SELECT * FROM effects WHERE channel=? AND id=?').get(channel, id) || null;
  },
  // Effetto PUBBLICO per id, di qualsiasi canale: per import e anteprima sicura.
  pubblicoById(id) {
    return db.prepare('SELECT * FROM effects WHERE id=? AND pubblico=1 AND attivo=1' + SOLO_MEDIA).get(id) || null;
  },
  // Elenco della LIBRERIA CONDIVISA: effetti pubblici, filtrabili per tipo/testo,
  // opzionalmente escludendo un canale (di norma il proprio). Prima i più usati.
  sharedList({ tipo, q, escludi, limit = 120 } = {}) {
    let sql = 'SELECT * FROM effects WHERE pubblico=1 AND attivo=1' + SOLO_MEDIA;
    const args = [];
    if (tipo && ['audio', 'immagine', 'video'].includes(tipo)) { sql += ' AND tipo=?'; args.push(tipo); }
    if (escludi) { sql += ' AND channel<>?'; args.push(String(escludi).toLowerCase()); }
    if (q && String(q).trim()) { sql += ' AND (comando LIKE ? OR nome LIKE ?)'; const p = '%' + String(q).trim() + '%'; args.push(p, p); }
    sql += ' ORDER BY usi DESC, ts DESC LIMIT ?';
    args.push(Math.max(1, Math.min(300, Math.round(limit) || 120)));
    return db.prepare(sql).all(...args);
  },
  incUsi(id) { db.prepare('UPDATE effects SET usi=usi+1 WHERE id=?').run(id); },
  // I MIEI effetti (di un canale), pubblici o privati, filtrabili per tipo. Servono
  // alla libreria delle grafiche: le tue immagini si riusano SEMPRE, anche se non
  // le hai rese pubbliche.
  myList({ channel, tipo, limit = 120 } = {}) {
    let sql = 'SELECT * FROM effects WHERE channel=? AND attivo=1' + SOLO_MEDIA;
    const args = [String(channel || '').toLowerCase()];
    if (tipo && ['audio', 'immagine', 'video'].includes(tipo)) { sql += ' AND tipo=?'; args.push(tipo); }
    sql += ' ORDER BY ts DESC LIMIT ?';
    args.push(Math.max(1, Math.min(300, Math.round(limit) || 120)));
    return db.prepare(sql).all(...args);
  },
  // Effetto per id di QUALSIASI canale (senza vincolo di pubblico): serve al media
  // server per lasciar vedere al PROPRIETARIO anche i propri media non pubblici.
  anyById(id) { return db.prepare('SELECT * FROM effects WHERE id=? AND attivo=1').get(id) || null; },
  // un canale usa questo file? (fa da permesso per servirlo: un file dell'archivio
  // si serve a un canale solo se una sua riga lo richiama)
  usaFile(channel, file) {
    return !!db.prepare('SELECT 1 FROM effects WHERE channel=? AND (file=? OR suono_file=?)').get(String(channel).toLowerCase(), String(file), String(file));
  },
  // le righe che hanno ancora un file fuori dall'archivio (da spostare)
  // (dopo l'id `dopo`, in ordine: una riga il cui file non c'e' piu' non ferma le altre)
  fuoriArchivio(dopo = 0, limite = 50) {
    return db.prepare("SELECT id, channel, file, suono_file FROM effects WHERE id>? AND ((file<>'' AND file NOT LIKE 'a\\_%' ESCAPE '\\') OR (suono_file<>'' AND suono_file NOT LIKE 'a\\_%' ESCAPE '\\')) ORDER BY id LIMIT ?").all(dopo, limite);
  },
  // un file della riga e' passato all'archivio: solo se e' ancora quello di prima
  rinomina(id, colonna, da, a) {
    if (colonna !== 'file' && colonna !== 'suono_file') return false;
    return db.prepare(`UPDATE effects SET ${colonna}=? WHERE id=? AND ${colonna}=?`).run(String(a), id, String(da)).changes > 0;
  },
};

// IL REGISTRO DELL'ARCHIVIO (docs/ARCHIVIO.md): quanto pesa ogni file, e chi lo
// usa. Un file si toglie dal disco solo quando nessuna riga, di nessun canale,
// lo richiama piu'.
export const archivioDb = {
  segna(nome, byte, ora = now()) { db.prepare('INSERT OR IGNORE INTO archivio (nome, byte, ts) VALUES (?,?,?)').run(String(nome), Math.max(0, Math.trunc(Number(byte) || 0)), ora); },
  usato(nome) { return !!db.prepare('SELECT 1 FROM effects WHERE file=? OR suono_file=?').get(String(nome), String(nome)); },
  // un effetto condiviso usa questo file? (allora e' di tutti: niente firma)
  condiviso(nome, channel = '') {
    const n = String(nome);
    return channel
      ? !!db.prepare('SELECT 1 FROM effects WHERE channel=? AND (file=? OR suono_file=?) AND pubblico=1').get(String(channel).toLowerCase(), n, n)
      : !!db.prepare('SELECT 1 FROM effects WHERE (file=? OR suono_file=?) AND pubblico=1').get(n, n);
  },
  togli(nome) { db.prepare('DELETE FROM archivio WHERE nome=?').run(String(nome)); },
  // quanto occupa un canale nell'archivio: i file che usa, ognuno una volta
  byteDi(channel) {
    return db.prepare(`SELECT COALESCE(SUM(a.byte),0) AS b FROM archivio a WHERE a.nome IN (
      SELECT file FROM effects WHERE channel=? UNION SELECT suono_file FROM effects WHERE channel=?)`).get(String(channel).toLowerCase(), String(channel).toLowerCase()).b;
  },
  orfani(limite = 200) { return db.prepare('SELECT nome FROM archivio WHERE nome NOT IN (SELECT file FROM effects UNION SELECT suono_file FROM effects) LIMIT ?').all(limite).map((r) => r.nome); },
};

// ---------------------------------------------------------------- libreria sfondi (grafiche)
// Sfondi caricati dallo streamer per le grafiche social. Sono file su disco
// (in data/sfondi/<channel>/), NON dentro le impostazioni: così restano leggeri
// e riusabili, e le grafiche referenziano solo l'URL /media/<id>.
const MAX_SFONDI = 40;   // tetto di sfondi per canale (attento ai limiti di spazio)

export const sfondi = {
  list(channel) {
    return db.prepare('SELECT * FROM sfondi WHERE channel=? ORDER BY ts DESC').all(String(channel || '').toLowerCase());
  },
  count(channel) {
    return db.prepare('SELECT COUNT(*) c FROM sfondi WHERE channel=?').get(String(channel || '').toLowerCase()).c;
  },
  // Registra un nuovo sfondo (il file è già stato scritto su disco dal chiamante).
  // Applica il tetto MAX_SFONDI. Ritorna la riga appena creata (con id).
  add(channel, { file, nome }) {
    const ch = String(channel || '').toLowerCase();
    if (this.count(ch) >= MAX_SFONDI) throw new Error(`hai raggiunto il massimo di ${MAX_SFONDI} sfondi`);
    const info = db.prepare('INSERT INTO sfondi (channel, file, nome, ts) VALUES (?,?,?,?)')
      .run(ch, String(file), String(nome || '').slice(0, 60), now());
    return db.prepare('SELECT * FROM sfondi WHERE id=?').get(info.lastInsertRowid) || null;
  },
  // Sfondo per id nel canale del proprietario (per servire/eliminare in sicurezza).
  byId(channel, id) {
    return db.prepare('SELECT * FROM sfondi WHERE channel=? AND id=?').get(String(channel || '').toLowerCase(), id) || null;
  },
  // Elimina uno sfondo e ritorna il nome file da cancellare dal disco (o null).
  remove(channel, id) {
    const r = db.prepare('SELECT file FROM sfondi WHERE channel=? AND id=?').get(String(channel || '').toLowerCase(), id);
    if (!r) return null;
    db.prepare('DELETE FROM sfondi WHERE channel=? AND id=?').run(String(channel || '').toLowerCase(), id);
    return r.file;
  },
};

// ---------------------------------------------------------------- moduli (automazioni)

export const MAX_MODULI = 100;   // tetto di moduli per canale

// Deserializza una riga della tabella modules nel modello completo del modulo.
function rowToModule(r) {
  if (!r) return null;
  const cfg = safeJson(r.config);
  return {
    id: r.id,
    nome: r.nome,
    attivo: !!r.attivo,
    telegram: !!cfg.telegram,          // il modulo risponde anche nel gruppo Telegram?
    trigger: cfg.trigger || {},
    condizioni: cfg.condizioni || {},
    azioni: Array.isArray(cfg.azioni) ? cfg.azioni : [],
    altrimenti: Array.isArray(cfg.altrimenti) ? cfg.altrimenti : [],
    timerLast: Number(r.timer_last) || 0,
  };
}

// Le CONDIZIONI di un modulo, ripulite prima di finire nel database. Non e'
// pignoleria: qui dentro passa quello che manda il browser, e un elenco di
// piattaforme inventate renderebbe un comando muto senza che si capisca
// perche'. Assente o vuoto = tutte le piattaforme, che e' come si comportano
// tutti i moduli creati finora.
export const PIATTAFORME_MODULO = ['twitch', 'kick', 'youtube'];
// Limita i numeri delle condizioni a valori che hanno senso. Non e' pignoleria:
// un costo negativo REGALEREBBE monete a ogni uso, e un cooldown enorme
// spegnerebbe un comando senza che si capisca perche'.
const intero = (v, lo, hi) => {
  const n = Math.round(Number(v));
  return Number.isFinite(n) ? Math.min(hi, Math.max(lo, n)) : null;
};

function normCondizioni(c) {
  const out = { ...(c && typeof c === 'object' ? c : {}) };
  // `costo` puo' essere un numero fisso oppure un'espressione ($arg1): senza
  // questo non si potrebbe scrivere "!scommetti 100", che e' meta' dei giochi a
  // punti. Resta comunque un solo valore, letto e limitato al momento dell'uso.
  if (typeof out.costo === 'string' && out.costo.includes('$')) {
    const t = out.costo.trim().slice(0, 60);
    if (t) out.costo = t; else delete out.costo;
  } else if (out.costo !== undefined) {
    const n = intero(out.costo, 0, 1_000_000);
    if (n === null || n === 0) delete out.costo; else out.costo = n;
  }
  // `minQuantita`/`maxQuantita` sono la scala degli eventi che portano un numero
  // (i Bit di un cheer, gli spettatori di una raid, i mesi di un abbonamento).
  // Zero vuol dire «nessun limite» e sparisce: un massimo a zero fermerebbe
  // tutto invece di non fermare niente.
  for (const [campo, lo, hi] of [['minPunti', 0, 1_000_000], ['cooldownUtente', 0, 86_400],
    ['minQuantita', 0, 10_000_000], ['maxQuantita', 0, 10_000_000]]) {
    if (out[campo] === undefined || out[campo] === '' || out[campo] === null) { delete out[campo]; continue; }
    const n = intero(out[campo], lo, hi);
    if (n === null || n === 0) delete out[campo]; else out[campo] = n;
  }
  // Un tetto piu' basso del pavimento non e' una fascia: e' un refuso, e
  // lascerebbe un modulo che non puo' scattare mai senza che si capisca perche'.
  // Il pavimento e' la parte voluta di una scala («da N in su»), il tetto la
  // rifinitura: la rifinitura che contraddice la base si butta.
  if (out.maxQuantita !== undefined && out.minQuantita !== undefined
      && out.maxQuantita < out.minQuantita) delete out.maxQuantita;
  if (out.costoMessaggio !== undefined) {
    const t = String(out.costoMessaggio).slice(0, 300).trim();
    if (t) out.costoMessaggio = t; else delete out.costoMessaggio;
  }
  // «Per chi»: persone e gruppi, ripuliti in un posto solo (arrivi-regola.js).
  // Assente = per tutti, come i moduli fatti prima che esistesse.
  if (out.chi !== undefined) {
    const chi = normChi(out.chi);
    if (chi) out.chi = chi; else delete out.chi;
  }
  if (out.piattaforme !== undefined) {
    const scelte = (Array.isArray(out.piattaforme) ? out.piattaforme : [])
      .map((x) => String(x).toLowerCase())
      .filter((x) => PIATTAFORME_MODULO.includes(x));
    // tutte scelte = come non aver scelto: si tiene la forma piu' semplice
    if (!scelte.length || scelte.length === PIATTAFORME_MODULO.length) delete out.piattaforme;
    else out.piattaforme = [...new Set(scelte)];
  }
  return out;
}

export const modules = {
  list(channel) {
    return db.prepare('SELECT * FROM modules WHERE channel=? ORDER BY id').all(channel).map(rowToModule);
  },
  get(channel, id) {
    return rowToModule(db.prepare('SELECT * FROM modules WHERE channel=? AND id=?').get(channel, id));
  },
  // Inserisce o aggiorna un modulo. Se m.id esiste (per questo canale) → UPDATE,
  // altrimenti INSERT (rispettando il tetto MAX_MODULI). Ritorna l'id.
  save(channel, m) {
    const nome = String(m?.nome || '').slice(0, 80);
    const altrimenti = Array.isArray(m?.altrimenti) ? m.altrimenti : [];
    const config = JSON.stringify({
      trigger: m?.trigger?.tipo === 'arrivo' ? normTriggerArrivo(m.trigger) : (m?.trigger || {}),
      condizioni: normCondizioni(m?.condizioni),
      azioni: Array.isArray(m?.azioni) ? m.azioni : [],
      // il ramo del "no": assente quando e' vuoto, cosi' i moduli che non lo
      // usano restano esattamente com'erano
      ...(altrimenti.length ? { altrimenti } : {}),
      telegram: m?.telegram === true,
    });
    const attivo = m?.attivo === false ? 0 : 1;
    const id = Number(m?.id);
    if (Number.isFinite(id) && id > 0 &&
        db.prepare('SELECT 1 FROM modules WHERE channel=? AND id=?').get(channel, id)) {
      db.prepare('UPDATE modules SET nome=?, attivo=?, config=?, ts=? WHERE channel=? AND id=?')
        .run(nome, attivo, config, now(), channel, id);
      _cambiati(channel);
      return id;
    }
    const n = db.prepare('SELECT COUNT(*) c FROM modules WHERE channel=?').get(channel).c;
    if (n >= MAX_MODULI) throw new Error(`hai raggiunto il massimo di ${MAX_MODULI} moduli`);
    const info = db.prepare('INSERT INTO modules (channel, nome, attivo, config, ts) VALUES (?,?,?,?,?)')
      .run(channel, nome, attivo, config, now());
    _cambiati(channel);
    return Number(info.lastInsertRowid);
  },
  // Con il modulo se ne vanno i segni delle sue accoglienze: un modulo nuovo
  // con lo stesso numero non deve trovarli.
  remove(channel, id) {
    db.prepare('DELETE FROM modules WHERE channel=? AND id=?').run(channel, id);
    db.prepare('DELETE FROM arrivi WHERE channel=? AND modulo=?').run(channel, Number(id));
    _cambiati(channel);
  },
  // L'ID DI UNA PERSONA SCELTA PER NOME, appuntato la prima volta che scrive
  // (e il nome aggiornato se l'ha cambiato): da li' la si riconosce per id.
  // Tocca solo quella voce di «Per chi», e solo se c'e' ancora.
  appuntaPersona(channel, id, vecchia, nuova) {
    const r = db.prepare('SELECT config FROM modules WHERE channel=? AND id=?').get(channel, Number(id));
    if (!r) return false;
    const cfg = safeJson(r.config);
    const persone = cfg?.condizioni?.chi?.persone;
    if (!Array.isArray(persone)) return false;
    const v = normPersona(vecchia), n = normPersona(nuova);
    if (!v || !n) return false;
    const i = persone.findIndex((q) => q.p === v.p && (q.id || '') === v.id && (q.login || '') === v.login);
    if (i < 0) return false;
    persone[i] = { ...persone[i], id: n.id || persone[i].id, login: n.login || persone[i].login, ...(n.nome ? { nome: n.nome } : {}) };
    db.prepare('UPDATE modules SET config=? WHERE channel=? AND id=?').run(JSON.stringify(cfg), channel, Number(id));
    _cambiati(channel);
    return true;
  },
  // L'ora dell'ultimo giro di un modulo a tempo. Non tocca la revisione dei
  // comandi: qui non cambia niente di cio' che il bot risponde, e si scrive
  // ogni volta che un timer parte.
  segnaTimer(channel, id, quando) {
    db.prepare('UPDATE modules SET timer_last=? WHERE channel=? AND id=?')
      .run(Math.floor(Number(quando) || 0), channel, Number(id));
  },
  setAttivo(channel, id, attivo) {
    db.prepare('UPDATE modules SET attivo=? WHERE channel=? AND id=?').run(attivo ? 1 : 0, channel, id);
    _cambiati(channel);
  },
  // Tutti i moduli ATTIVI di TUTTI i canali (usato dal motore timer). Ogni voce
  // porta con sé il proprio channel.
  all() {
    return db.prepare('SELECT * FROM modules WHERE attivo=1').all()
      .map(r => ({ channel: r.channel, ...rowToModule(r) }));
  },
};

// ------------------------------------------------------------- accoglienze
// Il segno di un'accoglienza: UNA per occasione. Il passaggio a un'occasione
// nuova e' un'unica istruzione (vale solo se l'occasione e' diversa): due
// messaggi di fila, o due motori, non danno due accoglienze. Torna quante ne ha
// avute con questa (1 la prima volta), o 0 se in questa occasione c'era gia'.
export const arrivi = {
  segna(channel, modulo, chi, occasione, ora = now()) {
    const info = db.prepare(`INSERT INTO arrivi (channel, modulo, chi, occasione, volte, ts) VALUES (?,?,?,?,1,?)
      ON CONFLICT(channel, modulo, chi) DO UPDATE SET occasione=excluded.occasione, volte=arrivi.volte+1, ts=excluded.ts
      WHERE arrivi.occasione != excluded.occasione`)
      .run(String(channel), Number(modulo), String(chi), String(occasione), Math.floor(ora));
    if (info.changes !== 1) return 0;
    return Number(db.prepare('SELECT volte FROM arrivi WHERE channel=? AND modulo=? AND chi=?')
      .get(String(channel), Number(modulo), String(chi))?.volte) || 1;
  },
  quante(channel, modulo) {
    return Number(db.prepare('SELECT COALESCE(SUM(volte),0) n FROM arrivi WHERE channel=? AND modulo=?').get(String(channel), Number(modulo))?.n) || 0;
  },
  // Dopo 90 giorni un segno non serve piu' a niente: si toglie.
  pota(prima) {
    return db.prepare('DELETE FROM arrivi WHERE ts < ?').run(Math.floor(Number(prima) || 0)).changes;
  },
};

// ------------------------------------------------------------- stato vivo
// Un deploy dura pochi secondi, una diretta dura ore: il processo muore, la
// diretta no. Tutto quello che un motore tiene acceso mentre la diretta va —
// un giveaway aperto, una penitenza in corso, il livello dello scudo, il ritmo
// che il canale ha imparato — se sta solo in memoria sparisce a ogni
// pubblicazione. Qui c'e' la casa comune: una riga per canale e chiave, dentro
// il JSON che il motore si e' scritto da se'. Nessuno legge il JSON di un altro.

// CHI HA GIA' SEGUITO. Lo store e' muto: cos'e' un ritorno lo decide
// features/seguiti.js. Twitch non dice quando uno smette di seguire, quindi
// l'unica cosa che si sa e' l'ultima volta che seguiva.
export const seguiti = {
  get(channel, chi) {
    return db.prepare('SELECT primo, ultimo, volte FROM seguiti WHERE channel=? AND chi=?')
      .get(String(channel || '').toLowerCase(), String(chi || '')) || null;
  },
  segna(channel, chi, ora) {
    db.prepare(`INSERT INTO seguiti (channel, chi, primo, ultimo, volte) VALUES (?,?,?,?,1)
      ON CONFLICT(channel, chi) DO UPDATE SET ultimo=excluded.ultimo, volte=seguiti.volte+1`)
      .run(String(channel || '').toLowerCase(), String(chi || ''), ora, ora);
  },
  // Chi segue adesso, preso da Twitch una volta: chi c'e' gia' resta com'e'.
  semina(channel, chiList, ora) {
    const ins = db.prepare('INSERT OR IGNORE INTO seguiti (channel, chi, primo, ultimo, volte) VALUES (?,?,?,?,1)');
    const tutto = db.transaction((l) => { for (const chi of l) ins.run(String(channel || '').toLowerCase(), String(chi || ''), ora, ora); });
    tutto(chiList || []);
  },
};

// LA LISTA DEI FOLLOWER (features/follower.js). Lo store e' muto: chi e' un
// bot e cosa si fa lo decide follower.js. Si tengono solo i fatti che servono
// al giudizio: la foto e la bio non si scrivono, si scrive se sono quelle di
// base (docs/FOLLOWER.md, privacy).
const _ch = (c) => String(c || '').toLowerCase();
export const followerElenco = {
  // Una pagina della lista (o un follow appena arrivato): chi c'e' e' visto
  // adesso, segue, e se era stato tolto o bloccato e ricompare vuol dire che
  // e' tornato da solo.
  dallaPagina(channel, righe, ora = now()) {
    const ins = db.prepare(`INSERT INTO follower_elenco (channel, user_id, login, nome, seguito, visto, uscito)
      VALUES (?,?,?,?,?,?,0)
      ON CONFLICT(channel, user_id) DO UPDATE SET login=excluded.login, nome=excluded.nome,
        seguito=CASE WHEN excluded.seguito > 0 THEN excluded.seguito ELSE follower_elenco.seguito END,
        visto=excluded.visto, uscito=0,
        stato=CASE WHEN follower_elenco.stato IN ('tolto','bloccato') THEN '' ELSE follower_elenco.stato END`);
    const tutto = db.transaction((l) => {
      for (const r of l) {
        const id = String(r?.user_id || '');
        if (!id) continue;
        ins.run(_ch(channel), id, String(r.user_login || '').toLowerCase().slice(0, 40), String(r.user_name || r.user_login || '').slice(0, 60), Date.parse(r.followed_at || '') || 0, ora);
      }
    });
    tutto(righe || []);
  },
  // Fra questi, chi non ha ancora la data di nascita.
  senzaNascita(channel, ids = []) {
    const l = [...new Set(ids.map(String).filter(Boolean))];
    if (!l.length) return [];
    const fuori = [];
    for (let i = 0; i < l.length; i += 400) {
      const pezzo = l.slice(i, i + 400);
      for (const r of db.prepare(`SELECT user_id FROM follower_elenco WHERE channel=? AND creato=0 AND user_id IN (${pezzo.map(() => '?').join(',')})`).all(_ch(channel), ...pezzo)) fuori.push(r.user_id);
    }
    return fuori;
  },
  // I profili arrivati da Twitch. Chi era chiesto e non c'e' nella risposta,
  // Twitch non lo trova piu': account chiuso o sospeso.
  nascite(channel, chiesti = [], utenti = []) {
    const per = new Map((utenti || []).map((u) => [String(u.id), u]));
    const up = db.prepare('UPDATE follower_elenco SET creato=?, foto_base=?, bio_vuota=?, tipo=? WHERE channel=? AND user_id=?');
    const tutto = db.transaction(() => {
      for (const id0 of chiesti) {
        const id = String(id0);
        const u = per.get(id);
        if (!u) { up.run(-1, 0, 0, '', _ch(channel), id); continue; }
        up.run(Date.parse(u.created_at || '') || 0, /user-default-pictures/i.test(u.profile_image_url || '') ? 1 : 0, String(u.description || '').trim() ? 0 : 1, ['affiliate', 'partner'].includes(u.broadcaster_type) ? u.broadcaster_type : '', _ch(channel), id);
      }
    });
    tutto();
  },
  // A giro completo: chi non e' stato visto da quando il giro e' partito non
  // segue piu'.
  segnaUsciti(channel, avvio, ora = now()) {
    return db.prepare('UPDATE follower_elenco SET uscito=? WHERE channel=? AND uscito=0 AND visto<?').run(ora, _ch(channel), avvio).changes;
  },
  // I ruoli: per ogni ruolo letto (un insieme di id), si cancella quello di
  // prima e si scrive quello nuovo. Un ruolo non letto (null) resta com'era.
  // L'ordine conta: chi e' insieme moderatore e abbonato e' moderatore.
  ruoli(channel, mappa = {}) {
    const ch = _ch(channel);
    const tutto = db.transaction(() => {
      for (const ruolo of ['sub', 'vip', 'mod']) {
        const ids = mappa[ruolo];
        if (!ids) continue;
        db.prepare("UPDATE follower_elenco SET ruolo='' WHERE channel=? AND ruolo=?").run(ch, ruolo);
        const up = db.prepare('UPDATE follower_elenco SET ruolo=? WHERE channel=? AND user_id=?');
        for (const id of ids) up.run(ruolo, ch, String(id));
      }
    });
    tutto();
  },
  fiducie(channel, perLogin = new Map()) {
    const ch = _ch(channel);
    const up = db.prepare('UPDATE follower_elenco SET fiducia=? WHERE channel=? AND login=?');
    const tutto = db.transaction(() => {
      db.prepare('UPDATE follower_elenco SET fiducia=0 WHERE channel=?').run(ch);
      for (const [l, n] of perLogin) if (n) up.run(Math.round(n), ch, String(l));
    });
    tutto();
  },
  tutte(channel) {
    return db.prepare('SELECT * FROM follower_elenco WHERE channel=?').all(_ch(channel));
  },
  una(channel, userId) {
    return db.prepare('SELECT * FROM follower_elenco WHERE channel=? AND user_id=?').get(_ch(channel), String(userId || '')) || null;
  },
  conta(channel) {
    return db.prepare('SELECT COUNT(*) n FROM follower_elenco WHERE channel=? AND uscito=0').get(_ch(channel)).n;
  },
  // Quanti dei follower di cui si conosce il profilo non hanno ne' foto ne' bio.
  vuoti(channel) {
    return db.prepare('SELECT COUNT(*) su, COALESCE(SUM(foto_base AND bio_vuota), 0) quanti FROM follower_elenco WHERE channel=? AND uscito=0 AND creato>0').get(_ch(channel));
  },
  // Lo stato che decide lo streamer. `uscito`: l'azione l'ha tolto dalla
  // lista di Twitch, e lo sappiamo adesso, senza aspettare il prossimo giro.
  segnaStato(channel, userId, stato, ora = now(), { uscito = false } = {}) {
    db.prepare(`UPDATE follower_elenco SET stato=?, stato_ts=?${uscito ? ', uscito=?' : ''} WHERE channel=? AND user_id=?`)
      .run(...(uscito ? [stato, ora, ora] : [stato, ora]), _ch(channel), String(userId || ''));
  },
  // Lo scudo ha sbloccato qualcuno che era bloccato: non e' piu' bloccato (e
  // resta uscito: il follow non torna da solo). Chi era in un altro stato non
  // si tocca.
  sbloccato(channel, userId, ora = now()) {
    db.prepare("UPDATE follower_elenco SET stato='', stato_ts=? WHERE channel=? AND user_id=? AND stato='bloccato'")
      .run(ora, _ch(channel), String(userId || ''));
  },
  segnaStatoMolti(channel, ids = [], stato, ora = now()) {
    const up = db.prepare('UPDATE follower_elenco SET stato=?, stato_ts=? WHERE channel=? AND user_id=?');
    const tutto = db.transaction(() => { for (const id of ids) up.run(stato, ora, _ch(channel), String(id)); });
    tutto();
  },
  // Chi non segue piu' da piu' di un mese se ne va dalla lista.
  pota(prima) {
    return db.prepare('DELETE FROM follower_elenco WHERE uscito>0 AND uscito<?').run(prima).changes;
  },
};

export const statoVivo = {
  leggi(channel, chiave) {
    const r = db.prepare('SELECT dato FROM stato_vivo WHERE channel=? AND chiave=?')
      .get(String(channel || '').toLowerCase(), String(chiave || ''));
    return r ? safeJson(r.dato) : null;
  },
  scrivi(channel, chiave, dato) {
    db.prepare(`INSERT INTO stato_vivo (channel, chiave, dato, ts) VALUES (?,?,?,?)
      ON CONFLICT(channel, chiave) DO UPDATE SET dato=excluded.dato, ts=excluded.ts`)
      .run(String(channel || '').toLowerCase(), String(chiave || ''), JSON.stringify(dato ?? {}), now());
  },
  togli(channel, chiave) {
    db.prepare('DELETE FROM stato_vivo WHERE channel=? AND chiave=?')
      .run(String(channel || '').toLowerCase(), String(chiave || ''));
  },
  // Tutte le righe di una chiave, per rimettere in piedi i motori all'avvio.
  // `piuVecchieDi` (ms) butta quelle rimaste indietro invece di riaprirle: un
  // giveaway di tre settimane fa non va riaperto, va dimenticato.
  tutti(chiave, piuVecchieDi = 0) {
    const righe = db.prepare('SELECT channel, dato, ts FROM stato_vivo WHERE chiave=?').all(String(chiave || ''));
    const limite = piuVecchieDi > 0 ? now() - piuVecchieDi : 0;
    const vive = [];
    for (const r of righe) {
      if (limite && Number(r.ts) < limite) {
        try { db.prepare('DELETE FROM stato_vivo WHERE channel=? AND chiave=?').run(r.channel, String(chiave || '')); } catch (e) {  }
        continue;
      }
      vive.push({ channel: r.channel, dato: safeJson(r.dato), ts: Number(r.ts) || 0 });
    }
    return vive;
  },
};

// IL SEGNO DEGLI AVVISI DI INSTAGRAM (features/instagram.js, daAnnunciare): fin
// dove i post sono gia' stati annunciati. Sta qui e non nella riga di Telegram:
// chi annuncia solo su Discord o in chat una riga di Telegram non ce l'ha, e il
// segno non si scriveva mai (ogni giro ripartiva da capo, e nessun post si
// annunciava). Il segno di prima, se c'e', si legge ancora da li'.
export const segnoInstagram = {
  get(channel) {
    const v = statoVivo.leggi(channel, 'ig-segno');
    if (v && typeof v.segno === 'string') return v.segno;
    return tgConf.get(channel)?.ig_ultimo || '';
  },
  set(channel, segno) { statoVivo.scrivi(channel, 'ig-segno', { segno: String(segno || '') }); },
};
// ---------------------------------------------------------------- contatori

// I CONTATORI SONO UNO SOLO. I moduli avevano una tabella loro (`counters`),
// separata da quella dei contatori della carta (`contatori`): $count(morti) e
// l'azione «Contatore» di un modulo non vedevano il !morti che si vede a
// schermo, e nessuno poteva capirlo dal pannello. Ora questa e' una vista sui
// contatori della carta: stesso numero, per costruzione. Un contatore che un
// modulo tocca e che non c'e' ancora nasce nella carta, come se l'avessi
// creato da li'.
const comandoContatore = (s) => String(s || '').trim().toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 30);

export const counters = {
  get(channel, nome) {
    const cmd = comandoContatore(nome);
    return cmd ? (contatori.get(channel, cmd)?.valore ?? 0) : 0;
  },
  // Incrementa (o decrementa con delta negativo) e ritorna il nuovo valore.
  inc(channel, nome, delta = 1) {
    const cmd = comandoContatore(nome);
    if (!cmd) return 0;
    if (!contatori.get(channel, cmd)) contatori.upsert(channel, { comando: cmd });
    return contatori.incrementa(channel, cmd, Math.trunc(Number(delta) || 0))?.valore ?? 0;
  },
  set(channel, nome, valore) {
    const cmd = comandoContatore(nome);
    if (!cmd) return 0;
    return contatori.upsert(channel, { comando: cmd, valore: Math.trunc(Number(valore) || 0) })?.valore ?? 0;
  },
  all(channel) {
    return contatori.list(channel).map((c) => ({ nome: c.comando, valore: c.valore }));
  },
};

// Una volta: i valori che stavano solo nella tabella dei moduli passano nella
// carta. Se un contatore c'era in tutti e due i posti, vince quello della carta,
// che e' quello che si vedeva a schermo.
export function migraContatoriModuli() {
  const vecchi = db.prepare('SELECT channel, nome, valore FROM counters').all();
  if (!vecchi.length) return 0;
  db.transaction(() => {
    for (const r of vecchi) {
      const cmd = comandoContatore(r.nome);
      if (cmd && !contatori.get(r.channel, cmd)) contatori.upsert(r.channel, { comando: cmd, valore: r.valore });
    }
    db.prepare('DELETE FROM counters').run();
  })();
  return vecchi.length;
}
try { migraContatoriModuli(); } catch { /* database di prova senza la tabella vecchia */ }

// ---------------------------------------------------------------- il negozio
// Qui ci sono solo le righe e la parte dell'acquisto che sta nel database. Chi
// decide cosa si puo' comprare, e fa partire quello che si e' comprato, e'
// features/negozio.js; il perche' di ogni scelta sta in docs/NEGOZIO.md.
//
// UN ACQUISTO NEL DATABASE E' UNA TRANSAZIONE SOLA. Le monete si tolgono con
// un UPDATE che vale solo se bastano, la scorta si scala con un UPDATE che vale
// solo se ce n'e', e la riga dello storico nasce nella stessa transazione: o
// succedono tutte e tre o non ne succede nessuna. La transazione e' IMMEDIATE,
// cioe' prende la scrittura prima di leggere: due acquisti dell'ultima scorta,
// anche da due processi, non possono leggere tutti e due «ce n'e' una».
const NEG_VIVI = "('in_corso','fatto','da_consegnare','consegnato')";
const NEG_ANNO_MS = 365 * 86400_000;

const negRiga = (r) => (r ? {
  id: r.id, parola: r.parola, nome: r.nome, descrizione: r.descrizione, immagine: r.immagine,
  prezzo: r.prezzo, tipo: r.tipo, dati: safeJson(r.dati),
  scorta: r.scorta === null || r.scorta === undefined ? null : r.scorta,
  perPersona: r.per_persona, attesaTesta: r.attesa_testa, attesaTutti: r.attesa_tutti,
  siVede: r.si_vede, quando: r.quando, dal: r.dal, al: r.al, attivo: !!r.attivo, ordine: r.ordine, ts: r.ts,
  campi: (() => { try { const x = JSON.parse(r.campi || '[]'); return Array.isArray(x) ? x : []; } catch { return []; } })(),
} : null);

export const negozio = {
  // ---- gli articoli
  articoli(channel) {
    const ch = String(channel || '').toLowerCase();
    const req = new Map();
    for (const r of db.prepare('SELECT articolo, tipo, soglia FROM negozio_requisiti WHERE channel=?').iterate(ch)) {
      if (!req.has(r.articolo)) req.set(r.articolo, []);
      req.get(r.articolo).push({ tipo: r.tipo, soglia: r.soglia });
    }
    return db.prepare('SELECT * FROM negozio_articoli WHERE channel=? ORDER BY ordine, id').all(ch)
      .map((r) => ({ ...negRiga(r), requisiti: req.get(r.id) || [] }));
  },
  articolo(channel, id) {
    const ch = String(channel || '').toLowerCase();
    const r = negRiga(db.prepare('SELECT * FROM negozio_articoli WHERE channel=? AND id=?').get(ch, Math.trunc(Number(id)) || 0));
    if (!r) return null;
    r.requisiti = db.prepare('SELECT tipo, soglia FROM negozio_requisiti WHERE channel=? AND articolo=?').all(ch, r.id);
    return r;
  },
  perParola(channel, parola) {
    const ch = String(channel || '').toLowerCase();
    const r = db.prepare('SELECT id FROM negozio_articoli WHERE channel=? AND parola=?').get(ch, String(parola || ''));
    return r ? this.articolo(ch, r.id) : null;
  },
  // Salva un articolo GIA' normalizzato (features/negozio.js, normArticolo).
  // Con `id` lo cambia, senza lo crea. La parola e' unica nel canale: se e' gia'
  // di un altro articolo torna { ok:false, motivo:'parola' }.
  salva(channel, a) {
    const ch = String(channel || '').toLowerCase();
    const id = Math.trunc(Number(a?.id)) || 0;
    const valori = {
      channel: ch, parola: a.parola, nome: a.nome, descrizione: a.descrizione, immagine: a.immagine || '',
      prezzo: a.prezzo, tipo: a.tipo, dati: JSON.stringify(a.dati || {}),
      scorta: a.scorta === null || a.scorta === undefined ? null : a.scorta,
      per_persona: a.perPersona || 0, attesa_testa: a.attesaTesta || 0, attesa_tutti: a.attesaTutti || 0,
      si_vede: a.siVede, quando: a.quando, dal: a.dal || 0, al: a.al || 0, attivo: a.attivo ? 1 : 0,
      ordine: a.ordine || 0, campi: JSON.stringify(Array.isArray(a.campi) ? a.campi : []), ts: now(),
    };
    try {
      const fatto = db.transaction(() => {
        let quale = id;
        if (quale) {
          const c = db.prepare(`UPDATE negozio_articoli SET parola=@parola, nome=@nome, descrizione=@descrizione, immagine=@immagine,
            prezzo=@prezzo, tipo=@tipo, dati=@dati, scorta=@scorta, per_persona=@per_persona, attesa_testa=@attesa_testa,
            attesa_tutti=@attesa_tutti, si_vede=@si_vede, quando=@quando, dal=@dal, al=@al, attivo=@attivo, ordine=@ordine, campi=@campi, ts=@ts
            WHERE channel=@channel AND id=@id`).run({ ...valori, id: quale });
          if (!c.changes) return 0;
        } else {
          quale = Number(db.prepare(`INSERT INTO negozio_articoli (channel, parola, nome, descrizione, immagine, prezzo, tipo, dati,
            scorta, per_persona, attesa_testa, attesa_tutti, si_vede, quando, dal, al, attivo, ordine, campi, ts)
            VALUES (@channel, @parola, @nome, @descrizione, @immagine, @prezzo, @tipo, @dati, @scorta, @per_persona,
            @attesa_testa, @attesa_tutti, @si_vede, @quando, @dal, @al, @attivo, @ordine, @campi, @ts)`).run(valori).lastInsertRowid);
        }
        db.prepare('DELETE FROM negozio_requisiti WHERE channel=? AND articolo=?').run(ch, quale);
        const metti = db.prepare('INSERT INTO negozio_requisiti (channel, articolo, tipo, soglia) VALUES (?,?,?,?)');
        for (const r of a.requisiti || []) metti.run(ch, quale, r.tipo, r.soglia);
        return quale;
      })();
      if (!fatto) return { ok: false, motivo: 'nonCe' };
      return { ok: true, articolo: this.articolo(ch, fatto) };
    } catch (e) {
      if (/UNIQUE/i.test(e?.message || '')) return { ok: false, motivo: 'parola' };
      throw e;
    }
  },
  // Toglie un articolo, i suoi requisiti, i moduli aperti e il suo posto nelle
  // borse. Lo storico resta: e' successo, e ha il nome di allora.
  togli(channel, id) {
    const ch = String(channel || '').toLowerCase();
    const n = Math.trunc(Number(id)) || 0;
    return db.transaction(() => {
      const via = db.prepare('DELETE FROM negozio_articoli WHERE channel=? AND id=?').run(ch, n).changes;
      if (!via) return { ok: false };
      db.prepare('DELETE FROM negozio_requisiti WHERE channel=? AND articolo=?').run(ch, n);
      db.prepare('DELETE FROM negozio_risposte WHERE impronta IN (SELECT impronta FROM negozio_bozze WHERE channel=? AND articolo=?)').run(ch, n);
      db.prepare('DELETE FROM negozio_bozze WHERE channel=? AND articolo=?').run(ch, n);
      const borse = db.prepare('DELETE FROM negozio_borsa WHERE channel=? AND articolo=?').run(ch, n).changes;
      return { ok: true, borse };
    })();
  },
  inQuanteBorse(channel, id) {
    return db.prepare('SELECT COUNT(*) n FROM negozio_borsa WHERE channel=? AND articolo=? AND quanti>0')
      .get(String(channel || '').toLowerCase(), Math.trunc(Number(id)) || 0).n;
  },

  // ---- cosa ferma un acquisto, letto dal database adesso
  // Lo usano due volte: prima, per rispondere senza toccare niente, e dentro
  // la transazione, dove vale davvero. Una funzione sola, cosi' le due risposte
  // non possono dire cose diverse.
  ostacolo(channel, a, user, ora = now()) {
    const ch = String(channel || '').toLowerCase();
    const u = String(user || '').toLowerCase();
    if (a.scorta !== null && a.scorta !== undefined && a.scorta <= 0) return { motivo: 'scorte' };
    if (a.perPersona > 0) {
      const presi = db.prepare(`SELECT COUNT(*) n FROM negozio_acquisti WHERE channel=? AND articolo=? AND user=? AND stato IN ${NEG_VIVI}`)
        .get(ch, a.id, u).n;
      if (presi >= a.perPersona) return { motivo: 'persona', presi };
    }
    let resta = 0, perTutti = false;
    if (a.attesaTesta > 0) {
      const t = db.prepare(`SELECT MAX(ts) t FROM negozio_acquisti WHERE channel=? AND articolo=? AND user=? AND stato IN ${NEG_VIVI}`).get(ch, a.id, u).t;
      if (t) resta = Math.max(resta, t + a.attesaTesta * 1000 - ora);
    }
    if (a.attesaTutti > 0) {
      const t = db.prepare(`SELECT MAX(ts) t FROM negozio_acquisti WHERE channel=? AND articolo=? AND stato IN ${NEG_VIVI}`).get(ch, a.id).t;
      const r = t ? t + a.attesaTutti * 1000 - ora : 0;
      if (r > resta) { resta = r; perTutti = true; }
    }
    if (resta > 0) return { motivo: 'attesa', resta, perTutti };
    _scadute();
    const saldo = db.prepare('SELECT monete FROM points WHERE channel=? AND user=?').get(ch, u)?.monete || 0;
    if (saldo < a.prezzo) return { motivo: 'monete', saldo };
    return null;
  },

  // ---- l'acquisto, nel database
  // `stato`: 'in_corso' se dopo c'e' un effetto da far partire, 'fatto' se
  // l'acquisto e' tutto qui (l'oggetto, che va nella borsa nella stessa
  // transazione), 'da_consegnare' se lo consegna lo streamer.
  prenota(channel, { articolo, user, display = '', nota = '', risposte = [], stato = 'in_corso', inBorsa = false, ora = now() } = {}) {
    const ch = String(channel || '').toLowerCase();
    const u = String(user || '').toLowerCase();
    if (!u) return { ok: false, motivo: 'nonCe' };
    const giro = db.transaction(() => {
      const a = this.articolo(ch, articolo);
      if (!a || !a.attivo) return { ok: false, motivo: 'nonCe' };
      const o = this.ostacolo(ch, a, u, ora);
      if (o) return { ok: false, ...o, articolo: a };
      let ricevuta = [];
      if (a.prezzo > 0) {
        const s = _spendi(ch, u, a.prezzo, { tutto: true, ora });
        if (!s) throw new NegozioFermo('monete');
        ricevuta = s.ricevuta;
      }
      if (a.scorta !== null) {
        const scalata = db.prepare('UPDATE negozio_articoli SET scorta = scorta - 1 WHERE channel=? AND id=? AND scorta > 0').run(ch, a.id).changes;
        if (!scalata) throw new NegozioFermo('scorte');
      }
      const id = Number(db.prepare(`INSERT INTO negozio_acquisti (channel, articolo, nome, tipo, user, display, prezzo, nota, stato, ts, chiuso, ricevuta, risposte)
        VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)`).run(ch, a.id, a.nome, a.tipo, u, String(display || u).slice(0, 60), a.prezzo,
        String(nota || '').slice(0, 300), stato, ora, stato === 'fatto' ? ora : 0, JSON.stringify(ricevuta),
        Array.isArray(risposte) && risposte.length ? JSON.stringify(risposte) : '').lastInsertRowid);
      if (inBorsa) {
        db.prepare(`INSERT INTO negozio_borsa (channel, user, articolo, nome, quanti, ts) VALUES (?,?,?,?,1,?)
          ON CONFLICT(channel, user, articolo) DO UPDATE SET quanti = negozio_borsa.quanti + 1, nome = excluded.nome, ts = excluded.ts`)
          .run(ch, u, a.id, a.nome, ora);
      }
      const saldo = points.get(ch, u);
      return { ok: true, id, saldo, articolo: { ...a, scorta: a.scorta === null ? null : a.scorta - 1 } };
    });
    try {
      return giro.immediate();
    } catch (e) {
      if (e instanceof NegozioFermo) return { ok: false, motivo: e.motivo };
      throw e;
    }
  },
  // L'effetto e' partito: l'acquisto e' fatto.
  conferma(channel, id, ora = now()) {
    return db.prepare("UPDATE negozio_acquisti SET stato='fatto', chiuso=? WHERE channel=? AND id=? AND stato='in_corso'")
      .run(ora, String(channel || '').toLowerCase(), Math.trunc(Number(id)) || 0).changes === 1;
  },
  // Lo streamer l'ha consegnato.
  consegna(channel, id, ora = now()) {
    return db.prepare("UPDATE negozio_acquisti SET stato='consegnato', chiuso=? WHERE channel=? AND id=? AND stato='da_consegnare'")
      .run(ora, String(channel || '').toLowerCase(), Math.trunc(Number(id)) || 0).changes === 1;
  },
  // LE MONETE TORNANO, e la scorta con loro: l'acquisto non e' successo. Vale
  // una volta sola per costruzione — lo stato cambia solo se era ancora uno di
  // quelli da cui si puo' tornare indietro — quindi due rimborsi dello stesso
  // acquisto (un doppio clic, un riavvio a meta') ne fanno uno.
  rimborsa(channel, id, motivo = '', { da = ['in_corso', 'da_consegnare'], ora = now() } = {}) {
    const ch = String(channel || '').toLowerCase();
    const n = Math.trunc(Number(id)) || 0;
    const stati = da.filter((s) => s === 'in_corso' || s === 'da_consegnare');
    if (!stati.length) return { ok: false };
    return db.transaction(() => {
      const r = db.prepare('SELECT * FROM negozio_acquisti WHERE channel=? AND id=?').get(ch, n);
      if (!r || !stati.includes(r.stato)) return { ok: false };
      db.prepare("UPDATE negozio_acquisti SET stato='rimborsato', motivo=?, chiuso=? WHERE id=?").run(String(motivo || '').slice(0, 60), ora, n);
      if (r.prezzo > 0) {
        // i lotti spesi tornano com'erano; un acquisto di prima dei lotti e'
        // stato pagato con monete che non scadevano
        let ricevuta = null;
        try { ricevuta = JSON.parse(r.ricevuta || 'null'); } catch { ricevuta = null; }
        if (!Array.isArray(ricevuta) || _somma(ricevuta) !== r.prezzo) ricevuta = [{ scade: 0, quanti: r.prezzo }];
        _rendi(ch, r.user, ricevuta, Infinity, ora);
      }
      db.prepare('UPDATE negozio_articoli SET scorta = scorta + 1 WHERE channel=? AND id=? AND scorta IS NOT NULL').run(ch, r.articolo);
      const saldo = points.get(ch, r.user);
      return { ok: true, user: r.user, display: r.display, prezzo: r.prezzo, nome: r.nome, saldo };
    }).immediate();
  },
  // Gli acquisti rimasti a meta' (il processo e' morto fra le monete e
  // l'effetto), di tutti i canali: all'avvio si rimborsano.
  sospesi() {
    return db.prepare("SELECT id, channel, user, nome, prezzo FROM negozio_acquisti WHERE stato='in_corso' ORDER BY id").all();
  },
  acquisto(channel, id) {
    return db.prepare('SELECT * FROM negozio_acquisti WHERE channel=? AND id=?')
      .get(String(channel || '').toLowerCase(), Math.trunc(Number(id)) || 0) || null;
  },
  coda(channel) {
    return db.prepare("SELECT * FROM negozio_acquisti WHERE channel=? AND stato='da_consegnare' ORDER BY ts, id")
      .all(String(channel || '').toLowerCase());
  },
  storico(channel, { limite = 200 } = {}) {
    const ch = String(channel || '').toLowerCase();
    const righe = db.prepare('SELECT * FROM negozio_acquisti WHERE channel=? ORDER BY ts DESC, id DESC LIMIT ?')
      .all(ch, Math.max(1, Math.min(1000, Math.trunc(limite) || 200)));
    const t = db.prepare(`SELECT COUNT(*) acquisti, COALESCE(SUM(prezzo),0) monete, COUNT(DISTINCT user) persone
      FROM negozio_acquisti WHERE channel=? AND stato IN ${NEG_VIVI}`).get(ch);
    const rimborsati = db.prepare("SELECT COUNT(*) n, COALESCE(SUM(prezzo),0) monete FROM negozio_acquisti WHERE channel=? AND stato='rimborsato'").get(ch);
    return { righe, totali: { acquisti: t.acquisti, monete: t.monete, persone: t.persone, rimborsati: rimborsati.n, moneteRese: rimborsati.monete } };
  },
  // Quante volte e' stato comprato ogni articolo, per chi chiede «cosa c'e' di buono».
  venduti(channel) {
    const m = new Map();
    for (const r of db.prepare(`SELECT articolo, COUNT(*) n FROM negozio_acquisti WHERE channel=? AND stato IN ${NEG_VIVI} GROUP BY articolo`)
      .iterate(String(channel || '').toLowerCase())) m.set(r.articolo, r.n);
    return m;
  },
  borsa(channel, user) {
    return db.prepare('SELECT articolo, nome, quanti, ts FROM negozio_borsa WHERE channel=? AND user=? AND quanti>0 ORDER BY ts')
      .all(String(channel || '').toLowerCase(), String(user || '').toLowerCase());
  },
  // L'OGGETTO PER L'ARENA (docs/NEGOZIO.md, «L'arena»): il primo messo nella
  // borsa si toglie entrando in una partita, e torna se la partita non si gioca.
  prendiPerArena(channel, user) {
    const ch = String(channel || '').toLowerCase(), u = String(user || '').toLowerCase();
    return db.transaction(() => {
      const r = db.prepare(`SELECT b.articolo, b.nome, a.dati FROM negozio_borsa b JOIN negozio_articoli a ON a.id = b.articolo AND a.channel = b.channel
        WHERE b.channel=? AND b.user=? AND b.quanti>0 AND a.tipo='arena' ORDER BY b.ts, b.articolo LIMIT 1`).get(ch, u);
      if (!r) return null;
      db.prepare('UPDATE negozio_borsa SET quanti = quanti - 1 WHERE channel=? AND user=? AND articolo=?').run(ch, u, r.articolo);
      return { articolo: r.articolo, nome: r.nome, oggetto: String(safeJson(r.dati)?.oggetto || '') };
    })();
  },
  rendiInBorsa(channel, user, articolo, nome = '') {
    const ch = String(channel || '').toLowerCase(), u = String(user || '').toLowerCase();
    if (!db.prepare('SELECT 1 FROM negozio_articoli WHERE channel=? AND id=?').get(ch, Number(articolo))) return false;
    db.prepare(`INSERT INTO negozio_borsa (channel, user, articolo, nome, quanti, ts) VALUES (?,?,?,?,1,?)
      ON CONFLICT(channel, user, articolo) DO UPDATE SET quanti = negozio_borsa.quanti + 1`).run(ch, u, Number(articolo), String(nome || ''), now());
    return true;
  },
  // Lo storico si tiene un anno, come le donazioni (privacy.html). Quello che
  // lo streamer deve ancora consegnare non si tocca: non e' storia, e' da fare.
  pota(ora = now()) {
    this.potaBozze(ora);
    return db.prepare("DELETE FROM negozio_acquisti WHERE stato IN ('fatto','consegnato','rimborsato') AND ts < ?")
      .run(ora - NEG_ANNO_MS).changes;
  },

  // I moduli scaduti, con le loro risposte: non valgono piu' e non si tengono
  // (privacy.html, «Il modulo di un acquisto»). Gira ogni minuto, dal bot.
  potaBozze(ora = now()) {
    db.prepare('DELETE FROM negozio_risposte WHERE impronta IN (SELECT impronta FROM negozio_bozze WHERE scade < ?)').run(ora);
    return db.prepare('DELETE FROM negozio_bozze WHERE scade < ?').run(ora).changes;
  },

  // ---- i moduli (features/negozio-moduli.js): la pagina raccoglie, la chat conferma
  // La chiave dell'indirizzo non si conserva: si conserva la sua impronta, e
  // ogni funzione qui prende la chiave e la ricalca. Chi legge il database non
  // trova un link che funzioni.
  // Una bozza per persona e articolo: chi riscrive !compra riceve un modulo
  // nuovo, e quello di prima non vale piu'.
  nuovaBozza(channel, { token, user, piattaforma = '', display = '', articolo, nota = '', firma = '', scade, ora = now() } = {}) {
    const ch = String(channel || '').toLowerCase();
    const u = String(user || '').toLowerCase();
    const n = Math.trunc(Number(articolo)) || 0;
    db.transaction(() => {
      const vecchie = db.prepare('SELECT impronta FROM negozio_bozze WHERE channel=? AND user=? AND piattaforma=? AND articolo=?').all(ch, u, piattaforma, n);
      for (const v of vecchie) this.chiudiBozza(v.impronta, true);
      db.prepare(`INSERT INTO negozio_bozze (impronta, channel, user, piattaforma, display, articolo, nota, firma, scade, ts)
        VALUES (?,?,?,?,?,?,?,?,?,?)`).run(improntaModulo(token), ch, u, String(piattaforma || ''), String(display || u).slice(0, 60), n,
        String(nota || '').slice(0, 300), String(firma || ''), Math.trunc(scade), ora);
    })();
    return String(token);
  },
  // La bozza di quell'indirizzo, se e' di quel canale ed e' ancora viva.
  bozza(channel, token, ora = now()) {
    return db.prepare('SELECT * FROM negozio_bozze WHERE impronta=? AND channel=? AND scade>=?')
      .get(improntaModulo(token), String(channel || '').toLowerCase(), ora) || null;
  },
  // Un invio del modulo: le risposte col loro codice. Il codice e' unico fra
  // le bozze vive di chi compra nel canale, cosi' quando lo scrive in chat
  // indica un invio solo. Torna il codice, o null se il modulo e' stato
  // mandato troppe volte o non c'e' piu'.
  invia(channel, token, risposte, { maxInvii, codice: dammi, ora = now() } = {}) {
    const ch = String(channel || '').toLowerCase();
    return db.transaction(() => {
      const b = db.prepare('SELECT * FROM negozio_bozze WHERE impronta=? AND channel=? AND scade>=?').get(improntaModulo(token), ch, ora);
      if (!b || b.invii >= maxInvii) return null;
      const usati = new Set(db.prepare(`SELECT r.codice FROM negozio_risposte r JOIN negozio_bozze b ON b.impronta=r.impronta
        WHERE b.channel=? AND b.user=? AND b.piattaforma=? AND b.scade>=?`).all(ch, b.user, b.piattaforma, ora).map((r) => r.codice));
      let codice = '';
      for (let i = 0; i < 50 && (!codice || usati.has(codice)); i++) codice = dammi();
      if (usati.has(codice)) return null;
      db.prepare('INSERT INTO negozio_risposte (impronta, channel, codice, risposte, ts) VALUES (?,?,?,?,?)').run(b.impronta, ch, codice, JSON.stringify(risposte || []), ora);
      db.prepare('UPDATE negozio_bozze SET invii = invii + 1 WHERE impronta=?').run(b.impronta);
      return codice;
    })();
  },
  // L'invio che ha quel codice, se e' di quella bozza (per mostrare di nuovo il
  // codice dopo il ritorno alla pagina).
  invio(channel, token, codice, ora = now()) {
    return db.prepare(`SELECT r.* FROM negozio_risposte r JOIN negozio_bozze b ON b.impronta=r.impronta
      WHERE r.impronta=? AND r.codice=? AND b.channel=? AND b.scade>=?`).get(improntaModulo(token), String(codice || ''), String(channel || '').toLowerCase(), ora) || null;
  },
  // IL CODICE SCRITTO IN CHAT: lo stesso account, nello stesso canale e sulla
  // stessa piattaforma, entro la scadenza. La bozza si prende in un colpo
  // solo (usata=1): due «!compra #1234» di fila non comprano due volte.
  prendiCodice(channel, { user, piattaforma = '', codice, ora = now() } = {}) {
    const ch = String(channel || '').toLowerCase();
    const u = String(user || '').toLowerCase();
    return db.transaction(() => {
      const r = db.prepare(`SELECT b.*, r.risposte AS risposte FROM negozio_risposte r JOIN negozio_bozze b ON b.impronta=r.impronta
        WHERE b.channel=? AND b.user=? AND b.piattaforma=? AND r.codice=? AND b.scade>=?`).get(ch, u, String(piattaforma || ''), String(codice || ''), ora);
      if (!r || r.usata) return null;
      db.prepare('UPDATE negozio_bozze SET usata=1 WHERE impronta=? AND usata=0').run(r.impronta);
      return r;
    }).immediate();
  },
  // Com'e' finita, per l'impronta che prendiCodice ha dato: comprato, la bozza
  // se ne va con le sue risposte; non comprato (le monete, un requisito,
  // l'overlay spento), torna libera e il codice vale ancora fino alla scadenza.
  chiudiBozza(impronta, comprato) {
    if (comprato) {
      db.prepare('DELETE FROM negozio_risposte WHERE impronta=?').run(String(impronta || ''));
      db.prepare('DELETE FROM negozio_bozze WHERE impronta=?').run(String(impronta || ''));
    } else {
      db.prepare('UPDATE negozio_bozze SET usata=0 WHERE impronta=?').run(String(impronta || ''));
    }
  },
};

// L'impronta della chiave di un modulo: quella che sta nel database.
const improntaModulo = (token) => crypto.createHash('sha256').update(String(token || '')).digest('hex');

class NegozioFermo extends Error {
  constructor(motivo) { super(motivo); this.motivo = motivo; }
}

function safeJson(s) { try { return JSON.parse(s || '{}'); } catch { return {}; } }
