// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL TUNNEL FRA TELEFONO E COMPUTER (docs/DIRETTA.md, «Un tunnel che sappiamo solo noi due»).
//
// Il video e' cifrato da sempre, ma i due si scambiano i certificati attraverso il
// nostro server: chi stesse li' in mezzo potrebbe darne uno suo a tutti e due. Qui il
// server ci prova davvero, nelle due direzioni, e deve restare a mani vuote. La passkey
// e' l'unica cosa finta: Chromium non sa averne una sincronizzata fra due macchine.
//
// Uso: node scripts/verifica-studio-tunnel.mjs [--selftest | --rompi=N]
import './_dati-usa-e-getta.mjs';
import { aspetta, bancoDispositivi, collegatoAllaRegia } from './_dispositivi.mjs';
import { autoprova, promesse } from './_studio.mjs';

const T = '/js/tunnel.js', REMOTI = '/js/studio-remoti.js', CAMERA = '/js/studio-camera-remota.js';
const rotti = autoprova([
  [CAMERA, "if (esito === 'no') {", 'if (false) {', 'il telefono si fida di chiunque risponda', /✗ una risposta cambiata per strada/],
  [REMOTI, "if (g.esito === 'no' || ", 'if (', 'la regia accetta un\'offerta cambiata', /✗ un'offerta cambiata per strada/, 2],
  [T, "if (!t?.f) return { esito: nota ? 'no' : 'senza' };", "if (!t?.f) return { esito: 'senza' };", 'basta togliere la firma per passare', /✗ e nemmeno togliendole la firma/, 3],
  [T, '[s, offerta, sdp]) }),', "[s, '', sdp]) }),", 'la risposta non e\' legata alla sua offerta', /✗ il telefono che ha inquadrato il QR/, 4],
  ['/app.js', '#k=${k}`', '?k=${k}`', 'il segreto del QR passa dal server', /✗ il segreto del QR/, 5],
  [REMOTI, "(g.esito !== 'si' && soloSicuri())", 'false', '«solo confermati» non ferma nessuno', /✗ con «Solo dispositivi confermati»/, 6],
  ['/cam.js', '    if (canale) { S.nuovo =', '    if (false) { S.nuovo =', 'il QR di conferma non conferma', /✗ inquadrato il QR di conferma/, 7],
  ['/app.js', '  await R.tunnel.impara(p.id, p.segreto);\n', '', 'la passkey sul computer non serve a niente', /✗ una passkey sul computer/, 8],
  ['/cam.js', 'S.tunnel.lasciaStare(); S.camera.riparti(); };', '};', 'davanti a un computer nuovo il telefono resta al palo', /✗ e «Manda lo stesso»/, 9],
]);
const banco = await bancoDispositivi({
  rotti,
  prima: () => {
    const lettere = (b) => btoa(String.fromCharCode(...new Uint8Array(b)));
    window.PublicKeyCredential ||= class {};
    if (navigator.credentials) navigator.credentials.get = async ({ publicKey: k }) => {
      const id = new TextEncoder().encode('passkey');
      if (k.allowCredentials.length && !k.allowCredentials.some((x) => lettere(x.id) === lettere(id))) throw new DOMException('', 'NotAllowedError');
      const mia = await crypto.subtle.importKey('raw', new Uint8Array(32).fill(7), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
      const first = await crypto.subtle.sign('HMAC', mia, k.extensions.prf.eval.first), niente = new ArrayBuffer(4);
      return { rawId: id.buffer, getClientExtensionResults: () => ({ prf: { results: { first } } }), response: { authenticatorData: niente, clientDataJSON: niente, signature: niente } };
    };
  },
});
if (!banco) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, errori, inMezzo, contesto, pagina, apriRegia } = banco, { ok, rossi } = promesse();

const visto = [];
const guarda = (req) => visto.push(`${req.originalUrl || req.url} ${JSON.stringify(req.body || {})} ${req.headers.referer || ''}`);
inMezzo.tocca = guarda;
const cambia = (via, f) => { inMezzo.tocca = (req) => { guarda(req); if (req.path === via && req.body?.dati?.sdp) f(req.body.dati); }; };
const altroCertificato = (d) => { d.sdp = d.sdp.replace(/(a=fingerprint:sha-256 )(..)/g, (_, a, b) => a + (b === 'AA' ? 'BB' : 'AA')); };

try {
  const regia = await apriRegia(await contesto({ sessione: true, w: 1280, h: 900 }));
  const fiducia = (id) => regia.evaluate((i) => STUDIO.rem.regia.remoti.get(i)?.fiducia, id);
  const riga = (id) => regia.evaluate((i) => { renderStudioRemoti(); return document.querySelector(`#studio-remoti [data-rem-togli="${i}"]`)?.closest('.studio-remoto')?.textContent.replace(/\s+/g, ' ') || ''; }, id);
  const rifai = (id) => regia.evaluate((i) => STUDIO.rem.regia.ricomincia((v) => v.id === i), id);
  const reteTel = (t) => t.evaluate(() => document.getElementById('rete').textContent);
  async function entra(nome, conQr) {
    await regia.evaluate(async () => { await studioRemotiInvito(await (await fetch('/api/studio/dispositivi/invito', { method: 'POST' })).json()); });
    const i = await regia.evaluate(() => STUDIO.rem.invito);
    const t = await pagina(await contesto({ telefono: true }), nome);
    await t.goto(conQr ? i.url.replace('#', '?lang=it#') : `${base}/cam?lang=it`, { waitUntil: 'domcontentloaded' });
    await t.fill('#nome', nome);
    if (!conQr) await t.fill('#codice', i.codice);
    await t.click('#collega');
    await aspetta(regia, (n) => STUDIO.rem.elenco.some((x) => x.nome === n), nome, 15000);
    return { t, id: await regia.evaluate((n) => STUDIO.rem.elenco.find((x) => x.nome === n)?.id, nome), url: i.url };
  }

  console.log('Dal QR:');
  const uno = await entra('Col QR', true);
  const su = await collegatoAllaRegia(regia, uno.id, 12000);
  ok('il telefono che ha inquadrato il QR si collega, ed e\' confermato dai due lati', su && await fiducia(uno.id) === 'si' && /Confermato/.test(await riga(uno.id)) && await uno.t.evaluate(() => { document.querySelector('[data-cam="altro"]').click(); const x = document.getElementById('foglio').textContent; document.querySelector('[data-cam="chiudi-foglio"]').click(); return /Confermato/.test(x); }), `${su}, ${await fiducia(uno.id)}`);
  const k = uno.url.split('k=')[1];
  ok('il segreto del QR non e\' mai arrivato al server', k?.length === 43 && !visto.some((x) => x.includes(k)));

  console.log('Il server si mette in mezzo:');
  cambia('/api/studio/regia/segnale', altroCertificato);
  await rifai(uno.id);
  const fermo = await aspetta(uno.t, () => /non confermato/.test(document.getElementById('rete').textContent) && !document.getElementById('accendi').hidden, null, 9000);
  ok('una risposta cambiata per strada: il telefono non manda niente, e lo dice', fermo && !await collegatoAllaRegia(regia, uno.id, 1500), await reteTel(uno.t));
  cambia('/api/cam/segnale', altroCertificato);
  await rifai(uno.id);
  ok('un\'offerta cambiata per strada: la regia la rifiuta', await aspetta(regia, (i) => { const v = STUDIO.rem.regia.remoti.get(i); return v.fiducia === 'no' && v.stato === 'fermato' && !v.pc; }, uno.id, 9000), await fiducia(uno.id));
  cambia('/api/cam/segnale', (d) => { altroCertificato(d); delete d.t; });
  await regia.evaluate((i) => { STUDIO.rem.regia.remoti.get(i).fiducia = ''; }, uno.id);
  await rifai(uno.id);
  ok('e nemmeno togliendole la firma', await aspetta(regia, (i) => { const v = STUDIO.rem.regia.remoti.get(i); return v.fiducia === 'no' && !v.pc; }, uno.id, 9000), await fiducia(uno.id));
  inMezzo.tocca = guarda;
  await rifai(uno.id);
  ok('tolto di mezzo l\'intruso, il telefono torna da solo', await collegatoAllaRegia(regia, uno.id, 12000));

  console.log('Dal codice scritto a mano:');
  const due = await entra('Col codice', false);
  ok('entra, ma si legge che non e\' confermato', await collegatoAllaRegia(regia, due.id, 12000) && await fiducia(due.id) === 'senza' && /non confermato/.test(await riga(due.id)), await riga(due.id));
  await regia.evaluate(() => document.querySelector('#studio-remoti input[data-rem-sicuri]').click());
  ok('con «Solo dispositivi confermati» resta fermo, e l\'altro no', await aspetta(regia, ([a, c]) => { const R = STUDIO.rem.regia.remoti; return R.get(a).stato === 'fermato' && R.get(c).stato === 'collegato'; }, [due.id, uno.id], 9000) && await aspetta(due.t, () => /Da confermare/.test(document.getElementById('rete').textContent), null, 4000), await reteTel(due.t));
  const url = await regia.evaluate(async (i) => { document.querySelector(`[data-rem-conferma="${i}"]`).click(); await new Promise((r) => setTimeout(r, 400)); return document.querySelector('.sr-fiducia .studio-remoti-qr svg') ? STUDIO.rem.conferma?.url : ''; }, due.id);
  if (url) { await due.t.goto('about:blank'); await due.t.goto(url, { waitUntil: 'domcontentloaded' }); }
  ok('inquadrato il QR di conferma, passa: ed e\' lo stesso telefono di prima', await collegatoAllaRegia(regia, due.id, 12000) && await fiducia(due.id) === 'si' && await regia.evaluate(() => STUDIO.rem.elenco.length === 2 && !STUDIO.rem.conferma), await fiducia(due.id));
  await regia.evaluate(() => document.querySelector('#studio-remoti input[data-rem-sicuri]').click());

  console.log('Con la passkey, senza QR ne\' codice:');
  const mio = async (nome) => {
    const t = await pagina(await contesto({ telefono: true }), nome);
    await t.goto(`${base}/cam?io=1&lang=it`, { waitUntil: 'domcontentloaded' });
    await t.click('#b-passkey', { timeout: 6000 });
    await aspetta(regia, (n) => STUDIO.rem.regia.remoti.size >= n, nome === 'Il mio' ? 3 : 4, 12000);
    return { t, id: await regia.evaluate(() => [...STUDIO.rem.regia.remoti.keys()].at(-1)) };
  };
  const tre = await mio('Il mio');
  const chiede = await aspetta(tre.t, () => /non confermato/.test(document.getElementById('rete').textContent), null, 9000);
  await regia.evaluate((i) => { renderStudioRemoti(); document.querySelector(`[data-rem-passkey="${i}"]`)?.click(); }, tre.id);
  ok('una passkey sul computer, una sul telefono, e i due si riconoscono', chiede && await collegatoAllaRegia(regia, tre.id, 12000) && await fiducia(tre.id) === 'si', `${chiede}, ${await fiducia(tre.id)}`);
  const quattro = await mio('Il tablet');
  ok('il prossimo dispositivo con quella passkey entra gia\' confermato', await collegatoAllaRegia(regia, quattro.id, 12000) && await fiducia(quattro.id) === 'si', await fiducia(quattro.id));

  console.log('Un computer nuovo:');
  await regia.context().close();
  const nuova = await apriRegia(await contesto({ sessione: true, w: 1280, h: 900 }));
  const dubbio = await aspetta(uno.t, () => /non confermato/.test(document.getElementById('rete').textContent), null, 15000);
  ok('il telefono non lo conosce, e aspetta che si decida', dubbio, await reteTel(uno.t));
  await uno.t.click('#accendi').catch(() => {});
  ok('e «Manda lo stesso» lo manda, per quella volta', await collegatoAllaRegia(nuova, uno.id, 12000));

  ok('nessun errore nelle pagine', !errori.length, errori.slice(0, 3).join(' | '));
} catch (e) {
  ok('il collaudo arriva in fondo', false, e?.message || String(e));
} finally { await banco.chiudi(); }
console.log(rossi() ? `\n${rossi()} promesse non tengono.` : '\nIn mezzo non ci sta nessuno, nemmeno noi. ✓');
process.exit(rossi() ? 1 : 0);
