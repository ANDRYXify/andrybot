// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'ELENCO DI CHI SEGUI: le rotte (docs/ELENCO.md, la logica in
// src/features/elenco.js).
//
// La radice di pew., telegram., negozio., discord. e dona. arriva qui come
// /elenco/<servizio>. Senza accesso la pagina spiega il servizio e non nomina
// nessuno. L'accesso parte sul sito (Twitch torna solo li') e la chiave torna
// al sottodominio col ponte, come per i colpi.
import crypto from 'node:crypto';
import * as elenco from '../features/elenco.js';
import { creaPonti } from '../features/colpi-accesso.js';
import { paginaElenco } from './pagine-servizio.js';
import { viaLegale } from './legali.js';

const SEGNO_MS = 15 * 60_000;

const T = {
  it: {
    pew: ['Pewpewify', 'Lanci un effetto sulla diretta dello streamer, un suono o un’animazione, con i Bit o con una donazione.', 'lancia un colpo'],
    telegram: ['Gruppo Telegram', 'Il gruppo Telegram del canale, protetto dallo scudo anti-bot: entri con una prova da un tocco.', 'entra nel gruppo'],
    negozio: ['Negozio del canale', 'Il negozio dello streamer: si paga con le monete del canale, che si guadagnano stando in chat e in diretta. Niente soldi.', 'apri il negozio'],
    discord: ['Ruoli Discord', 'Colleghi il tuo account al server Discord dello streamer e i ruoli arrivano da soli.', 'prendi i ruoli'],
    dona: ['Donazioni', 'La pagina per sostenere lo streamer con una donazione, che va a lui.', 'dona'],
    chi: 'Quali dei tuoi streamer ce l’hanno?',
    spiega: (n) => `Accedi con Twitch e ti mostro quali degli streamer che segui hanno ${n} attivo. Leggo solo chi segui, una volta sola: non scrivo niente e la lista non finisce in nessun archivio.`,
    accedi: 'Accedi con Twitch',
    tuoi: (n) => `${n}: chi segui`,
    vuoto: (n) => `Nessuno degli streamer che segui ha ancora ${n} attivo.`,
    come: (n) => `Sei entrato come ${n}.`, esci: 'Esci',
    durata: 'La lista resta qui per sei ore, poi si cancella da sola.',
    casa: 'Scopri SocialBot', privacy: 'Privacy',
  },
  en: {
    pew: ['Pewpewify', 'You fire an effect onto the streamer’s live, a sound or an animation, with Bits or a donation.', 'fire a shot'],
    telegram: ['Telegram group', 'The channel’s Telegram group, guarded by the anti-bot shield: you get in with a one-tap check.', 'join the group'],
    negozio: ['Channel shop', 'The streamer’s shop: you pay with channel coins, earned by being in chat and on the live. No money.', 'open the shop'],
    discord: ['Discord roles', 'You link your account to the streamer’s Discord server and the roles arrive on their own.', 'get the roles'],
    dona: ['Donations', 'The page to support the streamer with a donation, which goes to them.', 'donate'],
    chi: 'Which of your streamers have it?',
    spiega: (n) => `Sign in with Twitch and I will show you which of the streamers you follow have ${n} on. I only read who you follow, once: I write nothing and the list is not stored anywhere.`,
    accedi: 'Sign in with Twitch',
    tuoi: (n) => `${n}: who you follow`,
    vuoto: (n) => `None of the streamers you follow has ${n} on yet.`,
    come: (n) => `Signed in as ${n}.`, esci: 'Sign out',
    durata: 'The list stays here for six hours, then it deletes itself.',
    casa: 'Discover SocialBot', privacy: 'Privacy',
  },
  es: {
    pew: ['Pewpewify', 'Lanzas un efecto en el directo del streamer, un sonido o una animación, con Bits o con una donación.', 'lanza un disparo'],
    telegram: ['Grupo de Telegram', 'El grupo de Telegram del canal, protegido por el escudo antibots: entras con una prueba de un toque.', 'entra en el grupo'],
    negozio: ['Tienda del canal', 'La tienda del streamer: se paga con las monedas del canal, que se ganan estando en el chat y en el directo. Sin dinero.', 'abre la tienda'],
    discord: ['Roles de Discord', 'Vinculas tu cuenta al servidor de Discord del streamer y los roles llegan solos.', 'consigue los roles'],
    dona: ['Donaciones', 'La página para apoyar al streamer con una donación, que va para él.', 'dona'],
    chi: '¿Cuáles de tus streamers lo tienen?',
    spiega: (n) => `Entra con Twitch y te muestro cuáles de los streamers que sigues tienen ${n} activo. Solo leo a quién sigues, una vez: no escribo nada y la lista no se guarda en ningún archivo.`,
    accedi: 'Entrar con Twitch',
    tuoi: (n) => `${n}: a quién sigues`,
    vuoto: (n) => `Ninguno de los streamers que sigues tiene todavía ${n} activo.`,
    come: (n) => `Has entrado como ${n}.`, esci: 'Salir',
    durata: 'La lista se queda aquí seis horas y luego se borra sola.',
    casa: 'Descubre SocialBot', privacy: 'Privacidad',
  },
};

