// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PROVA GENERALE, prima della prima diretta. Due cose che da soli non si
// vedono finche' non si e' in onda: l'overlay aperto nel programma con cui si
// trasmette riceve un alert, e il bot scrive davvero nella chat. La prova e'
// riuscita quando arrivano tutte e due; resta segnata (statoVivo), e «cosa
// manca» smette di chiederla — anche dopo la prima diretta, che vale una prova.
import { statoVivo } from '../db.js';

const CHIAVE = 'prova-generale';

export const FRASE = {
  it: '🎬 Prova generale di SocialBot: se leggi questa riga, il bot scrive nella tua chat.',
  en: '🎬 SocialBot dress rehearsal: if you can read this line, the bot writes in your chat.',
  es: '🎬 Ensayo general de SocialBot: si lees esta línea, el bot escribe en tu chat.',
};

// L'esito dai due fatti: cosa manca, nell'ordine in cui si sistema.
export function esito({ overlay, chat }) {
  const mancano = [];
  if (!overlay) mancano.push('overlay');
  if (!chat) mancano.push('chat');
  return { overlay: !!overlay, chat: !!chat, ok: !mancano.length, mancano };
}

export const ultima = (login) => statoVivo.leggi(login, CHIAVE) || null;
export const fatta = (login) => ultima(login)?.ok === true;

// Una riuscita resta riuscita: una prova dopo, andata male, non la cancella.
export function segna(login, e, ora = Date.now()) {
  const prima = ultima(login);
  const v = { ...e, ts: ora, ok: e.ok || prima?.ok === true, riuscita: e.ok ? ora : (prima?.riuscita || 0) };
  statoVivo.scrivi(login, CHIAVE, v);
  return v;
}
