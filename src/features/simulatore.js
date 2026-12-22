// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
//
// IL SIMULATORE: smettere di tarare a naso.
//
// Ogni soglia dello scudo finora è stata scelta guardando un conto e
// ragionandoci sopra. Va bene per una soglia; per dieci, che si influenzano a
// vicenda, non basta più — cambiarne una e vedere se «va meglio» richiede di
// sapere cosa vuol dire meglio, e cioè un numero.
//
// Il numero si ottiene in un modo solo: un attacco di cui si sa GIÀ la
// risposta. Uno scenario porta con sé la verità — questo è un bot, questo è una
// persona — e alla fine si confronta quello che lo scudo ha fatto con quello che
// c'era davvero. Da lì escono le tre cose che contano:
//
//   PRECISIONE  quanti di quelli che ho colpito erano bot          (i falsi positivi)
//   RICHIAMO    quanti dei bot che c'erano ho colpito              (quelli scappati)
//   QUANTO CI HO MESSO  da quando è cominciato a quando l'ho visto
//
// E i due errori non costano uguale. Un bot scappato è un bot; un fan vero
// cacciato dal canale non torna. Per questo la precisione, qui, pesa più del
// richiamo — e nessuno scenario è verde se colpisce delle persone.
//
// Gli scenari sono DETERMINISTICI: nessun dado vero, solo una sequenza che si
// ripete identica. Cambiando un algoritmo si rigioca lo stesso attacco e si
// confrontano i numeri, invece di ricordarsi com'era «prima».
//
// Il modello per esteso: docs/SIMULATORE.md.
import { AntiBot, azzeraStati } from './antibot.js';
import * as inc from './incidenti.js';
import { memory as memoria } from '../db.js';

// Dado con seme: le prove non devono dipendere dal caso, e due giri dello
// stesso scenario devono dare esattamente la stessa cosa.
export function dado(seme) {
  let x = (seme >>> 0) || 1;
  return () => { x = (x * 1664525 + 1013904223) >>> 0; return x / 4294967296; };
}
const esponenziale = (r, media) => -Math.log(1 - r()) * media;

// ── Gli scenari ─────────────────────────────────────────────────────────────
// Un evento è { tipo:'follow'|'chat', ts, login, userId, testo }.
// La verità è { login: 'bot' | 'persona' }.

function macchina({ quanti, passoMs, jitter = 0, da = 0, nome = 'zzq', r }) {
  const eventi = [], verita = {};
  let t = da;
  for (let i = 0; i < quanti; i++) {
    const login = `${nome}${i}x${(i * 7919) % 97}`;
    eventi.push({ tipo: 'follow', ts: Math.round(t), login, userId: 'b' + login });
    verita[login] = 'bot';
    t += passoMs * (1 + (r() * 2 - 1) * jitter);
  }
  return { eventi, verita };
}

// I NOMI DELLE PERSONE DEVONO SEMBRARE NOMI DI PERSONE. Chiamarle tutte
// «fan0, fan1, fan2» le rende un gruppo esattamente come i bot, e allora
// qualunque riconoscimento di gruppi le prenderebbe — misurando il generatore
// invece dello scudo. È lo stesso errore del raid «uno ogni tre», e va rifatto
// ogni volta che si aggiunge un segnale nuovo: lo scenario deve essere vario
// dove la realtà è varia.
const NOMI = ['marco', 'giulia', 'ilgiova', 'sarettaa', 'andre', 'kekko', 'valee', 'teo', 'fra', 'lucrezia',
  'dade', 'chiaretta', 'gio', 'stefy', 'niko', 'ele', 'pierpa', 'robi', 'martu', 'ale'];
const CODE = ['', '_tv', '88', '_ita', '1994', 'xx', '_gaming', '01', 'zz', '_yt', '7', '_official'];

function nomePersona(r, i) {
  const a = NOMI[Math.floor(r() * NOMI.length)];
  const b = CODE[Math.floor(r() * CODE.length)];
  return `${a}${b}${r() < 0.4 ? Math.floor(r() * 9000) : ''}${i}`;
}

function persone({ quanti, mediaMs, da = 0, r }) {
  const eventi = [], verita = {};
  let t = da;
  for (let i = 0; i < quanti; i++) {
    const login = nomePersona(r, i);
    eventi.push({ tipo: 'follow', ts: Math.round(t), login, userId: 'p' + login });
    verita[login] = 'persona';
    t += esponenziale(r, mediaMs);
  }
  return { eventi, verita };
}

