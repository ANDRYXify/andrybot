// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I DATI DI UNO SPETTATORE (features/miei-dati.js, rotte-miei-dati.js).
// Ogni tabella con una colonna «di persona» e' trattata o negata con un motivo;
// la chiave di ogni tabella e' quella che il suo modulo scrive davvero;
// cancellare toglie tutto di una persona e niente di un'altra; e chi e' lo
// dice solo la sessione.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('andrybot-miei-dati-');
const { default: express } = await import('express');
const { default: cookieSession } = await import('cookie-session');
const { db, points, presenti, dcLink } = await import('../../src/db.js');
const M = await import('../../src/features/miei-dati.js');
const { montaMieiDati, MIEI_MS } = await import('../../src/web/rotte-miei-dati.js');
const { personaDi } = await import('../../src/features/walkon.js');
const { nomi } = await import('../../src/features/presenza-porta.js');
test.after(() => casa.pulisci());

const tabelle = () => db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%'").all().map((r) => r.name);
const colonne = (t) => db.pragma(`table_info(${t})`).map((c) => c.name);

test('ogni tabella con una colonna di persona e\' trattata o negata con un motivo, e mai tutte e due', () => {
  for (const t of tabelle()) {
    if (!colonne(t).some((c) => M.COLONNE_PERSONA.includes(c))) continue;
    assert.ok(M.TABELLE[t] || M.NEGATE[t], `«${t}» ha una colonna di persona: va in TABELLE o in NEGATE col suo perche'`);
    assert.ok(!(M.TABELLE[t] && M.NEGATE[t]), `«${t}» non puo' stare in tutti e due`);
  }
  for (const [t, tab] of Object.entries(M.TABELLE)) {
    assert.ok(colonne(t).includes(tab.col), `${t}.${tab.col} esiste`);
    assert.ok(M.CHIAVI[tab.chiave], `${t}: la chiave «${tab.chiave}» e' una di quelle scritte`);
    for (const c of Object.keys(tab.anonimizza || {})) assert.ok(colonne(t).includes(c), `${t}.${c} esiste`);
  }
});

test('le chiavi sono quelle che i moduli scrivono davvero', () => {
  const tw = M.chiDa({ p: 'twitch', id: '1234', login: 'Mario' });
  const kk = M.chiDa({ p: 'kick', id: '987', login: 'mario' });
  assert.deepEqual(M.CHIAVI.persona(tw), [personaDi('twitch', '1234')], 'la persona dei Pew e dei walk-on su Twitch');
  assert.deepEqual(M.CHIAVI.persona(kk), [personaDi('kick', '987')], 'e su Kick');
  assert.deepEqual(M.CHIAVI.presenti(tw), nomi({ piattaforma: 'twitch', id: '1234', user: 'mario' }), 'i nomi dei presenti');
  assert.equal(M.chiDa({ p: 'twitch', id: '1 OR 1', login: 'x' }), null, 'un id strano non diventa una chiave');
});

const MARIO = M.chiDa({ p: 'twitch', id: '1234', login: 'mario' });
const ANNA = M.chiDa({ p: 'twitch', id: '5678', login: 'anna' });
function semina(chi) {
  points.add?.('canale1', chi.login, 50);
  db.prepare('INSERT INTO messages (channel, user, display, text, from_bot, ts) VALUES (?,?,?,?,0,?)').run('canale1', chi.login, chi.login, 'ciao da ' + chi.login, Date.now());
  db.prepare('INSERT INTO user_memories (channel, user, note, ts) VALUES (?,?,?,?)').run('canale1', chi.login, 'gli piace il caffe', Date.now());
  db.prepare("INSERT INTO negozio_acquisti (channel, articolo, nome, tipo, user, display, prezzo, nota, stato, ts) VALUES ('canale1','a','tazza','oggetto',?,?,10,'','attesa',?)").run(chi.login, chi.login, Date.now());
  presenti.segna('canale1', nomi({ piattaforma: chi.p, id: chi.id, user: chi.login }), 'occ1');
  dcLink.metti('canale1', { login: chi.login, userId: chi.id, dcId: 'dc' + chi.id });
}

