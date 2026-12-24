// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA BETA DELL'APP PER IL COMPUTER (docs/DIRETTA.md): si entra dal modulo, si
// abbina col browser (PKCE), le chiavi escono solo col gettone di un computer
// abbinato, e dopo ogni diretta vera si chiede com'e' andata.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-app-');
const { default: express } = await import('express');
const { streamers } = await import('../../src/db.js');
const { esporta } = await import('../../src/features/esporta.js');
const { cancella } = await import('../../src/features/cancella.js');
const { azzeraTetti } = await import('../../src/features/ingresso.js');
const B = await import('../../src/features/app-studio.js');
const { montaApp } = await import('../../src/web/rotte-app.js');

let entrato = { login: 'canale' }, aperta = true, adesso = Date.UTC(2027, 0, 5, 20), chieste = [], entrati = [], scarichi = {}, abilitati = new Set(['canale', 'altro']);
const avvisi = [];
const app = express();
app.use(express.json());
const proprietario = (req, res, next) => (entrato && entrato.role !== 'moderatore' ? next() : res.status(entrato ? 403 : 401).json({ errore: 'no' }));
montaApp(app, {
  wrap: (fn) => (req, res, next) => fn(req, res, next).catch(next), requireOwner: proprietario,
  requireAdmin: (req, res, next) => (req.get('x-admin') === 'si' ? next() : res.status(403).json({ errore: 'admin' })),
  currentUser: () => entrato, aperta: () => aperta, abilitato: (l) => abilitati.has(l), paginaCollega: '/dev/null', scarichi: () => scarichi,
  destinazioniPer: async (login, scelte, f) => { chieste.push({ login, scelte, f }); return { destinazioni: [{ id: 'twitch', nome: 'Twitch', url: 'rtmp://x/' + login }], chiuse: [] }; },
  entra: (req, login) => { entrati.push(login); return true; }, avvisaAdmin: async (m) => { avvisi.push(m); }, ora: () => adesso,
});
const server = app.listen(0);
const base = `http://127.0.0.1:${server.address().port}`;
test.after(() => { server.close(); casa.pulisci(); });

const chiama = async (via, corpo, testa = {}) => {
  const r = await fetch(base + via, { redirect: 'manual', method: corpo === undefined ? 'GET' : 'POST', headers: { ...(corpo === undefined ? {} : { 'content-type': 'application/json' }), ...testa }, body: corpo === undefined ? undefined : JSON.stringify(corpo) });
  return { stato: r.status, dove: r.headers.get('location'), ...(await r.json().catch(() => ({}))) };
};
const col = (g) => ({ authorization: 'Bearer ' + g });
const MODULO = { sistemi: ['windows', 'amiga'], scheda: 'nvidia', linea: '10-20', oraCon: 'obs', note: ' gioco\ncon la webcam ', impegno: true };
const coppia = () => { const v = crypto.randomBytes(32).toString('base64url'); return { v, sfida: crypto.createHash('sha256').update(v).digest('base64url') }; };
async function abbina(nome = 'PC di prova') {
  const { v, sfida } = coppia();
  const { codice } = await chiama('/api/app/autorizza', { sfida, nome, sistema: 'windows' });
  return chiama('/api/app/scambia', { codice, verificatore: v });
}

test('il modulo: un computer e il si a raccontare servono, il resto si ripulisce', async () => {
  assert.equal((await chiama('/api/app/iscrizione', { ...MODULO, sistemi: [] })).codice, 'sistemi');
  assert.equal((await chiama('/api/app/iscrizione', { ...MODULO, impegno: undefined })).codice, 'impegno');
  assert.equal((await chiama('/api/app/autorizza', { sfida: coppia().sfida })).codice, 'iscrizione', 'senza modulo non si abbina');
  const r = await chiama('/api/app/iscrizione', MODULO);
  assert.deepEqual(r.iscritto, { quando: adesso, sistemi: ['windows'], scheda: 'nvidia', linea: '10-20', oraCon: 'obs', note: 'gioco con la webcam' });
  assert.equal(avvisi.length, 1);
  adesso += 1000;
  assert.equal((await chiama('/api/app/iscrizione', { ...MODULO, scheda: 'boh' })).iscritto.quando, adesso - 1000, 'cambiare le risposte non è iscriversi di nuovo');
  assert.equal(avvisi.length, 1);
});

