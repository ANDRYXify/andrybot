// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Cancello della CONOSCENZA: quello che lo streamer scrive deve ARRIVARE.
//
// Perche' esiste. E' il difetto che questo progetto ha gia' fatto tre volte, e
// ogni volta senza un sintomo: una cosa scritta in un posto, letta in un altro,
// e in mezzo un pezzo che non e' mai stato collegato. «Le tue frasi / battute»
// stava nella dashboard da sempre, con scritto sotto che il bot le avrebbe
// usate per suonare come lui — e nessuno le mandava al cervello. La conoscenza
// arrivava con uno `slice(0, 6)` sulla DATA: chi ne scriveva quaranta ne vedeva
// usare sei, sempre le stesse, e il bot rispondeva lo stesso.
//
// Nessuno di questi difetti si vede guardando. Non c'e' un errore, non c'e' una
// pagina rotta: c'e' un campo che si compila e non serve a niente. L'unico modo
// di accorgersene e' pretendere il PERCORSO INTERO, campo per campo.
//
// Cosa misura.
//   1. Ogni campo di SCHEDA_CAMPI (src/db.js, la lista unica) ha un posto dove
//      si scrive nella dashboard, entra nel corpo che si salva, ed e' nominato
//      dal cervello. Aggiungere un campo e dimenticarne un pezzo = rosso.
//   2. LA PROVA VERA: si costruisce una scheda con un segnale diverso per ogni
//      campo, si fa comporre il prompt a `assistente.py`, e si pretende di
//      ritrovarli TUTTI. Non «c'e' la parola nel codice»: c'e' il valore nel
//      prompt.
//   3. La scheda attraversa davvero i tre strati (brain.js, brainpy.js, API).
//   4. La conoscenza non si sceglie piu' per data, e il filtro del «quando» c'e'.
//   5. Le frasi scritte a mano entrano nello stile.
//   6. Il quaderno ha una faccia: rotte + caricamento all'apertura della scheda.
//
// Uso: node scripts/verifica-conoscenza.mjs             (esce 1 se qualcosa non torna)
//      node scripts/verifica-conoscenza.mjs --selftest  (rompe e pretende il rosso)

import './_dati-usa-e-getta.mjs';
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
import { senzaCommentiJs, corpoJs } from './_codice.mjs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const RAD = join(dirname(fileURLToPath(import.meta.url)), '..');
const leggi = (p) => readFileSync(join(RAD, p), 'utf8');

