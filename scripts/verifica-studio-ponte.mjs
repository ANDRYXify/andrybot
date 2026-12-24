// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// Collaudo del PONTE (docs/DIRETTA.md, «Quando le reti non si parlano»): una regia
// e due telefoni in browser veri che non hanno altra strada. Le loro reti non si
// parlano per costruzione: ogni collegamento e' costretto a passare da un
// ripetitore, e il ripetitore e' il nostro (src/ponte), acceso su questa macchina.
// Un telefono non puo' usare nemmeno l'UDP, come su certe reti d'ufficio.
//
// Uso: node scripts/verifica-studio-ponte.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-studio-ponte.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { aspetta, bancoDispositivi, collegatoAllaRegia, fotogrammi } from './_dispositivi.mjs';
import { autoprova, promesse } from './_studio.mjs';
import dgram from 'node:dgram';
import net from 'node:net';
import { randomBytes } from 'node:crypto';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { creaPortinaio } from '../src/features/ponte.js';
import { sorveglia } from '../src/ponte/avvio.js';
import { scriviStun } from '../src/ponte/ripetitore.js';

const REMOTI = '/js/studio-remoti.js';
// Togliere la spunta tiene su due lati: il computer non usa piu' il ponte, e il
// server, saputolo, chiude la porta. Per vedere se il primo regge si rompe anche il secondo.
const IL_SERVER_NON_LO_SA = (giro) => ['/app.js', 'fuori = studioPonteAcceso();', 'fuori = (window.giaFuori ||= studioPonteAcceso());', `il server non sa che la spunta è tolta (giro ${giro})`, /✗ .*porta torna chiusa/, giro];
const rotti = autoprova([
  [REMOTI, "tipi.includes('relay') ? 'ponte' : ", '', 'la strada del video si dice', /✗ .*si legge «dal ponte»/],
  [REMOTI, 'setTimeout(ok, attesa, false);', 'setTimeout(ok, attesa, true);', 'un ponte muto passa per buono', /✗ col ponte spento/],
  ['/app.js', "if (R.ponte === 'muto') return L(", "if (R.ponte === 'boh') return L(", 'un ponte muto non si dice', /✗ col ponte spento/, 2],
  [REMOTI, 'filter((s) => ponte() || !delPonte(s))', 'filter(() => true)', 'tolta la spunta, il telefono torna dal ponte', /✗ tolta la spunta/, 2],
  IL_SERVER_NON_LO_SA(2), IL_SERVER_NON_LO_SA(3),
  [REMOTI, "(ponte() || (v.stats.via && v.stats.via !== 'ponte'))", 'true', 'tolta la spunta, il video in corso continua a passarci', /✗ tolta la spunta/, 3],
  [REMOTI, "if (!v.pc || (v.stato === 'collegato'", "if (!v.pc || v.stato !== 'collegato' || (v.stato === 'collegato'", 'rimessa la spunta, chi aspetta non viene richiamato', /✗ rimessa la spunta/, 4],
  ['/cam.js', "else if (a === 'fuori') { S.camera.daFuori();", "else if (a === 'fuori') {", 'dal telefono il ponte non si accende', /✗ .*«Sono fuori casa»/, 5],
  ['/js/studio-modello.js', 'ponte: o.ponte === true,', 'ponte: o.ponte !== false,', 'il ponte e\' acceso senza che nessuno l\'abbia chiesto', /✗ di serie/, 6],
]);

