// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Cancello del RIAVVIO: cosa deve sopravvivere a una pubblicazione.
//
// Un deploy dura un secondo, una diretta dura ore. Il processo muore, la diretta
// no — e tutto quello che un motore teneva acceso dentro una Map spariva. Non e'
// un difetto di un file: e' una CLASSE di difetti, ed e' saltata fuori quattro
// volte di fila (i moduli a tempo, il giveaway, le penitenze, la serranda dello
// scudo). La quinta volta non deve doverla trovare qualcuno per caso.
//
// Come si decide. Una cosa RESTA se perderla toglie a una persona qualcosa che
// si era gia' guadagnata, oppure lascia il mondo cambiato senza piu' nessuno che
// sappia rimetterlo a posto. Tutto il resto e' VOLATILE — cache, connessioni,
// finestre di pochi secondi, cooldown — e lo si scrive col suo perche'.
//
// Cosa misura. L'inventario si legge dal CODICE: ogni stato vivo dichiarato in
// src/ (una Map o un Set di modulo, un this.x di un motore). Il verdetto sta
// qui sotto. Rosso se: uno stato nuovo compare senza che nessuno abbia deciso;
// una voce dell'elenco non esiste piu'; oppure qualcosa dichiarato «resta» sta
// in un file che non sa nemmeno cos'e' `statoVivo`.
//
// Cosi' l'elenco non e' una copia del codice che invecchia: il codice dice cosa
// c'e', l'elenco dice solo cosa ne abbiamo deciso.
//
// Uso: node scripts/verifica-riavvio.mjs
//      node scripts/verifica-riavvio.mjs --selftest   (deve diventare rosso)

import './_dati-usa-e-getta.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const QUI = path.dirname(fileURLToPath(import.meta.url));
const RADICE = path.join(QUI, '..');
const SELFTEST = process.argv.includes('--selftest');

