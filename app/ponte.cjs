// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'unica porta fra la pagina e il computer. Stretta apposta: la pagina puo'
// mandare la sua diretta, dire com'e' andata, scegliere la strada, riempire il
// file della registrazione in corso (dove sta lo decide l'app) e chiedere i
// tasti globali. Niente percorsi, niente processi, e le chiavi di trasmissione
// non passano mai di qui.
const { contextBridge, ipcRenderer } = require('electron');

const qui = ipcRenderer.sendSync('app:chi');
if (qui.pannello) {
  let diretto = qui.diretto;
  contextBridge.exposeInMainWorld('socialbotApp', {
    versione: qui.versione,
    diretto: () => diretto,
    usaDiretto: async (si) => { diretto = await ipcRenderer.invoke('app:diretto', !!si); return diretto; },
    diretta: (percorso, corpo) => ipcRenderer.invoke('app:diretta', String(percorso), corpo),
    racconta: (x) => ipcRenderer.invoke('app:racconta', JSON.parse(JSON.stringify(x))),
    registra: (cosa, dato) => ipcRenderer.invoke('app:registra', String(cosa), dato),
    tasti: (mappa) => ipcRenderer.invoke('app:tasti', JSON.parse(JSON.stringify(mappa))),
    misure: () => ipcRenderer.invoke('app:misure'),
    comando: (fn) => { ipcRenderer.on('app:comando', (_e, x) => fn(String(x))); },
  });
} else {
  contextBridge.exposeInMainWorld('benvenuto', {
    lingua: qui.lingua,
    fai: (cosa, dato) => ipcRenderer.invoke('app:benvenuto', String(cosa), dato),
    quando: (fn) => ipcRenderer.on('app:mostra', (_e, x) => fn(x)),
  });
}