const ROTTURE = [
  ['src/db.js', '  chiamami: 40,', '  chiamami: 40,\n  colore: 40,', 'un campo nuovo nella scheda, e nessuno lo rende'],
  ['src/web/public/app.js', '<input type="text" id="sc-orari"', '<input type="text" id="sc-orarii"', 'un campo della scheda perde il suo posto nella dashboard'],
  ['src/web/public/app.js', "orari: campo('orari'),", "", 'un campo si compila ma non si salva'],
  ['src/ai/brain.js', 'scheda: this._scheda(channel),   // chi', '// scheda: this._scheda(channel),   // chi', 'la scheda non parte piu\' dalla chat pubblica'],
  ['src/ai/brainpy.js', '        conoscenza, scheda, stile,', '        conoscenza, stile,', 'la scheda si ferma sul ponte'],
  ['src/web/server.js', 'out.scheda = schedaPulita(b.scheda);', '', 'la scheda non si salva piu\''],
  ['src/ai/brain.js', 'return scelte.sort((a, b) => (b.fissata - a.fissata) || (b.p - a.p));', 'return scelte;', 'la conoscenza torna a uscire in ordine di data'],
  ['src/ai/brain.js', "if ((quando === 'live' && !live) || (quando === 'offline' && live)) continue;", '', 'il «quando» smette di filtrare'],
  ['src/ai/brain.js', "streamers.get(channel)?.settings?.frasi", "[]/*", 'le frasi scritte a mano non arrivano piu\' allo stile'],
  ['src/web/public/app.js', "{ caricaConoscenza(); caricaQuaderno(); caricaRetePanoramica(); }", '{ caricaConoscenza(); caricaRetePanoramica(); }', 'il quaderno non si carica piu\' aprendo la scheda'],
  ['src/ai/brain.js', 'const esito = checkRisposta(testo,', 'const esito = checkMessage(testo,', 'le parole da bloccare smettono di essere controllate'],
  ['src/ai/brain.js', 'return this._finalizza(dati.channel, await this._rispostaGrezza(dati), dati.streamer);', 'return this._rispostaGrezza(dati);', 'una risposta puo\' uscire senza passare dai controlli'],
  ['src/features/handler.js', 'const esito = checkMessage(text, streamer.settings);', 'const esito = checkRisposta(text, streamer.settings);', 'le parole dello streamer si mettono a moderare gli utenti'],
  ['src/web/server.js', 'out.maiDire = b.maiDire', 'out.maiDireX = b.maiDire', 'le parole da bloccare non si salvano piu\''],
  ['src/web/public/app.js', 'body: { scheda, maiDire }', 'body: { scheda }', 'le parole da bloccare non partono dalla dashboard'],
  ['src/web/public/app.js', "getElementById('txt-mai')", "getElementById('txt-mai-vecchio')", 'il campo viene rinominato solo da una parte'],
  ['src/ai/pretrain.js', 'const { scheda, messi } = uniScheda(', 'const { scheda, messi } = ((a, b) => ({ scheda: a || {}, messi: [] }))(', 'la scheda torna a nascere vuota per tutti'],
  ['src/ai/pretrain.js', 'if (gia[campo]) continue;', 'if (false) continue;', 'il precompilamento riscrive quello che ha scritto lui'],
  ['src/web/manuali/it/bot.js', "{ h3: 'Il quaderno del bot' },", "{ h3: 'Una cosa qualunque' },", 'il manuale smette di spiegare il quaderno'],
  ['src/web/manuali/it/bot.js', "{ h3: 'La tua pagina link parla al bot' },", '', 'il manuale non dice piu\' che legge la pagina link'],
  ['src/web/public/app.js', "'#sc-chi']", "'#sc-chi-che-non-esiste']", 'la guida della scheda indica un campo che non c\'e\''],
  ['src/ai/brain.js', ', ...this._vociDallaPagina(channel)]', ']', 'il bot smette di leggere la pagina link'],
  ['src/ai/brain.js', '_vociDallaPagina(channel) {', '_vociDallaPaginaVecchia(channel) {', 'la lettura della pagina cambia nome e nessuno se ne accorge'],
  ['src/ai/brain.js', 'if (!p || p.attiva === false)', 'if (!p)', 'il bot legge anche una pagina spenta'],
  ['src/web/server.js', '_vociDallaPagina?.(login)', '_vociDallaPaginaX?.(login)', 'l\'elenco «cosa sa il bot» nasconde quello che usa'],
];

if (process.argv.includes('--selftest')) {
  const io = fileURLToPath(import.meta.url);
  let cieche = 0;
  for (const [file, da, a, che] of ROTTURE) {
    const via = join(RAD, file);
    const orig = readFileSync(via, 'utf8');
    // Il testo da rompere deve esserci UNA volta sola: con una copia altrove la
    // rottura colpirebbe la prima, magari in un'altra funzione.
    const volte = orig.split(da).length - 1;
    if (volte !== 1) { console.log(`  ?  ${che}  → ${volte ? `il testo da rompere c'e' ${volte} volte: non so quale rompere` : "non so piu' come romperlo: l'autoprova e' scaduta"}`); cieche++; continue; }
    writeFileSync(via, orig.replace(da, a));
    let rosso = false;
    try { execFileSync(process.execPath, [io], { cwd: RAD, stdio: 'pipe' }); } catch { rosso = true; }
    writeFileSync(via, orig);
    console.log((rosso ? '  ✓  ' : '  ✗  ') + che + (rosso ? '' : '  → PASSA INOSSERVATO'));
    if (!rosso) cieche++;
  }
  console.log(cieche
    ? `\n${cieche} ${cieche === 1 ? 'rottura non vista' : 'rotture non viste'}: si puo' compilare un campo che non serve a niente.`
    : "\nOgni rottura e' vista. Il cancello e' vero. ✓");
  process.exit(cieche ? 1 : 0);
}