const segreto = 'parola-di-prova-del-ponte-lunga-abbastanza', cartella = mkdtempSync(join(tmpdir(), 'ponte-'));
writeFileSync(join(cartella, 'ponte'), JSON.stringify({ segreto, regno: 'prova' }));
const porta = await new Promise((ok) => { const s = net.createServer().listen(0, '127.0.0.1', () => { const { port } = s.address(); s.close(() => ok(port)); }); });
const ponte = sorveglia({ cartella, porta, indirizzo: '127.0.0.1', ogni: 50 });
// Uno che passa di li': bussa in UDP e in TCP, e dice che cosa gli torna.
const estraneo = async (da) => {
  const u = dgram.createSocket('udp4'), n = { udp: 0, tcp: 0, fuori: false };
  u.on('message', () => n.udp++); u.on('error', () => {});
  await new Promise((ok) => u.bind(0, da, ok));
  for (const tipo of [0x001, 0x003]) u.send(scriviStun(tipo, randomBytes(12), []), porta, '127.0.0.1');
  const t = net.connect({ port: porta, host: '127.0.0.1', localAddress: da });
  t.on('data', () => n.tcp++); t.on('error', () => {}); t.on('close', () => { n.fuori = true; }); t.on('connect', () => t.write(scriviStun(0x001, randomBytes(12), [])));
  await new Promise((ok) => setTimeout(ok, 400));
  const r = `${n.udp}/${n.tcp}${n.fuori ? ' chiuso' : ''}`;
  u.close(); t.destroy();
  return r;
};
const banco = await bancoDispositivi({
  rotti, turn: { url: `turn:127.0.0.1:${porta}?transport=udp,turn:127.0.0.1:${porta}?transport=tcp`, segreto, portinaio: creaPortinaio({ cartella, segreto }) },
  prima: () => {
    const Vero = RTCPeerConnection;
    window.RTCPeerConnection = class extends Vero {
      constructor({ iceServers = [], ...c } = {}) {
        super({ ...c, iceServers: iceServers.map((s) => (window.SENZA_UDP ? { ...s, urls: [].concat(s.urls).filter((u) => /=tcp/.test(u)) } : s)).filter((s) => s.urls.length), iceTransportPolicy: 'relay' });
      }
    };
  },
});
if (!banco) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, errori, contesto, pagina, apriRegia } = banco, { ok, rossi } = promesse();

