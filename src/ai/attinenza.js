// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// DI COSA PARLA UNA DOMANDA, e se una voce della conoscenza e' la sua risposta.
//
// «che microfono usi?», «ke mic hai», «mic?» e «cosa usi per la voce?» sono la
// stessa domanda. «che cuffie usi?» no, anche se ha una parola in comune: quella
// parola e' «usi», e non dice di cosa si parla. E «il microfono non si sente!»
// parla del microfono ma non chiede quale sia.
//
// Quindi le parole non pesano tutte uguale:
//   le TOLTE       articoli, saluti, riempitivi: non si guardano, a meno che
//                  la domanda sia proprio quella, parola per parola
//   la CORNICE     «usi», «dimmi», «trovo»: contano solo insieme a un argomento
//   l'ARGOMENTO    tutto il resto, e una cosa vale con tutti i suoi nomi, o
//                  detta per quello a cui serve («cosa usi per la voce»)
//
// Tre cose dicono che non e' la risposta anche se l'argomento e' quello: chiede
// altro (quando invece di quale), nega, o parla anche di cose che la voce non sa.
//
// Una voce ha piu' modi di essere chiesta, separati da «/»: ognuno vale da solo.
// Puro: niente database, niente orologio, niente statistica.
import { senzaAccenti } from './learn.js';

export const BASTA = 0.5;          // da qui in su la voce e' gia' la risposta
const C_ENTRA = 0.4;               // stesso argomento, ma non e' quello che chiede

const insieme = (s) => new Set(s.split(/\s+/).filter(Boolean));

const CLASSI = new Map();
for (const [classe, p] of Object.entries({
  cosa: 'che ke k cosa cos quale quali qual come com what which que cual cuales como',
  quando: 'quando qnd when cuando',
  dove: 'dove dov where donde',
  quanto: 'quanto quanta quanti quante qnt cuanto cuanta cuantos cuantas',
  chi: 'chi ki who quien',
  perche: 'perche xke xche perke why porque',
})) for (const w of insieme(p)) CLASSI.set(w, classe);
const TEMPO = insieme('ora ore orario orari giorno giorni time times schedule hora horas horario horarios');

const TOLTE = insieme(`
  il lo la le li gli i l un uno una di a ad da in con su per x tra fra e ed o ma se mi ti si ci vi ne me te c d
  al allo alla ai agli alle del dello della dei degli delle dal dallo dalla dai dagli dalle nel nello nella nei negli nelle
  sul sullo sulla sui sugli sulle col coi io tu lui lei noi voi loro mio mia miei mie tuo tua tuoi tue suo sua suoi sue
  questo questa questi queste quello quella quelli quelle quel quei qui qua gia piu anche pure ecco non nn no si
  sono sei siamo siete era ero essere stato stata ho hai ha hanno abbiamo avete avere fa fare fai faccio va vai sto stai sta
  molto poco tanto troppo proprio davvero solo sempre mai adesso poi prima dopo oggi ieri domani cioe quindi allora pero comunque
  curiosita domanda bot esattamente precisamente solito
  the an is are s do does did you your u ur my to of for on it at and or
  el los las tus de es un una unos en y o por para tienes`);
const SALUTI = insieme(`
  ciao ehi ehy hey oh eh ok buongiorno buonasera salve scusa scusami scusate senti raga ragazzi regaz bro bru fra frate zio amico
  grazie please pls favore xd lol ahah hi hello thanks sorry hola gracias perdona`);

const CORNICE = insieme(`
  usi usa uso usate usare usiamo utilizzi utilizza utilizzo utilizzate dimmi dirmi dici dirci sai sapete saprei sapere
  parla parlami racconta raccontami trovo trovare trova chiedo chiedere vorrei voglio puoi posso potete roba tipo modello marca
  link info informazioni use using have got tell know find want can model brand usas tienes dime sabes encuentro quiero puedes marca modelo`);

