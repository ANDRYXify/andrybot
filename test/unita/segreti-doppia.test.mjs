// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// La BUSTA DOPPIA (formato v3, docs/SEGRETI.md): con SEGRETI_RADICE ogni valore
// passa da AES-256-GCM e poi da ChaCha20-Poly1305, con una coppia di chiavi da
// 512 bit chiusa con una maestra da 512 bit. Quello che c'era prima si legge
// ancora, e senza radice si resta al v2 senza rompere niente.
import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { mkdtempSync, writeFileSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { cartellaUsaEGetta } from '../aiuto.mjs';

const casa = cartellaUsaEGetta('segreti-doppia-');
test.after(() => casa.pulisci());

delete process.env.SEGRETI_RADICE;
const v2 = await import('../../src/segreti.js?v2');
process.env.SEGRETI_RADICE = '0123456789abcdef'.repeat(4);
const corta = await import('../../src/segreti.js?corta');
process.env.SEGRETI_RADICE = crypto.randomBytes(64).toString('hex');
const v3 = await import('../../src/segreti.js?v3');
process.env.SEGRETI_RADICE = crypto.randomBytes(64).toString('base64url');
const altra = await import('../../src/segreti.js?altra');
delete process.env.SEGRETI_RADICE;
const { creaArchivio } = await import('../../src/features/archivio.js');

const dove = { tabella: 'tokens', colonna: 'access_token', riga: 'twitch/andryx' };
const corpo = (s) => Buffer.from(s.split(':')[4], 'base64url');

test('lo stato dice quale busta si scrive e perché', () => {
  assert.deepEqual(v2.statoCifratura(), { formato: 2, radice: 'manca' });
  assert.deepEqual(corta.statoCifratura(), { formato: 2, radice: 'corta' }, '32 byte non bastano: niente v3 finto');
  assert.deepEqual(v3.statoCifratura(), { formato: 3, radice: 'ok' });
  assert.deepEqual(altra.statoCifratura(), { formato: 3, radice: 'ok' }, 'la radice si scrive anche in base64url');
  assert.ok(corta.cifra('x', dove).startsWith('enc:2:'));
});

test('con la radice un valore va nella busta doppia e torna identico', () => {
  const t = 'oauth:token-che-non-deve-uscire';
  const c = v3.cifra(t, dove);
  assert.ok(c.startsWith('enc:3:'));
  assert.ok(!c.includes(t) && !c.includes(t.slice(0, 8)));
  assert.equal(v3.decifra(c, dove), t);
  assert.notEqual(v3.cifra(t, dove), c, 'chiavi e nonce nuovi ogni volta');
  assert.equal(v3.cifra(c, dove), c, 'cifrare due volte non raddoppia');
});

test('i due strati ci sono tutti e due: 56 byte sopra il testo, la coppia avvolta 120', () => {
  for (const t of ['a', 'x'.repeat(100), 'è un token con accenti']) {
    const c = v3.cifra(t, dove);
    assert.equal(corpo(c).length, Buffer.byteLength(t) + 56, '2 nonce + 2 sigilli: un solo strato ne avrebbe 28');
    assert.equal(Buffer.from(c.split(':')[3], 'base64url').length, 64 + 56, 'la coppia è da 512 bit');
  }
});

test('ogni strato si apre solo con la sua chiave, e ogni byte è sorvegliato', () => {
  const c = v3.cifra('segreto', dove);
  const p = c.split(':');
  for (const i of [3, 4]) {
    const b = Buffer.from(p[i], 'base64url');
    for (const k of [0, 12, 24, Math.floor(b.length / 2), b.length - 17, b.length - 1]) {
      const m = Buffer.from(b); m[k] ^= 1;
      const q = [...p]; q[i] = m.toString('base64url');
      assert.equal(v3.decifra(q.join(':'), dove), '', `byte ${k} del pezzo ${i} cambiato: deve chiudersi`);
    }
  }
  assert.equal(v3.decifra(p.slice(0, 4).join(':') + ':', dove), '', 'senza testo non si apre e non lancia');
  assert.equal(v3.decifra('enc:3:1:AA:AA', dove), '', 'una busta corta non lancia');
});

test('ogni valore ha la sua coppia: quella di un altro, anche nello stesso posto, non lo apre', () => {
  const a = v3.cifra('primo', dove).split(':');
  const b = v3.cifra('secondo', dove).split(':');
  assert.equal(v3.decifra([...a.slice(0, 3), b[3], a[4]].join(':'), dove), '');
});

test('la busta doppia è legata al suo posto', () => {
  const c = v3.cifra('mio', dove);
  assert.equal(v3.decifra(c, { ...dove, riga: 'twitch/unaltro' }), '');
  assert.equal(v3.decifra(c, { ...dove, colonna: 'refresh_token' }), '');
});

test('un’altra radice non apre niente, e senza radice il v3 non si apre ma non lancia', () => {
  const c = v3.cifra('mio', dove);
  assert.equal(altra.decifra(c, dove), '');
  assert.equal(v2.decifra(c, dove), '');
});

test('quello scritto prima (v2) si legge ancora, e va riscritto', () => {
  const vecchio = v2.cifra('token-di-ieri', dove);
  assert.ok(vecchio.startsWith('enc:2:'));
  assert.equal(v3.decifra(vecchio, dove), 'token-di-ieri');
  assert.equal(v3.eAttuale(vecchio), false, 'con la radice il v2 è rimasto indietro');
  assert.equal(v3.eAttuale(v3.cifra('x', dove)), true);
  assert.equal(v2.eAttuale(vecchio), true, 'senza radice il v2 è la busta di adesso');
  assert.equal(v3.anello(v3.cifra('x', dove)), v3.anelloCorrente);
});

test('i backup: SBK3 a due strati, SBK1 ancora leggibile, un byte cambiato non si apre', () => {
  const dati = crypto.randomBytes(5000);
  const b = v3.cifraBytes(dati, 'backup|x.db');
  assert.equal(b.subarray(0, 4).toString(), 'SBK3');
  assert.equal(b.length, 4 + 2 + 120 + dati.length + 56);
  assert.ok(v3.decifraBytes(b, 'backup|x.db').equals(dati));
  assert.equal(v3.decifraBytes(b, 'backup|y.db'), null, 'legato al nome del file');
  const m = Buffer.from(b); m[m.length - 100] ^= 1;
  assert.equal(v3.decifraBytes(m, 'backup|x.db'), null);
  const vecchio = v2.cifraBytes(dati, 'backup|x.db');
  assert.equal(vecchio.subarray(0, 4).toString(), 'SBK1');
  assert.ok(v3.decifraBytes(vecchio, 'backup|x.db').equals(dati));
  assert.equal(v2.decifraBytes(b, 'backup|x.db'), null, 'senza radice il v3 non si apre');
});

test('le chiavi chiuse: una coppia da 64 byte solo con la radice, quelle da 32 come prima', () => {
  const coppia = crypto.randomBytes(64);
  const chiusa = v3.chiudiChiave(coppia, 'archivio|ab');
  assert.equal(chiusa.length, 122);
  assert.ok(v3.apriChiave(chiusa, 'archivio|ab').equals(coppia));
  assert.equal(v3.apriChiave(chiusa, 'archivio|cd'), null);
  assert.equal(v2.chiudiChiave(coppia, 'archivio|ab'), null, 'senza radice non si finge il v3');
  const vecchia = v2.chiudiChiave(coppia.subarray(0, 32), 'archivio|ab');
  assert.equal(vecchia.length, 62);
  assert.ok(v3.apriChiave(vecchia, 'archivio|ab').equals(coppia.subarray(0, 32)));
});

test('l’archivio: i file nuovi sono SBA2 a due strati, gli SBA1 si leggono ancora', async () => {
  const impronta = (sha) => v3.segno('archivio', sha).toString('hex');
  const cartella = join(casa.dir, 'archivio');
  const nuovo = creaArchivio({ cartella, chiudiChiave: v3.chiudiChiave, apriChiave: v3.apriChiave, impronta });
  const vecchio = creaArchivio({ cartella, chiudiChiave: v2.chiudiChiave, apriChiave: v2.apriChiave, impronta });
  const temp = (buf) => { const d = mkdtempSync(join(casa.dir, 't-')); const f = join(d, 'f'); writeFileSync(f, buf); return f; };
  const disco = (nome) => { const hex = nome.slice(2, 66); return join(cartella, hex.slice(0, 2), hex); };
  const pezzo = async (a, nome, i, f) => { const p = []; for await (const x of a.leggiDa(nome, i, f)) p.push(x); return Buffer.concat(p); };

  const dati = crypto.randomBytes(64 * 1024 * 2 + 777);
  const { nome } = await nuovo.metti(temp(dati), 'mp4');
  const grezzo = readFileSync(disco(nome));
  assert.equal(grezzo.subarray(0, 4).toString(), 'SBA2');
  assert.equal(grezzo.length, 4 + 122 + 16 + dati.length + 3 * 32, 'ogni blocco ha due sigilli');
  assert.ok((await nuovo.leggi(nome)).equals(dati));
  assert.ok((await pezzo(nuovo, nome, 65530, 131080)).equals(dati.subarray(65530, 131081)), 'un pezzo a cavallo dei blocchi');
  assert.equal(await nuovo.byteDi(nome), dati.length);

  const rotto = Buffer.from(grezzo); rotto[4 + 122 + 16 + 70000] ^= 1;
  writeFileSync(disco(nome), rotto);
  await assert.rejects(() => nuovo.leggi(nome), 'un blocco cambiato non si apre');
  assert.equal(await vecchio.byteDi(nome), null, 'senza radice la testa SBA2 non si apre');

  const prima = crypto.randomBytes(3000);
  const v = await vecchio.metti(temp(prima), 'png');
  assert.equal(readFileSync(disco(v.nome)).subarray(0, 4).toString(), 'SBA1');
  assert.ok((await nuovo.leggi(v.nome)).equals(prima), 'un file di prima si legge con la radice accesa');
  assert.ok(readdirSync(join(cartella, v.nome.slice(2, 4))).length >= 1);
});
