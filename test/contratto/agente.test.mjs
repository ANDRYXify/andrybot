// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL BOT CHE AGISCE (docs/AGENTE.md): il contratto col cervello, da tutte e due
// le parti.
//
// In andata gli strumenti: solo quelli che esistono e funzionano nel canale, che
// lo streamer ha acceso e che il ruolo di chi scrive puo' chiedere; nome, limiti
// degli argomenti e «chi» nella forma del contratto. E le preferenze dello
// streamer, solo se le ha scelte.
//
// Al ritorno si ricontrolla tutto. La prova e' rossa se:
//   · un'azione col nome non mandato passa;
//   · un argomento fuori dai limiti passa;
//   · un ruolo senza permesso ottiene l'azione;
//   · con «taci» il bot scrive qualcosa.
//
// E il caso che dice che e' fatto: con lo strumento della coda acceso, «metti in
// coda Bohemian Rhapsody» mette davvero la canzone in coda, e in chat esce prima
// l'intenzione del cervello e poi la conferma del bot.
//
// Il cervello e Spotify qui sono finti alla porta HTTP: quello che il bot manda
// si legge dal corpo della richiesta, quello che rispondono e' scritto dal test.

import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-agente-');
const { streamers, commands, spotifyTokens } = await import('../../src/db.js');
const agente = await import('../../src/features/agente.js');
const spotify = await import('../../src/features/spotify.js');
const { Brain } = await import('../../src/ai/brain.js');
const { BotManager } = await import('../../src/bot.js');
const { createMessageHandler } = await import('../../src/features/handler.js');

const CANALE = 'canaleagente';
streamers.request(CANALE, CANALE, '1');
const imposta = (agenteCfg, altro = {}) => streamers.setSettings(CANALE, { internet: false, agente: agenteCfg, ...altro });
const persona = (extra = {}) => ({ channel: CANALE, user: 'mario', display: 'Mario', isMod: false, isVip: false, isSub: false, isBroadcaster: false, ...extra });