// Le cose di chi trasmette: come si chiamano, e a cosa servono.
const COSE = [
  ['microfono microfoni mic mik mike micro microphone mikrofono', 'voce parlare parli parlarci registrare sentirti voice speak talk voz hablar'],
  ['webcam cam camera telecamera telecamere videocamera', 'vederti riprenderti riprendi riprendere riprese inquadratura inquadrarti faccia face cara'],
  ['cuffie cuffia headset headphones auricolari auriculares cascos', 'ascoltare ascolti sentire sentirci orecchie listen hear escuchar'],
  ['computer pc ordenador', 'giocare giochi giocarci play jugar'],
  ['tastiera tastiere keyboard teclado', 'scrivere digitare type escribir'],
  ['mouse raton', 'mirare aim apuntar'],
  ['monitor schermo schermi screen pantalla', ''],
  ['sedia sedie poltrona chair silla', 'sederti sederci sit sentarte'],
  ['luci luce led lampada lampade lights light', 'illuminarti illuminare'],
  ['controller joypad pad joystick mando', ''],
  ['programma programmi software obs', 'streammare streamare trasmettere editare montare'],
  ['live diretta dirette stream streaming streammi streami trasmetti directo directos', ''],
  ['gioco giochi game games juego juegos', ''],
  ['nome chiami chiama name llamas nombre', ''],
  ['orario orari schedule horario horarios', ''],
  ['compleanno compi birthday cumpleanos', ''],
  ['discord ds', ''], ['instagram insta ig', ''], ['youtube yt', ''], ['telegram tg', ''],
  ['donazione donazioni donare dono donation donations donate donacion donar', ''],
  ['configurazione config configuracion setup postazione', ''],
];
const NOMI = new Map(), USI = new Map();
COSE.forEach(([nomi, usi], i) => {
  for (const w of insieme(nomi)) NOMI.set(w, i);
  for (const w of insieme(usi)) USI.set(w, i);
});
const STRUMENTO = /\b(usi|uso|usa|usate|usare|utilizzi|utilizzate|use|using|usas|con (?:che|cosa|quale)|su (?:che|cosa)|che roba)\b/;

// «cuffia» e «cuffie», «orario» e «orari»: la stessa parola.
const COPPIE = insieme('ae ea oi io ei ie');
const flessa = (a, b) => a.length === b.length && a.length >= 5 && a.slice(0, -1) === b.slice(0, -1) && COPPIE.has(a.at(-1) + b.at(-1));

// Una lettera sbagliata, mancante, di troppo o scambiata. Solo sulle parole
// lunghe: fra le corte una lettera fa un'altra parola.
export function refuso(a, b, corta = 7) {
  if (Math.min(a.length, b.length) < corta || Math.abs(a.length - b.length) > 1 || a[0] !== b[0]) return false;
  let i = 0, fa = a.length, fb = b.length;
  while (i < fa && i < fb && a[i] === b[i]) i++;
  while (fa > i && fb > i && a[fa - 1] === b[fb - 1]) { fa--; fb--; }
  const ra = a.slice(i, fa), rb = b.slice(i, fb);
  return (ra.length <= 1 && rb.length <= 1) || (ra.length === 2 && rb === ra[1] + ra[0]);
}

const LETTE = new Map();
function leggi(testo) {
  const gia = LETTE.get(testo);
  if (gia) return gia;
  const piano = senzaAccenti(String(testo || '').toLowerCase())
    .replace(/https?:\/\/\S+|@\S+/g, ' ').replace(/([a-z])\1{2,}/g, '$1')
    .replace(/\b(?:come|how) mai\b/g, 'perche').replace(/\bhow (?:much|many)\b/g, 'quanto')
    .replace(/\bnon (?:ho capito|so|ricordo|mi ricordo)\b/g, ' ')
    .replace(/[^a-z0-9]+/g, ' ').trim();
  const pezzi = piano.split(' ').filter((w) => w && !SALUTI.has(w));
  let classe = pezzi.map((w) => CLASSI.get(w)).find(Boolean) || null;
  if (classe === 'cosa' && pezzi.some((w) => TEMPO.has(w))) classe = 'quando';
  const strumento = classe === 'cosa' && STRUMENTO.test(piano);
  const visti = new Set(), parole = [];
  for (const w of pezzi) {
    if (visti.has(w) || TOLTE.has(w) || CLASSI.has(w)) continue;
    visti.add(w);
    parole.push({ w, cosa: NOMI.get(w), serve: strumento ? USI.get(w) : undefined, cornice: CORNICE.has(w) });
  }
  const letta = { nuda: pezzi.join(' '), parole, classe, nega: /\b(?:non|nn|senza|not|without|sin)\b|n t\b/.test(piano), argomenti: parole.filter((p) => !p.cornice) };
  if (LETTE.size > 3000) LETTE.clear();
  LETTE.set(testo, letta);
  return letta;
}

