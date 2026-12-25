// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LE ROTTE DELL'APP PER IL COMPUTER (features/app-studio.js). Due porte:
//  · la sessione del proprietario (`requireOwner`): modulo, abbinamento, com'e' andata;
//  · il gettone dell'app (`chiApp`): le chiavi per trasmettere, il racconto della
//    diretta, l'ingresso nella finestra. Lo ha solo il processo principale
//    dell'app, mai la pagina: una pagina bucata non legge le chiavi.
import { tetto } from '../features/ingresso.js';
import * as beta from '../features/app-studio.js';

export function montaApp(app, d) {
  const { wrap, requireOwner, requireAdmin, currentUser, aperta = () => true, abilitato = () => true, destinazioniPer, entra, apriStudio = () => {}, paginaCollega, paginaBolla,
    scarichi = () => ({}), avvisaAdmin = async () => {}, ora = () => Date.now(), log = null } = d;
  const no = (res, codice, stato = 400, piu = {}) => res.status(stato).json({ errore: codice, codice, ...piu });
  const mio = (req) => currentUser(req).login;
  const chiApp = (req, res, next) => {
    const m = /^Bearer (\S+)$/.exec(String(req.get('authorization') || ''));
    const chi = m && aperta() ? beta.chiGettone(m[1], ora()) : null;
    if (!chi || !abilitato(chi.login)) return no(res, 'gettone', 401);
    req.abbinato = chi;
    next();
  };
  const vesti = (login) => {
    const s = beta.leggi(login);
    const sue = scarichi(login);
    return { aperta: aperta(), versione: d.versioneApp?.(login) || '', iscritto: s.iscritto, scarichi: s.iscritto ? Object.keys(sue).filter((k) => sue[k]) : [],
      dispositivi: s.dispositivi.map(({ id, nome, sistema, creato, visto }) => ({ id, nome, sistema, creato, visto })), daRaccontare: beta.daRaccontare(login, ora()) };
  };

  setInterval(beta.pulisci, 6 * 3_600_000).unref?.();

  app.get('/api/app', requireOwner, (req, res) => { res.set('Cache-Control', 'private, no-store'); res.json(vesti(mio(req))); });
  app.post('/api/app/iscrizione', requireOwner, wrap(async (req, res) => {
    if (!aperta()) return no(res, 'chiusa', 403);
    const { iscritto, errore } = beta.iscrizioneDa(req.body, ora());
    if (errore) return no(res, errore);
    const login = mio(req), nuovo = !beta.leggi(login).iscritto;
    beta.iscrivi(login, iscritto);
    apriStudio(login);
    if (nuovo) avvisaAdmin({ chiave: 'app-' + login, oggetto: 'Un iscritto alla beta di SocialBot Studio', testo: `#${login} vuole provare SocialBot Studio su ${iscritto.sistemi.join(' e ')}.${iscritto.note ? '\n\n' + iscritto.note : ''}` }).catch((e) => log?.warn?.('beta app, avviso non partito:', e?.message || e));
    res.json(vesti(login));
  }));
  app.post('/api/app/esci', requireOwner, (req, res) => { beta.esci(mio(req)); res.json(vesti(mio(req))); });
  app.post('/api/app/esito', requireOwner, wrap(async (req, res) => {
    const { esito, errore } = beta.esitoDa(req.body, ora());
    if (errore) return no(res, errore);
    const login = mio(req), id = String(req.body?.id || '');
    if (!beta.racconta(login, id, esito)) return no(res, 'diretta', 404);
    if (esito.voto === 'male') avvisaAdmin({ chiave: 'app-esito-' + id, oggetto: 'Beta dell\'app: una diretta andata male', testo: `#${login}: ${esito.cose.join(', ') || 'senza dettagli'}.${esito.note ? '\n\n' + esito.note : ''}` }).catch((e) => log?.warn?.('beta app, avviso non partito:', e?.message || e));
    res.json(vesti(login));
  }));
  app.post('/api/app/dispositivi/:id/togli', requireOwner, (req, res) => { beta.togliDispositivo(mio(req), String(req.params.id)); res.json(vesti(mio(req))); });
  app.get('/app/scarica/:sistema', requireOwner, (req, res) => {
    const dove = beta.leggi(mio(req)).iscritto && beta.SISTEMI.includes(req.params.sistema) ? scarichi(mio(req))[req.params.sistema] : '';
    if (!dove) return res.redirect('/#studio');
    beta.presa(mio(req));
    res.redirect(dove);
  });

  // ── L'ABBINAMENTO ──────────────────────────────────────────────────────
  app.get('/app/collega', (req, res) => { res.set('Cache-Control', 'no-store'); res.sendFile(paginaCollega); });
  // La passkey che apre la bolla, per l'app sul Mac: li' dentro il Portachiavi non
  // risponde (docs/BOLLA.md, «Dall'app sul Mac»). La pagina usa le rotte della bolla.
  app.get('/app/bolla', (req, res) => { res.set('Cache-Control', 'no-store'); res.sendFile(paginaBolla); });
  app.get('/api/app/collega', (req, res) => {
    const u = currentUser(req);
    res.set('Cache-Control', 'no-store');
    res.json({ canale: u && u.role !== 'moderatore' ? u.login : '', nome: u?.display || u?.login || '', delegato: u?.role === 'moderatore', iscritto: !!u && u.role !== 'moderatore' && !!beta.leggi(u.login).iscritto });
  });
  app.post('/api/app/autorizza', requireOwner, (req, res) => {
    const login = mio(req);
    if (!aperta() || !beta.leggi(login).iscritto) return no(res, 'iscrizione', 403);
    if (!abilitato(login)) return no(res, 'conto', 403);
    const codice = beta.nuovoCodice(login, { sfida: req.body?.sfida, nome: req.body?.nome, sistema: req.body?.sistema }, ora());
    if (!codice) return no(res, 'richiesta');
    res.set('Cache-Control', 'no-store');
    res.json({ codice });
  });
  app.post('/api/app/scambia', (req, res) => {
    if (!tetto('app-scambia|' + String(req.ip || '?'), 20, 600_000, ora())) return no(res, 'troppe', 429);
    const r = beta.scambia(String(req.body?.codice || ''), String(req.body?.verificatore || ''), ora());
    if (!r) return no(res, 'codice', 403);
    log?.info?.(`app abbinata a #${r.login}`);
    res.set('Cache-Control', 'no-store');
    res.json({ canale: r.login, gettone: r.gettone });
  });

  // ── COL GETTONE DELL'APP ───────────────────────────────────────────────
  app.get('/app/entra', chiApp, wrap(async (req, res) => {
    if (!entra(req, req.abbinato.login)) return no(res, 'conto', 403);
    res.redirect('/?finestra=studio#studio');
  }));
  app.post('/api/app/chiavi', chiApp, wrap(async (req, res) => {
    res.set('Cache-Control', 'no-store');
    const r = await destinazioniPer(req.abbinato.login, req.body?.destinazioni, req.body?.formato === 'v' ? 'v' : 'o');
    if (r.errore) return res.status(r.stato || 400).json({ errore: r.errore, motivo: r.motivo, permesso: r.permesso });
    res.json({ destinazioni: r.destinazioni, chiuse: r.chiuse });
  }));
  app.post('/api/app/diretta', chiApp, (req, res) => {
    if (!beta.diretta(req.abbinato.login, req.body, { ora: ora(), app: true })) return no(res, 'diretta');
    res.json({ ok: true });
  });
  // lo stesso diario, dallo Studio aperto nel browser
  app.post('/api/app/diario', requireOwner, (req, res) => {
    if (!aperta() || !beta.diretta(mio(req), req.body, { ora: ora() })) return no(res, 'diretta');
    res.json({ ok: true });
  });
  app.get('/api/app/versione', chiApp, (req, res) => res.json({ versione: d.versioneApp?.(req.abbinato.login) || '', pacchetto: beta.SISTEMI.includes(req.query.sistema) ? d.pacchettoApp?.(req.query.sistema, req.abbinato.login) || null : null }));

  app.get('/api/admin/app-studio', requireAdmin, (req, res) => { res.set('Cache-Control', 'private, no-store'); res.json(beta.riassunto(ora())); });
}