test('lo scarico: solo per chi è iscritto, e solo quello che c’è', async () => {
  assert.equal((await chiama('/app/scarica/windows')).dove, '/#studio');
  scarichi = { windows: 'https://esempio.test/app.exe', macos: '' };
  assert.equal((await chiama('/app/scarica/windows')).dove, 'https://esempio.test/app.exe');
  assert.equal((await chiama('/app/scarica/constructor')).dove, '/#studio');
  assert.deepEqual((await chiama('/api/app')).scarichi, ['windows']);
  entrato = { login: 'altro' };
  assert.equal((await chiama('/app/scarica/windows')).dove, '/#studio');
  entrato = { login: 'canale' };
});

test('l’abbinamento: il codice da solo non basta, vale una volta e un minuto', async () => {
  azzeraTetti();
  const { v, sfida } = coppia();
  const chiedi = async () => (await chiama('/api/app/autorizza', { sfida, nome: 'PC', sistema: 'windows' })).codice;
  let codice = await chiedi();
  assert.equal((await chiama('/api/app/scambia', { codice, verificatore: 'x' })).stato, 403);
  assert.equal((await chiama('/api/app/scambia', { codice, verificatore: v })).stato, 403, 'bruciato anche se il primo ha sbagliato');
  codice = await chiedi();
  adesso += B.CODICE_MS + 1;
  assert.equal((await chiama('/api/app/scambia', { codice, verificatore: v })).stato, 403, 'scaduto');
  codice = await chiedi();
  const r = await chiama('/api/app/scambia', { codice, verificatore: v });
  assert.equal(r.canale, 'canale');
  assert.ok(!JSON.stringify(B.leggi('canale')).includes(r.gettone.split('.')[2]), 'del gettone resta l’impronta');
  assert.equal((await chiama('/api/app/autorizza', { sfida: 'corta' })).codice, 'richiesta');
  entrato = { login: 'canale', role: 'moderatore' };
  assert.equal((await chiama('/api/app/autorizza', { sfida })).stato, 403);
  assert.deepEqual([(await chiama('/api/app/collega')).canale, (await chiama('/api/app/collega')).delegato], ['', true]);
  entrato = { login: 'canale' };
});

test('le chiavi: solo col gettone vivo, solo del canale abbinato', async () => {
  azzeraTetti();
  const { gettone } = await abbina();
  entrato = null;
  chieste = [];
  const r = await chiama('/api/app/chiavi', { destinazioni: ['twitch'], formato: 'o', login: 'altro' }, col(gettone));
  assert.equal(r.destinazioni[0].url, 'rtmp://x/canale');
  assert.deepEqual(chieste, [{ login: 'canale', scelte: ['twitch'], f: 'o' }]);
  const [l, id, segreto] = gettone.split('.');
  for (const g of ['', 'a.b.c', `${l}.${id}.${segreto}x`, `${Buffer.from('altro').toString('base64url')}.${id}.${segreto}`]) assert.equal((await chiama('/api/app/chiavi', {}, col(g))).stato, 401, g);
  assert.equal((await chiama('/api/app/chiavi', {})).stato, 401);
  assert.equal((await chiama('/app/entra', undefined, col(gettone))).dove, '/?finestra=studio#studio');
  assert.deepEqual(entrati, ['canale']);
  abilitati.delete('canale');
  assert.equal((await chiama('/api/app/chiavi', {}, col(gettone))).stato, 401, 'conto sospeso');
  abilitati.add('canale');
  aperta = false;
  assert.equal((await chiama('/api/app/chiavi', {}, col(gettone))).stato, 401, 'beta chiusa');
  aperta = true;
  entrato = { login: 'canale' };
  await chiama(`/api/app/dispositivi/${id}/togli`, {});
  assert.equal((await chiama('/api/app/chiavi', {}, col(gettone))).stato, 401, 'scollegato');
  const altro = await abbina('due');
  await chiama('/api/app/esci', {});
  assert.equal((await chiama('/api/app/chiavi', {}, col(altro.gettone))).stato, 401, 'uscito dalla beta');
  await chiama('/api/app/iscrizione', MODULO);
  assert.equal((await chiama('/api/app/chiavi', {}, col(altro.gettone))).stato, 401, 'rientrare non riaccende i computer di prima');
});

