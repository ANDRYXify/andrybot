// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
import { conserva, prendi, togliTranne, elenco } from './studio-media.js';
import { normalizza, immagini, nuovoId } from './grafica-modello.js';

const OPERE = 'opere';
export function creaCasa(login, { idb = globalThis.indexedDB } = {}) {
  const opz = { chi: 'tavolo-' + login, idb }, mano = { chi: 'disegni-' + login, idb };
  const apri = () => new Promise((ok, ko) => {
    const r = idb.open('socialbot-tavolo:' + String(login).toLowerCase().replace(/[^a-z0-9_#-]/g, '').slice(0, 40), 1);
    r.onupgradeneeded = () => r.result.createObjectStore(OPERE, { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => ko(r.error);
  });
  const giro = async (modo, fa) => {
    const db = await apri();
    try { return await new Promise((ok, ko) => { const t = db.transaction(OPERE, modo), r = fa(t.objectStore(OPERE)); t.oncomplete = () => ok(r?.result); t.onerror = t.onabort = () => ko(t.error || new Error('indexeddb')); }); } finally { db.close(); }
  };
  const casa = {
    salva: (o) => giro('readwrite', (s) => s.put({ id: o.id, doc: o.doc, mini: o.mini || null, quando: o.quando ?? Date.now() })),
    leggi: async (id) => { const o = await giro('readonly', (s) => s.get(id)); return o && { ...o, doc: normalizza(o.doc) }; },
    tutte: async () => (await giro('readonly', (s) => s.getAll())).sort((a, b) => b.quando - a.quando),
    async togli(id) {
      await giro('readwrite', (s) => s.delete(id));
      await casa.pulisci(opz); await casa.pulisci(mano);
    },
    async pulisci(dove = mano) { await togliTranne(new Set((await casa.tutte()).flatMap((o) => [...immagini(normalizza(o.doc))])), dove); },
    metti: (blob) => conserva(blob, opz), disegno: (blob) => conserva(blob, mano), prendi: async (imp) => await prendi(imp, opz) || prendi(imp, mano), foto: () => elenco(opz),
    async pacco(doc) {
      const d = normalizza(doc), dentro = {};
      for (const i of immagini(d)) { const b = await casa.prendi(i); if (b) dentro[i] = await new Promise((ok, ko) => { const f = new FileReader(); f.onload = () => ok(f.result); f.onerror = () => ko(f.error); f.readAsDataURL(b); }); }
      return new Blob([JSON.stringify({ socialbot: 'tavolo', v: 1, doc: d, immagini: dentro })], { type: 'application/json' });
    },
    async spacchetta(file) {
      if (file.size > 200 * 1024 * 1024) throw new Error('troppo');
      const j = JSON.parse(await file.text());
      if (j?.socialbot !== 'tavolo' || !j.doc) throw new Error('altro');
      const nuove = new Map();
      for (const [i, d] of Object.entries(j.immagini || {}).slice(0, 400)) {
        const m = /^data:(image\/(?:png|jpeg|webp|gif));base64,([a-z0-9+/=]+)$/i.exec(String(d)); if (!m) continue;
        const b = Uint8Array.from(atob(m[2]), (c) => c.charCodeAt(0)); nuove.set(i, (await casa.metti(new Blob([b], { type: m[1] }))).impronta);
      }
      const o = { id: nuovoId(), doc: normalizza({ ...j.doc, livelli: (j.doc.livelli || []).map((l) => ({ ...l, img: nuove.get(l?.img) || l?.img, scontorno: nuove.get(l?.scontorno) || null })) }) };
      await casa.salva(o); return o;
    },
  };
  return casa;
}
