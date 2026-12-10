// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I SOLDI DOPO L'ACQUISTO: un piano si accende solo quando i soldi ci sono,
// cosa si paga lo dicono le voci su Stripe, un extra si toglie dal pannello,
// il recesso dei 14 giorni chiude e rimborsa, una prova che finisce si
// annuncia, i Bit di una canzone che non entra non si perdono, e un avviso
// non parte due volte.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-soldi-');
const { config } = await import('../../src/config.js');
config.stripe.attivo = false; config.stripe.prezzi = {};
const { streamers, subscriptions, spotifyTokens, tgConf, statoVivo } = await import('../../src/db.js');
const ab = await import('../../src/features/abbonamenti.js');
const { avvisiProve, PREAVVISO_PROVA_MS } = await import('../../src/web/gate.js');
const recapito = await import('../../src/features/recapito.js');
const spotify = await import('../../src/features/spotify.js');
const { trySongRequest, creditoDi } = await import('../../src/features/songrequest.js');

const veroFetch = globalThis.fetch;
test.after(() => { globalThis.fetch = veroFetch; casa.pulisci(); });

const G = 86_400_000;
const T = Date.parse('2026-12-10T12:00:00Z');
const cent = (v) => Math.round(v.prezzo * 100);
const prezzo = (id, nomeProd, c, prod = 'prod_' + id) => ({
  id, unit_amount: c, currency: 'eur', active: true, created: 100, recurring: { interval: 'month', interval_count: 1 },
  product: { id: prod, name: nomeProd, active: true, metadata: {} },
});

// Stripe finto: il listino, una sottoscrizione con le sue voci, i pagamenti.
async function conStripe(stato, fn) {
  const salva = { attivo: config.stripe.attivo, key: config.stripe.secretKey, fetch: globalThis.fetch, base: config.baseUrl };
  config.stripe.attivo = true; config.stripe.secretKey = 'sk_test_finta'; config.baseUrl = 'https://prova.example';
  const listino = [prezzo('price_base', 'Base', cent(ab.BASE)), prezzo('price_clip', 'Clip Automatiche', cent(ab.addonById('clip'))),
    prezzo('price_sq', 'Squadra', cent(ab.addonById('squadra'))), prezzo('price_voce', 'Comandi Vocali', cent(ab.addonById('voce'))),
    prezzo('price_tutto', 'Bundle Tutto', cent(ab.bundleById('tutto')))];
  const chiamate = [];
  globalThis.fetch = async (url, opz = {}) => {
    const u = new URL(url);
    const metodo = opz.method || 'GET';
    const corpo = opz.body ? Object.fromEntries(new URLSearchParams(String(opz.body))) : null;
    chiamate.push({ via: u.pathname, metodo, corpo, q: Object.fromEntries(u.searchParams) });
    const ok = (j) => ({ ok: true, json: async () => j });
    if (u.pathname === '/v1/prices') return ok({ data: listino, has_more: false });
    if (u.pathname === '/v1/subscriptions/sub_1' && metodo === 'GET') return ok(stato.sub);
    if (u.pathname === '/v1/subscriptions/sub_1' && metodo === 'DELETE') { stato.sub.status = 'canceled'; return ok({ id: 'sub_1', status: 'canceled' }); }
    if (u.pathname === '/v1/subscriptions/sub_1' && metodo === 'POST') return ok({ id: 'sub_1', metadata: corpo });
    if (u.pathname.startsWith('/v1/subscription_items/') && metodo === 'DELETE') return ok({ id: u.pathname.split('/').pop(), deleted: true });
    if (u.pathname === '/v1/charges') return ok({ data: stato.pagamenti || [] });
    if (u.pathname === '/v1/refunds') return stato.rimborsoRotto ? { ok: false, status: 500, json: async () => ({ error: { message: 'no' } }) } : ok({ id: 're_' + corpo.charge });
    throw new Error('chiamata non prevista ' + metodo + ' ' + url);
  };
  try { await ab.verificaPrezziStripe(); chiamate.length = 0; await fn(chiamate); }
  finally { config.stripe.attivo = salva.attivo; config.stripe.secretKey = salva.key; config.baseUrl = salva.base; globalThis.fetch = salva.fetch; }
}

