// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export const PAZIENZA_MS = 2500;

export function creaPonte(chiedi, { finestra = window, attesaMs = 4000, creaLavoro = () => new Worker('/js/studio-overlay-lavoro.js', { type: 'module' }) } = {}) {
  const chi = new Map();
  let lavoro = null;
  const collega = () => lavoro ||= new Promise((ok, no) => {
    const L = creaLavoro();
    const rinuncia = (perche) => { finestra.removeEventListener('message', arriva); clearTimeout(fine); L.terminate(); lavoro = null; for (const [k, f] of [...chi]) f({ k, guasto: perche, basta: true }); no(new Error(perche)); };
    const fine = setTimeout(() => rinuncia('porta'), attesaMs);
    function arriva(e) {
      if (e.source !== finestra || e.data?.sb !== 'overlay-porta' || !e.ports[0]) return;
      clearTimeout(fine);
      finestra.removeEventListener('message', arriva);
      L.postMessage({ che: 'porta', porta: e.ports[0] }, [e.ports[0]]);
      ok(L);
    }
    L.onmessage = ({ data }) => { const f = chi.get(data.k); if (f) f(data); else data.quadro?.close(); };
    L.onerror = () => rinuncia('lavoro');
    finestra.addEventListener('message', arriva);
    chiedi();
  });
  const di = (che, k, altro) => { collega().then((L) => L.postMessage({ che, k, ...altro })).catch(() => {}); };
  return {
    apri(k, dati, quando) { chi.set(k, quando); di('apri', k, dati); },
    preso(k) { if (chi.has(k)) di('preso', k); },
    passo(k, fps) { if (chi.has(k)) di('passo', k, { fps }); },
    chiudi(k) { if (chi.delete(k)) di('chiudi', k); },
  };
}

export function creaOverlayFuori({ ponte, k, foto, W, H, scala = 1, fps = 30, sveglia = () => {}, ora = () => performance.now() }) {
  const st = { quadro: null, pronta: false, nuovo: false, guasto: '', basta: false, ms: 0, pezzi: 0, da: 0, passo: fps };
  const lascia = () => { ponte.chiudi(k); st.quadro?.close(); st.quadro = null; st.pronta = false; };

  function arriva(x) {
    if (st.basta) { x.quadro?.close(); return; }
    if (x.guasto) {
      st.guasto = x.guasto; st.basta = !!x.basta; st.pronta = false; st.da = -Infinity;
      if (st.basta) lascia();
    } else {
      st.quadro?.close(); st.quadro = x.quadro;
      st.pronta = st.nuovo = true; st.guasto = ''; st.pezzi++;
      ponte.preso(k);
    }
    sveglia();
  }

  return {
    apri(url) {
      foto.apri(url);
      if (st.basta) return;
      st.pronta = false; st.da = ora();
      ponte.apri(k, { url: new URL(url, location.href).href, W, H, scala, fps: st.passo }, arriva);
    },
    passo(n) { if (n === st.passo) return; st.passo = n; ponte.passo(k, n); },
    tic() { if (!st.pronta && ora() - st.da >= PAZIENZA_MS) foto.tic(); },
    disegna(c, x, y, w, h) {
      if (!st.pronta) return foto.disegna(c, x, y, w, h);
      const t = ora();
      c.drawImage(st.quadro, 0, 0, W, H, x, y, w, h);
      if (st.nuovo) { st.nuovo = false; st.ms = st.ms * 0.9 + (ora() - t) * 0.1; }
      return true;
    },
    vivo: () => (st.pronta ? st.nuovo : foto.vivo()),
    cornice: () => foto.cornice(),
    set suona(v) { foto.suona = v; },
    get suona() { return foto.suona; },
    stato: () => (st.pronta ? { ...foto.stato(), pronta: true, fuori: true, foto: st.pezzi, ms: Math.round(st.ms * 10) / 10, guasta: '' } : { ...foto.stato(), fuori: false, perche: st.guasto }),
    chiudi() { st.basta = true; lascia(); foto.chiudi(); },
  };
}