test('cancellare toglie tutto di una persona, lascia all\'altra il suo, e l\'ordine del negozio resta senza nome', () => {
  semina(MARIO); semina(ANNA);
  const prima = M.riepilogo(MARIO).map((r) => r.tabella);
  for (const t of ['messages', 'user_memories', 'negozio_acquisti', 'presenti', 'discord_link']) assert.ok(prima.includes(t), `si vede ${t}`);
  const annaPrima = JSON.stringify(M.leggi(ANNA));
  const fatto = M.cancella(MARIO);
  assert.ok(fatto.messages >= 1 && fatto.user_memories >= 1);
  assert.deepEqual(M.leggi(MARIO), {}, 'di Mario non resta niente');
  assert.equal(JSON.stringify(M.leggi(ANNA)), annaPrima, 'ad Anna non si e\' tolto niente');
  const ordini = db.prepare("SELECT user, display FROM negozio_acquisti WHERE channel='canale1' AND nome='tazza'").all();
  assert.equal(ordini.length, 2, 'l\'ordine resta allo streamer');
  assert.ok(ordini.some((o) => o.user === '' && o.display === ''), 'senza il nome di Mario');
});

test('chi e\' lo dice solo la sessione, per mezz\'ora; cancellare vuole il nome scritto', async () => {
  semina(ANNA);
  let sessione = null;
  const app = express();
  app.use(express.json());
  app.use(cookieSession({ name: 'p', keys: ['k'] }));
  app.post('/finto/entra', (req, res) => { req.session.mieiDati = sessione; res.json({ ok: true }); });
  montaMieiDati(app, { wrap: (fn) => (req, res, next) => fn(req, res, next).catch(next), paginaMiei: '/dev/null' });
  const srv = app.listen(0);
  const base = `http://127.0.0.1:${srv.address().port}`;
  const biscotti = (r) => (r.headers.getSetCookie?.() || []).map((c) => c.split(';')[0]).join('; ');
  try {
    assert.deepEqual(await (await fetch(base + '/api/miei-dati')).json(), { chi: null });
    assert.equal((await fetch(base + '/api/miei-dati/scarica')).status, 401);
    assert.equal((await fetch(base + '/api/miei-dati/cancella', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ conferma: 'anna', login: 'anna' }) })).status, 401, 'un nome nel corpo non e\' una sessione');
    sessione = { p: 'twitch', id: '5678', login: 'anna', ts: Date.now() - MIEI_MS - 1 };
    let cookie = biscotti(await fetch(base + '/finto/entra', { method: 'POST' }));
    assert.deepEqual(await (await fetch(base + '/api/miei-dati', { headers: { cookie } })).json(), { chi: null }, 'scaduta dopo mezz\'ora');
    sessione = { p: 'twitch', id: '5678', login: 'anna', ts: Date.now() };
    cookie = biscotti(await fetch(base + '/finto/entra', { method: 'POST' }));
    const d = await (await fetch(base + '/api/miei-dati', { headers: { cookie } })).json();
    assert.equal(d.chi.login, 'anna');
    assert.ok(d.riepilogo.some((r) => r.tabella === 'messages'));
    const file = await (await fetch(base + '/api/miei-dati/scarica', { headers: { cookie } })).json();
    assert.ok(file.dati.messages.every((m) => m.user === 'anna'), 'nel file solo i suoi messaggi');
    const post = (corpo) => fetch(base + '/api/miei-dati/cancella', { method: 'POST', headers: { 'content-type': 'application/json', cookie }, body: JSON.stringify(corpo) });
    assert.equal((await post({ conferma: 'mario' })).status, 400, 'il nome scritto deve essere il suo');
    assert.equal((await post({ conferma: ' Anna ' })).status, 200);
    assert.deepEqual(M.leggi(ANNA), {});
  } finally { srv.close(); }
});

test('anche negli stati vivi: i comandi scritti per conto e le canzoni chieste', async () => {
  const perConto = await import('../../src/features/per-conto.js');
  const { statoVivo } = await import('../../src/db.js');
  perConto.registra('canale2', { chi: 'mario', comando: '!sr x' });
  perConto.registra('canale2', { chi: 'anna', comando: '!sr y' });
  statoVivo.scrivi('canale2', 'sr-richieste', { voci: [{ uri: 'u1', user: 'mario', ts: Date.now() }, { uri: 'u2', user: 'anna', ts: Date.now() }] });
  const MARIO2 = M.chiDa({ p: 'twitch', id: '1234', login: 'mario' });
  const l = M.leggi(MARIO2);
  assert.equal(l['stato:per-conto'].length, 1);
  assert.equal(l['stato:sr-richieste'][0].uri, 'u1');
  M.cancella(MARIO2);
  assert.deepEqual(perConto.elenco('canale2').map((v) => v.chi), ['anna'], 'resta solo Anna');
  assert.deepEqual(statoVivo.leggi('canale2', 'sr-richieste').voci.map((v) => v.user), ['anna']);
});
