// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// MODERARE DALLA CHAT DELLO STUDIO (docs/DIRETTA.md, «Moderare dalla chat»): cosa
// si offre su ogni riga, quanto dura una pausa, e cosa arriva alle piattaforme.
import test from 'node:test';
import assert from 'node:assert/strict';
import { durata, secondiDa, vociRiga, PAUSE } from '../../src/web/public/js/studio-modera.js';
import { montaModera, codiceDi } from '../../src/web/rotte-modera.js';

const IT = (it) => it, EN = (it, en) => en, ES = (it, en, es) => es;

test('una durata si dice come la direbbe una persona, e si rilegge uguale', () => {
  assert.deepEqual([1, 45, 60, 90, 600, 3600, 5400, 86400, 259200, 604800, 1209600].map((s) => durata(IT, s)), ['1 secondo', '45 secondi', '1 minuto', '90 secondi', '10 minuti', '1 ora', '90 minuti', '1 giorno', '3 giorni', '1 settimana', '2 settimane']);
  assert.equal(durata(EN, 3600), '1 hour'); assert.equal(durata(ES, 1209600), '2 semanas');
  for (const L of [IT, EN, ES]) for (const s of [1, 30, 60, 600, 3600, 7200, 86400, 259200, 604800, 1209600]) assert.equal(secondiDa(durata(L, s)), s, durata(L, s));
});

test('la durata si scrive come viene, e quello che non è una durata non passa', () => {
  assert.deepEqual(['15', '15m', '15 min', '90s', '1,5 h', '2h', '3g', '3 d', ' 1 ORA '].map(secondiDa), [900, 900, 900, 90, 5400, 7200, 259200, 259200, 3600]);
  for (const no of ['', 'una', '10 x', '-5 m', '0', null, undefined, '5 m e basta']) assert.equal(secondiDa(no), 0, String(no));
});

test('su ogni riga si offre quello che si può fare davvero', () => {
  const voci = (riga, extra = {}) => vociRiga({ L: IT, riga: { da: 'twitch', mid: 'm1', chi: 'anna', uid: '7', ...riga }, nome: 'Anna', puo: true, mia: false, pausa: 0, ...extra }).map((v) => v.testo || v);
  assert.deepEqual(voci({}), ['Togli il messaggio', 'Pausa di 1 minuto', 'Pausa di 10 minuti', 'Pausa di 1 ora', 'Pausa di…', '-', 'Banna Anna…', '-', 'Copia il messaggio']);
  assert.ok(voci({}, { pausa: 172800 }).includes('Pausa di 2 giorni'), 'la durata scritta l’ultima volta resta a portata'); assert.equal(voci({}, { pausa: PAUSE[1] }).filter((x) => /10 minuti/.test(x)).length, 1);
  assert.deepEqual(voci({ tolto: 'cancellato' }).slice(0, 2), ['Pausa di 1 minuto', 'Pausa di 10 minuti']);
  assert.deepEqual(voci({ tolto: 'timeout' }), ['Togli la pausa', '-', 'Banna Anna…', '-', 'Copia il messaggio']);
  assert.deepEqual(voci({ tolto: 'ban' }), ['Riammetti in chat', '-', 'Copia il messaggio']);
  for (const chi of [{ puo: false }, { mia: true }]) assert.deepEqual(voci({}, chi), ['Copia il messaggio']);
  assert.deepEqual(voci({ uid: '' }), ['Togli il messaggio', '-', 'Copia il messaggio']); assert.equal(voci({ mid: '' })[0], 'Pausa di 1 minuto');
});

function banco({ esito = { ok: true }, puo = true } = {}) {
  let rotta; const visto = { mod: [], registro: [], detto: [] };
  const mod = (dove) => Object.fromEntries(['deleteMessage', 'timeoutUser', 'unbanUser'].map((k) => [k, async (...a) => { visto.mod.push([dove, k, ...a]); if (esito === 'salta') throw new Error('rete'); return esito; }]));
  montaModera({ post: (via, guardia, f) => { assert.equal(guardia, 'proprietario'); rotta = f; } }, {
    requireOwner: 'proprietario', wrap: (f) => f, currentUser: () => ({ login: 'Canale' }), registra: (l, r) => visto.registro.push([l, r]), dillo: (l, n) => visto.detto.push([l, n]),
    piattaforme: { twitch: { puo: () => puo, mod: mod('twitch') }, kick: { puo: () => puo, mod: mod('kick') } },
  });
  return { visto, chiedi: async (body) => { const r = { stato: 200 }; await rotta({ body }, { status(s) { r.stato = s; return this; }, json(x) { Object.assign(r, x); } }); return r; } };
}
const RIGA = { piattaforma: 'twitch', mid: 'abcd-1234-ef', uid: '77', chi: 'Spammone' };