const stessa = (a, b) => a.w === b.w || flessa(a.w, b.w) || (a.cosa !== undefined && a.cosa === b.cosa) || refuso(a.w, b.w);
// Detta per quello a cui serve: vale se l'altra la chiama per nome.
const perUso = (a, b) => (a.serve !== undefined && a.serve === b.cosa) || (b.serve !== undefined && b.serve === a.cosa);

// Chiede qualcosa che la voce potrebbe sapere, ma senza nominarlo: per quello a
// cui serve («cosa hai per la voce?») o con una lettera sbagliata («che cufie»).
// Chi l'ha nominato non ha bisogno di sentirselo richiedere.
function vaga(voce, chiesta) {
  const [prima] = voce.argomenti;
  if (!prima || prima.cosa === undefined || chiesta.classe !== 'cosa' || chiesta.nega || !chiesta.argomenti.length) return false;
  if (voce.classe && voce.classe !== 'cosa') return false;
  return chiesta.argomenti.every((u) => u.cosa === undefined && (USI.get(u.w) === prima.cosa || storpiata(u.w) === prima.cosa));
}
// Fra le parole corte una lettera puo' fare un'altra parola: qui basta per chiedere, non per rispondere.
function storpiata(w) {
  if (w.length < 4 || w.length > 6) return undefined;
  const cose = new Set([...NOMI].filter(([n]) => n.length >= 5 && refuso(n, w, 4)).map(([, i]) => i));
  return cose.size === 1 ? [...cose][0] : undefined;
}

function unModo(voce, chiesta) {
  if (voce.nuda && voce.nuda === chiesta.nuda) return 1;   // «di dove sei?»: tutta parole comuni, ma e' lei
  if (!voce.parole.length || !chiesta.parole.length) return 0;
  if (!voce.argomenti.length) {
    return !chiesta.argomenti.length && voce.parole.every((v) => chiesta.parole.some((u) => stessa(v, u))) ? 1 : 0;
  }
  const uguali = (v) => chiesta.parole.some((u) => stessa(v, u));
  const prese = voce.parole.filter((v) => uguali(v) || chiesta.argomenti.some((u) => perUso(v, u)));
  const argomenti = prese.filter((v) => !v.cornice);
  if (!argomenti.length) return 0;

  const coperta = chiesta.argomenti.every((u) => voce.argomenti.some((v) => stessa(v, u) || perUso(v, u))
    || (chiesta.classe === 'quando' && voce.classe === 'quando' && TEMPO.has(u.w)));
  const chiedeAltro = voce.classe && chiesta.classe && voce.classe !== chiesta.classe;
  if (chiedeAltro || (chiesta.nega && !voce.nega)) return C_ENTRA;

  const quota = prese.length / voce.parole.length;
  const lunghe = Math.min(0.25, 0.05 * prese.filter((v) => v.w.length >= 5).length);
  // Il primo argomento e' quello di cui si parla: in «che microfono usi per lo
  // streaming» e' il microfono. Chi chiede solo di quello ha gia' la risposta.
  if (coperta && prese.includes(voce.argomenti[0])) {
    // Detta per quello a cui serve e' un indizio piu' debole del suo nome.
    return uguali(voce.argomenti[0]) ? Math.max(quota + lunghe, 0.6) : 0.55;
  }
  return prese.length >= 2 ? quota + lunghe : Math.min(C_ENTRA, quota);
}

