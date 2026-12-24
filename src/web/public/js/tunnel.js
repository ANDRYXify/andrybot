// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const SALE = 'socialbot.live/tunnel/v1';
export const SEGRETO_MS = 15 * 60000;

const enc = new TextEncoder();
const DB = 'socialbot-tunnel', CASSETTO = 'chiavi';
const chi = (canale) => String(canale || '').toLowerCase();
export const lettere = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
export const byte = (s) => Uint8Array.from(atob(String(s).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));

export const segretoNuovo = () => lettere(crypto.getRandomValues(new Uint8Array(32)));
export const segretoBuono = (s) => /^[A-Za-z0-9_-]{43}$/.test(String(s || ''));

export const madreDa = (segreto) => crypto.subtle.importKey('raw', typeof segreto === 'string' ? byte(segreto) : segreto, 'HKDF', false, ['deriveKey']);
export const chiaveDa = (madre, canale, id) => crypto.subtle.deriveKey(
  { name: 'HKDF', hash: 'SHA-256', salt: enc.encode(SALE), info: enc.encode(JSON.stringify([chi(canale), String(id)])) },
  madre, { name: 'HMAC', hash: 'SHA-256', length: 256 }, false, ['sign', 'verify']);

const detto = (verso, canale, id, pezzi) => enc.encode(JSON.stringify([SALE, verso, chi(canale), String(id), ...pezzi]));
const firma = async (chiave, ...cosa) => lettere(await crypto.subtle.sign('HMAC', chiave, detto(...cosa)));
async function torna(chiave, segno, ...cosa) {
  try { return await crypto.subtle.verify('HMAC', chiave, byte(segno), detto(...cosa)); } catch (e) { return false; }
}

export function creaDeposito() {
  const apri = (modo, fai) => new Promise((ok, ko) => {
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(CASSETTO);
    r.onerror = () => ko(r.error);
    r.onsuccess = () => {
      const db = r.result, t = db.transaction(CASSETTO, modo), q = fai(t.objectStore(CASSETTO));
      t.oncomplete = () => { db.close(); ok(q.result); };
      t.onabort = () => { db.close(); ko(t.error); };
    };
  });
  const qui = new Map();
  return {
    leggi: async (k) => qui.get(k) || apri('readonly', (c) => c.get(k)).then((x) => x || null, () => null),
    metti: (k, v) => { qui.set(k, v); return apri('readwrite', (c) => c.put(v, k)).then(() => true, () => false); },
    togli: (k) => { qui.delete(k); return apri('readwrite', (c) => c.delete(k)).then(() => true, () => false); },
  };
}

const posto = (canale, id) => `d|${chi(canale)}|${id}`;

export async function ricorda(deposito, { canale, id, segreto, via, passkey = '' }) {
  const voce = { chiave: await chiaveDa(await madreDa(segreto), canale, id), via, passkey };
  await deposito.metti(posto(canale, id), voce);
  return voce;
}
export const conosce = (deposito, canale, id) => deposito.leggi(posto(canale, id));
export const scorda = (deposito, canale, id) => deposito.togli(posto(canale, id));

export async function dallaPasskey({ ids = [], sfida, opzioni = {} } = {}) {
  if (!globalThis.PublicKeyCredential) return null;
  const c = await navigator.credentials.get({ publicKey: {
    challenge: sfida || crypto.getRandomValues(new Uint8Array(32)), timeout: 60000, ...opzioni, userVerification: 'required',
    allowCredentials: ids.map((id) => ({ type: 'public-key', id: byte(id) })),
    extensions: { prf: { eval: { first: enc.encode(SALE) } } },
  } });
  const segreto = c?.getClientExtensionResults?.()?.prf?.results?.first || null;
  return c && { id: lettere(c.rawId), segreto, risposta: c.response };
}

export function tunnelTelefono({ deposito, canale, id }) {
  let voce = null, senza = false;
  const pronto = conosce(deposito, canale, id).then((v) => { voce = v; });
  return {
    pronto,
    voce: () => voce,
    async impara(dati) { await pronto; voce = await ricorda(deposito, { canale, id, ...dati }); senza = false; return voce; },
    lasciaStare(si = true) { senza = si; },
    async segna({ s, sdp }) {
      await pronto;
      return voce ? { via: voce.via, passkey: voce.passkey, f: await firma(voce.chiave, 'offerta', canale, id, [s, sdp]) } : null;
    },
    async guarda({ s, offerta, sdp, t }) {
      await pronto;
      if (!voce) return 'senza';
      if (await torna(voce.chiave, t?.f, 'risposta', canale, id, [s, offerta, sdp])) return 'si';
      return senza ? 'senza' : 'no';
    },
  };
}

export function tunnelRegia({ deposito, canale, ora = () => Date.now() }) {
  const attese = [];
  const vive = () => { for (let i = attese.length; i--;) if (attese[i].scade <= ora()) attese.splice(i, 1); return attese; };
  const madrePk = (p) => `p|${chi(canale)}|${p}`;

  async function altre(id, t) {
    const prove = vive().filter((a) => !a.id || a.id === id).map((a) => ({ madre: a.madre, via: 'qr', passkey: '', attesa: a }));
    const madre = t.passkey ? await deposito.leggi(madrePk(t.passkey)) : null;
    if (madre) prove.push({ madre, via: 'passkey', passkey: t.passkey });
    return prove;
  }

  return {
    async aspetta(segreto, id = '') { attese.push({ madre: await madreDa(segreto), id, scade: ora() + SEGRETO_MS }); },
    async impara(passkey, segreto) { return deposito.metti(madrePk(passkey), await madreDa(segreto)); },
    conosce: (id) => conosce(deposito, canale, id),
    scorda: (id) => scorda(deposito, canale, id),

    async guarda(id, { s, sdp, t }) {
      const nota = await conosce(deposito, canale, id), cosa = ['offerta', canale, id, [s, sdp]];
      if (!t?.f) return { esito: nota ? 'no' : 'senza' };
      if (nota && await torna(nota.chiave, t.f, ...cosa)) return { esito: 'si', chiave: nota.chiave, via: nota.via };
      for (const p of await altre(id, t)) {
        const chiave = await chiaveDa(p.madre, canale, id);
        if (!await torna(chiave, t.f, ...cosa)) continue;
        await deposito.metti(posto(canale, id), { chiave, via: p.via, passkey: p.passkey });
        if (p.attesa) attese.splice(attese.indexOf(p.attesa), 1);
        return { esito: 'si', chiave, via: p.via };
      }
      return { esito: nota ? 'no' : 'ignoto', passkey: String(t.passkey || '') };
    },
    segna: async (id, chiave, { s, offerta, sdp }) => ({ f: await firma(chiave, 'risposta', canale, id, [s, offerta, sdp]) }),
  };
}
