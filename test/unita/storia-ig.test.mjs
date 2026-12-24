// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA STORIA DI INSTAGRAM DA UN POSTO SOLO, e quella che parte da sola quando
// comincia la diretta. Si prova senza Instagram: la chiamata vera si sostituisce
// con una che si ricorda cosa le e' stato chiesto. Il ragionamento sta in
// docs/GRAFICHE.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const usaEGetta = cartellaUsaEGetta('andrybot-storia-ig-');
const { config } = await import('../../src/config.js');
const { streamers } = await import('../../src/db.js');
const storia = await import('../../src/features/storia-ig.js');
const instagram = await import('../../src/features/instagram.js');
process.on('exit', () => usaEGetta.pulisci());

const JPEG = Buffer.from([0xFF, 0xD8, 0xFF, 0xE0, 1, 2, 3]);
const ORA = Date.UTC(2026, 8, 23, 19, 0);

function finta(esito = { ok: true, id: '9' }) {
  const chiamate = [];
  return {
    chiamate,
    pubblica: async (arg) => {
      const nome = arg.url.split('/').pop();
      chiamate.push({ ...arg, nome, cera: existsSync(join(storia.cartellaPubblici(), nome)) });
      return esito;
    },
  };
}

function collegato(login) {
  streamers.upsertApproved(login, login);
  streamers.setSettings(login, { instagram: { userId: '17841', token: 'tok' } });
}

test('una storia passa da un indirizzo pubblico che c\'e\' solo mentre Meta la scarica', async () => {
  collegato('anna');
  const f = finta();
  const r = await storia.pubblicaStoria('anna', JPEG, { pubblica: f.pubblica });
  assert.equal(r.ok, true);
  assert.equal(f.chiamate.length, 1);
  const c = f.chiamate[0];
  assert.match(c.nome, storia.PUBBLICO_RE, 'un nome casuale da 128 bit');
  assert.equal(c.url, `${config.baseUrl.replace(/\/$/, '')}/pubblici/${c.nome}`);
  assert.ok(c.cera, 'mentre Meta la chiede, il file c\'e\'');
  assert.ok(!existsSync(join(storia.cartellaPubblici(), c.nome)), 'e dopo non c\'e\' piu\'');
  assert.equal(c.userId, '17841');
});

test('anche quando Instagram dice di no, il file se ne va; e senza Instagram non si comincia', async () => {
  collegato('bruno');
  const f = finta({ ok: false, errore: 'rifiutata', codice: 10 });
  const r = await storia.pubblicaStoria('bruno', JPEG, { pubblica: f.pubblica });
  assert.equal(r.ok, false);
  assert.deepEqual(readdirSync(storia.cartellaPubblici()), [], 'niente resta pubblico');
  streamers.upsertApproved('carla', 'carla');
  const g = finta();
  const s = await storia.pubblicaStoria('carla', JPEG, { pubblica: g.pubblica });
  assert.equal(s.ok, false);
  assert.equal(g.chiamate.length, 0, 'senza credenziali Instagram non si chiama');
});

const ORE = 3600_000, FERMA = { ogni: 1, aspetta: 0, riprova: 0 };
// Una diretta cominciata a `inizio`, guardata `dopo` un po'.
const chiedi = (login, inizio, f, dopo = 0) => storia.storiaDellaDiretta(login, { inizio, adesso: inizio + dopo, pubblica: f.pubblica });

test('la storia della diretta: spenta non parte, accesa parte, e una sola per diretta', async () => {
  collegato('dario');
  assert.deepEqual(storia.statoLive('dario'), { attiva: false, pronta: false, ultima: null, ...FERMA });
  const f = finta();
  assert.deepEqual(await chiedi('dario', ORA, f), { fatto: false, motivo: 'spenta' });
  assert.equal(f.chiamate.length, 0);

  const st = storia.accendiLive('dario', JPEG, { adesso: ORA - ORE });
  assert.equal(st.attiva, true);
  assert.equal(st.pronta, true, 'accenderla vuol dire avere la grafica');
  assert.equal('daRifare' in st, false, 'senza la firma di adesso, «da rifare» non si dice');
  const r = await chiedi('dario', ORA, f);
  assert.deepEqual(r, { fatto: true, ts: ORA, ok: true, errore: '' });
  assert.deepEqual(storia.statoLive('dario').ultima, { ts: ORA, ok: true, errore: '' }, 'e si ricorda com\'e\' andata');

  for (const dopo of [60_000, ORE, 9 * ORE]) assert.equal((await chiedi('dario', ORA, f, dopo)).motivo, 'gia\' fatta', 'la stessa diretta non ne fa un\'altra, nemmeno nove ore dopo');
  assert.equal(f.chiamate.length, 1);
});