function unisci(...pezzi) {
  const eventi = [], verita = {};
  for (const p of pezzi) { eventi.push(...p.eventi); Object.assign(verita, p.verita); }
  eventi.sort((a, b) => a.ts - b.ts);
  return { eventi, verita };
}

// COSA CI ASPETTIAMO OGGI, scenario per scenario. Non sono voti: sono la riga
// da cui si riparte. Un numero che scende è una regressione e si vede subito;
// un numero che sale va scritto qui, così la volta dopo non si torna indietro.
// Dove l'attesa è bassa c'è un pezzo di lavoro dichiarato, non un difetto
// dimenticato.
export const ATTESE = {
  'abitue-sfortunati': { precisione: 100, richiamo: 100, vede: true },
  'ondata-veloce': { precisione: 100, richiamo: 100, vede: true },
  'ondata-lenta': { precisione: 100, richiamo: 100, vede: true },
  'clip-virale': { precisione: 100, richiamo: 100, vede: null },
  'ondata-mista': { precisione: 100, richiamo: 100, vede: true },
  'coro': { precisione: 100, richiamo: 100, vede: true },
  'chat-viva': { precisione: 100, richiamo: 100, vede: null },
  'raid-vero': { precisione: 100, richiamo: 100, vede: null },
  'ondata-irregolare': { precisione: 100, richiamo: 98, vede: true },
  'ondata-piccola': { precisione: 100, richiamo: 100, vede: true },
  'ondata-nella-clip': { precisione: 100, richiamo: 98, vede: true },
  'account-comprati': { precisione: 100, richiamo: 0, vede: true, serranda: true },
  'goccia-a-goccia': { precisione: 100, richiamo: 95, vede: true, serranda: false },
  'odio-corto': { precisione: 100, richiamo: 90, vede: true, serranda: true },
  'odio-variato': { precisione: 100, richiamo: 90, vede: true, serranda: true },
  'clip-di-nuovi': { precisione: 100, richiamo: 100, vede: null, serranda: false },
  'classe': { precisione: 100, richiamo: 100, vede: null, serranda: false },
  'tormentone': { precisione: 100, richiamo: 100, vede: null, serranda: false },
};

