// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA BOLLA DI SICUREZZA: le rotte (docs/BOLLA.md, la crittografia in src/bolla.js).
//
// Tutte per il proprietario del canale. La passkey non si verifica qui come
// all'ingresso: il segreto che da' (PRF) o apre la serratura o non apre
// niente, ed e' questo a provare che e' lei. Lo stesso vale per il dispositivo
// che la apre da solo quando comincia una live: la sua chiave non lascia il
// browser, e quello che manda o apre la sua serratura o niente.
import { bolle } from '../db.js';
import { nomeDispositivo } from '../features/studio-dispositivi.js';

const PAROLA_MIN = 10;
const TENTATIVI = 5;
const FINESTRA = 15 * 60_000;
const B64 = /^[A-Za-z0-9_-]{40,90}$/;
const ID = /^[A-Za-z0-9_-]{16,64}$/;
const DISPOSITIVI_MAX = 10;

export function montaBolla(app, { wrap, requireOwner, currentUser, identitaDi, passkeys, streamers, inOnda = () => false }) {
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

  const dispositivoDi = (b) => {
    const d = b?.dispositivo;
    return d && ID.test(String(d.id || '')) && B64.test(String(d.segreto || '')) ? { id: d.id, segreto: d.segreto, nome: nomeDispositivo(d.nome) } : null;
  };
  const suo = (login, id) => bolle.di(login)?.serrature.some((s) => s.t === 'dispositivo' && s.id === id);

  function stato(req) {
    const user = currentUser(req);
    const b = bolle.di(user.login);
    const mie = passkeys.byLogin(identitaDi(user)).map((p) => p.cred_id);
    return {
      esiste: !!b,
      aperta: bolle.aperta(user.login),
      apposta: bolle.chiusaApposta(user.login),
      extra: !!b?.extra,
      sale: b?.sale || '',
      passkey: b ? b.serrature.filter((s) => s.t === 'passkey').map((s) => s.id) : [],
      riserva: !!b?.serrature.some((s) => s.t === 'riserva'),
      dispositivi: b ? b.serrature.filter((s) => s.t === 'dispositivo').map((s) => ({ id: s.id, nome: s.nome || '', quando: s.quando || 0 })) : [],
      fine: !!streamers.get(user.login)?.settings?.bollaFine,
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
    const p = passkeyDi(b), d = dispositivoDi(b);
    // Un dispositivo tolto riprova da solo a ogni live: se contasse fra gli
    // sbagli, chiuderebbe fuori la persona.
    if (d && !suo(login, d.id)) return no(res, 'dispositivo', 409);
    const prova = p ? { tipo: 'passkey', segreto: p.segreto, id: p.id }
      : d ? { tipo: 'dispositivo', segreto: d.segreto, id: d.id }
      : b.riserva ? { tipo: 'riserva', segreto: String(b.riserva).slice(0, 60) }
        : { tipo: 'parola', segreto: String(b.parola || '').slice(0, 200) };
    if (!bolle.apri(login, prova)) { sbagliato(login); return no(res, 'sbagliato'); }
    sbagli.delete(login);
    res.json({ ok: true, ...stato(req) });
  }));

  app.post('/api/bolla/chiudi', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    bolle.chiudi(login, { apposta: inOnda(login) });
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

  app.post('/api/bolla/dispositivo', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    const d = dispositivoDi(req.body);
    if (!d) return no(res, 'dispositivo');
    if (!bolle.aperta(login)) return chiusa(res);
    const altri = bolle.di(login).serrature.filter((s) => s.t === 'dispositivo' && s.id !== d.id).reverse().sort((x, y) => (y.quando || 0) - (x.quando || 0));
    const via = new Set([d.id, ...altri.slice(DISPOSITIVI_MAX - 1).map((s) => s.id)]);
    bolle.serrature(login, { via: (s) => s.t === 'dispositivo' && via.has(s.id), aggiungi: { tipo: 'dispositivo', segreto: d.segreto, id: d.id, altro: { nome: d.nome, quando: Date.now() } } });
    res.json({ ok: true, ...stato(req) });
  }));

  app.delete('/api/bolla/dispositivo', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    if (!bolle.aperta(login)) return chiusa(res);
    const id = String(req.body?.id || '');
    bolle.serrature(login, { via: (s) => s.t === 'dispositivo' && s.id === id });
    res.json({ ok: true, ...stato(req) });
  }));

  // «Richiudila quando la live finisce»: la chiude il bot (_fineAttivita).
  app.post('/api/bolla/fine', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    const chi = streamers.get(login);
    if (!chi) return no(res, 'azione');
    streamers.setSettings(login, { ...(chi.settings || {}), bollaFine: req.body?.si === true });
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

  // «Non mi interessa», dalla campanella. Si tiene con lo streamer, non nel
  // browser: vale su telefono, tablet e pc.
  app.post('/api/bolla/invito', requireOwner, wrap(async (req, res) => {
    const login = currentUser(req).login;
    const chi = streamers.get(login);
    if (!chi || req.body?.azione !== 'mai') return no(res, 'azione');
    streamers.setSettings(login, { ...(chi.settings || {}), bollaInvito: { mai: true } });
    res.json({ ok: true });
  }));
}
