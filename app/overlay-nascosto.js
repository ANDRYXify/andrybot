// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'OVERLAY DISEGNATO A PARTE (docs/DIRETTA.md, «L'overlay nell'app»).
//
// La pagina vera dell'overlay si apre in una finestra che non si mostra mai, in
// un processo suo: la disegna la scheda video, come in OBS, e alla pagina della
// diretta arriva solo il rettangolo cambiato. Quella che disegna e codifica la
// diretta non fotografa piu' niente.
//
// Un pezzo per volta: il prossimo parte quando la pagina ha preso il precedente
// («preso»). Se e' occupata, quello che cambia intanto si somma in un rettangolo
// solo e parte l'ultimo aspetto: mai una coda, mai un overlay in ritardo.
//
// Una pagina d'errore non va mai in onda: si manda solo quello che disegna una
// pagina arrivata intera. Se cade o la rete manca lo si dice, e si riprova.
export const MAX = 6, ATTESE = [1, 3, 10, 30];
const fra = (x, da, a) => { const n = Math.round(Number(x)); return n >= da && n <= a ? n : 0; };

export function unisci(a, b) {
  if (!a) return b;
  const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y);
  return { x, y, width: Math.max(a.x + a.width, b.x + b.width) - x, height: Math.max(a.y + a.height, b.y + b.height) - y };
}
export function dentro(r, W, H) {
  const x = Math.max(0, Math.floor(r.x)), y = Math.max(0, Math.floor(r.y));
  const width = Math.min(W, Math.ceil(r.x + r.width)) - x, height = Math.min(H, Math.ceil(r.y + r.height)) - y;
  return width > 0 && height > 0 ? { x, y, width, height } : null;
}

// `buono(url)`: e' una pagina di overlay del nostro sito? Altro non si apre.
export function creaOverlayNascosti({ BrowserWindow, MessageChannelMain, buono, preferenze = {}, ora = Date.now }) {
  const pagine = new Map();   // id della pagina della diretta → { porta, mie, via }

  function chiudi(mie, k) {
    const o = mie.get(k);
    if (!o) return;
    mie.delete(k);
    clearTimeout(o.riprova);
    if (!o.f.isDestroyed()) o.f.destroy();
  }
  function lascia(id) {
    const p = pagine.get(id);
    if (!p) return;
    pagine.delete(id);
    p.stacca();
    for (const k of [...p.mie.keys()]) chiudi(p.mie, k);
    p.porta.close();
  }

  function manda(porta, k, o) {
    if (o.inViaggio || !o.sporco || !o.img) return;
    const { width: W, height: H } = o.img.getSize(), r = dentro(o.sporco, W, H);
    o.sporco = null;
    if (!r) return;
    o.inViaggio = true;
    porta.postMessage({ k, W, H, x: r.x, y: r.y, w: r.width, h: r.height, punti: (r.width === W && r.height === H ? o.img : o.img.crop(r)).toBitmap() });
  }
  function tutto(porta, k, o) {
    o.inViaggio = false;
    if (o.img) { o.sporco = { x: 0, y: 0, ...o.img.getSize() }; manda(porta, k, o); }
  }

  function apri(porta, mie, { k, url, W, H, scala, fps }) {
    const s = Number(scala) >= 1 && Number(scala) <= 3 ? Number(scala) : 1, w = fra(W / s, 16, 3840), h = fra(H / s, 16, 3840);
    chiudi(mie, k);
    if (!w || !h || mie.size >= MAX || !buono(url)) { porta.postMessage({ k, guasto: 'rifiutato' }); return; }
    // La misura minima e' quella vera: senza, il sistema la stringe allo schermo
    // e un overlay Full HD su un portatile verrebbe largo la meta'.
    const f = new BrowserWindow({
      show: false, width: w, height: h, minWidth: w, minHeight: h, useContentSize: true, enableLargerThanScreen: true, resizable: false,
      frame: false, transparent: true, skipTaskbar: true, focusable: false,
      webPreferences: { ...preferenze, sandbox: true, contextIsolation: true, nodeIntegration: false, backgroundThrottling: false, offscreen: { deviceScaleFactor: s } },
    });
    const o = { f, img: null, sporco: null, inViaggio: false, buona: false, riprova: 0, giri: 0, nata: 0 }, wc = f.webContents;
    mie.set(k, o);
    const carica = () => { o.riprova = 0; o.buona = false; o.nata = ora(); f.loadURL(url).catch(() => {}); };
    const rotta = (perche) => {
      if (mie.get(k) !== o || o.riprova) return;
      o.buona = false; o.img = o.sporco = null; o.inViaggio = false;
      if (ora() - o.nata > 60_000) o.giri = 0;
      porta.postMessage({ k, guasto: perche });
      o.riprova = setTimeout(carica, ATTESE[Math.min(o.giri++, ATTESE.length - 1)] * 1000);
    };
    wc.setAudioMuted(true);
    wc.setFrameRate(fra(fps, 1, 60) || 30);
    wc.setWindowOpenHandler(() => ({ action: 'deny' }));
    wc.on('will-navigate', (e) => { if (!buono(e.url)) e.preventDefault(); });
    wc.on('will-attach-webview', (e) => e.preventDefault());
    wc.on('did-start-navigation', (e) => { if (e.isMainFrame && !e.isSameDocument) o.buona = false; });
    wc.on('did-navigate', (_e, _u, stato) => { if (stato >= 400) rotta('rete'); else o.buona = true; });
    wc.on('did-fail-load', (_e, codice, _t, _u, principale) => { if (principale && codice !== -3) rotta('rete'); });
    wc.on('render-process-gone', () => rotta('caduta'));
    wc.on('paint', (_e, r, img) => { if (!o.buona) return; o.img = img; o.sporco = unisci(o.sporco, r); manda(porta, k, o); });
    carica();
  }

  return {
    // La pagina della diretta chiede la sua porta: una pagina, una porta.
    porta(wc) {
      lascia(wc.id);
      const { port1, port2 } = new MessageChannelMain(), mie = new Map(), fine = () => lascia(wc.id);
      const via = (e) => { if (e.isMainFrame && !e.isSameDocument) fine(); };
      pagine.set(wc.id, { porta: port1, mie, stacca() { if (!wc.isDestroyed()) { wc.off('destroyed', fine); wc.off('did-start-navigation', via); } } });
      port1.on('message', ({ data }) => {
        const k = String(data?.k || '').slice(0, 80), o = mie.get(k);
        if (!k) return;
        if (data.che === 'apri') apri(port1, mie, { ...data, k });
        else if (!o) return;
        else if (data.che === 'chiudi') chiudi(mie, k);
        else if (data.che === 'preso') { o.inViaggio = false; manda(port1, k, o); }
        else if (data.che === 'tutto') tutto(port1, k, o);
        else if (data.che === 'passo') o.f.webContents.setFrameRate(fra(data.fps, 1, 60) || 30);
      });
      // il lavoratore che la teneva si e' fermato: nessuno guarda piu'
      port1.on('close', () => { if (pagine.get(wc.id)?.porta === port1) fine(); });
      port1.start();
      wc.on('destroyed', fine);
      wc.on('did-start-navigation', via);
      wc.postMessage('app:overlay-porta', null, [port2]);
    },
    quante: () => [...pagine.values()].reduce((n, p) => n + p.mie.size, 0),
    chiudiTutto() { for (const id of [...pagine.keys()]) lascia(id); },
  };
}