// ── il piano si accende quando i soldi ci sono ─────────────────────────────
test('ROSSA: una sessione completata senza incasso (SEPA in corso) non accende il piano', () => {
  const ev = (type, o) => ({ type, data: { object: { id: 'cs_1', ...o } } });
  assert.equal(ab.sessioneDaAttivare(ev('checkout.session.completed', { status: 'complete', payment_status: 'paid' })), true, 'carta: subito');
  assert.equal(ab.sessioneDaAttivare(ev('checkout.session.completed', { status: 'complete', payment_status: 'unpaid' })), false, 'SEPA: i soldi non ci sono ancora');
  assert.equal(ab.sessioneDaAttivare(ev('checkout.session.async_payment_succeeded', { status: 'complete', payment_status: 'paid' })), true, 'l\'incasso arrivato dopo accende');
  assert.equal(ab.sessioneDaAttivare(ev('checkout.session.async_payment_failed', { status: 'complete', payment_status: 'unpaid' })), false);
  assert.equal(ab.sessioneDaAttivare(ev('checkout.session.completed', { status: 'complete', payment_status: 'no_payment_required' })), true, 'un codice del 100% non ha niente da incassare');
  assert.equal(ab.sessioneDaAttivare(ev('invoice.paid', { status: 'complete', payment_status: 'paid' })), false, 'gli altri eventi non accendono');
  assert.equal(ab.sessioneDaAttivare(null), false);
});

// ── cosa si paga lo dicono le voci ─────────────────────────────────────────
test('le voci di Stripe dicono gli extra: per prezzo, per prodotto se il prezzo e\' cambiato, i pacchetti per intero', async () => {
  await conStripe({}, async () => {
    const voce = (price, product) => ({ id: 'si_' + price, price: { id: price, product } });
    assert.deepEqual(ab.pacchettiDaVoci([voce('price_base'), voce('price_clip')]), { pacchetti: ['clip'], base: true, ignote: [] });
    assert.deepEqual(ab.pacchettiDaVoci([voce('price_base'), voce('price_clip_2027', 'prod_price_clip')]).pacchetti, ['clip'],
      'un prezzo nuovo dello stesso prodotto e\' sempre lo stesso extra');
    assert.deepEqual(ab.pacchettiDaVoci([voce('price_base'), voce('price_tutto')]).pacchetti, ab.normalizzaPacchetti(ab.bundleById('tutto').addon));
    const strano = ab.pacchettiDaVoci([voce('price_base'), voce('price_mistero', 'prod_mistero')]);
    assert.deepEqual(strano.ignote, ['price_mistero'], 'una voce che non si riconosce si dice, e chi chiama non si fida del conto');
  });
});

