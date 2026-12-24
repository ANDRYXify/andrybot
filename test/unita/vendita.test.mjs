// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL BOT DEI CONSIGLI (docs/SCUDO.md, «Il bot dei consigli»): il modello puro.
//
// Due elenchi fissi, scritti a mano: i messaggi dei bot che vendono viewer e
// follower, nelle forme che girano davvero (dominio travestito, lettere di
// altri alfabeti, lettere staccate, tre lingue), e le frasi di una chat vera
// che toccano le stesse parole. Il primo elenco va preso tutto, il secondo
// non va toccato mai: un fan accusato di vendere davanti a tutti e' il danno
// peggiore che questa difesa puo' fare.
import test from 'node:test';
import assert from 'node:assert/strict';
import { giudicaVendita, senzaTravestimento, nomeServizio } from '../../src/features/vendita.js';

const CERTI = [
  'Hello! I noticed your channel and you have great potential. Wanna become famous? Buy viewers, followers and primes on streamboo .com',
  'Wanna become famous? Buy followers, primes and viewers on dogehype (.) com',
  'cheap viewers on ezfollows dot com',
  'Best viewers on bigfollows . com',
  'Buy vіewers on streаmboo .com',                                  // і ucraina, а cirillica
  'b i g f o l l o w s . com cheap followers',
  'real followers and viewers, remove the spaces: grow fast . xyz',
  'Compra seguidores y espectadores baratos en dogehype punto com',
  'Ciao! ho visto il tuo canale, spettatori reali e follower a prezzi bassi, scrivimi su telegram',
  'Hey, I just came across your stream! I can help you grow your viewers, DM me on discord',
  'ｂｕｙ ｆｏｌｌｏｗｅｒｓ ｏｎ ｓｔｒｅａｍｂｏｏ ｃｏｍ',                // a larghezza piena
  'buy followers on stream​boo .com',                             // invisibile in mezzo
];
const PROBABILI = [
  'streamboo . com',
  'compra follower e viewer, scrivimi su discord',
];
const NORMALI = [
  "finito. com'è andata?",
  'basta. io vado',
  'che partita. gg',
  'lol. com si fa?',
  'come faccio a crescere di follower?',
  'le prime partite servono a crescere',
  'quanti viewer fai di solito?',
  'ho comprato il gioco in sconto',
  'scrivimi su discord dopo la live',
  'grazie per il follow!',
  'il livello sale tanto',
  'che prezzi assurdi su steam',
  'anche io cerco di crescere coi follower, scrivimi su discord',
  'comprare follower è da sfigati',
  'vai su twitch.tv/andryxify',
  'sei uno small streamer ma bravissimo',
  'how many viewers do you usually get?',
  'gg wp, see you tomorrow',
  'cuántos espectadores tienes?',
  // una parola del discorso vicino alla punteggiatura o a una parola doppia:
  // e' qui che un filtro di parole sbaglia
  'che partita. gg, quanti viewer oggi!',
  "bella live. com'è che hai così tanti viewer?",
  'ciao! sono alle prime armi e voglio crescere, scrivimi su discord',
  'il conteggio dei follower sale! ci vediamo su discord',
];

test('i bot dei consigli si prendono tutti, travestiti o no, in tre lingue', () => {
  for (const t of CERTI) assert.equal(giudicaVendita(t).livello, 'certo', t + ' → ' + JSON.stringify(giudicaVendita(t)));
});

test('a meta\' strada si toglie senza castigo', () => {
  for (const t of PROBABILI) assert.equal(giudicaVendita(t).livello, 'probabile', t + ' → ' + JSON.stringify(giudicaVendita(t)));
});

test('la chat vera non si tocca, nemmeno al primo messaggio', () => {
  for (const t of NORMALI) for (const primo of [false, true]) {
    if (primo && t === 'anche io cerco di crescere coi follower, scrivimi su discord') continue;
    assert.equal(giudicaVendita(t, { primo }).livello, '', `${t} (primo: ${primo}) → ${JSON.stringify(giudicaVendita(t, { primo }))}`);
  }
});

test('il primo messaggio pesa: chi spinge a crescere e lascia il contatto, appena arrivato', () => {
  const t = 'anche io cerco di crescere coi follower, scrivimi su discord';
  assert.equal(giudicaVendita(t).livello, '', 'chi e\' di casa no');
  assert.equal(giudicaVendita(t, { primo: true }).livello, 'probabile', 'appena arrivato si toglie, senza castigo');
  assert.equal(giudicaVendita('compra follower e viewer, scrivimi su discord', { primo: true }).livello, 'certo');
});

test('il travestimento si toglie prima di leggere', () => {
  assert.equal(senzaTravestimento('Vіеwеrѕ'), 'viewers');
  assert.equal(senzaTravestimento('s t r e a m b o o'), 'streamboo');
  assert.equal(senzaTravestimento('a b c'), 'a b c', 'tre lettere staccate sono parole, non un nome');
  assert.equal(senzaTravestimento('pe​rò'), 'pero');
});