const esiti = [];
const dice = (ok, msg, extra = '') => esiti.push({ ok, msg, extra });

// --- la lista unica dei campi ------------------------------------------
const dbjs = leggi('src/db.js');
const blocco = /export const SCHEDA_CAMPI = \{([\s\S]*?)\};/.exec(dbjs);
dice(!!blocco, 'la scheda ha una lista unica dei campi (SCHEDA_CAMPI)', 'non la trovo in src/db.js');
const CAMPI = blocco ? [...blocco[1].matchAll(/^\s*(\w+)\s*:/gm)].map((m) => m[1]) : [];
dice(CAMPI.length >= 3, `i campi della scheda sono ${CAMPI.length}`, 'lista vuota: il cancello guarderebbe nel vuoto');

// --- 1. ogni campo ha un posto dove si scrive, e uno dove si salva ------
const appjs = senzaCommentiJs(leggi('src/web/public/app.js'));
const salva = /btn-salva-scheda'\)\?\.addEventListener[\s\S]*?\n  \}\)\);/.exec(appjs)?.[0] || '';
for (const c of CAMPI) {
  dice(appjs.includes(`id="sc-${c}"`), `«${c}»: c'e' dove scriverlo nella dashboard`, `manca l'elemento sc-${c}`);
  dice(new RegExp(`\\b${c}\\s*:\\s*campo\\('${c}'\\)`).test(salva), `«${c}»: viene salvato`, 'compilarlo non lo scriverebbe da nessuna parte');
}

// --- 2. che ogni campo arrivi nel PROMPT lo prova il cancello omonimo nel
//        repository del cervello: e' li' che il prompt si compone.

// --- 3. la scheda attraversa i tre strati ------------------------------
const brainjs = senzaCommentiJs(leggi('src/ai/brain.js'));
const brainpy = senzaCommentiJs(leggi('src/ai/brainpy.js'));
const serverjs = senzaCommentiJs(leggi('src/web/server.js'));
// I punti pubblici sono le richieste al cervello che dicono `via:` (per chi
// risponde in chat): ognuna porta la scheda. Si contano dal codice, non con un
// numero scritto qui: col «almeno 3» un quarto punto arrivato dopo lasciava
// verde il cancello anche se a uno dei quattro la scheda mancava.
const richieste = [];
for (let i = brainjs.indexOf('brainpy.rispondi({'); i >= 0; i = brainjs.indexOf('brainpy.rispondi({', i + 1)) {
  const da = brainjs.indexOf('{', i);
  let liv = 0, j = da;
  for (; j < brainjs.length; j++) { if (brainjs[j] === '{') liv++; else if (brainjs[j] === '}' && !--liv) break; }
  richieste.push(brainjs.slice(da, j + 1));
}
const pubbliche = richieste.filter((r) => /\bvia:/.test(r));
const senza = pubbliche.filter((r) => !/scheda: this\._scheda\(channel\)/.test(r));
dice(pubbliche.length > 0 && !senza.length,
  `la scheda parte da tutti i punti pubblici del bot (${pubbliche.length - senza.length} su ${pubbliche.length})`,
  'qualche risposta pubblica non sa piu\' chi e\' lo streamer');
// nel CORPO della richiesta, non nella firma: `scheda` fra i parametri accettati
// e poi dimenticata nel JSON e' esattamente il difetto che questo cancello cerca.
const corpoRichiesta = /body: JSON\.stringify\(\{[\s\S]*?\}\),/.exec(brainpy)?.[0] || '';
dice(/\bscheda\b/.test(corpoRichiesta),
  'la scheda passa il ponte verso il cervello',
  'brainpy la accetta ma non la mette nel corpo della richiesta: si ferma li\'');
