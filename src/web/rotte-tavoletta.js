// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA TAVOLETTA (docs/GRAFICA-TAVOLO.md): un iPad, un tablet o un telefono che
// disegna sull'editor grafico aperto nell'app.
//
// Il tratto va dal dispositivo al computer in WebRTC, cifrato da un capo
// all'altro; qui passano solo i segnali per trovarsi, come per le fotocamere
// dello Studio. E' una stanza a parte, con un salotto suo: chi disegna non entra
// nella regia della diretta, e il ponte da fuori casa qui non c'e'.
//
// Dei dispositivi non resta niente: l'elenco vive in memoria, e al riavvio si
// inquadra di nuovo il QR.
import { flussoSse, MOTIVI_CAM } from './rotte-dispositivi.js';

const MOTIVI = Object.freeze({
  ...MOTIVI_CAM,
  troppi: 'All’editor ci sono già tutti i dispositivi che può tenere: staccane uno dal computer.',
  sconosciuto: 'Questo dispositivo è stato staccato: inquadra di nuovo il QR nell’editor.',
  'nessuna-regia': 'L’editor non è aperto: apri una grafica nell’app.',
});

export function montaTavoletta(app, { salotto, requireOwner, loginDi, eLoginNostro, pagina, baseUrl }) {
  const camDi = (req, res) => {
    const b = req.body || {}, login = String(b.canale || '').toLowerCase(), r = eLoginNostro(login) ? salotto.riconosci(login, b.id, b.chiave) : null;
    if (!r) { res.status(401).json({ errore: MOTIVI.sconosciuto, tolto: true }); return null; }
    return { login, id: r.id };
  };
  const esito = (res, r, stato = 409) => (r.ok ? res.json({ ok: true }) : res.status(r.motivo === 'fretta' ? 429 : stato).json({ errore: MOTIVI[r.motivo] || 'Non riesco a collegare il dispositivo.', motivo: r.motivo }));
  const privato = (res) => res.set('Cache-Control', 'private, no-store');

  // ---- il dispositivo
  app.get(['/tavoletta', '/tavoletta/:token'], (req, res) => {
    res.set({ 'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer' });
    res.sendFile(pagina);
  });
  app.post('/api/tavoletta/entra', (req, res) => {
    if (!salotto.permesso(`ip:entra:${req.ip || ''}`, 10)) return esito(res, { motivo: 'fretta' });
    const b = req.body || {}, r = salotto.entra({ token: String(b.token || ''), codice: String(b.codice || ''), nome: b.nome });
    if (!r.ok) return esito(res, r, r.motivo === 'invito' ? 404 : 409);
    privato(res).json({ canale: r.login, id: r.id, chiave: r.chiave });
  });
  app.post('/api/tavoletta/biglietto', (req, res) => {
    const c = camDi(req, res); if (!c) return;
    privato(res).json({ biglietto: salotto.biglietto(c.login, c.id) });
  });
  app.get('/api/tavoletta/eventi', (req, res) => {
    const b = salotto.usaBiglietto(req.query.b);
    if (!b) return res.status(401).json({ errore: MOTIVI.sconosciuto });
    const { scrivi, allaFine } = flussoSse(req, res), r = salotto.apriDispositivo(b.login, b.id, scrivi);
    if (!r.ok) { scrivi(r.motivo === 'troppi' ? 'troppi' : 'tolto', {}); return; }
    scrivi('pronto', { regia: r.regia, giro: r.giro });
    allaFine(() => salotto.chiudiDispositivo(b.login, b.id, scrivi));
  });
  app.post('/api/tavoletta/segnale', (req, res) => {
    const c = camDi(req, res); if (!c) return;
    esito(res, salotto.dalDispositivo(c.login, c.id, { tipo: req.body?.tipo, dati: req.body?.dati }));
  });
  app.post('/api/tavoletta/ice', (req, res) => {
    const c = camDi(req, res); if (!c) return;
    privato(res).json(salotto.ice(c.login));
  });
  app.post('/api/tavoletta/esci', (req, res) => {
    const c = camDi(req, res); if (!c) return;
    salotto.togli(c.login, c.id);
    res.json({ ok: true });
  });

  // ---- l'editor
  app.post('/api/tavolo/invito', requireOwner, (req, res) => {
    const i = salotto.invita(loginDi(req));
    privato(res).json({ ...i, url: `${baseUrl}/tavoletta/${i.token}` });
  });
  app.post('/api/tavolo/togli/:id', requireOwner, (req, res) => {
    salotto.togli(loginDi(req), req.params.id);
    res.json({ ok: true });
  });
  app.get('/api/tavolo/eventi', requireOwner, (req, res) => {
    const login = loginDi(req), id = String(req.query.r || '');
    if (!/^[a-z0-9]{8,24}$/.test(id)) return res.status(400).json({ errore: 'finestra senza nome' });
    const { scrivi, allaFine } = flussoSse(req, res);
    salotto.apriRegia(login, { id, scrivi });
    scrivi('pronto', {});
    allaFine(() => salotto.chiudiRegia(login, id));
  });
  app.post('/api/tavolo/segnale', requireOwner, (req, res) => {
    const b = req.body || {};
    esito(res, salotto.dallaRegia(loginDi(req), String(b.r || ''), { a: b.a, tipo: b.tipo, dati: b.dati }));
  });
  app.get('/api/tavolo/ice', requireOwner, (req, res) => {
    privato(res).json(salotto.ice(loginDi(req)));
  });
}