try {
  ok('finche\' non entra nessuno la porta e\' chiusa', !ponte.aperto() && await estraneo('127.0.0.1') === '0/0 chiuso');
  const regia = await apriRegia(await contesto({ sessione: true, w: 1280, h: 900 }));
  const telefoni = [], spunta = '#studio-remoti input[data-rem-ponte]';
  async function telefono(nome, prima) {
    const url = await regia.evaluate(async () => (await (await fetch('/api/studio/dispositivi/invito', { method: 'POST' })).json()).url);
    const t = await pagina(await contesto({ telefono: true }), nome);
    if (prima) await t.addInitScript(prima);
    telefoni.push(t);
    await t.goto(`${url}?lang=it`, { waitUntil: 'domcontentloaded' });
    await t.fill('#nome', nome); await t.click('#collega');
    await regia.waitForFunction((n) => STUDIO.rem.elenco.some((x) => x.nome === n), nome, { timeout: 15000 });
    return regia.evaluate((n) => STUDIO.rem.elenco.find((x) => x.nome === n).id, nome);
  }
  const riga = (id) => regia.evaluate((i) => { renderStudioRemoti(); return document.querySelector(`#studio-remoti [data-rem-togli="${i}"]`)?.closest('.studio-remoto')?.querySelector('.sr-q')?.textContent || ''; }, id);
  const detto = () => regia.evaluate(() => { const p = document.querySelector('#studio-remoti [data-rem-ponte-detto]'); return `${p?.dataset.remPonteDetto}|${p?.textContent}`; });

  console.log('Due telefoni da un\'altra rete:');
  const uno = await telefono('Telefono fuori casa'), unoTel = telefoni.at(-1);
  await regia.waitForTimeout(1500);
  ok('di serie il ponte e\' spento: Studio e telefono collegati, e la porta resta chiusa', !ponte.aperto() && await estraneo('127.0.0.1') === '0/0 chiuso' && !(await regia.isChecked(spunta)) && !(await collegatoAllaRegia(regia, uno, 500)));
  await regia.evaluate((i) => { document.querySelector(`#studio-remoti [data-rem-comanda="${i}"]`).click(); }, uno);
  const offerto = await aspetta(unoTel, () => !document.getElementById('fuori').hidden, null, 30000);
  const consiglio = await regia.evaluate(() => { renderStudioRemoti(); return !!document.querySelector('#studio-remoti [data-rem-ponte-si]'); });
  ok('quando il video non trova la strada, il computer lo dice e chiede se e\' fuori casa', consiglio);
  if (offerto) await unoTel.evaluate(() => document.getElementById('fuori').click());
  const toccato = Date.now(), arrivato = offerto && await collegatoAllaRegia(regia, uno);
  ok('toccato «Sono fuori casa» sul telefono, il video arriva passando dal ponte', arrivato, `offerto ${offerto}, ${Date.now() - toccato} ms, ${await regia.evaluate((i) => { const v = STUDIO.rem.regia.remoti.get(i); return `${v?.stato} ${v?.pc?.connectionState} ${v?.pc?.iceConnectionState}`; }, uno)}`);
  if (process.env.TEMPI) console.log(`    video dopo ${Date.now() - toccato} ms`);
  if (!arrivato) { await regia.evaluate(() => studioPonteMetti(true)); await collegatoAllaRegia(regia, uno); }
  const due = await telefono('Telefono in ufficio', () => { window.SENZA_UDP = true; });
  ok('e quello del secondo anche dove l\'UDP e\' chiuso', await collegatoAllaRegia(regia, due));
  const prima = [await fotogrammi(regia, uno), await fotogrammi(regia, due)];
  const scorrono = await aspetta(regia, ([a, x, c, y]) => { const n = (i) => STUDIO.rem.regia.remoti.get(i)?.video?.getVideoPlaybackQuality?.().totalVideoFrames || 0; return n(a) > x + 20 && n(c) > y + 20; }, [uno, prima[0], due, prima[1]], 10000);
  ok('le immagini scorrono, non e\' un fermo', scorrono, prima.join(', '));
  await aspetta(regia, () => [...STUDIO.rem.regia.remoti.values()].every((v) => v.stats.via), null, 8000);
  const righe = [await riga(uno), await riga(due)];
  ok('accanto al segnale si legge «dal ponte»', righe.every((r) => /dal ponte/.test(r)), righe.join(' | '));
  await aspetta(regia, () => STUDIO.rem.ponte === 'ok', null, 12000);
  ok('la regia dice che il ponte c\'e\', che e\' cifrato e quanto consuma', /^ok\|.*cifrato.*GB/.test(await detto()), await detto());
  ok('un estraneo che bussa intanto non ha nessuna risposta, chi e\' entrato si\'', ponte.aperto() && await estraneo('127.0.0.9') === '0/0 chiuso' && await estraneo('127.0.0.1') === '2/1', `${await estraneo('127.0.0.9')}, ${await estraneo('127.0.0.1')}`);
  ok('sul ponte ci sono solo i nostri: un canale, tre dispositivi', ponte.stato().canali === 1, JSON.stringify(ponte.stato()));

  console.log('La scelta e\' dello streamer:');
  ok('la scelta resta nello Studio', await regia.evaluate(() => STUDIO.M.normalizza(JSON.parse(JSON.stringify(STUDIO.doc))).scelte.ponte === true));
  await regia.evaluate((s) => { document.querySelector(s).click(); }, spunta);
  const via = await aspetta(regia, () => [...STUDIO.rem.regia.remoti.values()].every((v) => v.stato !== 'collegato'), null, 5000);
  const tornati = via && await aspetta(regia, () => [...STUDIO.rem.regia.remoti.values()].some((v) => v.stato === 'collegato'), null, 6000);
  ok('tolta la spunta, dal ponte non passa piu\' niente, e la regia dice cosa serve', via && !tornati && /^\|.*Accendilo prima di uscire/.test(await detto()), `usciti ${via}, tornati ${tornati}, ${await detto()}`);
  ok('e la porta torna chiusa a tutti', await (async () => { for (let i = 0; i < 40 && ponte.aperto(); i++) await regia.waitForTimeout(100); return !ponte.aperto() && await estraneo('127.0.0.1') === '0/0 chiuso'; })());
  await regia.evaluate((s) => { document.querySelector(s).click(); }, spunta);
  ok('rimessa la spunta, i telefoni tornano da soli in pochi secondi', await collegatoAllaRegia(regia, uno, 10000) && await collegatoAllaRegia(regia, due, 10000));

  console.log('Se il ponte non risponde:');
  await ponte.chiudi();
  await regia.evaluate(() => { studioPonteProva(true); });
  await aspetta(regia, () => STUDIO.rem.ponte !== 'prova', null, 15000);
  const muto = await detto(), riprova = await regia.locator('#studio-remoti [data-rem-riponte]').count();
  ok('col ponte spento la regia lo dice, e lascia riprovare', /^muto\|.*non risponde/.test(muto) && riprova === 1, muto);
  await regia.evaluate(() => { STUDIO.rem.turn = false; renderStudioRemoti(); });
  ok('senza ponte niente spunta, e resta il consiglio della stessa Wi-Fi', await regia.locator(spunta).count() === 0 && /stessa Wi-Fi/.test(await detto()), await detto());

  ok('nessun errore nelle pagine', !errori.length, errori.slice(0, 3).join(' | '));
} catch (e) {
  ok('il collaudo arriva in fondo', false, e?.message || String(e));
} finally { await banco.chiudi(); }
console.log(rossi() ? `\n${rossi()} promesse non tengono.` : '\nDove le reti non si parlano, si passa dal ponte. ✓');
process.exit(rossi() ? 1 : 0);