// verdetto: 'resta' (ha una casa nel database) | 'volatile' (muore col processo, e va bene)
const DECISO = [
  ['features/app-studio.js', 'codici', 'via', 'il codice che abbina l\'app vale un minuto: dopo un riavvio si preme di nuovo «Collega»'],
  ['features/giveaway.js', 'attivi', 'resta', 'i biglietti sono una cosa che qualcuno si e\' guadagnato scrivendo !join'],
  ['features/partite.js', 'attive', 'resta', 'la fila, le manche e chi ha pagato per entrare: una serata con la chat non si perde a una pubblicazione'],
  ['features/penitenze.js', 'attive', 'resta', 'il premio a punti canale e\' gia\' stato pagato: la sfida non puo\' sparire a meta\''],
  ['features/antibot.js', 'assetti', 'resta', 'la serranda: quello che il bot ha chiuso su Twitch va riaperto, il livello di allarme no'],
  ['features/antibot.js', 'ritmi', 'resta', 'il ritmo del canale si impara in trenta follow, e in memoria non ci arrivava mai'],
  ['features/handler.js', 'ultimoAvvisoMod', 'volatile', 'quando e\' uscito l\'ultimo richiamo delle parole vietate in ogni chat: dopo un riavvio, al peggio, ne esce uno in piu\''],
  ['features/tg-decidi.js', '_finestre', 'volatile', 'il tetto ai messaggi «decidi tu» in privato: dopo un riavvio si riparte da zero, e al peggio arriva qualche messaggio in piu\'. Le richieste stanno nel database'],
  ['features/presenza-porta.js', 'ricordati', 'volatile', 'a chi il ricordo della presenza e\' gia\' stato detto in questa diretta: dopo un riavvio, al peggio, lo si ridice una volta. Chi e\' presente sta nel database (presenti)'],
  ['features/presenza-porta.js', 'ultimoCanale', 'volatile', 'il passo di 20 secondi fra un ricordo e l\'altro nel canale: dopo un riavvio si riparte, e al peggio esce un ricordo in piu\''],
  ['features/antibot.js', 'avvisati', 'volatile', 'a chi l\'avviso del trattenimento e\' gia\' stato detto: dopo un riavvio, al massimo, lo si ridice una volta'],
  ['features/modalita-chat.js', 'sveglie', 'volatile', 'le sveglie delle modalita\' a tempo: la fine sta nel database (statoVivo), e all\'avvio si ripuntano da li\''],
  ['features/premi-tempo.js', 'sveglie', 'volatile', 'le sveglie dei premi a punti canale che durano: la fine sta nel database (statoVivo, premi-tempo), e all\'avvio si ripuntano da li\' (riprendi); quello scaduto mentre il bot era giu\' finisce subito, in silenzio se e\' vecchio'],
  ['features/attese-giochi.js', 'fine', 'volatile', 'le attese fra due giocate: un riavvio le azzera, e al peggio si gioca un po\' prima. Nessuna tiene monete'],
  ['features/automatiche.js', 'inCorso', 'volatile', 'il lucchetto del giro delle pubblicazioni automatiche: cosa e\' uscito si scrive nel file prima di pubblicare, quindi un riavvio a meta\' non ripubblica'],
  ['features/economia-servita.js', '_serviti', 'volatile', 'i file delle regole letti dal disco una volta e serviti al browser: dopo un riavvio si rileggono, e sono gli stessi'],
  ['features/attese-giochi.js', 'castighi', 'resta', 'il castigo di chi ha insistito in un gioco vale per tutta la diretta: un riavvio non lo deve azzerare (statoVivo, «giochi-insistenze»)'],
  ['features/attese-giochi.js', 'dettoMancano', 'volatile', 'a chi e\' gia\' stato detto quanti messaggi mancano per giocare: al peggio glielo si ridice una volta. I passi stanno nel database'],
  ['features/attese-giochi.js', 'detta', 'volatile', 'quali attese sono gia\' state dette in chat: al peggio se ne dice una volta in piu\''],
  ['features/patata.js', 'patate', 'volatile', 'la patata in giro: un riavvio la fa sparire, e nessuna moneta era in sospeso, perche\' la multa si paga solo allo scoppio'],
  ['features/corsa.js', 'corse', 'volatile', 'la corsa in corso: le monete si muovono solo all\'arrivo, quindi un riavvio la fa sparire senza che nessuno perda niente'],
  ['bot.js', 'saldiBitChiesti', 'volatile', 'quando la chat di quella persona ha avuto per ultima la risposta sul saldo, sullo zaino o un rifiuto di «!pew»: e\' il passo delle risposte, e dopo un riavvio al massimo si risponde una volta in piu\''],
  ['bot.js', '_annunciPew', 'volatile', 'i messaggi contati e l\'ultima volta del link della pagina Pew in chat, per canale e piattaforma: dopo un riavvio si riparte dall\'inizio della diretta, e al peggio il primo link arriva un giro dopo'],
  ['bot.js', '_bjRese', 'volatile', 'le puntate di blackjack rese all\'avvio, da dire in chat quando il canale torna: le monete sono gia\' state rese nel database, e se il bot si riavvia di nuovo prima di dirlo si perde solo l\'avviso'],
  ['features/comandi-registro.js', 'aperture', 'volatile', 'quale apertura di !giochi tocca, per canale: dopo un riavvio si riparte dalla prima, e cambia solo una frase'],
  ['features/blackjack.js', 'mani', 'volatile', 'le carte di una mano aperta: un riavvio la chiude, e la puntata, che e\' la sola cosa che vale, sta nel database (bj-mani) e all\'avvio torna a chi l\'aveva messa'],
  ['features/arena.js', 'partite', 'volatile', 'l\'arena in corso: un riavvio la fa sparire, e l\'ingresso pagato, che e\' la sola cosa che vale, sta nel database (arena-quote) e all\'avvio torna a chi l\'aveva pagato. I premi si pagano solo alla vittoria'],
  ['features/arena.js', 'silenzi', 'volatile', 'quando ripetere «nessuna arena aperta»: al peggio lo si dice una volta in piu\''],
  ['features/arena.js', 'ultimaEmote', 'volatile', 'i cinque secondi fra due !emote della stessa persona: dopo un riavvio si puo\' scrivere subito, e la scelta, che e\' la cosa che conta, sta nel database'],
  ['bot.js', '_arenaRese', 'volatile', 'gli ingressi dell\'arena resi all\'avvio, da dire in chat quando il canale torna: le monete sono gia\' state rese nel database, e se il bot si riavvia di nuovo prima di dirlo si perde solo l\'avviso'],
  ['features/catena.js', 'catene', 'volatile', 'la catena in corso: un riavvio la chiude, e il record, che e\' la cosa che conta, sta nel database'],
  ['features/conta.js', 'conte', 'volatile', 'la conta in corso: un riavvio la chiude, e il record, che e\' la cosa che conta, sta nel database'],
  ['features/boss.js', 'bossi', 'volatile', 'un boss in battaglia non tiene monete di nessuno: il bottino si paga solo quando cade, e un riavvio lo fa sparire senza che nessuno ci rimetta'],
  ['features/boss.js', 'silenzi', 'volatile', 'quando ripetere «nessun boss in giro»: al peggio lo si dice una volta in piu\''],
  ['features/colpo.js', 'colpi', 'volatile', 'la banda in raccolta non ha dato monete a nessuno: si pagano solo alla fine, e un riavvio fa saltare il colpo senza che nessuno perda niente'],
  ['features/coccole.js', 'mani', 'volatile', 'una mano alzata per il cinque dura al massimo mezzo minuto: dopo un riavvio la si rialza'],
  ['bolla.js', 'chiuseApposta', 'volatile', 'le bolle chiuse dalla persona durante la live in corso: un riavvio le richiude tutte comunque, e il suo dispositivo le riapre'],
  ['bolla.js', 'aperte', 'volatile', 'le bolle di sicurezza aperte: la loro chiave non deve stare sul disco, apposta. Un riavvio le richiude e l\'utente le riapre con la passkey o la parola; i dati restano sigillati nel database, niente si perde (docs/BOLLA.md)'],
  ['features/games.js', 'sfide', 'volatile', 'una sfida con la posta in attesa non tiene monete da parte: un riavvio la annulla e nessuno perde niente'],

  ['features/battute.js', 'inAscolto', 'volatile', 'la finestra di 45 secondi in cui si contano le risate: perderne una a meta\' non toglie niente a nessuno, e la battuta esce di nuovo un\'altra volta'],
  ['features/console.js', '_ponti', 'volatile', 'le pagine di regia di guardia in questo momento: sono CONNESSIONI aperte, quindi muoiono col processo per definizione — e non e\' un dato che si possa salvare, perche\' dopo un riavvio quelle connessioni non esistono piu\'. Chi era di guardia si riannuncia da se\' quando il browser riapre il flusso.'],
  ['features/console.js', '_colpi', 'volatile', 'il minuto in cui si contano le pressioni dei tasti: dopo un riavvio riparte da zero, e l\'unico effetto e\' che chi stava per essere fermato ha un minuto in regalo — un riavvio non e\' un modo pratico per aggirare un tetto'],
  ['features/alerts.js', '_attese', 'volatile', 'le righe di chat che aspettano qualche secondo prima di comparire a schermo: dopo un riavvio non si mostrano, e non manca a nessuno'],
  ['features/effects.js', '_durature', 'volatile', 'cosa e\' stato tolto dalla chat negli ultimi dieci minuti, per gli overlay che tornano: mentre il bot e\' giu\' quella notizia non arriva comunque'],
  ['features/esordienti.js', 'nuovi', 'volatile', 'chi ha scritto per la prima volta da poco: dopo un riavvio Twitch non lo dichiara piu\' nuovo, e resta di casa'],
  ['features/esordienti.js', 'visti', 'volatile', 'chi fuori da Twitch risulta gia\' di casa: serve a chiederlo al database una volta sola, e si richiede'],
  ['features/storia-ig.js', '_inCorso', 'volatile', 'chi sta pubblicando la storia in questo istante, perche\' Twitch e Kick che partono insieme non ne facciano due. Quello che resta sta nel file dello streamer'],
  ['features/instagram.js', '_ultimo', 'volatile', 'com\'e\' andata l\'ultima chiamata vera a Instagram, per canale. Si riscrive a ogni chiamata, e il riquadro, se non trova un esito di pochi minuti fa, ne fa una adesso: dopo un riavvio il registro vuoto non nasconde un collegamento rotto, lo fa solo ricontrollare'],
  ['features/instagram.js', '_controlli', 'volatile', 'com\'e\' andato l\'ultimo controllo dei post nuovi e l\'ultimo avviso, per canale, da mostrare nel pannello. Il segno di cosa e\' gia\' stato annunciato sta nel database (segnoInstagram): un riavvio perde solo il racconto, che il giro dopo dieci minuti, o «Controlla adesso», riscrive'],
  ['features/instagram.js', '_rinnovo', 'volatile', 'l\'ultimo errore del rinnovo del token, per canale, per dirlo nel pannello prima della scadenza. Il giro del rinnovo riparte 150 secondi dopo l\'avvio e lo riscrive: un riavvio lo perde per due minuti e mezzo, non lo falsa'],
  ['features/gsi.js', '_colpi', 'volatile', 'lo stesso tetto, per i messaggi che mandano i giochi: riparte da zero e regala un minuto. Tenerlo fuori dal processo costerebbe una scrittura ogni mezzo secondo per ogni gioco acceso, per difendere un contatore da un minuto di troppo'],
  ['features/antibot.js', 'dubbi', 'volatile', 'a chi si e\' tolto un messaggio di vendita in un giorno: dopo un riavvio il primo dubbio si perdona un\'altra volta'],
  ['features/antibot.js', 'listaEsterna', 'volatile', 'lista di bot conosciuti, si riscarica da sola'],
  ['features/antibot.js', 'giornate', 'volatile', 'i follow di un giorno, col profilo: tenerli su disco vorrebbe dire archiviare persone; dopo un riavvio si ricomincia a contare'],
  ['features/antibot.js', 'esordi', 'volatile', 'chi ha scritto per la prima volta negli ultimi dieci minuti'],
  ['features/antibot.js', '_pulizia', 'volatile', 'da quanto si e\' detto in chat che si sta pulendo: al peggio si dice un\'altra volta'],
  ['features/antibot.js', '_esami', 'volatile', 'le domande in corso sui profili: si rifanno'],
  ['features/antibot.js', 'raffiche', 'volatile', 'idem, e l\'allarme si rialza da solo se l\'attacco continua'],
  ['features/antibot.js', 'nascita', 'volatile', 'eta\' degli account gia\' chiesta a Twitch: si richiede'],
  ['features/antibot.js', 'registriMem', 'volatile', 'la coda recente di un registro gia\' scritto su disco a parte'],
  ['features/antibot.js', 'finestreLunghe', 'volatile', 'dieci minuti di gocciolamento: si riempie di nuovo da sola'],
  ['features/antibot.js', 'cori', 'volatile', 'messaggi uguali in pochi secondi'],
  ['features/antibot.js', 'raidRecenti', 'volatile', 'da quanto e\' arrivato un raid: dieci minuti, e dopo un riavvio il raid e\' passato comunque'],
  ['features/antibot.js', 'ondate', 'volatile', 'ondata in corso, misurata su una finestra corta'],
  ['features/antibot.js', 'accesi', 'volatile', 'gli scudi accesi in questo processo, per spegnerli tutti insieme (spegniScudo): dopo un riavvio se ne accende uno nuovo, e la fila rimasta e\' gia\' su disco come azioni in sospeso'],
  ['features/enforcement.js', '_contiPer', 'volatile', 'quante azioni ha deciso, chiesto e fatto lo scudo di ogni canale da quando il processo e\' acceso: e\' il conto di questa accensione, e dopo un riavvio riparte da zero come quello di tutti'],
  ['features/enforcement.js', '_inCoda', 'volatile', 'quali azioni sono gia\' in fila adesso: serve a non farne due, e dopo un riavvio la fila non c\'e\' piu\''],
  ['features/incidenti.js', 'tutti', 'volatile', 'gli attacchi gia\' successi: stanno su disco a parte e si riprendono all\'avvio'],
  ['features/incidenti.js', 'apertiPerCanale', 'volatile', 'quale attacco e\' in corso adesso: al riavvio non ce n\'e\' nessuno in corso, ed e\' giusto cosi\''],
  ['features/rete.js', 'nomi', 'volatile', 'la lista che i canali hanno costruito insieme: sta su disco a parte e si riprende all\'avvio'],
  ['features/rete.js', 'quote', 'volatile', 'quanto un canale ha gia\' aggiunto oggi: un tetto giornaliero che riparte, e va bene'],
  ['features/follower.js', 'vivi', 'volatile', 'il giro e il lavoro sui follower in corso, e chi li ha fermati: lo stato di tutti e due sta nel database (statoVivo, follower-giro e follower-lavoro) e all\'avvio ripartono da li\' (riprendiTutto), dal segnaposto e dall\'account dove erano'],
  ['features/follower.js', 'versioni', 'volatile', 'il contatore che dice alla vista dei follower che la lista e\' cambiata: dopo un riavvio la vista non c\'e\' piu\' e si ricalcola comunque'],
  ['features/follower.js', 'viste', 'volatile', 'la lista dei follower gia\' giudicata, tenuta per il pannello: si ricalcola dalla tabella follower_elenco alla prima domanda'],
  ['features/follower.js', 'epoche', 'volatile', 'l\'epoca di ogni canale, che zittisce un giro o un lavoro rimasti in volo quando l\'account si cancella: dopo un riavvio non c\'e\' niente in volo, e la cancellazione ha gia\' tolto dal database lo stato da cui ripartirebbero'],
  ['features/enforcement.js', 'esecutori', 'volatile', 'gli esecutori vivi, da avvisare quando un account si cancella: ognuno nasce con il suo scudo e se ne va quando si ferma'],
  ['features/enforcement.js', '_epoche', 'volatile', 'l\'epoca di ogni canale nella fila dello scudo, che zittisce una chiamata a Twitch rimasta in volo quando l\'account si cancella: dopo un riavvio non c\'e\' niente in volo, e le azioni in sospeso di un canale che non c\'e\' piu\' non si rileggono'],
  ['features/punteggio.js', 'visti', 'volatile', 'chi e\' in chat e in quanti canali: si ricostruisce da solo al primo giro, cioe\' in cinque minuti'],
  ['features/presenze.js', 'giri', 'volatile', 'quanti giri di fila una persona e\' in chat in questa diretta: dopo un riavvio si ricontano due giri, dieci minuti, e le presenze gia\' contate stanno nel database'],
  ['features/presenze.js', 'dichiarati', 'volatile', 'chi ha scritto la frase della presenza del canale, fino al giro dopo: dopo un riavvio la presenza la conta comunque la lista di chi e\' in chat (due giri), e quella in diretta e\' gia\' nel registro dei colpi'],
  ['features/presenze.js', 'annunci', 'volatile', 'un minuto di riposo fra due annunci di traguardo'],
  ['features/presenze.js', 'riposi', 'volatile', 'i saluti degli ultimi dieci minuti: il tetto serve contro un raid, non contro un deploy, e chi e\' gia\' stato salutato sta nel database'],
  ['features/tg-scudo-gesti.js', '_linkInCorso', 'volatile', 'i link della porta che si stanno facendo in questo istante, per farne uno solo per prova: il link fatto sta nel database (segnaInvito scrive solo se non ce n\'e\' gia\' uno), quindi dopo un riavvio la pagina lo rilegge; un link nato da Telegram proprio mentre il bot cadeva non e\' mai arrivato a nessuna pagina, e scade da solo in mezz\'ora'],
  ['features/arrivi.js', 'file', 'volatile', 'le accoglienze in fila adesso, una per volta con la pausa scelta: nessuna aspetta piu\' di tre minuti (oltre si salta), e chi e\' gia\' stato segnato sta nel database, quindi un riavvio perde al piu\' qualche saluto di quei minuti e non ne ripete nessuno'],
  ['features/posta.js', 'conferme', 'volatile', 'quando ogni canale ha chiesto l\'ultima mail di conferma: dieci minuti di riposo, e dopo un riavvio si puo\' richiedere subito, che non e\' un danno'],
  ['features/rapporto.js', 'sessioni', 'resta', 'l\'attività in corso o in attesa, con picco, media e pause: si scrive in stato_vivo («attivita») a ogni giro e a ogni pausa, e all\'avvio si rimette in piedi (docs/RAPPORTO.md, «A attività finita»)'],
  ['bot.js', '_sveglieAttivita', 'volatile', 'le sveglie delle attività in pausa: all\'avvio si rifanno dalle attività rimesse in piedi, con la loro scadenza'],
  ['features/antispam.js', 'recenti', 'volatile', 'ultimi messaggi per rilevare flood, finestra di quaranta secondi'],
  ['features/antispam.js', 'reati', 'volatile', 'la recidivita\' decade da sola dopo dieci minuti'],
  ['features/badges.js', 'cacheTw', 'volatile', 'cache dei badge'],
  ['features/badges.js', 'cache7', 'volatile', 'cache dei badge 7TV'],
  ['features/cartalive.js', '_facce', 'volatile', 'cache degli avatar'],
  ['features/cartalive.js', '_cercati', 'volatile', 'cache delle facce cercate su Helix'],
  ['features/bit.js', 'cache', 'volatile', 'la classifica dei Bit di Twitch, tenuta per tre minuti: al riavvio si richiede, e chiederla di nuovo costa una chiamata, non un dato perso'],
  ['features/contatori.js', 'rifiutato', 'volatile', 'l\'ultima volta che si e\' detto a qualcuno che un comando non e\' suo: perderlo vale un "riservato a..." in piu\' subito dopo una pubblicazione, scriverlo costerebbe un giro sul disco a ogni rifiuto'],
  ['features/clips.js', '_inCorso', 'volatile', 'clip gia\' in volo: al riavvio nessuna e\' in volo'],
  ['features/clips.js', '_buf', 'volatile', 'ritmo recente della chat, finestra corta'],
  ['features/clips.js', '_boost', 'volatile', 'evento recente che alza la soglia'],
  ['features/effects.js', '_clients', 'volatile', 'connessioni SSE aperte: muoiono col processo per forza'],
  ['features/effects.js', '_trkClients', 'volatile', 'idem, overlay del tracking'],
  ['features/effects.js', '_cooldown', 'volatile', 'perderlo vale un effetto in piu\' subito dopo un deploy; scriverlo costa a ogni comando'],
  ['features/alerts.js', '_pausaEventi', 'volatile', 'la pausa fra due effetti dello stesso evento e\' una cortesia per gli occhi, non un conto: perderla vale al massimo un effetto in piu\' subito dopo un deploy'],
  ['features/alerts.js', '_treni', 'volatile', 'il livello dell\'ultimo treno visto: dopo un riavvio si reimpara dal primo evento del treno, senza festeggiare, e al peggio si perde la festa di una salita'],
  ['features/partite.js', 'raffiche', 'volatile', 'i nomi di chi e\' appena entrato in fila, da dire insieme in una riga: la fila e\' gia\' salvata, un riavvio perde al piu\' quella riga in chat'],
  ['features/alerts.js', '_raffiche', 'volatile', 'gli allungamenti della subathon ancora da dire insieme: il tempo e\' gia\' nell\'orologio e nel libro, un riavvio perde al piu\' la riga in chat e l\'alert di una raffica'],
  ['features/alerts.js', '_fini', 'volatile', 'i timer che guardano la fine della subathon: all\'avvio si riarmano dalle impostazioni (riarmaSubathon), e l\'istante festeggiato sta nelle impostazioni (finita)'],
  ['features/emotes.js', 'cacheCanale', 'volatile', 'cache delle emote'],
  ['features/emotes.js', 'cacheSolo', 'volatile', 'cache delle emote 7TV del canale che arriva con un raid: al riavvio si richiedono al raid dopo'],
  ['features/muro.js', 'ultimoComando', 'volatile', 'l\'attesa fra due !esplodi: un riavvio la azzera, e al peggio si esplode un po\' prima. Non tiene niente di nessuno'],
  ['features/economia.js', 'ultimoAccredito', 'volatile', 'una moneta al massimo ogni tot secondi per messaggio: dopo un riavvio il primo messaggio paga, come se fosse passato il tempo'],
  ['features/economia.js', 'ultimoTesto', 'volatile', 'il messaggio di prima, per non pagare lo stesso ripetuto: dopo un riavvio il primo non e\' un ripetuto'],
  ['features/games.js', 'attiviGiro', 'volatile', 'chi ha scritto in questo giro di watchtime'],
  ['features/games.js', 'ruoliVisti', 'volatile', 'ruoli visti passare in chat, si rivedono al messaggio dopo'],
  ['features/games.js', 'visti', 'volatile', 'chi e\' passato di recente'],
  ['features/games.js', 'roundAttivo', 'volatile', 'una manche dura meno di un minuto e il premio si paga alla risposta, non alla fine'],
  ['features/modules.js', '_cooldown', 'volatile', 'un modulo in piu\' subito dopo un deploy'],
  ['features/modules.js', '_cooldownUtente', 'volatile', 'idem, per persona'],
  ['features/modules.js', '_streamCache', 'volatile', 'stato live con cache di trenta secondi'],
  ['features/modules.js', '_inCoda', 'volatile', 'la fila dei timer scaduti; l\'ora dell\'ultimo giro invece sta nel database'],
  ['features/personalizzati.js', 'cache', 'volatile', 'cache dei comandi, con revisione'],
  ['features/plugins.js', '_handlers', 'volatile', 'funzioni registrate all\'avvio'],
  ['features/ruoli.js', 'chiesto', 'volatile', 'anti-ripetizione di una domanda a Helix'],
  ['features/songrequest.js', 'sentinelle', 'volatile', 'il giro che salta le canzoni annullate quando arriva il loro turno: le annullate stanno nel database (statoVivo, «sr-richieste») e le monete sono gia\' tornate, e quando il canale torna la sentinella si riaccende da li\' (riprendiSentinella)'],
  ['bot.js', '_negozioRese', 'volatile', 'gli acquisti del negozio resi all\'avvio, da dire in chat quando il canale torna: le monete sono gia\' state rese nel database, e se il bot si riavvia di nuovo prima di dirlo si perde solo l\'avviso'],
  ['features/songrequest.js', 'inSospeso', 'volatile', 'richieste in attesa di conferma, vita di pochi secondi'],
  ['features/spotify.js', 'battiti', 'volatile', 'il battito dei brani gia\' letti: dopo un riavvio si rilegge alla prima volta che suonano'],
  ['features/spotify.js', 'battitiInVolo', 'volatile', 'le letture del battito in corso, sei secondi al massimo: un riavvio le chiude, e alla lettura dopo si richiedono'],
  ['features/spotify.js', 'senzaBattito', 'volatile', 'le app che non possono leggere il battito: dopo un riavvio lo si chiede una volta, Spotify risponde di nuovo 403 e si smette per un giorno'],
  ['features/spotify.js', 'fermiFino', 'volatile', 'la pausa chiesta da Spotify con un 429: dopo un riavvio la prima chiamata riceve di nuovo il 429 con quanto aspettare, e la pausa torna. Si perde una chiamata'],
  ['features/spotify.js', 'rinnovi', 'volatile', 'il rinnovo del token in corso, sei secondi al massimo: il token nuovo, che e\' la cosa che conta, sta nel database'],
  ['features/trackinggiochi.js', '_ultimoSfida', 'volatile', 'anti-spam di !sfida, finestra corta'],
  ['bot.js', 'units', 'volatile', 'connessioni chat: si riaprono all\'avvio'],
  ['bot.js', '_diretteDelGiro', 'volatile', 'la diretta del giro delle ore (presenze.direttaDelGiro): dopo un riavvio riparte dall\'id della piattaforma in onda, che e\' lo stesso di prima (Twitch lo stream, Kick il suo inizio); al peggio, se nel frattempo la diretta e\' passata da Twitch a Kick, il tetto delle monete riparte, come succedeva prima. Ore, monete e presenze gia\' contate stanno nel database'],
  ['features/scriventi.js', 'registro', 'volatile', 'chi ha scritto su Kick negli ultimi due giri delle ore: dopo un riavvio si perde al piu\' un giro, finche\' qualcuno non riscrive; ore, monete e presenze gia\' contate stanno nel database'],
  ['bot.js', '_statoDiretta', 'volatile', 'i segnali delle due fonti sulla diretta (stato-diretta.js): dopo un riavvio il primo segnale li riparte, e il primo rilevamento non annuncia niente; gli avvisi gia\' mandati stanno nei recapiti, nel database'],
  ['bot.js', '_chatKO', 'volatile', 'chi ha la chat scollegata: si riscopre al primo tentativo'],
  ['bot.js', 'listeners', 'volatile', 'ascolto audio: e\' una connessione'],
  ['bot.js', '_liveState', 'volatile', 'chi e\' in diretta adesso: si richiede a Twitch'],
  // QUI IL VOLATILE NON E' UNA RINUNCIA, E' LA COSA GIUSTA. Twitch manda un
  // evento per la pausa pubblicitaria che COMINCIA e nessuno per quella che
  // finisce: il «sono tornato» e' un conto sui secondi. Se quel conto
  // sopravvivesse a un riavvio, il bot saluterebbe a pausa finita da un pezzo,
  // in diretta, davanti a chi sta guardando. Perderlo e' il comportamento
  // voluto, e la tolleranza che si imposta nel pannello e' la stessa regola
  // detta a chi lo usa.
  ['bot.js', '_pub', 'volatile', 'il conto dei secondi di una pausa pubblicitaria: sopravvivere a un riavvio vorrebbe dire salutare in ritardo, e in ritardo e\' peggio che zitti. Si riprende solo la fine di una pausa in corso, che sta fra gli stati vivi per l\'overlay'],
  ['bot.js', '_pubSveglie', 'volatile', 'le sveglie del preavviso e del «sono tornato»: muoiono col conto che servono, per la stessa ragione'],
  ['bot.js', '_tiktokLive', 'volatile', 'stato TikTok, si richiede'],
  ['bot.js', '_ytDetto', 'volatile', 'il titolo dell\'ultimo video di YouTube: dopo un riavvio, al peggio una diretta ripartita si annuncia una volta in piu\''],
  ['bot.js', '_amiciSpenti', 'volatile', 'da quando la diretta di un amico non si vede: dopo un riavvio l\'attesa ricomincia, e al peggio il suo avviso resta su qualche minuto in piu\''],
  ['bot.js', '_tiktokUltima', 'volatile', 'anti-doppione a breve; il post gia\' annunciato sta nel database'],
  ['bot.js', '_ytId', 'volatile', 'cache dell\'id canale YouTube'],
  ['bot.js', '_giroProx', 'volatile', 'quando scatta il prossimo giro dei giochi automatici: dopo un riavvio si ripianifica, e al peggio arriva un giro dopo. Le ultime partenze di ogni gioco, che fanno la distanza, stanno nel database (statoVivo, «giro-ultimi»)'],
  ['bot.js', '_tgProattivoUltimo', 'volatile', 'ultimo messaggio proattivo, anti-ripetizione a breve'],
  ['bot.js', '_canarinoTs', 'volatile', 'un minuto di silenzio dopo la risposta al canarino: dopo un riavvio, al massimo, risponde una volta di piu\''],
  ['features/prossime.js', '_programmi', 'volatile', 'il Programma di Twitch tenuto da parte un quarto d\'ora: dopo un riavvio si rilegge, e finche\' non c\'e\' il cervello non inventa una prossima diretta'],
  ['features/abbonamenti.js', '_prezzi', 'volatile', 'i prezzi trovati in Stripe e il loro esito: si rifanno a ogni avvio e ogni quarto d\'ora, e finche\' non ci sono non si vende'],
  ['bot.js', '_ultimaSpontanea', 'resta', 'quando ha parlato da solo l\'ultima volta: sta in stato_vivo (features/memoria-voce.js); se manca, il riposo vale dall\'AVVIO (spontanea.ultimoNoto), non da zero'],
  ['bot.js', '_ultimaSua', 'resta', 'l\'ultima riga di sua iniziativa, da cui si contano le righe degli altri: idem'],
  ['bot.js', '_ultimaPromo', 'resta', 'ultimo promemoria dei link: idem, e un riavvio non e\' un modo pratico per farglielo ripetere'],
  ['bot.js', '_ultimaBattuta', 'resta', 'ultima battuta di sua iniziativa: idem'],
  ['bot.js', '_ultimoTipo', 'resta', 'il genere dell\'ultima cosa detta da solo, per andare a turno: idem'],
  ['features/momenti.js', '_canali', 'volatile', 'le ultime righe della chat e le domande rimaste aperte: sono il presente della chat, e il presente non si salva — al riavvio si riparte a guardare'],
  ['bot.js', '_spontanee', 'resta', 'cosa ha detto da solo: il registro del pannello, idem'],
  ['db.js', '_revComandi', 'volatile', 'numero di revisione per invalidare una cache'],
  ['features/ingresso.js', 'finestre', 'volatile', 'i tetti della porta d\'ingresso (sfide, codici per mail, tentativi) per indirizzo e per conto: un riavvio li azzera, e al peggio regala un minuto a chi stava per essere fermato. Le garanzie vere stanno nello schema: la sfida bruciata, i cinque tentativi di ogni codice, il passo dell\'app che cresce soltanto'],
  ['segreti.js', '_maestre', 'volatile', 'chiavi maestre tenute in memoria, mai su disco: e\' il punto'],
  ['segreti.js', '_maestre3', 'volatile', 'le maestre doppie, ricavate dalla radice a ogni avvio: come le altre, mai su disco'],
];