test('ogni gesto arriva alla piattaforma della riga, agli schermi e al registro', async () => {
  const b = banco();
  assert.deepEqual(await b.chiedi({ ...RIGA, cosa: 'cancella' }), { stato: 200, ok: true });
  assert.deepEqual(await b.chiedi({ ...RIGA, cosa: 'pausa', secondi: 90 }), { stato: 200, ok: true, secondi: 90 });
  assert.equal((await b.chiedi({ ...RIGA, piattaforma: 'kick', cosa: 'pausa', secondi: 90 })).secondi, 120, 'Kick conta in minuti: mai più corta di quella chiesta');
  await b.chiedi({ ...RIGA, cosa: 'ban', motivo: '  pubblicità ' }); await b.chiedi({ ...RIGA, cosa: 'riammetti' });
  assert.deepEqual(b.visto.mod, [['twitch', 'deleteMessage', 'canale', 'abcd-1234-ef'], ['twitch', 'timeoutUser', 'canale', '77', 90, ''], ['kick', 'timeoutUser', 'canale', '77', 120, ''], ['twitch', 'timeoutUser', 'canale', '77', 0, 'pubblicità'], ['twitch', 'unbanUser', 'canale', '77']]);
  assert.deepEqual(b.visto.detto.map(([, n]) => [n.piattaforma, n.tipo, n.durata]), [['twitch', 'cancellato', 0], ['twitch', 'timeout', 90], ['kick', 'timeout', 120], ['twitch', 'ban', 0]], 'riammettere non toglie niente');
  assert.deepEqual(b.visto.registro.map(([l, r]) => [l, r.azione, r.esito, r.login, r.fuoriAttacco]), ['cancella', 'timeout', 'timeout', 'ban', 'sbanna'].map((a) => ['canale', a, 'fatto', 'spammone', true]));
});

test('una pausa resta nelle misure della piattaforma', async () => {
  const b = banco(); const s = async (piattaforma, secondi) => (await b.chiedi({ ...RIGA, piattaforma, cosa: 'pausa', secondi })).secondi;
  assert.deepEqual([await s('twitch', 9e9), await s('kick', 9e9), await s('twitch', -5), await s('twitch', 'x'), await s('kick', 1)], [1209600, 604800, 1, 600, 60]);
});

test('quello che non va non tocca nessuno, e dice perché', async () => {
  const b = banco();
  for (const no of [{ ...RIGA, cosa: 'cancella', mid: '' }, { ...RIGA, cosa: 'ban', uid: '1 or 1' }, { ...RIGA, cosa: 'blocca' }, { ...RIGA, cosa: 'constructor' }, {}, { ...RIGA, cosa: 'ban', piattaforma: 'youtube' }, { ...RIGA, cosa: 'ban', piattaforma: '__proto__' }]) assert.equal((await b.chiedi(no)).stato, 400, JSON.stringify(no));
  const chiuso = banco({ puo: false }); assert.deepEqual(await chiuso.chiedi({ ...RIGA, cosa: 'ban' }).then((r) => [r.stato, r.codice]), [403, 'permessi']);
  assert.equal(b.visto.mod.length + chiuso.visto.mod.length + b.visto.registro.length, 0);
  for (const [esito, codice] of [[{ ok: false, motivo: 'permesso mancante (ri-concedi i permessi)' }, 'permessi'], [{ ok: false, motivo: 'non posso (forse è mod/VIP o sei tu)' }, 'intoccabile'], [{ ok: false, motivo: 'non si può cancellare (è di un moderatore o dello streamer, o è troppo vecchio)' }, 'intoccabile'], [{ ok: false, motivo: 'troppe richieste' }, 'troppe'], [{ ok: false, motivo: 'errore Kick' }, 'errore'], [null, 'errore'], ['salta', 'errore']]) {
    const x = banco({ esito }), r = await x.chiedi({ ...RIGA, cosa: 'ban' }); assert.deepEqual([r.ok, r.codice], [false, codice]); assert.deepEqual([x.visto.detto.length, x.visto.registro[0][1].esito], [0, 'fallito']);
  }
  assert.equal(codiceDi(), 'errore');
});
