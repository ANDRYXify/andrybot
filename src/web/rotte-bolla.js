// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA BOLLA DI SICUREZZA: le rotte (docs/BOLLA.md, la crittografia in src/bolla.js).
//
// Tutte per il proprietario del canale. La passkey non si verifica qui come
// all'ingresso: il segreto che da' (PRF) o apre la serratura o non apre
// niente, ed e' questo a provare che e' lei.
import { bolle } from '../db.js';

const PAROLA_MIN = 10;
const TENTATIVI = 5;
const FINESTRA = 15 * 60_000;
const B64 = /^[A-Za-z0-9_-]{40,90}$/;

export function montaBolla(app, { wrap, requireOwner, currentUser, identitaDi, passkeys, streamers, rimandaFino }) {
  const sbagli = new Map();
  const troppi = (l) => {
    const s = sbagli.get(l);
    if (s && Date.now() - s.da > FINESTRA) sbagli.delete(l);
    return (sbagli.get(l)?.n || 0) >= TENTATIVI;
  };
  const sbagliato = (l) => {
    const s = sbagli.get(l) || { n: 0, da: Date.now() };
    s.n++;
    sbagli.set(l, s);
  };
  const no = (res, codice, stato = 400) => res.status(stato).json({ ok: false, codice });
  const chiusa = (res) => no(res, 'bolla-chiusa', 423);
  const passkeyDi = (b) => {
    const p = b?.passkey;
    return p && typeof p.id === 'string' && p.id.length < 400 && B64.test(String(p.segreto || '')) ? { id: p.id, segreto: p.segreto } : null;
  };

  function stato(req) {
    const user = currentUser(req);
    const b = bolle.di(user.login);
    const mie = passkeys.byLogin(identitaDi(user)).map((p) => p.cred_id);
    return {
      esiste: !!b,
      aperta: bolle.aperta(user.login),
      extra: !!b?.extra,
      sale: b?.sale || '',
      passkey: b ? b.serrature.filter((s) => s.t === 'passkey').map((s) => s.id) : [],
      riserva: !!b?.serrature.some((s) => s.t === 'riserva'),
      mie,
    };
  }

  app.get('/api/bolla', requireOwner, wrap(async (req, res) => {
    res.set('Cache-Control', 'private, no-store');
    res.json(stato(req));
  }));

  app.post('/api/bolla/crea', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    const parola = String(req.body?.parola || '');
    if (bolle.di(login)) return no(res, 'esiste', 409);
    if (parola.length < PAROLA_MIN || parola.length > 200) return no(res, 'misura');
    const riserva = bolle.crea(login, { parola, passkey: passkeyDi(req.body), extra: req.body?.extra === true });
    res.json({ ok: true, riserva, ...stato(req) });
  }));

  app.post('/api/bolla/apri', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    if (troppi(login)) return no(res, 'troppe', 429);
    const b = req.body || {};
    const p = passkeyDi(b);
    const prova = p ? { tipo: 'passkey', segreto: p.segreto, id: p.id }
      : b.riserva ? { tipo: 'riserva', segreto: String(b.riserva).slice(0, 60) }
        : { tipo: 'parola', segreto: String(b.parola || '').slice(0, 200) };
    if (!bolle.apri(login, prova)) { sbagliato(login); return no(res, 'sbagliato'); }
    sbagli.delete(login);
    res.json({ ok: true, ...stato(req) });
  }));

  app.post('/api/bolla/chiudi', requireOwner, wrap(async (req, res) => {
    bolle.chiudi(currentUser(req).login);
    res.json({ ok: true, ...stato(req) });
  }));

  app.post('/api/bolla/passkey', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    const p = passkeyDi(req.body);
    if (!p) return no(res, 'passkey');
    if (!bolle.aperta(login)) return chiusa(res);
    bolle.serrature(login, { via: (s) => s.t === 'passkey' && s.id === p.id, aggiungi: { tipo: 'passkey', segreto: p.segreto, id: p.id } });
    res.json({ ok: true, ...stato(req) });
  }));

  app.delete('/api/bolla/passkey', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    if (!bolle.aperta(login)) return chiusa(res);
    const id = String(req.body?.id || '');
    bolle.serrature(login, { via: (s) => s.t === 'passkey' && s.id === id });
    res.json({ ok: true, ...stato(req) });
  }));

  app.post('/api/bolla/parola', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    const parola = String(req.body?.parola || '');
    if (parola.length < PAROLA_MIN || parola.length > 200) return no(res, 'misura');
    if (!bolle.aperta(login)) return chiusa(res);
    bolle.serrature(login, { via: (s) => s.t === 'parola', aggiungi: { tipo: 'parola', segreto: parola } });
    res.json({ ok: true, ...stato(req) });
  }));

  app.post('/api/bolla/riserva', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    if (!bolle.aperta(login)) return chiusa(res);
    res.json({ ok: true, riserva: bolle.nuovaRiserva(login), ...stato(req) });
  }));

  app.post('/api/bolla/extra', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    if (!bolle.aperta(login)) return chiusa(res);
    bolle.extra(login, req.body?.si === true);
    res.json({ ok: true, ...stato(req) });
  }));

  app.delete('/api/bolla', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    if (!bolle.aperta(login)) return chiusa(res);
    bolle.togli(login);
    res.json({ ok: true, ...stato(req) });
  }));

  // L'invito al prossimo ingresso: «più tardi» lo rimanda, «mai» lo spegne.
  // Si tiene con lo streamer, non nel browser: vale su telefono, tablet e pc.
  app.post('/api/bolla/invito', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    const suo = streamers.get(login);
    const azione = String(req.body?.azione || '');
    if (!suo || !['dopo', 'mai'].includes(azione)) return no(res, 'azione');
    streamers.setSettings(login, { ...(suo.settings || {}), bollaInvito: azione === 'mai' ? { mai: true } : { rimandaFino: rimandaFino() } });
    res.json({ ok: true });
  }));
}

// Cosa sa il pannello appena entra: se proporre la bolla, o se chiedere di aprirla.
export function statoBollaPerPannello(login, settings = {}, ora = Date.now()) {
  const b = bolle.di(login);
  if (b) return { esiste: true, aperta: bolle.aperta(login), invito: false };
  const inv = settings.bollaInvito || {};
  return { esiste: false, aperta: false, invito: !inv.mai && !(inv.rimandaFino > ora) };
}
