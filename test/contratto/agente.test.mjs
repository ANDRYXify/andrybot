// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL BOT CHE AGISCE (docs/AGENTE.md): le tre garanzie, una per una.
//
//  1. l'agente non fa piu' di quanto la persona possa fare da se': il comando
//     per conto passa dalla strada dei comandi con la stessa persona;
//  2. lo streamer decide quali comandi: spento all'inizio, e un comando non
//     spuntato per il cervello non esiste;
//  3. il cervello propone, il bot dispone: si accetta solo quello che si era
//     offerto, una riga, al massimo due.
//
// E il «taci»: un cervello che decide di non dire niente non riceve in bocca le
// frasi di riserva, che sono per quando non ha risposto.
//
// Il cervello qui e' finto alla porta HTTP: quello che il bot gli manda si legge
// dal corpo della richiesta, quello che risponde e' scritto dal test.

import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-agente-');
const { streamers, commands } = await import('../../src/db.js');
const agente = await import('../../src/features/agente.js');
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
globalThis.fetch = async (url, opt) => {
  if (/\/(bot|chat)$/.test(String(url))) {
    ultimaRichiesta = JSON.parse(opt.body);
    return new Response(JSON.stringify(rispostaCervello || {}), { status: 200, headers: { 'Content-Type': 'application/json' } });
  }
  return new Response('{}', { status: 404 });
};
test.after(() => { globalThis.fetch = veroFetch; casa.pulisci(); });

const parla = async (text, msg = persona(), esito = {}) => {
  const s = streamers.get(CANALE);
  const r = await new Brain({}).chatReply({ channel: CANALE, botLogin: CANALE, user: msg.user, display: msg.display, text, streamer: s, msg, esito });
  return { r, esito };
};

test('spento, o acceso senza spunte, non si offre niente', () => {
  imposta({ attivo: false, comandi: ['pronto:dado'] });
  assert.deepEqual(agente.strumentiPer(CANALE, persona()), []);
  imposta({ attivo: true, comandi: [] });
  assert.deepEqual(agente.strumentiPer(CANALE, persona()), []);
  imposta(undefined);
  assert.deepEqual(agente.strumentiPer(CANALE, persona()), [], 'un canale che non ha mai toccato l\'impostazione parte spento');
});

test('si offre solo quello che lo streamer ha spuntato', () => {
  imposta({ attivo: true, comandi: ['pronto:dado'] });
  const nomi = agente.strumentiPer(CANALE, persona()).map((s) => s.nome);
  assert.deepEqual(nomi, ['dado']);
  assert.ok(!nomi.includes('moneta'), 'un comando acceso nel canale ma non spuntato non esiste per il cervello');
});

test('un comando riservato non si offre a chi non ci arriva', () => {
  imposta({ attivo: true, comandi: ['pronto:dado', 'pronto:doppio'] });
  assert.deepEqual(agente.strumentiPer(CANALE, persona()).map((s) => s.nome), ['dado']);
  assert.deepEqual(agente.strumentiPer(CANALE, persona({ isMod: true })).map((s) => s.nome).sort(), ['dado', 'doppio']);
});

test('il comando suo vince sul pronto con la stessa parola, come in chat', () => {
  commands.set(CANALE, 'dado', 'il mio dado personale');
  try {
    const dado = agente.catalogo(CANALE).filter((v) => v.parola === 'dado');
    assert.equal(dado.length, 1);
    assert.equal(dado[0].chiave, 'suo:dado');
  } finally { commands.remove(CANALE, 'dado'); }
});

