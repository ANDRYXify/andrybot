// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA PAGINA CONTATTI e i messaggi che arrivano da li' (features/contatti.js).
// Scrivere costa una prova di lavoro e sta sotto due tetti (per indirizzo e in
// tutto), come la richiesta di aiuto per entrare. Leggerli e' dell'admin.
import { verificaSfida } from '../features/ingresso-prova.js';
import { tetto } from '../features/ingresso.js';
import * as contatti from '../features/contatti.js';

export function montaContatti(app, d) {
  const { wrap, requireAdmin, currentUser = () => null, store, chiaveProva, paginaContatti, avvisaAdmin = async () => {},
    baseUrl = '', ora = () => Date.now(), log = null } = d;
  const ip = (req) => String(req.ip || req.socket?.remoteAddress || '?');
  const no = (res, codice, stato = 400) => res.status(stato).json({ errore: codice, codice });

  app.get('/contatti', (req, res) => { res.set('Cache-Control', 'no-store'); res.sendFile(paginaContatti); });

  app.post('/api/contatti', wrap(async (req, res) => {
    if (!tetto('contatti|' + ip(req), 5, 3_600_000, ora()) || !tetto('contatti|tutti', 60, 3_600_000, ora())) return no(res, 'troppe', 429);
    const p = verificaSfida({ sfida: req.body?.sfida, numero: req.body?.numero, chiave: chiaveProva, scopo: 'contatti', brucia: (s, sc) => store.brucia(s, sc), ora: ora() });
    if (!p.ok) return no(res, 'prova');
    const { messaggio, errore } = contatti.messaggioDa(req.body, { conto: currentUser(req)?.login || '', ora: ora() });
    if (errore) return no(res, errore);
    contatti.salva(messaggio);
    avvisaAdmin(contatti.avvisoPer(messaggio, baseUrl)).catch((e) => log?.warn?.('messaggio dal sito, avviso non partito:', e?.message || e));
    res.json({ ok: true });
  }));

  app.get('/api/admin/contatti', requireAdmin, (req, res) => {
    res.set('Cache-Control', 'no-store');
    res.json({ voci: contatti.elenco() });
  });
  app.post('/api/admin/contatti/letto', requireAdmin, (req, res) => {
    if (!contatti.segnaLetto(String(req.body?.id || ''), req.body?.letto !== false)) return no(res, 'id', 404);
    res.json({ ok: true });
  });
}