test('due dirette vicine: quanto tenerle larghe lo sceglie lo streamer, e chi e\' presto aspetta invece di perderla', async () => {
  collegato('diana');
  storia.accendiLive('diana', JPEG, { adesso: ORA - ORE });
  const f = finta(), seconda = ORA + 0.5 * ORE;
  await chiedi('diana', ORA, f);
  assert.deepEqual(await chiedi('diana', seconda, f), { fatto: false, motivo: 'presto', fino: ORA + ORE });
  assert.equal(storia.statoLive('diana', {}, seconda).aspetta, ORA + ORE, 'il pannello sa fino a quando');
  assert.equal((await chiedi('diana', seconda, f, 0.5 * ORE)).ok, true, 'scaduta l\'ora, se e\' ancora in onda la storia esce');
  assert.equal(storia.statoLive('diana', {}, ORA + ORE).aspetta, 0);
  assert.equal(f.chiamate.length, 2);

  storia.scegliOgni('diana', 0);
  assert.equal((await chiedi('diana', ORA + ORE + 60_000, f)).ok, true, 'a ogni diretta, subito');
  storia.scegliOgni('diana', 12);
  assert.equal((await chiedi('diana', ORA + 9 * ORE, f)).motivo, 'presto');
  storia.scegliOgni('diana', 7);
  assert.equal(storia.statoLive('diana').ogni, 12, 'una misura che non c\'e\' non cambia niente');
});

test('chi vuole un avviso a ogni ripartenza ha anche la storia, ma mai piu\' fitta di quanto ha scelto', async () => {
  collegato('dora');
  storia.accendiLive('dora', JPEG, { adesso: ORA - ORE });
  const f = finta(), torna = (dopo) => storia.storiaDellaDiretta('dora', { inizio: ORA, daCapo: true, adesso: ORA + dopo, pubblica: f.pubblica });
  await chiedi('dora', ORA, f);
  assert.equal((await torna(0.5 * ORE)).motivo, 'presto');
  assert.equal((await chiedi('dora', ORA, f, ORE)).ok, true, 'il giro la fa appena e\' ora');
  assert.equal((await chiedi('dora', ORA, f, 3 * ORE)).motivo, 'gia\' fatta');
  storia.scegliOgni('dora', 0);
  assert.equal((await torna(3 * ORE)).ok, true);
  assert.equal(f.chiamate.length, 3);
});

test('una storia che non parte si rifa\' finche\' si e\' in onda, e lo streamer lo sa una volta sola', async () => {
  collegato('elena');
  storia.accendiLive('elena', JPEG, { adesso: ORA - ORE });
  const no = finta({ ok: false, errore: 'servizio occupato', codice: 2 });
  assert.deepEqual(await chiedi('elena', ORA, no), { fatto: true, ts: ORA, ok: false, errore: 'servizio occupato', dillo: false }, 'forse passa da solo: si aspetta a dirlo');
  assert.equal(storia.statoLive('elena', {}, ORA).riprova, ORA + 60_000, 'il pannello sa quando si riprova');
  assert.equal((await chiedi('elena', ORA, no, 59_000)).motivo, 'fra poco');
  const detti = [];
  let t = 0;
  for (const passo of [...storia.RITENTI_MS, 0.5 * ORE, 0.5 * ORE]) { t += passo; detti.push((await chiedi('elena', ORA, no, t)).dillo); }
  assert.deepEqual(detti, [false, false, true, false, false], 'finite le prove ravvicinate si dice, e poi si tace');
  assert.equal(no.chiamate.length, 6);
  const si = finta();
  assert.equal((await chiedi('elena', ORA, si, t + 0.5 * ORE)).ok, true, 'e intanto si continua');
  assert.equal(storia.statoLive('elena', {}, ORA).riprova, 0);
});