test('com’è andata: si chiede dopo una diretta vera, una volta, anche se l’app è sparita', async () => {
  azzeraTetti();
  const { gettone } = await abbina();
  const g = col(gettone), id = (n) => String(n).padStart(16, '0'), di = (corpo) => chiama('/api/app/diretta', corpo, g);
  assert.equal((await di({ id: id(1), fase: 'fine' })).stato, 400, 'una fine senza inizio');
  await di({ id: id(1), fase: 'inizio' }); adesso += 20_000; await di({ id: id(1), fase: 'fine' });
  assert.equal((await chiama('/api/app')).daRaccontare, null, 'venti secondi sono una prova');
  await di({ id: id(2), fase: 'inizio', tecnica: { versione: '0.1.0', gpu: 'x'.repeat(200), saltati: -4, tardi: 120, overlay: 2, parte: 1, foto: 'boh', kbps: '6000', chiave: 'live_123', destinazioni: ['twitch', 'Il mio server'], cause: { linea: 2, boh: 9 } }, fatti: [{ s: 12, che: 'caduta', dove: 'Il mio server', perche: 'rete', url: 'rtmp://segreto' }, { che: 'boh' }, { s: 40, che: 'riserva', perche: 'Testo Libero 1.2.3.4', v: 2300 }] });
  adesso += 30 * 60_000; await di({ id: id(2), fase: 'battito' });
  assert.equal((await chiama('/api/app')).daRaccontare, null, 'è ancora in onda');
  adesso += B.MUTA_MS + 1;
  const m = (await chiama('/api/app')).daRaccontare;
  assert.deepEqual([m.id, m.durata, m.interrotta], [id(2), 30 * 60_000, true]);
  assert.equal((await chiama('/api/app/esito', { id: id(2), voto: 'boh' })).codice, 'voto');
  assert.equal((await chiama('/api/app/esito', { id: id(9), voto: 'bene' })).stato, 404);
  avvisi.length = 0;
  assert.equal((await chiama('/api/app/esito', { id: id(2), voto: 'male', cose: ['audio', 'boh'], note: 'gracchiava' })).daRaccontare, null);
  assert.match(avvisi[0].testo, /audio.*gracchiava/s);
  assert.equal((await chiama('/api/admin/app-studio')).stato, 403);
  const adm = await chiama('/api/admin/app-studio', undefined, { 'x-admin': 'si' });
  assert.deepEqual(adm.conti, { iscritti: 1, dirette: 1, senza: 0, bene: 0, cosi: 0, male: 1 });
  const t = adm.canali[0].dirette[0].tecnica;
  assert.deepEqual(adm.canali[0].dirette[0].fatti, [{ s: 12, che: 'caduta', dove: 'altra', perche: 'rete' }, { s: 40, che: 'riserva', v: 2300 }], 'solo codici');
  assert.deepEqual(t.destinazioni, ['twitch', 'altra']);
  assert.deepEqual([t.gpu.length, t.saltati, t.kbps, t.chiave, t.cause], [80, 0, 6000, undefined, { linea: 2 }]);
  assert.deepEqual([t.tardi, t.overlay, t.parte, t.foto], [120, 2, 1, 0], 'gli scatti e il peso dell\'overlay arrivano, coi numeri giusti o niente');
  assert.ok(!JSON.stringify(adm).includes('impronta'));
});

test('dal browser il diario c’è per tutti, e una diretta mai partita resta scritta', async () => {
  entrato = { login: 'altro' };
  assert.equal((await chiama('/api/app/diario', { id: 'a'.repeat(16), fase: 'inizio' })).stato, 200);
  await chiama('/api/app/diario', { id: 'a'.repeat(16), fase: 'fine', motivo: 'non-partita ffmpeg' });
  assert.equal((await chiama('/api/app')).daRaccontare, null);
  const c = B.riassunto(adesso).canali.find((x) => x.canale === 'altro');
  assert.deepEqual([c.iscritto, c.dirette[0].motivo, c.dirette[0].app], [null, 'non-partita ffmpeg', false]);
  B.pulisci(adesso + B.TENUTA_MS + 1);
  assert.equal(B.leggi('altro', adesso).dirette.length, 0, 'cancellato davvero, non solo nascosto');
  entrato = { login: 'canale' };
  await chiama('/api/app/iscrizione', MODULO);
});

test('esce nello scarico dei dati, e se ne va col canale', () => {
  streamers.upsertApproved('canale', 'Canale');
  assert.match(JSON.stringify(esporta('canale')), /gioco con la webcam/);
  cancella('canale', { conferma: 'canale' });
  assert.equal(B.leggi('canale').iscritto, null);
});
