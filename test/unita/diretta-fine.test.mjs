// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// FINIRE UNA DIRETTA (docs/DIRETTA.md, «Finire»). Una piattaforma che non sente
// «ho finito» crede a una caduta e tiene il canale acceso con la sua scritta: chi
// finisce apposta lo deve dire sempre, chi cade non lo deve dire mai.
import test from 'node:test';
import assert from 'node:assert/strict';
import { creaTramite } from '../../src/features/diretta.js';
import { creaUscitaRtmp } from '../../src/features/diretta-rtmp.js';
import { scriviPacchi } from '../../src/features/diretta-mkv.js';
import { creaRisorse } from '../../src/risorse.js';
import { FFMPEG, materiale } from '../aiuto-diretta.mjs';
import { lineaLenta, piattaforma } from '../aiuto-rtmp.mjs';

const FORMA = { video: { codec: 'avc1', config: Buffer.from([1, 77, 0, 31]), larghezza: 320, altezza: 180, fps: 30 }, audio: { codec: 'aac', config: Buffer.from([0x11, 0x90]), frequenza: 48000, canali: 2 } };
const SALUTO = 'chiave:prova flusso:1';
const dest = (...porte) => porte.map((p, i) => ({ id: `d${i}`, nome: `D${i}`, url: `rtmp://127.0.0.1:${p}/live/prova` }));
const dormi = (ms) => new Promise((ok) => setTimeout(ok, ms));
const fino = async (che, ms = 4000) => { for (const da = Date.now(); !che() && Date.now() - da < ms;) await dormi(20); return che(); };
// La coda che il tramite spinge tutta insieme quando si preme «Ferma diretta»:
// secondi di diretta a 6 Mbps.
const spingi = (u, secondi) => { for (let i = 0; i < secondi * 30; i++) u.pacco('video', i * 33, i % 30 === 0, Buffer.alloc(25_000, i), true); };
async function finta(t, o) { const x = await piattaforma(o); t.after(() => x.chiudi()); return x; }
async function inOnda(t, piu = {}) {
  const x = await finta(t), u = creaUscitaRtmp({ destinazioni: dest(x.porta), ...FORMA, kbps: 6000, ...piu });
  assert.ok(await fino(() => u.stati()[0].pronta));
  return { x, u };
}

test('chi finisce lo dice, anche se la linea ci mette un po\' a portare via la coda', { timeout: 20_000 }, async (t) => {
  const { x, u } = await inOnda(t, { apri: lineaLenta(1_000_000).apri }), da = Date.now();
  spingi(u, 3);
  await u.chiudi();
  assert.ok(Date.now() - da > 1800, 'la coda era davvero lunga');
  assert.ok(await fino(() => x.p.chiuse.length));
  assert.deepEqual([x.p.chiuse, x.p.saluto], [[SALUTO], 90], 'il saluto arriva dopo l\'ultimo fotogramma');
});

test('la coda di un margine lungo esce tutta: alla fine non c\'e\' ritardo da recuperare', { timeout: 20_000 }, async (t) => {
  const { x, u } = await inOnda(t, { apri: lineaLenta(4_000_000).apri });
  spingi(u, 8);
  await u.chiudi();
  assert.ok(await fino(() => x.p.chiuse.length));
  assert.equal(x.p.saluto, 240, 'otto secondi, fino all\'ultimo fotogramma');
});

test('una linea morta non tiene in ostaggio la chiusura', { timeout: 20_000 }, async (t) => {
  const linea = lineaLenta(1_000_000), { x, u } = await inOnda(t, { apri: linea.apri, congedo: { fermoMs: 400, maxMs: 5000 } });
  linea.ferma();
  spingi(u, 1);
  const da = Date.now();
  await u.chiudi();
  assert.ok(Date.now() - da < 2000, `ci ha messo ${Date.now() - da} ms`);
  assert.ok(await fino(() => x.p.chiuse.length));
  assert.deepEqual(x.p.chiuse, ['']);
});

test('chi si ferma prima che la piattaforma risponda la saluta lo stesso', { timeout: 20_000 }, async (t) => {
  const x = await finta(t, { lentaAPartire: 600 }), u = creaUscitaRtmp({ destinazioni: dest(x.porta), ...FORMA });
  assert.ok(await fino(() => x.p.prese));
  await u.chiudi();
  assert.ok(await fino(() => x.p.chiuse.length));
  assert.deepEqual(x.p.chiuse, [SALUTO]);
});

test('una fine non voluta non saluta: la piattaforma tiene la diretta per chi torna', { timeout: 20_000 }, async (t) => {
  const { x, u } = await inOnda(t);
  await u.chiudi({ saluta: false });
  assert.ok(await fino(() => x.p.chiuse.length));
  assert.deepEqual(x.p.chiuse, ['']);
});

// Il tramite con un'uscita finta: si vede come la chiude, e con che coda.
function conUscitaFinta(piu = {}) {
  const viste = [], attese = [];
  const t = creaTramite({
    ogniMs: 0, sondaVod: async () => false, sondaCapacita: async () => null, risorse: { prova: () => () => {} }, ...piu,
    creaUscita: ({ dopo }) => { const v = { dopo, pacchi: 0, ultimi: 0 }; viste.push(v); return { pacco(_tipo, _ms, _chiave, _dati, ultimi) { v.pacchi++; if (ultimi) v.ultimi++; }, chiudi: ({ saluta }) => { v.saluta = saluta; return new Promise((ok) => attese.push(ok)); } }; },
  });
  const parti = (o = {}) => t.avvia('mario', { destinazioni: dest(1), ...FORMA, kbps: 1000, margineMs: 3000, ...o });
  const manda = (e) => t.pacchi('mario', 0, scriviPacchi([{ tipo: 'video', chiave: true, us: 0, dati: Buffer.alloc(99) }, { tipo: 'audio', chiave: true, us: 0, dati: Buffer.alloc(9) }]), e.turno);
  return { t, viste, attese, parti, manda };
}