test('dal cervello si accetta solo quello che si era offerto, una riga, al massimo due', () => {
  const offerti = [{ nome: 'sr' }, { nome: 'dado' }];
  assert.deepEqual(agente.comandiDa([{ nome: 'sr', argomenti: 'never gonna give you up' }], offerti), ['!sr never gonna give you up']);
  assert.deepEqual(agente.comandiDa([{ nome: '!sr', argomenti: { testo: 'x' } }], offerti), ['!sr x'], 'la forma con il «!» e quella con {testo} sono la stessa cosa');
  assert.deepEqual(agente.comandiDa([{ nome: 'doppio', argomenti: '30' }], offerti), [], 'un nome che non si era offerto non passa, anche se esiste');
  assert.deepEqual(agente.comandiDa([{ nome: 'sr', argomenti: 'uno\n!doppio 30' }], offerti), [], 'una seconda riga non si aggiusta: si scarta');
  assert.deepEqual(agente.comandiDa([{ nome: 'sr', argomenti: 'x'.repeat(agente.MAX_ARGOMENTI + 1) }], offerti), []);
  assert.deepEqual(agente.comandiDa([{ nome: 'dado' }, { nome: 'dado' }, { nome: 'sr' }], offerti), ['!dado', '!dado']);
  assert.deepEqual(agente.comandiDa([{ nome: 'dado' }], []), [], 'senza niente offerto non passa niente');
});

test('le impostazioni dal pannello: acceso solo se e\' davvero acceso, chiavi solo se ben scritte', () => {
  assert.deepEqual(agente.pulisci({ attivo: 'si', comandi: ['pronto:dado', 'pronto:dado', 'roba', 'suo:discord', 42] }),
    { attivo: false, comandi: ['pronto:dado', 'suo:discord'] });
  assert.deepEqual(agente.pulisci(null), { attivo: false, comandi: [] });
});

test('al cervello arriva l\'elenco di questa persona, e i comandi tornano indietro filtrati', async () => {
  imposta({ attivo: true, comandi: ['pronto:dado', 'pronto:doppio'] });
  rispostaCervello = { risposta: 'Ecco, lo tiro io!', decisione: 'rispondi', azioni: [{ nome: 'dado', argomenti: '' }, { nome: 'doppio', argomenti: '30' }] };
  const { r, esito } = await parla('bot mi tiri un dado?');
  assert.match(r, /^Ecco, lo tiro io!/, 'la frase e\' quella del cervello (_finalizza a volte ci mette un\'emoji in coda)');
  assert.deepEqual(ultimaRichiesta.strumenti.map((s) => s.nome), ['dado'], 'a chi non modera !doppio non si offre');
  assert.deepEqual(esito.comandi, ['!dado'], 'e se il cervello lo propone lo stesso, non passa');
});

test('a un cervello che decide di tacere non si mettono in bocca le riserve', async () => {
  imposta({ attivo: true, comandi: ['pronto:dado'] });
  rispostaCervello = { risposta: '' };
  const { r: riserva } = await parla('bot quanto pesa la luna?');
  assert.ok(riserva, 'senza decisione, un cervello muto e\' un cervello che non ha risposto: esce la riserva');
  rispostaCervello = { risposta: '', decisione: 'taci', azioni: [{ nome: 'dado' }] };
  const { r, esito } = await parla('bot quanto pesa la luna?');
  assert.equal(r, null);
  assert.ok(!esito.comandi?.length, 'chi tace non fa nemmeno niente');
});

test('niente da dire ma qualcosa da fare: parla il comando, non la riserva', async () => {
  imposta({ attivo: true, comandi: ['pronto:dado'] });
  rispostaCervello = { risposta: '', decisione: 'rispondi', azioni: [{ nome: 'dado' }] };
  const { r, esito } = await parla('bot tirami un dado?');
  assert.equal(r, null);
  assert.deepEqual(esito.comandi, ['!dado']);
});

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
});

test('il comando per conto e\' della stessa persona: un riservato risponde che e\' riservato', async () => {
  const visti = [];
  const finto = Object.create(BotManager.prototype);
  const detto = [];
  await finto._comandoPerConto(CANALE, { ...persona(), text: 'bot raddoppia', tags: { emotes: '25:0-4' } }, '!doppio 30', (t) => detto.push(t));
  assert.ok(detto.some((t) => /riservato/.test(t)), `a chi non modera, come se l'avesse scritto: «${detto.join(' | ')}»`);

  finto._comandi = (_l, cmd, _p, opz) => visti.push({ cmd, opz });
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