const veroFetch = globalThis.fetch;
let rispostaCervello = null;
let ultimaRichiesta = null;
let duranteCervello = null;   // quello che succede mentre il cervello pensa
const inCoda = [];
globalThis.fetch = async (url, opt = {}) => {
  const u = String(url);
  if (/\/(bot|chat)$/.test(u)) {
    ultimaRichiesta = JSON.parse(opt.body);
    if (duranteCervello) { duranteCervello(); duranteCervello = null; }
    return new Response(JSON.stringify(rispostaCervello || {}), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  if (u.startsWith('https://api.spotify.com/v1/search')) {
    const q = new URL(u).searchParams.get('q');
    return new Response(JSON.stringify({ tracks: { items: [{ uri: 'spotify:track:bohemian', name: q, artists: [{ name: 'Queen' }], popularity: 90 }] } }), { status: 200 });
  }
  if (u.startsWith('https://api.spotify.com/v1/me/player/queue')) {
    inCoda.push(new URL(u).searchParams.get('uri'));
    return new Response(null, { status: 204 });
  }
  return new Response('{}', { status: 404 });
};
test.after(() => { globalThis.fetch = veroFetch; casa.pulisci(); });

const collegaSpotify = () => {
  spotify.salvaConfig(CANALE, 'app-prova', 'segreto');
  spotifyTokens.set(CANALE, { access: 'tok', refresh: 'rin', scadenza: Date.now() + 3_600_000 });
};
const scollegaSpotify = () => spotifyTokens.remove(CANALE);

const parla = async (text, msg = persona(), esito = {}) => {
  const s = streamers.get(CANALE);
  const r = await new Brain({}).chatReply({ channel: CANALE, botLogin: CANALE, user: msg.user, display: msg.display, text, streamer: s, msg, esito });
  return { r, esito };
};
const offertiA = (msg) => agente.strumentiPer(CANALE, msg);

// ---- andata ---------------------------------------------------------------

test('spento, o acceso senza spunte, non si offre niente', () => {
  imposta({ attivo: false, comandi: ['pronto:dado'] });
  assert.deepEqual(offertiA(persona()), []);
  imposta({ attivo: true, comandi: [] });
  assert.deepEqual(offertiA(persona()), []);
  imposta(undefined);
  assert.deepEqual(offertiA(persona()), [], 'un canale che non ha mai toccato l\'impostazione parte spento');
});

test('si offre solo quello che lo streamer ha spuntato', () => {
  imposta({ attivo: true, comandi: ['pronto:dado'] });
  const nomi = offertiA(persona()).map((s) => s.nome);
  assert.deepEqual(nomi, ['dado']);
  assert.ok(!nomi.includes('moneta'), 'un comando acceso nel canale ma non spuntato non esiste per il cervello');
});

test('gli strumenti hanno la forma del contratto', () => {
  collegaSpotify();
  imposta({ attivo: true, comandi: ['pronto:dado', 'pronto:sr', 'pronto:song'] });
  const offerti = offertiA(persona());
  for (const s of offerti) {
    assert.deepEqual(Object.keys(JSON.parse(JSON.stringify(s))).sort(), ['argomenti', 'chi', 'descrizione', 'nome'], 'al cervello va il contratto e basta');
    assert.match(s.nome, /^[A-Za-z0-9_-]{1,40}$/);
    assert.ok(['tutti', 'abbonati', 'vip', 'mod', 'streamer'].includes(s.chi));
    for (const t of Object.values(s.argomenti)) assert.ok(agente.leggiTipo(t), `«${t}» e' un tipo che il contratto conosce`);
  }
  const sr = offerti.find((s) => s.nome === 'sr');
  assert.deepEqual(sr.argomenti, { canzone: 'testo, max 100' });
  assert.match(sr.descrizione, /^mette /, 'la descrizione comincia col verbo di quello che fa');
  assert.deepEqual(offerti.find((s) => s.nome === 'song').argomenti, {}, 'un comando che non legge argomenti non ne offre');
  assert.equal(agente.nomeStrumento('città!'), 'citta_', 'il nome del contratto viene dalla parola, senza accenti');
  scollegaSpotify();
});

test('solo le azioni che esistono: !sr senza Spotify collegato non si offre, e il pannello dice perche\'', () => {
  scollegaSpotify();
  imposta({ attivo: true, comandi: ['pronto:sr'] });
  assert.deepEqual(offertiA(persona()), []);
  assert.ok(agente.catalogo(CANALE).find((v) => v.chiave === 'pronto:sr').manca, 'resta nel catalogo, con quello che manca');
  collegaSpotify();
  assert.deepEqual(offertiA(persona()).map((s) => s.nome), ['sr']);
  scollegaSpotify();
});

test('un comando riservato non si offre a chi non ci arriva', () => {
  imposta({ attivo: true, comandi: ['pronto:dado', 'pronto:doppio'] });
  assert.deepEqual(offertiA(persona()).map((s) => s.nome), ['dado']);
  assert.deepEqual(offertiA(persona({ isMod: true })).map((s) => s.nome).sort(), ['dado', 'doppio']);
  assert.equal(offertiA(persona({ isMod: true })).find((s) => s.nome === 'doppio').chi, 'mod');
});

test('lo streamer sceglie chi puo\' chiedere uno strumento: alza, non abbassa', () => {
  imposta({ attivo: true, comandi: ['pronto:dado', 'pronto:doppio'], chi: { 'pronto:dado': 'streamer', 'pronto:doppio': 'tutti' } });
  assert.deepEqual(offertiA(persona({ isMod: true })).map((s) => s.nome), ['doppio'], '«streamer» e\' solo chi possiede il canale, non i mod');
  const suoi = offertiA(persona({ isBroadcaster: true }));
  assert.equal(suoi.find((s) => s.nome === 'dado').chi, 'streamer');
  assert.ok(!offertiA(persona()).some((s) => s.nome === 'doppio'), 'il livello del comando resta il minimo');
  imposta({ attivo: true, comandi: ['pronto:dado'], chi: { 'pronto:dado': 'sub' } });
  assert.deepEqual(offertiA(persona()), []);
  assert.equal(offertiA(persona({ isSub: true }))[0].chi, 'abbonati');
});

test('il comando suo vince sul pronto con la stessa parola, come in chat', () => {
  commands.set(CANALE, 'dado', 'il mio dado personale');
  try {
    const dado = agente.catalogo(CANALE).filter((v) => v.parola === 'dado');
    assert.equal(dado.length, 1);
    assert.equal(dado[0].chiave, 'suo:dado');
    assert.match(dado[0].cosa, /^scrive in chat/);
  } finally { commands.remove(CANALE, 'dado'); }
});

test('le preferenze dello streamer vanno al cervello solo se le ha scelte', async () => {
  imposta({ attivo: false, comandi: [] });
  rispostaCervello = { risposta: 'ciao!' };
  await parla('bot ciao');
  assert.equal(ultimaRichiesta.preferenze, undefined, 'senza scelta valgono quelle di base del cervello');
  assert.equal(ultimaRichiesta.strumenti, undefined, 'senza strumenti il campo non c\'e\'');
  imposta({ attivo: false, comandi: [], preferenze: { frasi: 1, lingua: 'en', taci: false, chiedi: true } });
  await parla('bot ciao');
  assert.deepEqual(ultimaRichiesta.preferenze, { frasi: 1, lingua: 'en', taci: false, chiedi: true });
  assert.deepEqual(agente.pulisciPreferenze({ frasi: 4, lingua: 'fr', taci: 'no', chiedi: 0 }), {}, 'un valore fuori dal contratto non parte');
});

// ---- ritorno: le quattro prove rosse ------------------------------------------

test('ROSSA SE un\'azione col nome non mandato passa', () => {
  imposta({ attivo: true, comandi: ['pronto:dado'] });
  const offerti = offertiA(persona());
  assert.deepEqual(agente.comandiDa([{ nome: 'dado' }], offerti), ['!dado']);
  assert.deepEqual(agente.comandiDa([{ nome: 'doppio', argomenti: { testo: '30' } }], offerti), [], 'esiste nel canale, ma non e\' stato mandato');
  assert.deepEqual(agente.comandiDa([{ nome: 'sr', argomenti: { canzone: 'x' } }], offerti), []);
  assert.deepEqual(agente.comandiDa([{ nome: 'dado' }], []), [], 'senza niente offerto non passa niente');
  assert.deepEqual(agente.comandiDa([{ nome: 'dado' }, { nome: 'dado' }, { nome: 'dado' }], offerti), ['!dado', '!dado'], 'al massimo due');
  imposta({ attivo: true, comandi: ['pronto:dado', 'pronto:doppio'] });
  assert.deepEqual(agente.comandiDa([{ nome: 'doppio', argomenti: { testo: '30' } }], offertiA(persona()), offertiA(persona({ isMod: true }))), [],
    'adesso ci sarebbe, ma non era stato mandato: il cervello non poteva saperlo, e non passa');
});

test('ROSSA SE un argomento fuori dai limiti passa', () => {
  collegaSpotify();
  imposta({ attivo: true, comandi: ['pronto:sr', 'pronto:song'] });
  const offerti = offertiA(persona());
  const sr = (argomenti) => agente.comandiDa([{ nome: 'sr', argomenti }], offerti);
  assert.deepEqual(sr({ canzone: 'Bohemian Rhapsody' }), ['!sr Bohemian Rhapsody']);
  assert.deepEqual(sr({ canzone: 'x'.repeat(101) }), [], 'oltre il massimo');
  assert.deepEqual(sr({ canzone: 'uno\n!ban qualcuno' }), [], 'una seconda riga non si aggiusta: si scarta');
  assert.deepEqual(sr({}), [], 'un argomento non facoltativo che manca');
  assert.deepEqual(sr({ canzone: 'x', volume: 100 }), [], 'un argomento che non era nell\'elenco');
  assert.deepEqual(sr('Bohemian Rhapsody'), [], 'gli argomenti sono un oggetto per nome');
  assert.deepEqual(sr({ canzone: 42 }), [], 'un testo e\' un testo');
  assert.deepEqual(agente.comandiDa([{ nome: 'song', argomenti: { testo: 'x' } }], offerti), [], 'un comando senza argomenti non ne riceve');
  for (const x of [42, true, ['x']]) assert.deepEqual(agente.comandiDa([{ nome: 'song', argomenti: x }], offerti), [], `gli argomenti sono un oggetto, non ${JSON.stringify(x)}`);
  assert.deepEqual(agente.comandiDa([{ nome: 'song' }], offerti), ['!song'], 'senza argomenti, va');
  scollegaSpotify();

  const spec = { n: 'numero 1-10', chi: 'utente', modo: 'uno di settimana|mese', nota: 'testo, max 5, facoltativo' };
  const ok = (d) => agente.argomentiValidi(spec, d);
  assert.deepEqual(ok({ n: 3, chi: '@Lucia_99', modo: 'Mese' }), ['3', '@Lucia_99', 'mese']);
  assert.deepEqual(ok({ n: '10', chi: 'lucia', modo: 'settimana', nota: 'ciao' }), ['10', '@lucia', 'settimana', 'ciao']);
  for (const [d, perche] of [
    [{ n: 11, chi: 'a', modo: 'mese' }, 'numero oltre il massimo'],
    [{ n: 0, chi: 'a', modo: 'mese' }, 'numero sotto il minimo'],
    [{ n: 2.5, chi: 'a', modo: 'mese' }, 'numero non intero'],
    [{ n: 1, chi: 'a b', modo: 'mese' }, 'utente con uno spazio'],
    [{ n: 1, chi: '@'.padEnd(27, 'x'), modo: 'mese' }, 'utente troppo lungo'],
    [{ n: 1, chi: 'a', modo: 'anno' }, 'una scelta che non c\'e\''],
    [{ n: 1, chi: 'a', modo: 'mese', nota: 'troppo' }, 'facoltativo, ma se c\'e\' sta nei limiti'],
  ]) assert.equal(ok(d), null, perche);
  assert.equal(agente.leggiTipo('testo'), null, 'un testo senza massimo non e\' un limite');
  assert.equal(agente.leggiTipo('numero 9-1'), null);
});

test('ROSSA SE un ruolo senza permesso ottiene l\'azione', async () => {
  imposta({ attivo: true, comandi: ['pronto:dado', 'pronto:doppio'] });
  const delMod = offertiA(persona({ isMod: true }));
  assert.deepEqual(agente.comandiDa([{ nome: 'doppio', argomenti: { testo: '30' } }], delMod, offertiA(persona())), [],
    'offerto a un mod, ma chi chiede adesso non modera: non passa');
  const prima = offertiA(persona());
  imposta({ attivo: true, comandi: ['pronto:doppio'] });
  assert.deepEqual(agente.comandiDa([{ nome: 'dado' }], prima, offertiA(persona())), [], 'lo streamer l\'ha spento mentre il cervello pensava');
  imposta({ attivo: false, comandi: ['pronto:dado'] });
  assert.deepEqual(agente.comandiDa([{ nome: 'dado' }], prima, offertiA(persona())), [], 'agente spento intanto');

  imposta({ attivo: true, comandi: ['pronto:dado', 'pronto:doppio'] });
  rispostaCervello = { risposta: 'Ecco, lo tiro io!', decisione: 'rispondi', azioni: [{ nome: 'dado' }, { nome: 'doppio', argomenti: { testo: '30' } }] };
  const { r, esito } = await parla('bot mi tiri un dado?');
  assert.match(r, /^Ecco, lo tiro io!/, 'la frase e\' quella del cervello (_finalizza a volte ci mette un\'emoji in coda)');
  assert.deepEqual(ultimaRichiesta.strumenti.map((s) => s.nome), ['dado'], 'a chi non modera !doppio non si offre');
  assert.deepEqual(esito.comandi, ['!dado'], 'e se il cervello lo propone lo stesso, non passa');

  imposta({ attivo: true, comandi: ['pronto:dado'] });
  rispostaCervello = { risposta: 'Te lo tiro!', decisione: 'rispondi', azioni: [{ nome: 'dado' }] };
  duranteCervello = () => imposta({ attivo: true, comandi: ['pronto:dado'], chi: { 'pronto:dado': 'mod' } });
  const { esito: intanto } = await parla('bot tirami un dado');
  assert.deepEqual(intanto.comandi, [], 'mentre il cervello pensava lo streamer l\'ha riservato ai mod: al ritorno si ricontrolla');

  const finto = Object.create(BotManager.prototype);
  const detto = [];
  await finto._comandoPerConto(CANALE, { ...persona(), text: 'bot raddoppia' }, '!doppio 30', (t) => detto.push(t));
  assert.ok(detto.some((t) => /riservato/.test(t)), `e se ci arrivasse comunque, la strada dei comandi risponde come a lui: «${detto.join(' | ')}»`);
  assert.ok(!detto.some((t) => /ho scritto/.test(t)), 'un rifiuto ha gia\' parlato: niente conferma');
});

test('ROSSA SE con «taci» il bot scrive qualcosa', async () => {
  imposta({ attivo: true, comandi: ['pronto:dado'] });
  rispostaCervello = { risposta: '' };
  const { r: riserva } = await parla('bot quanto pesa la luna?');
  assert.ok(riserva, 'senza decisione, un cervello muto e\' un cervello che non ha risposto: esce la riserva');

  rispostaCervello = { risposta: 'questa non va detta', decisione: 'taci', azioni: [{ nome: 'dado' }] };
  const { r, esito } = await parla('bot quanto pesa la luna?');
  assert.equal(r, null, 'nemmeno una risposta scritta lo stesso');
  assert.ok(!esito.comandi?.length, 'chi tace non fa nemmeno niente');

  const detto = [];
  const fatti = [];
  const vero = new Brain({});
  const gestore = createMessageHandler({
    chat: { say: (_c, t) => detto.push(t) }, botLogin: CANALE,
    brain: { shouldReply: () => true, chatReply: (a) => vero.chatReply(a), segnaConversazione: () => {} },
    agisci: async (_m, t) => { fatti.push(t); },
  });
  await gestore({ ...persona(), text: 'bot quanto pesa la luna?' });
  assert.deepEqual(detto, [], 'in chat non esce niente');
  assert.deepEqual(fatti, []);
});

test('con «chiedi» e «passa» non si agisce: si chiede, o decide il bot', () => {
  imposta({ attivo: true, comandi: ['pronto:dado'] });
  const offerti = offertiA(persona());
  assert.deepEqual(agente.comandiDa([{ nome: 'dado' }], offerti, offerti, 'chiedi'), []);
  assert.deepEqual(agente.comandiDa([{ nome: 'dado' }], offerti, offerti, 'passa'), []);
  assert.deepEqual(agente.comandiDa([{ nome: 'dado' }], offerti, offerti, null), ['!dado'], 'un cervello che non dice la decisione e\' quello di prima');
});

test('niente da dire ma qualcosa da fare: parla il comando, non la riserva', async () => {
  imposta({ attivo: true, comandi: ['pronto:dado'] });
  rispostaCervello = { risposta: '', decisione: 'rispondi', azioni: [{ nome: 'dado' }] };
  const { r, esito } = await parla('bot tirami un dado?');
  assert.equal(r, null);
  assert.deepEqual(esito.comandi, ['!dado']);
});

// ---- l'esecuzione ---------------------------------------------------------

test('i comandi escono dopo la risposta, e il filtro delle parole vale anche per loro', async () => {
  imposta({ attivo: true, comandi: ['pronto:dado'] }, { paroleVietate: ['brutta'] });
  const detto = [];
  const fatti = [];
  const brain = {
    shouldReply: () => true,
    chatReply: async ({ esito }) => { esito.comandi = ['!dado', '!dado brutta parola']; return 'eccolo'; },
    segnaConversazione: () => {},
  };
  const gestore = createMessageHandler({
    chat: { say: (_c, t) => detto.push(t) }, brain, botLogin: CANALE,
    agisci: async (_m, t) => { fatti.push({ t, dopo: detto.length }); },
  });
  await gestore({ ...persona(), text: 'bot tirami un dado' });
  assert.deepEqual(fatti.map((f) => f.t), ['!dado'], 'quello che la persona non potrebbe scrivere, il bot non lo scrive');
  assert.equal(fatti[0].dopo, 1, 'prima la frase, poi il comando');
  imposta({ attivo: true, comandi: ['pronto:dado'] }, { paroleVietate: [] });
});

test('il comando per conto e\' della stessa persona, e non e\' un messaggio', async () => {
  const visti = [];
  const finto = Object.create(BotManager.prototype);
  finto._comandi = (_l, cmd, _p, opz) => { visti.push({ cmd, opz }); return []; };
  const mod = { ...persona({ isMod: true }), text: 'bot raddoppia', tags: { emotes: '25:0-4', mod: '1' } };
  await finto._comandoPerConto(CANALE, mod, '!doppio 30', () => {});
  assert.equal(visti.length, 1);
  const { cmd, opz } = visti[0];
  assert.equal(cmd.text, '!doppio 30');
  assert.equal(cmd.isMod, true, 'i distintivi sono quelli di chi ha chiesto');
  assert.equal(cmd.user, 'mario');
  assert.equal(cmd.perConto, true);
  assert.equal(opz.perConto, true);
  assert.equal(cmd.tags.emotes, undefined, 'le emote del messaggio vero indicherebbero altre lettere');
  assert.equal(mod.tags.emotes, '25:0-4', 'il messaggio vero resta com\'era');

  visti.length = 0;
  await finto._comandoPerConto(CANALE, mod, 'doppio 30', () => {});
  assert.equal(visti.length, 0, 'senza «!» non e\' un comando, e non si scrive');
});

test('un comando che di suo non dice niente lo conferma il bot, quando ha finito', async () => {
  const finto = Object.create(BotManager.prototype);
  let finito = false;
  finto._comandi = () => [new Promise((r) => setTimeout(() => { finito = true; r(); }, 20))];
  const detto = [];
  imposta({ attivo: true, comandi: [] });
  await finto._comandoPerConto(CANALE, persona(), '!esplodi Kappa', (t) => detto.push({ t, finito }));
  assert.deepEqual(detto, [{ t: '@Mario, ho scritto !esplodi Kappa per te.', finito: true }], 'dopo le sue chiamate, non prima');
  imposta({ attivo: true, comandi: [], conferma: 'fatto {utente}: {comando}' });
  detto.length = 0;
  await finto._comandoPerConto(CANALE, persona(), '!esplodi', (t) => detto.push({ t }));
  assert.deepEqual(detto, [{ t: 'fatto @Mario: !esplodi' }], 'la frase dello streamer');

  finto._comandi = (_l, _c, voce) => [Promise.resolve().then(() => voce('💥 boom'))];
  detto.length = 0;
  await finto._comandoPerConto(CANALE, persona(), '!esplodi', (t) => detto.push({ t }));
  assert.deepEqual(detto, [{ t: '💥 boom' }], 'se il comando ha parlato, la conferma e\' la sua');
});

test('un comando per conto fa scattare i Moduli-comando, non quelli a parola', async () => {
  const { modules } = await import('../../src/db.js');
  const { ModulesEngine } = await import('../../src/features/modules.js');
  modules.save(CANALE, { nome: 'a comando', attivo: true, trigger: { tipo: 'comando', comando: 'saluta' }, azioni: [] });
  modules.save(CANALE, { nome: 'a parola', attivo: true, trigger: { tipo: 'parola', testo: 'saluta' }, azioni: [] });
  const motore = new ModulesEngine({});
  const scattati = [];
  motore.esegui = async (m) => { scattati.push(m.nome); };
  await motore.onMessage({ ...persona(), text: '!saluta', perConto: true }, () => {});
  assert.deepEqual(scattati, ['a comando']);
});

test('le impostazioni dal pannello: solo quello che e\' scritto bene', () => {
  assert.deepEqual(agente.pulisci({ attivo: 'si', comandi: ['pronto:dado', 'pronto:dado', 'roba', 'suo:discord', 42],
    chi: { 'pronto:dado': 'vip', 'pronto:sr': 'tutti', roba: 'mod', 'suo:discord': 'capo' },
    preferenze: { frasi: 3, lingua: 'auto' }, conferma: '  ok\n{utente}  ' }),
  { attivo: false, comandi: ['pronto:dado', 'suo:discord'], chi: { 'pronto:dado': 'vip' }, preferenze: { frasi: 3, lingua: 'auto' }, conferma: 'ok {utente}' });
  assert.deepEqual(agente.pulisci(null), { attivo: false, comandi: [], chi: {}, preferenze: {}, conferma: '' });
});

// ---- com'e' fatto ------------------------------------------------------------

test('«metti in coda Bohemian Rhapsody»: la canzone entra in coda, in chat l\'intenzione e poi la conferma', async () => {
  collegaSpotify();
  imposta({ attivo: true, comandi: ['pronto:sr'] });
  inCoda.length = 0;
  rispostaCervello = { risposta: 'Ok, te la metto in coda!', decisione: 'rispondi',
    azioni: [{ nome: 'sr', argomenti: { canzone: 'Bohemian Rhapsody' }, perche: 'ha chiesto di mettere una canzone in coda' }] };
  const detto = [];
  const voce = (t) => detto.push(t);
  const bot = Object.create(BotManager.prototype);
  bot.inOnda = () => false;
  const vero = new Brain({});
  const gestore = createMessageHandler({
    chat: { say: (_c, t) => voce(t) }, botLogin: CANALE,
    brain: { shouldReply: () => true, chatReply: (a) => vero.chatReply(a), segnaConversazione: () => {} },
    agisci: (m, t) => bot._comandoPerConto(CANALE, m, t, voce),
  });
  await gestore({ ...persona(), text: 'bot metti in coda Bohemian Rhapsody' });
  assert.deepEqual(ultimaRichiesta.strumenti, [{ nome: 'sr', descrizione: 'mette un brano nella coda di Spotify.', argomenti: { canzone: 'testo, max 100' }, chi: 'tutti' }]);
  assert.deepEqual(inCoda, ['spotify:track:bohemian'], 'la canzone e\' davvero in coda');
  assert.equal(detto.length, 2, `due righe: «${detto.join(' | ')}»`);
  assert.match(detto[0], /^Ok, te la metto in coda!/, 'prima l\'intenzione, detta dal cervello');
  assert.match(detto[1], /Bohemian Rhapsody — Queen/, 'poi la conferma, detta dal bot');
  scollegaSpotify();
});