const VIA = {
  pew: (l) => `/u/${l}/colpo`, telegram: (l) => `/telegram/${l}`, negozio: (l) => `/u/${l}/negozio`,
  discord: (l) => `/collega/${l}`, dona: (l) => `/dona/${l}`,
};

export function montaElenco(app, { config, auth, helix, ritira, streamers, eLoginNostro, attivo, extRateOk, requireOwner, currentUser, notFound, log }) {
  const liste = elenco.creaListe();
  const ponti = creaPonti();
  const host = (s) => ({ pew: config.pewHost, telegram: config.telegramHost, negozio: config.negozioHost, discord: config.discordHost, dona: config.donaHost })[s] || '';
  const qui = (req) => String(req.hostname || '').toLowerCase();
  const sulSuo = (req, s) => !!host(s) && qui(req) === host(s);
  const urlCanale = (s, l) => (host(s) ? `https://${host(s)}/${l}` : config.baseUrl + VIA[s](l));
  // su un sottodominio vale solo il suo servizio
  const servizio = (req) => {
    const s = String(req.params.servizio || '');
    if (!elenco.eServizio(s)) return '';
    const altro = elenco.SERVIZI.find((x) => host(x) && host(x) === qui(req));
    return !altro || altro === s ? s : '';
  };
  const ioDi = (req) => {
    const io = liste.chi(req.session?.elenco);
    if (!io && req.session?.elenco) delete req.session.elenco;
    return io;
  };

  app.get('/elenco/:servizio', (req, res) => {
    const s = servizio(req);
    if (!s) return notFound(res);
    const l = elenco.lingua(req.get('accept-language'));
    const t = T[l];
    const [nome, dida, azione] = t[s];
    const io = ioDi(req);
    const vie = [{ href: config.baseUrl + '/', testo: t.casa, spento: true }, { href: viaLegale('privacy', l), testo: t.privacy }];
    let pagina;
    if (io) {
      const voci = elenco.incrocia(io.seguiti, s, {
        esiste: (x) => eLoginNostro(x) && !!streamers.get(x),
        settingsDi: (x) => streamers.get(x)?.settings,
        attivo,
      }).map((v) => ({ nome: v.nome, href: urlCanale(s, v.login), dida: azione }));
      pagina = paginaElenco(l, { titolo: `${t.tuoi(nome)} · SocialBot`, h1: t.tuoi(nome), dida, voci, vuoto: t.vuoto(nome),
        note: [{ testo: `${t.come(io.nome)} ${t.durata}`, via: { href: `/elenco/${s}/esci`, testo: t.esci } }], vie });
    } else {
      pagina = paginaElenco(l, { titolo: `${nome} · SocialBot`, h1: nome, dida,
        tuo: config.twitchClientId ? { titolo: t.chi, testo: t.spiega(nome), via: { href: `/elenco/${s}/accedi`, testo: t.accedi } } : null,
        vie });
    }
    res.set('Cache-Control', 'private, no-store').set('Vary', 'Accept-Language, Cookie');
    res.type('html').send(pagina);
  });

  app.get('/elenco/:servizio/accedi', (req, res) => {
    const s = servizio(req);
    if (!s) return notFound(res);
    if (!config.twitchClientId) return res.redirect(`/elenco/${s}`);
    if (sulSuo(req, s)) {
      const segno = crypto.randomBytes(16).toString('hex');
      req.session.elencoSegno = { segno, servizio: s, ts: Date.now() };
      return res.redirect(`${config.baseUrl}/elenco/${s}/accedi?segno=${segno}`);
    }
    if (!extRateOk('elenco:' + String(req.ip || ''))) return res.redirect(`/elenco/${s}`);
    const segno = host(s) && /^[a-f0-9]{32}$/.test(String(req.query.segno || '')) ? String(req.query.segno) : '';
    const state = crypto.randomBytes(16).toString('hex');
    req.session.elencoFlow = { state, servizio: s, ts: Date.now(), ...(segno ? { segno } : {}) };
    res.redirect(auth.authUrl([elenco.PERMESSO], state));
  });

  // L'altra sponda del ponte: il biglietto vale solo col segno che questo
  // browser si e' preso partendo, e si brucia comunque.
  app.get('/elenco/:servizio/entra', (req, res) => {
    const s = servizio(req);
    if (!s) return notFound(res);
    const g = req.session?.elencoSegno;
    if (req.session) delete req.session.elencoSegno;
    const chiave = g && g.servizio === s && Date.now() - g.ts < SEGNO_MS
      ? ponti.prendi(String(req.query.b || ''), { canale: s, segno: g.segno }) : null;
    if (chiave) req.session.elenco = chiave;
    res.redirect(sulSuo(req, s) ? '/' : `/elenco/${s}`);
  });

  // Un link, come /auth/logout: da un altro sito non si esce.
  app.get('/elenco/:servizio/esci', (req, res) => {
    const s = servizio(req);
    if (!s) return notFound(res);
    if (String(req.get('Sec-Fetch-Site') || '') !== 'cross-site') {
      liste.togli(req.session?.elenco);
      if (req.session) delete req.session.elenco;
    }
    res.redirect(sulSuo(req, s) ? '/' : `/elenco/${s}`);
  });

  // Il pannello: in quali elenchi compare il canale.
  app.get('/api/elenchi', requireOwner, (req, res) => {
    const login = currentUser(req).login;
    const settings = streamers.get(login)?.settings;
    res.json({ voci: elenco.SERVIZI.map((s) => ({
      servizio: s, attivo: !!attivo(s, login), visibile: elenco.visibile(settings, s),
      indirizzo: host(s) ? `https://${host(s)}/` : `${config.baseUrl}/elenco/${s}`,
    })) });
  });
  app.post('/api/elenchi', requireOwner, (req, res) => {
    const login = currentUser(req).login;
    const s = String(req.body?.servizio || '');
    if (!elenco.eServizio(s) || typeof req.body?.visibile !== 'boolean') return res.status(400).json({ ok: false });
    const suo = streamers.get(login);
    streamers.setSettings(login, elenco.conVisibile(suo?.settings, s, req.body.visibile));
    res.json({ ok: true, visibile: req.body.visibile });
  });

  // Il ritorno da Twitch, chiamato per primo da /auth/callback: true se il giro
  // era il nostro.
  async function ritorno(req, res) {
    const f = req.session?.elencoFlow;
    if (!f) return false;
    delete req.session.elencoFlow;
    if (!f.state || req.query.state !== f.state) return false;
    const corto = !!(f.segno && host(f.servizio));
    const torna = corto ? `https://${host(f.servizio)}/` : `/elenco/${f.servizio}`;
    if (req.query.error || Date.now() - f.ts > SEGNO_MS) { res.redirect(torna); return true; }
    try {
      const t = await auth.exchangeCode(String(req.query.code || ''));
      try {
        const v = await auth.validate(t.accessToken);
        if (v?.userId && (v.scopes || []).includes(elenco.PERMESSO)) {
          const seguiti = await elenco.leggiSeguiti(v.userId, (query) => helix._request('GET', '/channels/followed', { query, token: t.accessToken }));
          const chiave = liste.metti({ login: v.login, nome: v.display || v.login, seguiti });
          if (corto) {
            const b = ponti.apri({ canale: f.servizio, chiave, segno: f.segno });
            res.redirect(`https://${host(f.servizio)}/elenco/${f.servizio}/entra?b=${b}`);
            return true;
          }
          req.session.elenco = chiave;
        }
      } finally {
        ritira('twitch', t.accessToken).catch(() => {});
      }
    } catch (e) { log.warn('elenco di chi segui:', e?.message || e); }
    res.redirect(torna);
    return true;
  }
  return { ritorno };
}