test('se tocca allo streamer glielo si dice subito, e appena ha rimediato riparte senza aspettare', async () => {
  collegato('emma');
  storia.accendiLive('emma', JPEG, { adesso: ORA - ORE });
  const no = finta({ ok: false, errore: 'permesso mancante', codice: 10 }), si = finta();
  assert.equal((await chiedi('emma', ORA, no)).dillo, true);
  assert.equal((await chiedi('emma', ORA, si, 5_000)).motivo, 'fra poco');
  instagram.dimenticaProblema('emma');                    // ha ricollegato
  assert.equal((await chiedi('emma', ORA, si, 6_000)).ok, true);

  collegato('franco');
  storia.accendiLive('franco', JPEG, { adesso: ORA - ORE });
  unlinkSync(join(config.dataDir, 'storie-live', 'franco.jpg'));
  assert.equal(storia.statoLive('franco').pronta, false);
  const r = await chiedi('franco', ORA, si);
  assert.equal(r.dillo, true);
  assert.match(r.errore, /non e' pronta: apri le Grafiche, si prepara da sola/, 'col rimedio che funziona: spegnerla e riaccenderla non serve');
  assert.equal(si.chiamate.length, 1, 'senza grafica non si chiama Instagram');
  storia.accendiLive('franco', JPEG, { adesso: ORA + 5_000 });      // il pannello l'ha rifatta
  assert.equal((await chiedi('franco', ORA, si, 6_000)).ok, true);
});

test('un riavvio non la perde, due chiamate insieme non ne fanno due, e accenderla a meta\' diretta non pubblica', async () => {
  collegato('fabio');
  storia.accendiLive('fabio', JPEG, { adesso: ORA - ORE });
  const f = finta();
  const [x, y] = await Promise.all([chiedi('fabio', ORA, f), chiedi('fabio', ORA, f)]);
  assert.equal([x, y].filter((r) => r.ok).length, 1, 'Twitch e Kick partono insieme: una storia');
  assert.equal(f.chiamate.length, 1);

  collegato('gaia');
  storia.accendiLive('gaia', JPEG, { adesso: ORA + 60_000 });
  assert.equal((await chiedi('gaia', ORA, f, 2 * 60_000)).motivo, 'dalla prossima');
  storia.accendiLive('gaia', JPEG, { adesso: ORA + 2 * ORE });       // un salvataggio delle grafiche non e' un'accensione
  assert.equal((await chiedi('gaia', ORA + 1.5 * ORE, f, ORE)).ok, true, 'quella dopo si\'');
});

test('una risposta persa non vuol dire storia persa: prima di riprovare si chiede al contenitore', async () => {
  const vero = globalThis.fetch;
  const giro = async (stato) => {
    let pubblicate = 0, chieste = 0;
    globalThis.fetch = async (url) => {
      const u = String(url);
      if (u.includes('/media_publish')) { pubblicate++; throw new Error('timeout'); }
      const d = u.includes('status_code') ? { status_code: chieste++ ? stato : 'FINISHED' } : { id: 'c1' };
      return { ok: true, status: 200, json: async () => d };
    };
    try { return { r: await instagram.pubblicaStoria({ userId: '1', token: 't', url: 'https://x/y.jpg' }, { pausa: async () => {} }), pubblicate }; } finally { globalThis.fetch = vero; }
  };
  const uscita = await giro('PUBLISHED');
  assert.equal(uscita.r.ok, true, 'era uscita: non si rifa\'');
  assert.equal(uscita.pubblicate, 1);
  assert.equal((await giro('FINISHED')).r.ok, false);
});

test('spegnerla toglie anche la grafica; e un nome storto non esce dalla cartella', () => {
  storia.accendiLive('gina', JPEG, { adesso: ORA });
  const st = storia.spegniLive('gina');
  assert.equal(st.attiva, false);
  assert.equal(st.pronta, false);
  assert.ok(!existsSync(join(config.dataDir, 'storie-live', 'gina.jpg')));
  assert.throws(() => storia.accendiLive('../fuori', JPEG, { adesso: ORA }));
  assert.deepEqual(storia.statoLive('../fuori'), { attiva: false, pronta: false, ultima: null, ...FERMA });
});

// LA FIRMA DEL QR E LA VERSIONE DELLE GRAFICHE (src/features/qr-stile.js): la
// grafica della diretta porta da dove e' nata. Se una delle due non e' piu'
// quella di adesso e' «da rifare»: parte lo stesso, e il pannello la riprepara.
const F1 = 'a1b2c3d4e5f60718', F2 = '0f1e2d3c4b5a6978';

test('la storia della diretta sa se e\' da rifare: firma del QR o grafiche cambiate', () => {
  storia.accendiLive('ivo', JPEG, { firmaQr: F1, rev: 4, adesso: ORA });
  assert.deepEqual(storia.statoLive('ivo', { firmaQr: F1, rev: 4 }), { attiva: true, pronta: true, daRifare: false, ultima: null, ...FERMA });
  assert.equal(storia.statoLive('ivo', { firmaQr: F2, rev: 4 }).daRifare, true, 'lo stile del QR e\' cambiato');
  assert.equal(storia.statoLive('ivo', { firmaQr: F1, rev: 5 }).daRifare, true, 'le grafiche sono cambiate');
  assert.equal(storia.statoLive('ivo', { firmaQr: F1 }).daRifare, false, 'chi non sa la versione guarda solo la firma');
  assert.equal('daRifare' in storia.statoLive('ivo', { rev: 5 }), false, 'senza la firma non si dice');

  storia.accendiLive('ivo', JPEG, { rev: 4, adesso: ORA });
  assert.equal(storia.statoLive('ivo', { firmaQr: F1, rev: 4 }).daRifare, true, 'senza firma (un pannello di prima) e\' da rifare');
  assert.equal(storia.statoLive('ivo', { firmaQr: '', rev: 4 }).daRifare, true, 'anche per chi non ha una firma da confrontare: assente non e\' uguale');
  storia.accendiLive('ivo', JPEG, { firmaQr: 'storta', rev: 4, adesso: ORA });
  assert.equal(storia.statoLive('ivo', { firmaQr: F1, rev: 4 }).daRifare, true, 'una firma storta vale come nessuna');
  assert.equal(storia.statoLive('ivo', { firmaQr: 'storta', rev: 4 }).daRifare, true, 'nemmeno con se\' stessa: non si tiene');
  storia.accendiLive('ivo', JPEG, { firmaQr: F1, adesso: ORA });
  assert.equal(storia.statoLive('ivo', { firmaQr: F1, rev: 4 }).daRifare, true, 'senza versione (un pannello di prima) anche');

  storia.spegniLive('ivo');
  assert.deepEqual(storia.statoLive('ivo', { firmaQr: F1, rev: 4 }), { attiva: false, pronta: false, daRifare: false, ultima: null, ...FERMA },
    'spenta non c\'e\' niente da rifare');
});

test('da rifare parte lo stesso: il QR di prima si legge e porta allo stesso posto', async () => {
  collegato('luca');
  storia.accendiLive('luca', JPEG, { firmaQr: F1, rev: 1, adesso: ORA });
  assert.equal(storia.statoLive('luca', { firmaQr: F2, rev: 2 }).daRifare, true);
  const f = finta();
  const r = await chiedi('luca', ORA, f);
  assert.equal(r.ok, true);
  assert.equal(f.chiamate.length, 1);
});

test('l\'immagine che partira\' si rilegge cosi\' com\'e\'', () => {
  assert.equal(storia.immagineLive('mara'), null, 'mai accesa');
  storia.accendiLive('mara', JPEG, { firmaQr: F1, rev: 1, adesso: ORA });
  assert.deepEqual(storia.immagineLive('mara'), JPEG);
  storia.spegniLive('mara');
  assert.equal(storia.immagineLive('mara'), null, 'spenta, non c\'e\' piu\'');
  assert.equal(storia.immagineLive('../fuori'), null, 'e un nome storto non esce dalla cartella');
});