dice(/out\.scheda = schedaPulita\(b\.scheda\);/.test(serverjs),
  'la scheda si salva passando dal pulitore condiviso',
  'senza schedaPulita ci sarebbero due idee diverse di quali campi esistono');

// --- 4. la conoscenza per pertinenza, e il «quando» --------------------
dice(!/knowledge\.list\(channel\)[\s\S]{0,120}\.slice\(0, ?6\)/.test(brainjs),
  'la conoscenza non si sceglie piu\' per data',
  'e\' tornato uno slice sulle ultime scritte: le altre non le vedrebbe mai');
dice(/b\.fissata - a\.fissata/.test(brainjs) && /b\.p - a\.p/.test(brainjs),
  'si ordina per fissate e poi per pertinenza', 'l\'ordinamento non c\'e\' piu\'');
dice(/quando === 'live' && !live/.test(brainjs) && /quando === 'offline' && live/.test(brainjs),
  'il «quando» filtra davvero su live/offline', 'una voce «solo in diretta» uscirebbe anche da spenti');
dice(/aggiungiColonna\('knowledge', 'quando'/.test(dbjs) && /aggiungiColonna\('knowledge', 'fissata'/.test(dbjs),
  'le colonne quando/fissata esistono anche sui database gia\' nati', 'manca la migrazione');
dice(/QUANDO_CONOSCENZA\.includes\(req\.body\?\.quando\)/.test(serverjs) && /app\.patch\('\/api\/streamer\/knowledge\/:id'/.test(serverjs),
  'l\'ambito si puo\' impostare e correggere dall\'API', 'manca la POST con l\'ambito o la PATCH');

// --- 5. le frasi scritte a mano sono stile -----------------------------
const stile = /_stileStreamer\(channel\) \{[\s\S]*?\n  \}/.exec(brainjs)?.[0] || '';
dice(/settings\?\.frasi/.test(stile),
  'le frasi che ha scritto lui entrano nello stile',
  'restano nella dashboard a fare scena, come prima');

// --- 6. il quaderno ha una faccia --------------------------------------
for (const [verbo, rotta] of [['get', 'quaderno'], ['post', 'quaderno'], ['delete', 'quaderno']]) {
  dice(new RegExp(`app\\.${verbo}\\('/api/streamer/${rotta}'`).test(serverjs),
    `il quaderno risponde alla ${verbo.toUpperCase()}`, 'rotta mancante');
}
dice(/id === 'conoscenza'\) \{[^}\n]*\bcaricaQuaderno\(\);[^}\n]*\}/.test(appjs),
  'il quaderno si carica aprendo la scheda', 'la lista resterebbe su «Caricamento…» per sempre');