test('ROSSA: togliere un extra toglie la sua voce, e i metadata dicono quello che resta', async () => {
  const stato = { sub: { id: 'sub_1', status: 'active', items: { data: [
    { id: 'si_base', price: { id: 'price_base', product: 'prod_price_base' } },
    { id: 'si_clip', price: { id: 'price_clip', product: 'prod_price_clip' } },
    { id: 'si_sq', price: { id: 'price_sq', product: 'prod_price_sq' } }] } } };
  await conStripe(stato, async (chiamate) => {
    const r = await ab.togliDalAbbonamento({ subId: 'sub_1', login: 'andry', pacchetto: 'clip' });
    assert.deepEqual(r, { ok: true, pacchetti: ['squadra'] });
    const via = chiamate.filter((c) => c.metodo === 'DELETE');
    assert.equal(via.length, 1); assert.equal(via[0].via, '/v1/subscription_items/si_clip', 'esce la voce giusta, e solo quella');
    assert.equal(via[0].q.proration_behavior, 'create_prorations', 'la parte di mese non usata torna nella prossima fattura');
    assert.equal(chiamate.find((c) => c.metodo === 'POST').corpo['metadata[pacchetti]'], 'squadra');

    chiamate.length = 0;
    assert.deepEqual(await ab.togliDalAbbonamento({ subId: 'sub_1', login: 'andry', pacchetto: 'voce' }), { errore: 'assente' });
    assert.equal(chiamate.filter((c) => c.metodo !== 'GET').length, 0, 'quello che non c\'e\' non si tocca');
  });
  const conPacco = { sub: { id: 'sub_1', status: 'active', items: { data: [{ id: 'si_base', price: { id: 'price_base' } }, { id: 'si_tutto', price: { id: 'price_tutto' } }] } } };
  await conStripe(conPacco, async (chiamate) => {
    const r = await ab.togliDalAbbonamento({ subId: 'sub_1', login: 'andry', pacchetto: 'clip' });
    assert.equal(r.errore, 'pacchetto', 'un extra dentro un pacchetto a prezzo unico non si stacca da solo');
    assert.equal(chiamate.filter((c) => c.metodo === 'DELETE').length, 0);
  });
});

// ── il recesso ─────────────────────────────────────────────────────────────
test('ROSSA: il recesso entro 14 giorni chiude PRIMA e poi rimborsa quello che e\' stato pagato', async () => {
  const stato = { sub: { id: 'sub_1', status: 'active', customer: 'cus_1', start_date: Math.floor(Date.now() / 1000) - 3 * 86400 },
    pagamenti: [
      { id: 'ch_1', status: 'succeeded', paid: true, amount: 799, amount_refunded: 0, currency: 'eur' },
      { id: 'ch_gia', status: 'succeeded', paid: true, amount: 199, amount_refunded: 199, currency: 'eur' },
      { id: 'ch_fallito', status: 'failed', paid: false, amount: 799, amount_refunded: 0, currency: 'eur' }] };
  await conStripe(stato, async (chiamate) => {
    const r = await ab.recedi({ subId: 'sub_1' });
    assert.equal(r.ok, true);
    assert.deepEqual(r.rimborsati.map((c) => c.id), ['ch_1'], 'si rimborsa solo quello incassato e non gia\' restituito');
    assert.deepEqual(r.falliti, []);
    const disdetta = chiamate.findIndex((c) => c.via === '/v1/subscriptions/sub_1' && c.metodo === 'DELETE');
    const rimborso = chiamate.findIndex((c) => c.via === '/v1/refunds');
    assert.ok(disdetta >= 0 && rimborso > disdetta, 'prima si chiude: un rimborso senza disdetta lascerebbe partire il prossimo addebito');
    assert.equal(chiamate.find((c) => c.via === '/v1/charges').q.customer, 'cus_1');
  });
});

test('ROSSA: dopo 14 giorni il recesso non tocca niente', async () => {
  const stato = { sub: { id: 'sub_1', status: 'active', customer: 'cus_1', start_date: Math.floor(Date.now() / 1000) - 15 * 86400 }, pagamenti: [] };
  await conStripe(stato, async (chiamate) => {
    const r = await ab.recedi({ subId: 'sub_1' });
    assert.equal(r.errore, 'tardi');
    assert.equal(chiamate.filter((c) => c.metodo !== 'GET').length, 0, 'ne\' disdetta ne\' rimborso');
  });
  assert.equal(ab.entroRecesso({ start_date: T / 1000 }, T + 14 * G), true, 'il quattordicesimo giorno vale ancora');
  assert.equal(ab.entroRecesso({ start_date: T / 1000 }, T + 14 * G + 1), false);
});