function stati() {
  const out = [];
  const guarda = (dir) => {
    for (const f of fs.readdirSync(dir)) {
      const p = path.join(dir, f);
      if (fs.statSync(p).isDirectory()) continue;
      if (!f.endsWith('.js')) continue;
      const rel = path.relative(path.join(RADICE, 'src'), p);
      fs.readFileSync(p, 'utf8').split('\n').forEach((r) => {
        // un costruttore scritto su una riga sola dichiara i suoi stati li' dentro:
        // si leggono tutti, sennò basterebbe la formattazione per nascondere uno stato
        const inline = r.match(/^\s{2,8}constructor\s*\([^)]*\)\s*\{(.*)\}\s*$/);
        if (inline) {
          for (const c of inline[1].matchAll(/this\.([A-Za-z_$][\w$]*)\s*=\s*new (?:Map|Set)\(/g)) out.push({ file: rel.split(path.sep).join('/'), nome: c[1] });
          return;
        }
        let m = r.match(/^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*new (?:Map|Set)\(/);
        let dentro = false;
        if (!m) { m = r.match(/^\s{2,8}this\.([A-Za-z_$][\w$]*)\s*=\s*new (?:Map|Set)\(/); dentro = !!m; }
        if (!m) return;
        if (!dentro && /^[A-Z0-9_]+$/.test(m[1])) return;
        out.push({ file: rel.split(path.sep).join('/'), nome: m[1] });
      });
    }
  };
  guarda(path.join(RADICE, 'src'));
  guarda(path.join(RADICE, 'src', 'features'));
  return out;
}

const trovati = stati();
if (SELFTEST) trovati.push({ file: 'features/prova-nuova.js', nome: 'unaCosaViva' });

const mappa = new Map(DECISO.map((d) => [d[0] + '|' + d[1], d]));
const senzaDecisione = trovati.filter((x) => !mappa.has(x.file + '|' + x.nome));
const chiavi = new Set(trovati.map((x) => x.file + '|' + x.nome));
const fantasmi = DECISO.filter((d) => !chiavi.has(d[0] + '|' + d[1]));

const senzaCasa = [];
for (const d of DECISO) {
  if (d[2] !== 'resta') continue;
  const p = path.join(RADICE, 'src', d[0]);
  if (!fs.existsSync(p)) continue;
  if (!/statoVivo/.test(fs.readFileSync(p, 'utf8'))) senzaCasa.push(d);
}
const senzaPerche = DECISO.filter((d) => !d[3] || String(d[3]).trim().length < 12);

const esiti = [];
const dice = (ok, msg, extra = '') => { esiti.push(ok); console.log(`  ${ok ? '✓' : '✗'} ${msg}${!ok && extra ? `  → ${extra}` : ''}`); };

const quantiRestano = DECISO.filter((d) => d[2] === 'resta').length;
console.log(`\n${trovati.length} stati vivi in src/: ${quantiRestano} devono sopravvivere a un riavvio, gli altri no.\n`);
dice(!senzaDecisione.length, 'ogni stato vivo ha un verdetto: nessuno e\' comparso di nascosto',
  senzaDecisione.slice(0, 6).map((x) => `${x.file}:${x.nome}`).join(' · '));
dice(!fantasmi.length, 'e nell\'elenco non restano voci di roba che non esiste piu\'',
  fantasmi.slice(0, 6).map((d) => `${d[0]}:${d[1]}`).join(' · '));
dice(!senzaCasa.length, 'chi deve sopravvivere ha una casa fuori dal processo',
  senzaCasa.map((d) => `${d[0]}:${d[1]} non conosce statoVivo`).join(' · '));
dice(!senzaPerche.length, 'e ogni verdetto dice il suo perche\'',
  senzaPerche.slice(0, 4).map((d) => `${d[0]}:${d[1]}`).join(' · '));

const rossi = esiti.filter((x) => !x).length;
if (SELFTEST) {
  if (rossi) { console.log('\nAutoprova: uno stato vivo nuovo senza verdetto si vede. ✓\n'); process.exit(0); }
  console.log('\nAutoprova FALLITA: il cancello non vede uno stato nuovo.\n');
  process.exit(1);
}
console.log(rossi ? '\ncancello ROSSO ✗\n' : '\nQuello che deve sopravvivere a una pubblicazione, sopravvive. ✓\n');
process.exit(rossi ? 1 : 0);
