// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// QUELLO CHE E' FERMO (docs/NOTIFICHE.md, «Quello che è fermo»).
//
// Una funzione accesa che non puo' lavorare e' peggio di una spenta: chi l'ha
// accesa ci conta. Finiva scritto in piccolo dentro la sua scheda, e si scopriva
// dopo, a danno fatto. Qui sta l'elenco, uno solo: lo leggono la striscia in cima
// a ogni scheda e la campanella, cosi' non dicono due cose diverse.
//
// Vale la regola di cosa-manca.js: un fatto che non si e' saputo leggere
// (undefined) non accende niente.

// «Su Kick va bene cosi'»: puo' essere una scelta, e allora si smette di dirlo.
// Il resto no: un bot fuori dalla chat non lo sceglie nessuno.
export const LASCIABILI = ['difesa-twitch', 'difesa-kick'];

const TUTTI = [
  ['permessi', (f) => f.twitch === true && f.permessiOk === false],
  ['chat', (f) => f.chatScollegata === true],
  ['difesa-twitch', (f) => f.twitch === true && f.permessiOk === true && f.difese === true && f.twitchModera === false],
  ['difesa-kick', (f) => f.kick === true && f.difese === true && f.kickModera === false],
  ['kick-voce', (f) => f.kick === true && f.kickScrive === false],
  ['youtube-chat', (f) => f.youtubeChat === true && f.youtubePermesso === false],
];
export const FERMI_ID = TUTTI.map(([id]) => id);

// Le difese che tolgono messaggi: basta che ne sia accesa una. Quella contro chi
// vende visualizzazioni lavora anche a scudo spento, finche' non la si spegne.
export const difeseAccese = (s = {}) => s.antispam?.attivo === true || s.antibot?.attivo === true || s.antibot?.vendita !== false;

export function fermi(fatti = {}, risposte = {}) {
  return TUTTI.filter(([id, guarda]) => guarda(fatti) && !(LASCIABILI.includes(id) && risposte?.[id]?.mai === true))
    .map(([id]) => ({ id, lascia: LASCIABILI.includes(id) }));
}

// Le risposte che non servono piu': la cosa si e' sistemata. Se un domani si
// rompe di nuovo, si torna a dirlo.
export const superate = (fatti = {}, risposte = {}) => LASCIABILI.filter((id) => risposte?.[id] && !TUTTI.find((x) => x[0] === id)[1](fatti));
