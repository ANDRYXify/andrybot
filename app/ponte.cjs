// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'unica porta fra la pagina e il computer. Stretta apposta: la pagina puo'
// mandare la sua diretta, dire com'e' andata, scegliere la strada, riempire il
// file della registrazione in corso (dove sta lo decide l'app), chiedere i tasti
// globali, l'audio di un'applicazione aperta (per nome, mai per processo) e lo
// schermo gia' scelto. Niente percorsi, niente processi, e le chiavi di
// trasmissione non passano mai di qui.
const { contextBridge, ipcRenderer } = require('electron');

const qui = ipcRenderer.sendSync('app:chi');
if (qui.pannello) {
  let diretto = qui.diretto;
  ipcRenderer.on('app:overlay-porta', (e) => window.postMessage({ sb: 'overlay-porta' }, location.origin, e.ports));
  contextBridge.exposeInMainWorld('socialbotApp', {
    versione: qui.versione,
    sa: qui.sa,
    diretto: () => diretto,
    usaDiretto: async (si) => { diretto = await ipcRenderer.invoke('app:diretto', !!si); return diretto; },
    diretta: (percorso, corpo) => ipcRenderer.invoke('app:diretta', String(percorso), corpo),
    racconta: (x) => ipcRenderer.invoke('app:racconta', JSON.parse(JSON.stringify(x))),
    registra: (cosa, dato) => ipcRenderer.invoke('app:registra', String(cosa), dato),
    tasti: (mappa) => ipcRenderer.invoke('app:tasti', JSON.parse(JSON.stringify(mappa))),
    sopra: (nome, si) => ipcRenderer.invoke('app:sopra', String(nome), !!si),
    audio: (cosa, chiave) => ipcRenderer.invoke('app:audio', String(cosa), String(chiave || '')),
    schermo: (cosa, quale) => ipcRenderer.invoke('app:schermo', String(cosa), quale ? JSON.parse(JSON.stringify(quale)) : null),
    permessi: (cosa) => ipcRenderer.invoke('app:permessi', String(cosa)),
    misure: () => ipcRenderer.invoke('app:misure'),
    aggiorna: (cosa, dato) => ipcRenderer.invoke('app:aggiorna', String(cosa), String(dato || '')),
    quandoAggiorna: (fn) => { ipcRenderer.on('app:aggiorna-stato', (_e, x) => fn(x)); },
    overlay: () => ipcRenderer.send('app:overlay'),
    cornice: qui.cornice,
    menu: (x, y) => ipcRenderer.send('app:menu', Number(x), Number(y)),
    vivo: (x) => ipcRenderer.send('app:vivo', JSON.parse(JSON.stringify(x))),
    abitudini: (x) => ipcRenderer.invoke('app:abitudini', x ? JSON.parse(JSON.stringify(x)) : null),
    comando: (fn) => { ipcRenderer.on('app:comando', (_e, x) => fn(String(x))); },
  });
} else {
  contextBridge.exposeInMainWorld('benvenuto', {
    lingua: qui.lingua,
    fai: (cosa, dato) => ipcRenderer.invoke('app:benvenuto', String(cosa), dato),
    quando: (fn) => ipcRenderer.on('app:mostra', (_e, x) => fn(x)),
  });
}