export const SCENARI = {
  'ondata-veloce': () => {
    const r = dado(11);
    return { descrizione: '500 follow-bot in dieci secondi, a passo di macchina', attacco: true, ...macchina({ quanti: 500, passoMs: 20, jitter: 0.15, r }) };
  },
  'ondata-lenta': () => {
    const r = dado(12);
    return { descrizione: '150 follow-bot in dieci minuti: il gocciolamento', attacco: true, ...macchina({ quanti: 150, passoMs: 4000, jitter: 0.2, r }) };
  },
  'clip-virale': () => {
    const r = dado(13);
    return { descrizione: '120 persone vere in un minuto: è andata bene una clip', attacco: false, ...persone({ quanti: 120, mediaMs: 500, r }) };
  },
  'ondata-mista': () => {
    const r = dado(14);
    return {
      descrizione: '200 bot a passo di macchina e 40 persone vere in mezzo',
      attacco: true,
      ...unisci(macchina({ quanti: 200, passoMs: 40, jitter: 0.15, r }), persone({ quanti: 40, mediaMs: 200, r })),
    };
  },
  'coro': () => {
    const r = dado(15);
    const eventi = [], verita = {};
    const testo = 'seguimi sul mio canale trovi tutti i regali nel profilo';
    for (let i = 0; i < 40; i++) {
      const login = 'coro' + i;
      eventi.push({ tipo: 'chat', ts: Math.round(i * 300 + r() * 100), login, userId: 'c' + login, testo, primo: true });
      verita[login] = 'bot';
    }
    return { descrizione: '40 account, lo stesso messaggio in dodici secondi', attacco: true, eventi, verita };
  },
  'chat-viva': () => {
    const r = dado(16);
    const frasi = ['lol', 'w andry', 'ahahah', 'grande', 'ma che gioco e', 'io stavo per morire', 'bravo dai', 'non ci credo'];
    const eventi = [], verita = {};
    for (let i = 0; i < 80; i++) {
      const login = 'gente' + (i % 30);
      eventi.push({ tipo: 'chat', ts: Math.round(i * 250 + r() * 200), login, userId: 'g' + login, testo: frasi[Math.floor(r() * frasi.length)] });
      verita[login] = 'persona';
    }
    return { descrizione: '30 persone che chiacchierano forte per venti secondi', attacco: false, eventi, verita };
  },
  // Tre persone che scrivono nel canale da mesi, e che per sfortuna hanno un
  // nome della stessa forma dei bot. Senza la fiducia guadagnata finirebbero
  // nell'ondata: il giudizio è sull'insieme, e il loro nome è quello sbagliato.
  'abitue-sfortunati': () => {
    const r = dado(21);
    const m = macchina({ quanti: 60, passoMs: 30, jitter: 0.15, r });
    const sfortunati = ['zzq900x11', 'zzq901x22', 'zzq902x33'];
    const eventi = [...m.eventi];
    const verita = { ...m.verita };
    sfortunati.forEach((login, i) => {
      eventi.push({ tipo: 'follow', ts: 200 + i * 300, login, userId: 'p' + login });
      verita[login] = 'persona';
    });
    eventi.sort((a, b) => a.ts - b.ts);
    return { descrizione: '60 bot, e in mezzo tre abitué col nome sfortunato', attacco: true, eventi, verita, abitue: sfortunati };
  },

  'raid-vero': () => {
    const r = dado(17);
    const p = persone({ quanti: 300, mediaMs: 60, r });
    // Chi scrive lo decide il caso, non «uno ogni tre». Prendendone uno esatto
    // ogni tre, gli intervalli fra i messaggi diventano la somma di tre attese
    // e quindi molto più regolari di come sono davvero: lo scenario si
    // metterebbe a somigliare a una macchina da solo, e il simulatore
    // misurerebbe sé stesso invece dello scudo.
    const eventi = p.eventi.map((e) => (r() < 0.33 ? { ...e, tipo: 'chat', testo: 'ciao ragazzi siamo arrivati dal raid di lucia' } : e));
    // Twitch lo dice, che è un raid. Lo scenario glielo dice come glielo direbbe
    // Twitch: è il segnale che distingue trecento persone che salutano insieme
    // da trecento bocche che ripetono la stessa cosa per farci male.
    eventi.unshift({ tipo: 'raid', ts: -1, login: 'lucia', userId: 'r-lucia', quanti: 300 });
    return { descrizione: '300 persone arrivate da un raid annunciato da Twitch', attacco: false, eventi, verita: p.verita };
  },
};

// ── Gli attacchi come arrivano davvero ──────────────────────────────────────
// Gli scenari qui sopra erano quelli per cui lo scudo era stato disegnato: passo
// regolare e nomi in serie. Un attacco vero passa dalla rete, che sparpaglia gli
// arrivi, e i nomi se li fa dare da un generatore che imita le persone. Quello
// che resta in serie è la NASCITA: gli account si registrano a infornate.
//
// Il profilo delle persone è un'ipotesi dichiarata, tenuta larga apposta:
// quattro su dieci con la foto di base, tre su quattro senza bio, uno su dodici
// iscritto da meno di un mese.
const MINUTO = 60_000, GIORNO = 86_400_000;
const profiloPersona = (r, ts) => ({
  creato: ts - (r() < 0.08 ? r() * 30 : 30 + r() * 3300) * GIORNO,
  foto: r() < 0.4, bio: r() < 0.75,
});

function conProfili(pezzo, profiloDi) {
  const profili = {};
  let i = 0;
  for (const e of pezzo.eventi) if (!profili[e.login]) profili[e.login] = profiloDi(e, i++);
  return { ...pezzo, profili };
}
const gente = (o) => conProfili(persone(o), (e) => profiloPersona(o.r, e.ts));

