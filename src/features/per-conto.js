// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// IL REGISTRO DI QUELLO CHE IL BOT HA SCRITTO PER CONTO DI QUALCUNO
// (docs/AGENTE.md). Una riga per comando: chi l'ha chiesto, cosa aveva scritto,
// il comando, cosa e' successo (la frase del comando o la conferma del bot).
// Gli ultimi MAX per canale, negli stati vivi: e' una traccia da guardare, non
// un archivio.
import { statoVivo } from '../db.js';

export const MAX = 100;
const CHIAVE = 'per-conto';
const riga = (x, max) => String(x ?? '').replace(/[\u0000-\u001f]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

export function registra(login, { chi, nome, piattaforma, richiesta, comando, detto }, ora = Date.now()) {
  const voce = {
    ts: ora, chi: riga(chi, 40), nome: riga(nome || chi, 60), piattaforma: riga(piattaforma || 'twitch', 10),
    richiesta: riga(richiesta, 300), comando: riga(comando, 160), detto: riga(detto, 300),
  };
  const voci = [voce, ...elenco(login)].slice(0, MAX);
  statoVivo.scrivi(login, CHIAVE, { voci });
  return voce;
}

export const elenco = (login) => (statoVivo.leggi(login, CHIAVE)?.voci || []);