test('un rimborso che Stripe rifiuta si dice: lo fa l\'amministratore a mano', async () => {
  const stato = { rimborsoRotto: true, sub: { id: 'sub_1', status: 'active', customer: 'cus_1', start_date: Math.floor(Date.now() / 1000) - 86400 },
    pagamenti: [{ id: 'ch_1', status: 'succeeded', paid: true, amount: 799, amount_refunded: 0, currency: 'eur' }] };
  await conStripe(stato, async () => {
    const r = await ab.recedi({ subId: 'sub_1' });
    assert.equal(r.ok, true, 'la disdetta e\' fatta');
    assert.deepEqual(r.falliti.map((c) => c.id), ['ch_1']);
  });
});

// ── le prove che finiscono si annunciano, una volta ────────────────────────
test('ROSSA: una prova che sta per finire si annuncia tre giorni prima, e una volta sola', async () => {
  subscriptions.set('provante', { tier: 'base', pacchetti: ['clip'], status: 'trialing', periodEnd: T + 2 * G });
  subscriptions.set('lontana', { tier: 'base', status: 'trialing', periodEnd: T + PREAVVISO_PROVA_MS + G });
  const detti = [];
  const avvisa = async (login, m) => { detti.push({ login, oggetto: m.oggetto.it }); return { telegram: true, mail: false, gia: false }; };
  await avvisiProve({ ora: T, avvisa });
  assert.deepEqual(detti.map((d) => d.login), ['provante'], 'chi ha ancora piu\' di tre giorni non si disturba');
  assert.match(detti[0].oggetto, /sta per finire/);
  await avvisiProve({ ora: T + 3600_000, avvisa });
  assert.equal(detti.length, 1, 'il giro dopo non lo ripete');

  await avvisiProve({ ora: T + 2 * G + 1, avvisa });
  const suoi = () => detti.filter((d) => d.login === 'provante');
  assert.equal(suoi().length, 2, 'e quando finisce lo dice');
  assert.match(suoi()[1].oggetto, /è finita/);
  assert.ok(detti.some((d) => d.login === 'lontana'), 'intanto l\'altra prova e\' entrata nei suoi ultimi tre giorni');
  await avvisiProve({ ora: T + 2 * G + 2, avvisa });
  assert.equal(suoi().length, 2, 'anche la fine, una volta sola');
  subscriptions.set('lontana', { tier: 'free', status: 'none' });
});

test('un preavviso che non e\' arrivato a nessuno si riprova al giro dopo', async () => {
  subscriptions.set('muto', { tier: 'base', status: 'trialing', periodEnd: T + G });
  let volte = 0;
  const avvisa = async (login) => { if (login === 'muto') volte++; return { telegram: false, mail: false, gia: false }; };
  await avvisiProve({ ora: T, avvisa });
  await avvisiProve({ ora: T + 60_000, avvisa });
  assert.equal(volte, 2, 'senza una strada aperta non si segna come detto');
  subscriptions.set('muto', { tier: 'free', status: 'none' });
});

// ── il recapito non ripete ─────────────────────────────────────────────────
test('ROSSA: lo stesso avviso con la stessa chiave non parte due volte', async () => {
  const CH = 'recapitato';
  streamers.request(CH, CH, '1');
  tgConf.set(CH, { token: '123:finto', chatId: '' });
  tgConf.setOwnerTg(CH, '777', 'Io');
  const mandati = [];
  globalThis.fetch = async (url, opz = {}) => {
    if (String(url).includes('/sendMessage')) { mandati.push(JSON.parse(opz.body)); return new Response(JSON.stringify({ ok: true, result: {} }), { status: 200 }); }
    return new Response('{}', { status: 404 });
  };
  try {
    const a = await recapito.avvisaStreamer(CH, { oggetto: { it: 'Ciao', en: 'Hi', es: 'Hola' }, testo: 'prova', chiave: 'ev_1' });
    assert.deepEqual(a, { telegram: true, mail: false, gia: false });
    assert.equal(mandati[0].chat_id, '777', 'va in privato al proprietario');
    const b = await recapito.avvisaStreamer(CH, { oggetto: 'Ciao', testo: 'prova', chiave: 'ev_1' });
    assert.equal(b.gia, true);
    assert.equal(mandati.length, 1, 'Stripe che rimanda lo stesso evento non fa partire un secondo messaggio');
    await recapito.avvisaStreamer(CH, { oggetto: 'Ciao', testo: 'altro', chiave: 'ev_2' });
    assert.equal(mandati.length, 2, 'un evento diverso si', );
    tgConf.setDmModo(CH, 'off');
    const c = await recapito.avvisaStreamer(CH, { oggetto: 'Ciao', testo: 'x', chiave: 'ev_3' });
    assert.equal(c.telegram, false, 'chi ha spento il privato non riceve niente li\'');
  } finally { globalThis.fetch = veroFetch; }
});