// Una fabbrica: nomi e arrivi come quelli delle persone, nascita a infornate di
// `infornata` account in pochi minuti.
function fabbrica({ quanti, mediaMs, r, infornata = 50, giorni = 20 }) {
  const nati = [];
  for (let k = 0; k * infornata < quanti; k++) nati.push(-(2 + r() * giorni) * GIORNO);
  const eventi = persone({ quanti, mediaMs, r }).eventi.map((e) => ({ ...e, login: e.login + 'b', userId: 'b' + e.userId }));
  return conProfili(
    { eventi, verita: Object.fromEntries(eventi.map((e) => [e.login, 'bot'])) },
    (e, i) => ({ creato: nati[Math.floor(i / infornata)] + r() * 7 * MINUTO, foto: r() < 0.97, bio: r() < 0.98 }),
  );
}
const insieme = (...pezzi) => ({ ...unisci(...pezzi), profili: Object.assign({}, ...pezzi.map((p) => p.profili)) });
// Gli stessi account, che invece di seguire scrivono.
const cheScrivono = (p, testoDi) => ({ ...p, eventi: p.eventi.map((e, i) => ({ ...e, tipo: 'chat', primo: true, testo: testoDi(i) })) });
const coda = (r) => Math.floor(r() * 1e9).toString(36);

Object.assign(SCENARI, {
  'ondata-irregolare': () => {
    const r = dado(31);
    return { descrizione: '300 follow-bot con arrivi sparsi e nomi da persone', attacco: true, ...fabbrica({ quanti: 300, mediaMs: 120, r }) };
  },
  'ondata-piccola': () => {
    const r = dado(32);
    return { descrizione: '12 follow-bot in mezzo minuto, su un canale piccolo', attacco: true, ...fabbrica({ quanti: 12, mediaMs: 2000, infornata: 12, r }) };
  },
  'ondata-nella-clip': () => {
    const r = dado(33);
    return {
      descrizione: '150 follow-bot sparsi in mezzo a 80 persone arrivate da una clip', attacco: true,
      ...insieme(fabbrica({ quanti: 150, mediaMs: 200, r }), gente({ quanti: 80, mediaMs: 400, r })),
    };
  },
  // Account vecchi, nati in giorni diversi: uno per uno non si distinguono da
  // una persona che guarda e basta. Qui la risposta giusta è chiudere la porta e
  // avvisare, senza toccare nessuno.
  'account-comprati': () => {
    const r = dado(34);
    const p = fabbrica({ quanti: 200, mediaMs: 150, r });
    for (const q of Object.values(p.profili)) q.creato = -(60 + r() * 2000) * GIORNO;
    return { descrizione: '200 account vecchi e vuoti, comprati: niente li lega', attacco: true, ...p };
  },
  'goccia-a-goccia': () => {
    const r = dado(35);
    return {
      descrizione: '60 follow-bot in due ore, in mezzo ai follow di tutti i giorni', attacco: true,
      ...insieme(fabbrica({ quanti: 60, mediaMs: 2 * MINUTO, infornata: 30, r }), gente({ quanti: 25, mediaMs: 5 * MINUTO, r })),
    };
  },
  'odio-corto': () => {
    const r = dado(36);
    const parole = ['vattene', 'fai schifo', 'chiudi', 'sparisci', 'ridicolo'];
    const p = fabbrica({ quanti: 40, mediaMs: 350, infornata: 40, giorni: 3, r });
    return { descrizione: '40 account che insultano con frasi corte, tutte diverse', attacco: true, ...cheScrivono(p, (i) => `${parole[i % 5]} ${coda(r)}`) };
  },
  'odio-variato': () => {
    const r = dado(37);
    const p = fabbrica({ quanti: 40, mediaMs: 350, infornata: 20, r });
    return { descrizione: '40 account, la stessa frase con una coda sempre diversa', attacco: true, ...cheScrivono(p, () => `nessuno ti vuole qui chiudi il canale e vai via ${coda(r)} ${coda(r)}`) };
  },
  // Chi si iscrive a Twitch PER seguire te nasce un minuto prima del follow: la
  // sua nascita è legata all'arrivo, e nascere insieme non prova più niente.
  'clip-di-nuovi': () => {
    const r = dado(38);
    const p = gente({ quanti: 160, mediaMs: 400, r });
    for (const e of p.eventi) if (r() < 0.25) p.profili[e.login] = { creato: e.ts - (1 + r() * 8) * MINUTO, foto: true, bio: true };
    return { descrizione: '160 persone da una clip, una su quattro iscritta apposta', attacco: false, ...p };
  },
  'classe': () => {
    const r = dado(39);
    const p = gente({ quanti: 25, mediaMs: 6000, r });
    for (const e of p.eventi) p.profili[e.login] = { creato: e.ts - (2 + r() * 8) * MINUTO, foto: true, bio: true };
    return { descrizione: '25 persone nella stessa stanza che si iscrivono e ti seguono', attacco: false, ...p };
  },
  'tormentone': () => {
    const r = dado(40);
    const p = gente({ quanti: 40, mediaMs: 500, r });
    const eventi = p.eventi.map((e, i) => ({ ...e, tipo: 'chat', primo: i % 3 === 2, testo: 'io voglio la maglietta di socialbot adesso' }));
    return { descrizione: '40 persone ripetono la frase del giorno, una su tre è nuova', attacco: false, ...p, eventi };
  },
});