// --- 7. le parole che non devono uscire ---------------------------------
// «Cosa non dire mai di te» e' una richiesta al modello. Queste no: o non escono
// mai, o sono uscite. Percio' il controllo dev'essere in un punto da cui passa
// TUTTO quello che il bot dice, e quel punto dev'essere l'unica uscita.
const modjs = senzaCommentiJs(leggi('src/features/moderation.js'));
const handlerjs = senzaCommentiJs(leggi('src/features/handler.js'));
dice(/export function checkRisposta\(/.test(modjs),
  'esiste un controllo apposta per le parole del bot', 'manca checkRisposta');
dice(/const esito = checkRisposta\(testo/.test(brainjs),
  'le risposte del bot passano dal controllo severo', '_finalizza usa ancora quello dei messaggi degli utenti');
dice(/checkMessage\(text, streamer\.settings\)/.test(handlerjs) && !/checkRisposta/.test(handlerjs),
  'gli utenti restano moderati solo dalle parole vietate del canale',
  'le parole dello streamer moderano anche chi scrive in chat: non e\' quello che servono');
const corpoChatReply = corpoJs(brainjs, 'chatReply') || '';
dice(/_finalizza\(dati\.channel, await this\._rispostaGrezza\(dati\), dati\.streamer(?:, \{ grave: [^}]*\})?\)/.test(corpoChatReply)
  && corpoChatReply.split('return').length === 2,
  'la chat pubblica ha una sola uscita, e passa dai controlli',
  'chatReply non e\' piu\' l\'unico imbuto: un ramo puo\' saltare i controlli');
dice(!/_finalizza/.test(corpoJs(brainjs, '_rispostaGrezza') || 'x_finalizza'),
  'il testo grezzo non si finalizza da solo', 'dentro _rispostaGrezza c\'e\' ancora _finalizza: due strade per uscire');
dice(/out\.maiDire = b\.maiDire/.test(serverjs), 'le parole da bloccare si salvano', 'l\'API non le accetta');
dice(salva.includes("getElementById('txt-mai')") && /body: \{ scheda, maiDire \}/.test(salva),
  'si scrivono nella dashboard e partono col resto della scheda',
  'il salvataggio non le legge, o non le mette nel corpo della richiesta');
// stessa regola di sempre: un campo letto da una parte e scritto dall'altra.
// Ogni id che il salvataggio va a leggere deve esistere davvero nel modulo.
const letti = [...salva.matchAll(/getElementById\('([^']+)'\)/g)].map((m) => m[1]);
const fantasmi = letti.filter((id) => !appjs.includes(`id="${id}"`));
dice(letti.length > 0 && !fantasmi.length,
  `il salvataggio della scheda legge ${letti.length} campi, e ci sono tutti`,
  fantasmi.length ? `legge campi che non esistono: ${fantasmi.join(', ')}` : 'non legge niente: misura sbagliata');
const motivo = /return \{ ok: false, reason: '([^']*)' \};\s*\n\s*\}\s*\n\s*return \{ ok: true \};\s*\n\}/.exec(modjs);
dice(!!motivo && !/\$\{|parola:/.test(motivo[1]),
  'il motivo del blocco non ripete la parola', 'la parola segreta finirebbe nei log');

// --- 8. la scheda non nasce vuota --------------------------------------
const pretrainjs = senzaCommentiJs(leggi('src/ai/pretrain.js'));
dice(/export function schedaDalProfilo\(/.test(pretrainjs) && /export function uniScheda\(/.test(pretrainjs),
  'il pre-addestramento sa ricavare la scheda da quello che legge', 'mancano le funzioni');
dice(/uniScheda\(st\.settings\?\.scheda, schedaDalProfilo\(grezzo\)\)/.test(pretrainjs)
  && /streamers\.setSettings\(canale, \{ \.\.\.\(st\.settings \|\| \{\}\), scheda \}\)/.test(pretrainjs),
  'e la salva davvero, dentro il pre-addestramento', 'la calcola e non la scrive, oppure non la calcola');
dice(/if \(gia\[campo\]\) continue;/.test(pretrainjs),
  'riempie solo i vuoti', 'riscriverebbe quello che ha scritto lo streamer');

// --- 8b. la pagina link arriva davvero ----------------------------------
// Non basta che la funzione esista: dev'essere nella lista da cui si sceglie
// cosa dire, sennò e' codice che non serve a nessuno.
dice(/_vociDallaPagina\(channel\) \{/.test(brainjs), 'il bot sa leggere la pagina link', 'la funzione non c\'e\' piu\'');
dice(/knowledge\.list\(channel\), \.\.\.this\._vociDallaPagina\(channel\)\]/.test(brainjs),
  'la pagina link entra nella conoscenza da cui il bot sceglie',
  'la funzione c\'e\' ma nessuno la chiama: quello che scrive sulla pagina non arriva');
dice(/_vociDallaPagina\?\.\(login\)/.test(serverjs),
  'e si vede nell\'elenco «cosa sa il bot»',
  'il bot le usa e la dashboard non le mostra: l\'elenco direbbe una cosa falsa');
dice(/if \(!p \|\| p\.attiva === false\)/.test(brainjs),
  'una pagina spenta non parla', 'il bot leggerebbe una pagina che il pubblico non vede');

// --- 9. il manuale dice quello che il bot sa fare -----------------------
// Un manuale invecchia in silenzio: si aggiunge una cosa e la pagina che
// dovrebbe spiegarla resta quella di prima. Chi la legge conclude che quella
// cosa non esiste, ed e' peggio che non avere il manuale, perche' ci ha creduto.
// Qui ogni riga e' una coppia: se il CODICE ha la cosa, il MANUALE deve dirla.
// Ogni manuale sta nel suo file, in src/web/manuali/it/: si leggono tutti.
const manualejs = readdirSync(join(RAD, 'src/web/manuali/it')).filter((f) => f.endsWith('.js')).sort()
  .map((f) => leggi(`src/web/manuali/it/${f}`)).join('\n');
// Una carta si spiega con una SEZIONE sua (il titolo), non col nome detto di
// passaggio: l'introduzione nomina tutte e sei le carte, e bastava a far
// passare un manuale senza la sezione del quaderno.
const COPPIE = [
  [() => CAMPI.length > 0, /\{ h3: 'La tua scheda' \}/, 'la scheda dello streamer'],
  [() => /aggiungiColonna\('knowledge', 'fissata'/.test(dbjs), 'fissata', 'le voci fissate'],
  [() => /aggiungiColonna\('knowledge', 'quando'/.test(dbjs), 'solo quando sei in diretta', 'il «quando» delle voci'],
  [() => /app\.get\('\/api\/streamer\/quaderno'/.test(serverjs), /\{ h3: 'Il quaderno del bot' \}/, 'il quaderno'],
  [() => /_vociDallaPagina\(channel\) \{/.test(brainjs), 'pagina link parla al bot', 'la pagina link letta viva'],
  [() => /export function checkRisposta\(/.test(modjs), 'Parole da bloccare', 'le parole da bloccare'],
  [() => /via: 'bot'/.test(brainjs), 'Chi risponde in chat pubblica', 'chi risponde in pubblico'],
];
for (const [ceNelCodice, frase, cosa] of COPPIE) {
  if (!ceNelCodice()) continue;
  dice(frase instanceof RegExp ? frase.test(manualejs) : manualejs.includes(frase), `il manuale spiega ${cosa}`,
    `c'e' nel prodotto e non nel manuale: chi legge conclude che non esiste`);
}

// La guida dentro la scheda indica dei campi col dito: devono esistere.
const aiuto = /conoscenza: \{ serve:[\s\S]*?\n    come: \[[\s\S]*?\]\] \},/.exec(appjs)?.[0] || '';
const indicati = [...aiuto.matchAll(/'#([\w-]+)'/g)].map((m) => m[1]);
const persi = indicati.filter((id) => !appjs.includes(`id="${id}"`));
dice(indicati.length > 0 && !persi.length,
  `la guida della scheda indica ${indicati.length} campi, e ci sono tutti`,
  persi.length ? `indica campi che non esistono: ${persi.join(', ')}` : 'non indica niente: misura sbagliata');

// --- esito --------------------------------------------------------------
const rossi = esiti.filter((e) => !e.ok);
for (const e of esiti) console.log((e.ok ? '  ✓ ' : '  ✗ ') + e.msg + (e.extra && !e.ok ? `  → ${e.extra}` : ''));
if (rossi.length) {
  console.log(`\n${rossi.length} ${rossi.length === 1 ? 'cosa non torna' : 'cose non tornano'}: c'e' qualcosa che si compila e non serve a niente.`);
} else {
  console.log('\nTutto quello che lo streamer scrive arriva al bot. ✓');
}
process.exit(rossi.length ? 1 : 0);
