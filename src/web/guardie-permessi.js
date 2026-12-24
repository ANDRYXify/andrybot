// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LE GUARDIE DEL PANNELLO. Chi ha il canale passa sempre. Chi modera passa dove
// glielo ha permesso lui (features/permessi-mod.js): i permessi si leggono a ogni
// richiesta, cosi' uno tolto smette di valere subito.
import { areaDi, normalizza, puo } from '../features/permessi-mod.js';

const PERMESSI = Symbol('permessi');
export function creaGuardie({ currentUser, identitaDi, managers }) {
  // `null`: e' il canale suo, può tutto
  function permessiMod(req) {
    const u = currentUser(req);
    if (!u || u.role !== 'moderatore') return null;
    return (req[PERMESSI] ??= normalizza(managers.get(u.login, identitaDi(u))?.permessi));
  }
  const puoFare = (req, area, livello = 1) => { const p = permessiMod(req); return !!currentUser(req) && (!p || puo(p, area, livello)); };
  const passa = (livello) => (req, res, next) => {
    if (!currentUser(req)) return res.status(401).json({ errore: 'non autenticato' });
    const p = permessiMod(req);
    if (!p) return next();
    const area = areaDi(req.method, req.route?.path);
    if (puo(p, area, livello)) return next();
    if (!area || area === 'streamer') return res.status(403).json({ errore: 'solo il proprietario del canale può farlo' });
    return res.status(403).json({ errore: 'questo permesso te lo dà chi ha il canale', codice: 'permesso', area });
  };
  return { permessiMod, puoFare, requireLogin: passa(1), requireOwner: passa(2) };
}
