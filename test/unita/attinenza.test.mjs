// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// DI COSA PARLA UNA DOMANDA (src/ai/attinenza.js). Le voci sono come le scrive
// uno streamer, le domande come le scrive la chat. Le due liste contano uguale:
// quello che deve trovare, e quello a cui non deve rispondere.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const usaEGetta = cartellaUsaEGetta('attinenza-');
const { attinenza, chiede, refuso, BASTA } = await import('../../src/ai/attinenza.js');
const { tipoDi } = await import('../../src/ai/convenienza.js');
test.after(() => usaEGetta.pulisci());

const VOCI = {
  microfono: 'che microfono usi?',
  cuffie: 'che cuffie usi?',
  pc: 'che pc usi? / setup / configurazione',
  live: 'quando vai in live?',
  webcam: 'webcam',
  discord: 'discord / link discord / dove trovo discord',
  torneo: 'regolamento del torneo',
  nome: 'come ti chiami?',
  sedia: 'che sedia hai per lo streaming?',
};
const risponde = (testo) => {
  const [voce, p] = Object.entries(VOCI).map(([k, d]) => [k, attinenza(d, testo)]).reduce((a, b) => (b[1] > a[1] ? b : a));
  return p >= BASTA ? voce : null;
};

test('la stessa domanda fatta in tanti modi arriva alla stessa voce', () => {
  for (const [voce, modi] of Object.entries({
    microfono: ['che microfono usi?', 'mic?', 'microfono??', 'ke microfono è', 'ma il microfono?', 'che mic hai', 'MICROFONO', 'cosa usi per la voce?',
      'con cosa parli?', 'raga ma che microfono ha?', 'scusa bro che mic usi?', 'che micorfono usi', 'microfonooo?', 'what mic do you use?', 'qué micrófono usas?', 'non ho capito che microfono usi', '@SocialBot che mic hai?', 'mi dici il modello del microfono?'],
    cuffie: ['cuffie?', 'che cuffia hai', 'cosa usi per ascoltare?', 'what headset do you use?'],
    pc: ['che pc hai?', 'setup?', 'che setup hai', 'configurazione?', 'cosa usi per giocare?', 'che computer usi?'],
    live: ['quando sei in live?', 'a che ora vai in diretta?', 'quando streammi?', 'che giorni fai live?'],
    webcam: ['che cam usi?', 'webcam?', 'con cosa ti riprendi? che telecamera è?', 'cosa usi per le riprese?'],
    discord: ['hai discord?', 'link discord?', 'discord?', 'dove trovo il discord?', 'ds?'],
    torneo: ['regolamento?', 'dove trovo il regolamento del torneo?'],
    nome: ['come ti chiami?', 'qual è il tuo nome?'],
    sedia: ['sedia?', 'che sedia usi?'],
  })) for (const m of modi) assert.equal(risponde(m), voce, m);
});

test('stessa parola, altra domanda: non e\' la risposta', () => {
  for (const m of ['che gioco usi?', 'che mouse usi?', 'il microfono non si sente!', 'perché il microfono gracchia?', 'dove hai preso il microfono?', 'quanto costa il microfono?',
    'da quanto usi quel microfono?', 'quando arriva il microfono nuovo?', 'hai rotto il microfono?', 'la tua voce è bellissima', 'mica ho capito', 'cosa usi?', 'grazie del sub', 'il mio discord non va',
    'il discord di marco è pieno di gente', 'chi ha vinto?', 'che ne pensi?', 'ciao a tutti', '', '?', 'non usi le cuffie?', 'per giocare a che livello devo essere?', 'quando esce il torneo?', 'perché non usi la webcam?']) {
    assert.equal(risponde(m), null, m);
  }
});

test('l\'argomento c\'entra anche quando non e\' la risposta: al cervello la voce arriva', () => {
  const p = attinenza(VOCI.microfono, 'il microfono non si sente!');
  assert.ok(p > 0 && p < BASTA);
});

test('chi la chiama per nome vince su chi la dice per quello a cui serve', () => {
  assert.ok(attinenza('che effetti usi per la voce?', 'cosa usi per la voce?') > attinenza(VOCI.microfono, 'cosa usi per la voce?'));
});

test('una domanda fatta solo di parole comuni ritrova se stessa', () => {
  assert.equal(attinenza('di dove sei?', 'ciao raga, di dove sei'), 1);
  assert.equal(attinenza('di dove sei?', 'e tu chi sei?'), 0);
});

test('una parola di contorno in comune non vale niente', () => {
  assert.equal(attinenza(VOCI.cuffie, 'che cam usi?'), 0);
});

test('i modi separati da «/» valgono ognuno da solo, e una cifra come 24/7 non si spezza', () => {
  assert.ok(attinenza('regole della chat / comandi principali / parole vietate', 'comandi?') >= BASTA);
  assert.ok(attinenza('regole della chat | comandi principali', 'comandi?') >= BASTA);
  assert.ok(attinenza('maratona 24/7', '7?') < BASTA);
});

test('un refuso si perdona solo sulle parole lunghe', () => {
  assert.ok(refuso('microfono', 'micorfono') && refuso('microfono', 'microfno') && refuso('regolamento', 'regolamneto'));
  assert.ok(!refuso('mic', 'mica') && !refuso('gatto', 'gatti') && !refuso('microfono', 'macrofoto') && !refuso('mancare', 'cantare'));
});

test('senza il punto di domanda risponde solo se la sa gia\'', () => {
  const sa = (t) => risponde(t) !== null;
  assert.equal(tipoDi('ke microfono è', { sa }), 'sa');
  assert.equal(tipoDi('che bel microfono', { sa }), null);
  assert.equal(tipoDi('che bella serata', { sa }), null);
  assert.equal(tipoDi('ho preso il microfono', { sa }), null);
  assert.equal(chiede('raga ma che mic hai'), true);
});
