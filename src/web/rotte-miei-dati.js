// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PAGINA «I MIEI DATI» degli spettatori (features/miei-dati.js). Chi e' lo
// dice solo la sessione, messa dal ritorno di Twitch o di Kick (server.js), e
// vale MIEI_MS: il resto delle rotte non accetta nomi scritti a mano.
import * as miei from '../features/miei-dati.js';

export const MIEI_MS = 30 * 60_000;

export function chiDiSessione(req, ora = Date.now()) {
  const m = req.session?.mieiDati;
  if (!m || !(ora - Number(m.ts) < MIEI_MS)) return null;
  return miei.chiDa(m);
}

export function montaMieiDati(app, d) {
  const { wrap, paginaMiei, ora = () => Date.now(), log = null, dopoCancella = () => {} } = d;
  const no = (res, codice, stato = 400) => res.status(stato).json({ errore: codice, codice });

  app.get('/miei-dati', (req, res) => { res.set('Cache-Control', 'no-store'); res.sendFile(paginaMiei); });

  app.get('/api/miei-dati', (req, res) => {
    res.set('Cache-Control', 'no-store');
    const c = chiDiSessione(req, ora());
    if (!c) return res.json({ chi: null });
    res.json({ chi: { piattaforma: c.p, login: c.login }, riepilogo: miei.riepilogo(c) });
  });
  app.get('/api/miei-dati/scarica', (req, res) => {
    const c = chiDiSessione(req, ora());
    if (!c) return no(res, 'sessione', 401);
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="socialbot-miei-dati-${c.login}.json"`);
    res.setHeader('Cache-Control', 'no-store');
    res.send(JSON.stringify(miei.esporta(c), null, 2));
  });
  // Si cancella scrivendo il proprio nome: un tasto da solo si preme per sbaglio.
  app.post('/api/miei-dati/cancella', wrap(async (req, res) => {
    const c = chiDiSessione(req, ora());
    if (!c) return no(res, 'sessione', 401);
    if (String(req.body?.conferma || '').trim().toLowerCase() !== c.login) return no(res, 'conferma');
    const fatto = miei.cancella(c);
    log?.info?.(`miei dati: cancellati quelli di ${c.p}:${c.id} (${Object.values(fatto).reduce((a, n) => a + n, 0)} righe)`);
    try { dopoCancella(c); } catch { /* le cache si rifanno da sole */ }
    delete req.session.mieiDati;
    res.json({ ok: true, fatto });
  }));
  app.post('/api/miei-dati/esci', (req, res) => { if (req.session) delete req.session.mieiDati; res.json({ ok: true }); });
}