test('il tramite sa quali fini sono volute', () => {
  const altra = { video: { ...FORMA.video, fps: 60 }, riprendi: true };
  let ora = 1000;
  for (const [come, fai, saluta] of [
    ['chi preme «Ferma diretta»', ({ t }) => t.ferma('mario'), true],
    ['chi non torna in tempo', ({ t }) => { ora += 700_000; t.curaTempo('mario'); }, true],
    ['chi chiude l\'app', ({ t }) => t.chiudiTutto('fermata'), true],
    ['il server che si riavvia', ({ t }) => t.chiudiTutto(), false],
    ['un\'altra codifica che prende il posto', ({ parti }) => parti(altra), false],
  ]) {
    const c = conUscitaFinta({ ora: () => ora });
    c.manda(c.parti());
    fai(c);
    assert.equal(c.viste[0].saluta, saluta, come);
    assert.equal(c.viste[0].pacchi, saluta ? 2 : 0, `${come}: la coda esce solo se la fine e' voluta`);
    assert.equal(c.viste[0].ultimi, c.viste[0].pacchi, `${come}: e l'uscita sa che sono gli ultimi, da non saltare`);
  }
});

test('Twitch sta davanti: e\' la prima che ffmpeg saluta', () => {
  const { t, parti } = conUscitaFinta();
  parti({ destinazioni: ['kick', 'd1', 'twitch', 'd2'].map((id) => ({ id, nome: id, url: `rtmp://x.y/a/${id}` })) });
  assert.deepEqual(t.stato('mario').ids, ['twitch', 'kick', 'd1', 'd2']);
});

test('chi riparte subito aspetta il saluto di prima, e chi esce li aspetta tutti', async () => {
  const c = conUscitaFinta();
  c.parti();
  assert.equal(c.t.congedo(), null, 'in onda non c\'e\' niente da aspettare');
  c.t.ferma('mario');
  c.parti();
  assert.ok(c.viste[1].dopo, 'la nuova sa che deve aspettare');
  c.t.ferma('mario');
  let pronte = false; c.t.congedo().then(() => { pronte = true; });
  c.attese[1]();
  await dormi(20);
  assert.equal(pronte, false, 'la prima sta ancora salutando');
  c.attese[0]();
  await dormi(20);
  assert.deepEqual([pronte, c.t.congedo()], [true, null]);
});

test('ripartire subito non spegne la diretta nuova col saluto di quella vecchia', { timeout: 20_000 }, async (prova) => {
  const x = await finta(prova), linea = lineaLenta(500_000);
  const t = creaTramite({ ogniMs: 0, sondaVod: async () => false, sondaCapacita: async () => null, risorse: { prova: () => () => {} }, creaUscita: (o) => { const u = creaUscitaRtmp({ ...o, apri: linea.apri }); uscite.push(u); return u; } });
  const uscite = [], parti = () => t.avvia('mario', { destinazioni: dest(x.porta), ...FORMA, kbps: 6000 });
  parti();
  assert.ok(await fino(() => uscite[0].stati()[0].pronta));
  spingi(uscite[0], 1);
  t.ferma('mario');
  parti();
  await dormi(300);
  assert.deepEqual([x.p.prese, x.p.saluto], [1, null], 'la nuova aspetta');
  assert.ok(await fino(() => x.p.prese === 2, 6000));
  assert.equal(x.p.saluto, 30, 'e parte quando la vecchia ha finito di salutare');
  t.ferma('mario'); await t.congedo();
});

test('sul server saluta ffmpeg: a fine voluta si\', a guasto no', { skip: !FFMPEG && 'serve ffmpeg (SB_FFMPEG)', timeout: 40_000 }, async (prova) => {
  const risorse = () => creaRisorse({ misura: () => ({ ritardoMs: 0, cpuPsi: 0, memPsi: 0, memLibera: 0.9, caricoPerCore: 0 }), cacheMs: 0 });
  const m = materiale({ secondi: 5, gop: 60 });
  const finisci = async (come) => {
    const x = await finta(prova), t = creaTramite({ risorse: risorse(), ffmpeg: FFMPEG, ogniMs: 50 });
    const e = t.avvia('mario', { destinazioni: dest(x.porta), ...m.config, kbps: 3000, margineMs: 1000 });
    assert.equal(e.ok, true, JSON.stringify(e));
    const tutti = [...m.video, ...m.audio].sort((a, b) => a.us - b.us).filter((p) => p.us < 2_500_000);
    for (let n = 0; n * 250_000 < 2_500_000; n++) { t.pacchi('mario', n, scriviPacchi(tutti.filter((p) => Math.floor(p.us / 250_000) === n)), e.turno); await dormi(250); }
    assert.ok(await fino(() => x.p.video > 5), 'la piattaforma riceve');
    t.chiudiTutto(come);
    await t.congedo();
    await fino(() => x.p.chiuse.length);
      return x.p.chiuse;
  };
  const [voluta, guasto] = await Promise.all([finisci('fermata'), finisci('spegnimento')]);
  assert.deepEqual([voluta.length, guasto], [1, ['']]);
  assert.match(voluta[0], /flusso:1$/);
});