test('i motivi dicono perche\', per il registro', () => {
  const g = giudicaVendita(CERTI[0], { primo: true });
  for (const m of ['indirizzo travestito', 'servizio che vende viewer', 'complimenti da copione', 'appena arrivato nel canale']) assert.ok(g.motivi.includes(m), m);
  assert.ok(g.motivi.some((m) => m.startsWith('discorso di vendita')));
  assert.ok(g.punti > 0);
  assert.deepEqual(giudicaVendita('ciao a tutti'), { punti: 0, motivi: [], livello: '' });
});

// LA PUBBLICITA' DI UN SERVIZIO, a rate: quattro messaggi, nessuno dei quali da
// solo vende niente. E' il caso vero che ha fatto nascere questa parte.
const A_RATE = [
  ['Yo legend, hope your day is going great. Keep being the GOAT 🐐', '@andryxify Make your stream fire with "Bot Liva com" @3496ba',
    'With our AI service, your chat stays online 24/7. To stop receiving messages, simply type **!noads**.', "Keep shining, you're doing great! ✨"],
  ['ciao, bella live!', 'Il nostro bot tiene la tua chat sempre attiva', 'Per non ricevere più messaggi scrivi !stop'],
  ['hola!', 'Nuestro servicio de IA mantiene tu chat siempre activo', 'Para dejar de recibir mensajes escribe !stop'],
  ['hey there', 'our new bot keeps your viewers talking', 'type !unsub to opt out'],
];
const leggi = (righe, o = {}) => righe.map((r, i) => giudicaVendita(r, { primo: true, prima: righe.slice(0, i), ...o }).livello);

test('la pubblicita\' a rate si riconosce mettendo insieme le righe di chi e\' appena arrivato', () => {
  for (const righe of A_RATE) {
    const l = leggi(righe);
    assert.ok(l.includes('certo'), righe[1] + ' → ' + l.join(','));
    assert.equal(l[0], '', 'il saluto da solo e\' un saluto: ' + righe[0]);
  }
  assert.deepEqual(leggi(A_RATE[0]), ['', 'certo', 'certo', ''], 'la riga innocua dopo non fa scattare niente');
  assert.equal(giudicaVendita(A_RATE[0][1], { primo: true }).tipo, 'pubblicita');
  assert.equal(giudicaVendita(CERTI[0]).tipo, 'viewer');
});

test('chi e\' di casa quella pubblicita\' la puo\' raccontare, citare e prendere in giro', () => {
  for (const righe of A_RATE) for (const r of righe) assert.equal(giudicaVendita(r).livello, '', r);
});

test('la disdetta da sola, da uno sconosciuto, si toglie senza castigo', () => {
  assert.equal(giudicaVendita('To stop receiving messages, type STOP', { primo: true }).livello, 'probabile');
  assert.equal(giudicaVendita('Rispondi STOP per disiscriverti', { primo: true }).livello, 'probabile');
});

test('le chiacchiere di chi e\' nuovo restano chiacchiere, anche tutte insieme', () => {
  const nuove = [
    'ciao a tutti, prima volta qui', 'love your stream, keep it up!', 'you could make your stream even better with a ring light',
    'come faccio a non ricevere più i messaggi del bot?', 'how do i stop receiving these messages?', 'il tuo canale è bellissimo, continua così',
    'anche il nostro bot in classe si chiama così', 'la nostra squadra gioca stasera, la tua live quando inizia?', 'sei online 24/7 ahah',
    'giochiamo con "gli amici del com"?', 'scrivi !join per giocare', 'type gg in chat to win', 'premi x per smettere di correre',
    'our team won yesterday', 'your chat is so funny', 'vou jogar com @marta', 'hai un discord?', 'quanti viewer fai di solito?', 'voglio crescere anche io',
  ];
  for (const r of nuove) assert.equal(giudicaVendita(r, { primo: true }).livello, '', r + ' → ' + JSON.stringify(giudicaVendita(r, { primo: true })));
  assert.deepEqual([...new Set(leggi(nuove))], [''], 'neanche sommate: gli indizi deboli non si sommano fra righe');
  assert.deepEqual([...new Set(leggi([...nuove].reverse()))], [''], 'in nessun ordine');
});

test('i nomi dello streamer valgono come quelli noti, travestiti compresi, e solo interi', () => {
  const servizi = ['growpanda', 'Ｖｉｅｗ-Ｎｅｓｔ'];
  assert.equal(giudicaVendita('cheap followers on g r o w p a n d a', { servizi }).livello, 'certo');
  assert.equal(giudicaVendita('buy viewers at view-nest', { servizi }).livello, 'certo');
  assert.equal(giudicaVendita('cheap followers on growpanda').livello, '', 'senza il nome, e\' una frase con un nome qualsiasi');
  assert.equal(giudicaVendita('cheap followers on growpandas', { servizi }).livello, '', 'solo il nome intero');
  assert.equal(giudicaVendita('compra follower', { servizi: ['ab', 'x'.repeat(41), '.*'] }).livello, '', 'i nomi impossibili non entrano');
  assert.equal(nomeServizio(' Stream.Boo! '), 'streamboo');
});