// ── i Bit di una canzone che non entra ─────────────────────────────────────
test('ROSSA: i Bit di una canzone che non entra restano a chi li ha dati, e si usano una volta sola', async () => {
  const CH = 'canalebit';
  streamers.request(CH, CH, '1');
  streamers.setSettings(CH, { musica: { modo: 'bit', costo: 100, disambigua: false } });
  spotify.salvaConfig(CH, 'app-prova', 'segreto');
  spotifyTokens.set(CH, { access: 'tok', refresh: 'rin', scadenza: Date.now() + 3_600_000 });
  const inCoda = [];
  let codaFerma = false;
  globalThis.fetch = async (url) => {
    const u = String(url);
    if (u.startsWith('https://api.spotify.com/v1/search')) {
      const q = new URL(u).searchParams.get('q');
      return new Response(JSON.stringify({ tracks: { items: [{ uri: 'spotify:track:' + q.toLowerCase().replace(/\W+/g, ''), name: q, artists: [{ name: 'Queen' }], popularity: 90 }] } }), { status: 200 });
    }
    if (u.startsWith('https://api.spotify.com/v1/me/player/queue')) {
      if (codaFerma) return new Response('{}', { status: 404 });
      inCoda.push(new URL(u).searchParams.get('uri'));
      return new Response(null, { status: 204 });
    }
    return new Response('{}', { status: 404 });
  };
  const msg = (text, bits = 0) => ({ channel: CH, user: 'mario', display: 'Mario', text, tags: bits ? { bits: String(bits) } : {}, isMod: false, isSub: false, isBroadcaster: false });
  const detto = [];
  const say = (t) => detto.push(t);
  try {
    await trySongRequest(msg('!sr Cheer100', 100), say);
    assert.equal(creditoDi(CH, 'mario'), 1, 'un Cheer senza titolo lascia una richiesta pagata');
    assert.match(detto.at(-1), /bit valgono ancora/);

    codaFerma = true;
    await trySongRequest(msg('!sr Bohemian Rhapsody'), say);
    assert.equal(inCoda.length, 0);
    assert.equal(creditoDi(CH, 'mario'), 1, 'Spotify fermo: la canzone non entra, il credito resta');
    assert.match(detto.at(-1), /bit valgono ancora/);

    codaFerma = false;
    await trySongRequest(msg('!sr Bohemian Rhapsody'), say);
    assert.deepEqual(inCoda, ['spotify:track:bohemianrhapsody'], 'senza un altro Cheer, perche\' l\'aveva gia\' pagata');
    assert.equal(creditoDi(CH, 'mario'), 0, 'e il credito si consuma');

    await trySongRequest(msg('!sr Another One'), say);
    assert.equal(inCoda.length, 1, 'una richiesta pagata vale una canzone, non due');
    assert.match(detto.at(-1), /servono almeno 100 bit/);

    await trySongRequest(msg('!sr Cheer100 Another One', 100), say);
    assert.equal(inCoda.length, 2, 'col Cheer nel messaggio entra subito');
    assert.equal(creditoDi(CH, 'mario'), 0, 'e il credito nato dal Cheer si e\' gia\' speso');
    assert.equal(creditoDi(CH, 'mario', Date.now() + 25 * 3600_000), 0);
    statoVivo.togli(CH, 'crediti-sr');
  } finally { globalThis.fetch = veroFetch; }
});
