// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const PASSO = 30, SCADE = 4000, PERSA = 3000;

export function creaPersona({ crea = () => new Worker('/js/studio-persona-lavoro.js'), ora = () => performance.now(), cambia = () => {} } = {}) {
  let lavoro = null, stato = 'spento', perche = '', ms = 0, occupato = 0, perse = 0;
  const fonti = new Map();
  const passa = (s, p = '') => { if (s === stato) return; stato = s; perche = p; cambia(s, p); };

  function accendi() {
    if (lavoro || stato === 'guasto') return !!lavoro;
    try { lavoro = crea(); } catch (e) { passa('guasto', String(e?.message || e)); return false; }
    passa('carica');
    lavoro.onerror = (e) => rompi(e.message || 'worker');
    lavoro.onmessage = ({ data: d }) => {
      if (d.guasto) return rompi(d.guasto);
      if (d.pronta) { occupato = 0; return passa('pronta'); }
      occupato = perse = 0; ms = ms ? ms * .8 + d.ms * .2 : d.ms;
      const f = fonti.get(d.id); if (f) f.maschera = { dati: d.dati, w: d.w, h: d.h, n: d.n };
    };
    return true;
  }
  function spegni() { lavoro?.terminate(); lavoro = null; occupato = perse = 0; }
  function rompi(p) { spegni(); for (const f of fonti.values()) f.maschera = null; passa('guasto', p); }

  return {
    vuole(id) {
      const t = ora(); let f = fonti.get(id);
      if (!f) fonti.set(id, f = { maschera: null, scatto: -Infinity, visto: t });
      f.visto = t;
      if (!accendi() || stato !== 'pronta' || t - f.scatto < Math.max(PASSO, ms * 2)) return false;
      if (occupato) {
        if (t - occupato < Math.max(PERSA, ms * 4)) return false;
        if (++perse >= 3) { rompi('muta'); return false; }
      }
      f.scatto = t; occupato = t || 1;
      return true;
    },
    manda(id, n, dati) { if (lavoro) lavoro.postMessage({ id, n, dati }, [dati.buffer]); },
    lascia() { occupato = 0; },
    maschera(id) { const f = fonti.get(id); if (f) f.visto = ora(); return f?.maschera || null; },
    pota() { const t = ora(); for (const [id, f] of fonti) if (t - f.visto > SCADE) fonti.delete(id); if (!fonti.size && lavoro && stato === 'pronta') { spegni(); passa('spento'); } },
    riprova() { if (stato === 'guasto') { stato = 'spento'; perche = ''; } },
    chiudi() { spegni(); fonti.clear(); passa('spento'); },
    stato: () => ({ stato, perche, ms: Math.round(ms), fonti: fonti.size }),
  };
}
