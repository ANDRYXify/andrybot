// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// MODERARE DALLA CHAT DELLO STUDIO (docs/DIRETTA.md, «Moderare dalla chat»).
// La pagina dice quale riga e cosa farne. Qui si guarda chi può, su quale
// piattaforma si va, e si dà un nome a quello che non è andato.
const MASSIMO = { twitch: 14 * 86400, kick: 7 * 86400 };
const REGISTRO = { cancella: 'cancella', pausa: 'timeout', ban: 'ban', riammetti: 'sbanna' };
const NOTIZIA = { cancella: 'cancellato', pausa: 'timeout', ban: 'ban' };

// I motivi arrivano a parole, uguali per le due piattaforme: la pagina li dice in tre lingue.
export const codiceDi = (motivo = '') => (/permess/.test(motivo) ? 'permessi' : /troppe/.test(motivo) ? 'troppe' : /non (posso|si può)/.test(motivo) ? 'intoccabile' : 'errore');

export function montaModera(app, { requireOwner, wrap, currentUser, piattaforme, registra, dillo }) {
  app.post('/api/studio/modera', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login.toLowerCase(), b = req.body || {}, cosa = String(b.cosa || ''), dove = String(b.piattaforma || 'twitch');
    const p = Object.hasOwn(piattaforme, dove) ? piattaforme[dove] : null;
    if (!p) return res.status(400).json({ errore: 'Su questa piattaforma non si modera da qui.', codice: 'piattaforma' });
    const uid = /^\d{1,20}$/.test(b.uid) ? String(b.uid) : '', mid = /^[\w-]{8,64}$/.test(b.mid) ? String(b.mid) : '', chi = String(b.chi || '').toLowerCase().slice(0, 40);
    if (!Object.hasOwn(REGISTRO, cosa) || !(cosa === 'cancella' ? mid : uid)) return res.status(400).json({ errore: 'Riga non valida.', codice: 'dati' });
    if (!p.puo(login)) return res.status(403).json({ errore: 'Servono i permessi di moderazione.', codice: 'permessi' });
    const chiesti = Math.min(MASSIMO[dove], Math.max(1, Math.round(Number(b.secondi)) || 600)), secondi = dove === 'kick' ? Math.ceil(chiesti / 60) * 60 : chiesti;
    const motivo = String(b.motivo || '').trim().slice(0, 100);
    const r = await (cosa === 'cancella' ? p.mod.deleteMessage(login, mid)
      : cosa === 'riammetti' ? p.mod.unbanUser(login, uid)
      : p.mod.timeoutUser(login, uid, cosa === 'ban' ? 0 : secondi, motivo)).catch(() => null);
    registra(login, { login: chi, userId: uid, piattaforma: dove, azione: REGISTRO[cosa], motivo: motivo ? 'dallo Studio: ' + motivo : 'dallo Studio', esito: r?.ok ? 'fatto' : 'fallito', fuoriAttacco: true });
    if (!r?.ok) return res.json({ ok: false, codice: codiceDi(r?.motivo) });
    // Gli schermi non aspettano che la piattaforma lo racconti: dirlo due volte non toglie niente in più.
    if (NOTIZIA[cosa]) dillo(login, { piattaforma: dove, tipo: NOTIZIA[cosa], id: mid, user: chi, userId: uid, durata: cosa === 'pausa' ? secondi : 0 });
    res.json({ ok: true, ...(cosa === 'pausa' ? { secondi } : {}) });
  }));
}