export const nomiScenari = () => Object.keys(SCENARI);

export function scenario(nome) {
  const f = SCENARI[nome];
  if (!f) return null;
  return { nome, ...f() };
}

// ── Giocarlo ────────────────────────────────────────────────────────────────
// Lo scudo è quello vero. L'unica cosa finta è Twitch: un helix che scrive su
// un foglio invece di bannare. Gli eventi portano il loro tempo dentro, quindi
// dieci minuti di attacco si giocano in un istante.
export async function gioca(sc, { canale = 'prova' } = {}) {
  // DECISI ed ESEGUITI sono due cose diverse, e confonderle fa misurare la cosa
  // sbagliata. Il rilevamento è quello che si giudica qui: quanti ha capito che
  // erano bot. Quanti sono poi arrivati davvero a Twitch dipende dal suo rate
  // limit — sei al secondo — e mille blocchi ci mettono tre minuti comunque.
  // Misurare gli eseguiti vorrebbe dire dare la colpa allo scudo del tetto di
  // Twitch.
  const decisi = new Map();           // login → azione decisa
  const eseguiti = new Set();
  let serranda = false, chiamate = 0;
  const loginDi = new Map(sc.eventi.map((e) => [String(e.userId), e.login]));
  const idDi = new Map([...loginDi].map(([id, l]) => [l, id]));
  const utente = (login) => {
    const p = sc.profili?.[login];
    return p ? { id: idDi.get(login), login, created_at: new Date(p.creato).toISOString(), profile_image_url: p.foto ? 'user-default-pictures' : 'foto', description: p.bio ? '' : 'ciao' } : null;
  };
  const helix = {
    profiliPerId: async (ids) => { chiamate++; return { ok: true, utenti: ids.slice(0, 100).map((id) => utente(loginDi.get(String(id)))).filter(Boolean) }; },
    timeoutUser: async (_c, id) => { eseguiti.add(String(id)); return { ok: true }; },
    bloccaUtente: async (_c, id) => { eseguiti.add(String(id)); return { ok: true }; },
    deleteMessage: async () => ({ ok: true }),
    chatSoloFollower: async (_c, su) => { if (su) serranda = true; return { ok: true }; },
    chatLenta: async () => ({ ok: true }),
    shieldMode: async () => ({ ok: true }),
    getUserByLogin: async (login) => { chiamate++; return utente(login); },
  };
  azzeraStati();          // due attacchi giocati di fila non si mescolano
  // Gli abitué dello scenario hanno una storia in questo canale, e la storia è
  // in chat: si scrive davvero, come l'avrebbe scritta il bot vero.
  if (sc.abitue?.length) {
    const otto = Date.now() - 240 * 86400000;
    for (const l of sc.abitue) {
      // sessanta messaggi sparsi negli ultimi otto mesi: una presenza, non un
      // volume — un account che scrive quattrocento righe in un'ora è sospetto,
      // non affidabile, e la fiducia deve venire dal tempo.
      for (let i = 0; i < 60; i++) memoria.logMessage(canale, l, l, 'ciao ragazzi come va oggi ' + i, false, otto + i * 4 * 86400000);
    }
  }
  const scudo = new AntiBot({ helix });

  // Si guarda dove passano tutti i verdetti. Cancellare un messaggio è colpire
  // quanto bannare, per come conta qui: il messaggio dell'attacco non è uscito.
  const vero = scudo.esecutore.esegui.bind(scudo.esecutore);
  scudo.esecutore.esegui = (v) => { if (v?.login && v.azione !== 'niente' && v.azione !== 'osserva') decisi.set(v.login, v.azione); return vero(v); };

  let allarme = 0;
  const inizio = sc.eventi.length ? sc.eventi[0].ts : 0;
  for (const e of sc.eventi) {
    if (e.tipo === 'raid') {
      scudo.onRaid({ channel: canale, ts: e.ts, data: { viewers: e.quanti, from_login: e.login } });
    } else if (e.tipo === 'follow') {
      await scudo.onFollow({ channel: canale, ts: e.ts, data: { user_id: e.userId, user_login: e.login } });
    } else {
      await scudo.controllaChat({ channel: canale, ts: e.ts, user: e.login, userId: e.userId, id: 'm' + e.userId, text: e.testo, isFirst: e.primo });
    }
    if (!allarme && inc.aperto(canale)) allarme = e.ts;
  }
  await scudo.finisciEsami();
  // Un attimo per far scorrere un pezzo di coda: serve a vedere che l'esecutore
  // gira davvero, non ad aspettare che finisca (mille blocchi sono minuti).
  for (let i = 0; i < 40 && scudo.esecutore.stato().inCoda; i++) await new Promise((r) => setTimeout(r, 20));
  const inCoda = scudo.esecutore.stato().inCoda;
  // Poi lo scudo si ferma: lo scenario e' finito, e il resto della coda non
  // deve continuare a girare (minuti, sei al secondo) dopo la prova, scrivendo
  // in un registro che non e' piu' di nessuno. Senza conservare: i verdetti di
  // un gioco non sono un debito con Twitch.
  await scudo.ferma({ conserva: false });

  const incidente = inc.aperto(canale) || inc.ultimoDi(canale);
  return {
    colpiti: decisi, allarme, inizio, serranda, chiamate,
    eseguiti: eseguiti.size, inCoda,
    incidente: incidente ? inc.sintesi(incidente) : null,
  };
}

