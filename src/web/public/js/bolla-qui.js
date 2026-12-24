// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const DB = 'socialbot-bolla', CASSETTO = 'chiavi';
const lettere = (b) => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const chi = (login) => String(login || '').toLowerCase();

function cassetto(modo, fai) {
  return new Promise((ok, ko) => {
    if (!globalThis.indexedDB) { ko(new Error('indexeddb')); return; }
    const r = indexedDB.open(DB, 1);
    r.onupgradeneeded = () => r.result.createObjectStore(CASSETTO);
    r.onerror = () => ko(r.error);
    r.onsuccess = () => {
      const db = r.result, t = db.transaction(CASSETTO, modo), q = fai(t.objectStore(CASSETTO));
      t.oncomplete = () => { db.close(); ok(q.result); };
      t.onabort = () => { db.close(); ko(t.error); };
    };
  });
}

export const leggi = (login) => cassetto('readonly', (c) => c.get(chi(login))).then((x) => x || null, () => null);

export async function crea(login) {
  const chiave = await crypto.subtle.generateKey({ name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const qui = { id: lettere(crypto.getRandomValues(new Uint8Array(16))), chiave };
  await cassetto('readwrite', (c) => c.put(qui, chi(login)));
  return qui;
}

export const togli = (login) => cassetto('readwrite', (c) => c.delete(chi(login))).catch(() => {});

export const segreto = (qui, login, sale) => crypto.subtle
  .sign('HMAC', qui.chiave, new TextEncoder().encode(['socialbot-bolla', chi(login), sale].join('|')))
  .then(lettere);