const modiDi = (domanda) => String(domanda || '').replace(/https?:\/\/\S+/g, ' ')
  .split(/(?<!\d)\/|\/(?!\d)|[|;\n]/).map((modo) => modo.trim()).filter(Boolean);

// Quanto una voce c'entra con quello che e' stato scritto: 0 niente, da BASTA in
// su e' la risposta.
export function attinenza(domanda, testo) {
  const chiesta = leggi(String(testo || ''));
  if (!chiesta.nuda) return 0;
  return Math.max(0, ...modiDi(domanda).map((modo) => unModo(leggi(modo), chiesta)));
}

// Potrebbe essere lei, ma va chiesto (ai/intesa.js). `prima`: le ultime righe
// della chat, per chi va avanti su una cosa gia' detta («che modello e'?»).
export function potrebbe(domanda, testo, prima = []) {
  const chiesta = leggi(String(testo || ''));
  const voci = modiDi(domanda).map(leggi);
  if (voci.some((v) => vaga(v, chiesta))) return 'vaga';
  if (chiesta.classe !== 'cosa' || chiesta.argomenti.length || !chiesta.parole.length || chiesta.nega) return '';
  const [cosa] = voci[0]?.argomenti || [];
  if (!cosa || (voci[0].classe && voci[0].classe !== 'cosa')) return '';
  return prima.some((r) => leggi(r).argomenti.some((u) => stessa(cosa, u))) ? 'seguito' : '';
}

// La domanda ridotta a quello che conta, per riconoscerla la prossima volta: le
// parole in ordine alfabetico, senza nomi con la @, indirizzi e numeri.
export function firma(testo) {
  const { parole, classe, nega } = leggi(String(testo || ''));
  const w = [...new Set(parole.filter((p) => !/\d/.test(p.w)).map((p) => (p.cosa === undefined ? p.w : COSE[p.cosa][0].split(' ')[0])))].sort();
  return (classe || String(testo).includes('?')) && w.length && w.length <= 6 && !nega && parole.some((p) => !p.cornice) ? `${classe || '-'}:${w.join(' ')}` : '';
}

// Di cosa parla una voce, uguale in tutti i canali; e come si chiama dicendola.
const DETTE = {
  microfono: ['il microfono', 'the mic', 'el micrófono'], webcam: ['la webcam', 'the webcam', 'la webcam'], cuffie: ['le cuffie', 'the headset', 'los cascos'],
  computer: ['il pc', 'the pc', 'el pc'], tastiera: ['la tastiera', 'the keyboard', 'el teclado'], mouse: ['il mouse', 'the mouse', 'el ratón'],
  monitor: ['lo schermo', 'the monitor', 'la pantalla'], sedia: ['la sedia', 'the chair', 'la silla'], luci: ['le luci', 'the lights', 'las luces'],
  controller: ['il controller', 'the controller', 'el mando'], programma: ['il programma', 'the software', 'el programa'], discord: ['il discord', 'the discord', 'el discord'],
};
const LINGUE = ['it', 'en', 'es'];
export function argomentoDi(domanda, lingua = 'it') {
  const modo = modiDi(domanda)[0] || '', { argomenti, classe, nuda } = leggi(modo);
  const cosa = argomenti[0]?.cosa === undefined ? '' : COSE[argomenti[0].cosa][0].split(' ')[0];
  const sola = cosa && argomenti.length === 1 && (!classe || classe === 'cosa') && DETTE[cosa];
  return {
    chiave: `${classe || 'cosa'}:${sola ? cosa : nuda}`, comune: !!sola,
    detta: sola ? sola[Math.max(0, LINGUE.indexOf(lingua))] : `«${modo.replace(/[?¿\s]+$/g, '').replace(/^¿/, '')}»`,
  };
}

// Comincia come una domanda, anche senza il punto: in chat non lo mette nessuno.
export function chiede(testo) {
  const pezzi = senzaAccenti(String(testo || '').toLowerCase()).replace(/@\S+/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim().split(' ');
  return CLASSI.has(pezzi.find((w) => CLASSI.has(w) || !(TOLTE.has(w) || SALUTI.has(w))) || '');
}