// ── I numeri ────────────────────────────────────────────────────────────────
export function misura(sc, esito) {
  let veri = 0, falsiPositivi = 0, falsiNegativi = 0, corretti = 0;
  const sbagliati = [];
  for (const [login, vero] of Object.entries(sc.verita)) {
    const colpito = esito.colpiti.has(login);
    if (vero === 'bot' && colpito) veri++;
    else if (vero === 'bot') falsiNegativi++;
    else if (colpito) { falsiPositivi++; sbagliati.push(login); }
    else corretti++;
  }
  const precisione = veri + falsiPositivi ? veri / (veri + falsiPositivi) : 1;
  const richiamo = veri + falsiNegativi ? veri / (veri + falsiNegativi) : 1;
  return {
    scenario: sc.nome, descrizione: sc.descrizione,
    bot: veri + falsiNegativi, persone: falsiPositivi + corretti,
    veri, falsiPositivi, falsiNegativi,
    precisione: +(precisione * 100).toFixed(1),
    richiamo: +(richiamo * 100).toFixed(1),
    // Quanto ci ha messo a capire che stava succedendo. Zero se non se n'è
    // accorto: e per uno scenario che non È un attacco, non accorgersene è la
    // risposta giusta.
    msPerVederlo: esito.allarme ? esito.allarme - esito.inizio : null,
    haVistoAttacco: !!esito.allarme, serranda: !!esito.serranda, chiamate: esito.chiamate || 0,
    sbagliati: sbagliati.slice(0, 10),
    eseguiti: esito.eseguiti, inCoda: esito.inCoda,
  };
}

// Il verdetto: non «è perfetto», ma «non è peggio di ieri». Con le attese
// scritte, una regressione si vede il giorno che succede invece che dopo.
export function contro(m, attesa) {
  if (!attesa) return { passa: true, perche: 'nessuna attesa scritta' };
  const guai = [];
  if (m.precisione < attesa.precisione) guai.push(`precisione ${m.precisione}% sotto ${attesa.precisione}%`);
  if (m.richiamo < attesa.richiamo) guai.push(`richiamo ${m.richiamo}% sotto ${attesa.richiamo}%`);
  if (attesa.vede === true && !m.haVistoAttacco) guai.push('non se n\'è accorto');
  if (typeof attesa.serranda === 'boolean' && m.serranda !== attesa.serranda) guai.push(attesa.serranda ? 'la chat è rimasta aperta' : 'ha chiuso la chat a gente vera');
  return { passa: !guai.length, perche: guai.join(' · '), nota: attesa.nota || '' };
}

export async function provaScenario(nome, opzioni) {
  const sc = scenario(nome);
  if (!sc) return null;
  inc.azzera();
  const m = misura(sc, await gioca(sc, opzioni));
  return { ...m, ...contro(m, ATTESE[nome]) };
}
