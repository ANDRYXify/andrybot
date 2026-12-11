// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live

(function () {
  'use strict';
  const { L, el, chiama, errore } = window.SB_INGRESSO;
  const scatola = document.getElementById('miei');
  document.title = L('I miei dati', 'My data', 'Mis datos') + ' | SocialBot';
  const logo = scatola.querySelector('img');
  const metti = (...x) => { scatola.replaceChildren(logo); scatola.append(...x.filter(Boolean)); };
  const NOMI = {
    points: () => L('Le tue monete', 'Your coins', 'Tus monedas'),
    monete_lotti: () => L('Le monete in scadenza', 'Coins about to expire', 'Las monedas por caducar'),
    monete_mov: () => L('I movimenti delle monete', 'Coin movements', 'Movimientos de monedas'),
    messages: () => L('I tuoi messaggi in chat', 'Your chat messages', 'Tus mensajes en el chat'),
    presenze: () => L('Le dirette a cui sei passato', 'The streams you stopped by', 'Los directos en los que estuviste'),
    watchtime: () => L('Il tempo di visione', 'Watch time', 'El tiempo de visualización'),
    user_memories: () => L('Quello che il bot ricorda di te', 'What the bot remembers about you', 'Lo que el bot recuerda de ti'),
    friends: () => L('Quanto il bot ti conosce', 'How well the bot knows you', 'Cuánto te conoce el bot'),
    arena_emote: () => L('Le tue emote nell’arena', 'Your emotes in the arena', 'Tus emotes en la arena'),
    vips: () => L('I VIP che hai avuto', 'The VIP status you had', 'Los VIP que tuviste'),
    negozio_borsa: () => L('La tua borsa del negozio', 'Your shop bag', 'Tu bolsa de la tienda'),
    negozio_bozze: () => L('Gli acquisti lasciati a metà', 'Purchases left halfway', 'Compras a medias'),
    negozio_acquisti: () => L('I tuoi acquisti (restano allo streamer, senza il tuo nome)', 'Your purchases (they stay with the streamer, without your name)', 'Tus compras (se quedan con el streamer, sin tu nombre)'),
    discord_link: () => L('Il collegamento con Discord', 'The Discord link', 'El enlace con Discord'),
    walkon: () => L('Il tuo walk-on', 'Your walk-on', 'Tu walk-on'),
    walkon_entrate: () => L('Le entrate del walk-on', 'Walk-on entrances', 'Las entradas del walk-on'),
    walkon_posta: () => L('La mail del walk-on', 'The walk-on email', 'El correo del walk-on'),
    walkon_registro: () => L('La storia del walk-on', 'Walk-on history', 'La historia del walk-on'),
    pew_bit: () => L('I Bit sulla pagina dei colpi', 'Bits on the shots page', 'Los Bits en la página de disparos'),
    pew_bit_lotti: () => L('I Bit in scadenza', 'Bits about to expire', 'Los Bits por caducar'),
    pew_bit_mov: () => L('I movimenti dei Bit', 'Bit movements', 'Movimientos de Bits'),
    pew_serie: () => L('La tua serie di presenze', 'Your attendance streak', 'Tu racha de asistencia'),
    pew_zaino: () => L('Il tuo zaino', 'Your backpack', 'Tu mochila'),
    colpi: () => L('I colpi che hai mandato (restano allo streamer, senza il tuo nome)', 'The shots you sent (they stay with the streamer, without your name)', 'Los disparos que enviaste (se quedan con el streamer, sin tu nombre)'),
    seguiti: () => L('Quando hai seguito un canale', 'When you followed a channel', 'Cuándo seguiste un canal'),
    arrivi: () => L('I saluti al tuo arrivo', 'The greetings when you arrived', 'Los saludos a tu llegada'),
    presenti: () => L('Le tue presenze di stasera', 'Tonight’s check-ins', 'Tus presencias de esta noche'),
    'stato:per-conto': () => L('I comandi che il bot ha scritto per te', 'The commands the bot typed for you', 'Los comandos que el bot escribió por ti'),
    'stato:sr-richieste': () => L('Le canzoni che hai chiesto', 'The songs you requested', 'Las canciones que pediste'),
  };

  function fuori() {
    metti(el('h1', { testo: L('I tuoi dati in SocialBot', 'Your data in SocialBot', 'Tus datos en SocialBot') }),
      el('p', { testo: L('Sei passato da un canale che usa SocialBot? Entra con lo stesso account della chat: vedi cosa sappiamo di te in tutti i canali, lo scarichi, e se vuoi lo cancelli.', 'Did you stop by a channel that uses SocialBot? Sign in with the same account you chat with: see what we know about you across all channels, download it, and delete it if you want.', '¿Pasaste por un canal que usa SocialBot? Entra con la misma cuenta del chat: ves lo que sabemos de ti en todos los canales, lo descargas y, si quieres, lo borras.') }),
      el('a', { classe: 'azione', href: '/miei-dati/accedi' }, L('Entra con Twitch', 'Sign in with Twitch', 'Entrar con Twitch')),
      el('a', { classe: 'azione secondaria', href: '/miei-dati/accedi-kick' }, L('Entra con Kick', 'Sign in with Kick', 'Entrar con Kick')),
      el('p', { classe: 'minuta', testo: L('Non ti chiediamo nessun permesso: ci serve solo sapere chi sei. Sei uno streamer? I tuoi dati sono nel pannello, alla voce Account.', 'We ask for no permissions: we only need to know who you are. Are you a streamer? Your data is in the panel, under Account.', 'No te pedimos ningún permiso: solo necesitamos saber quién eres. ¿Eres streamer? Tus datos están en el panel, en Cuenta.') }));
  }

  function dentro(d) {
    const m = el('div', { classe: 'msg', role: 'status' });
    const lista = d.riepilogo.length
      ? el('ul', { classe: 'lista-dati' }, d.riepilogo.map((r) => el('li', {},
        el('strong', { testo: (NOMI[r.tabella] || (() => r.tabella))() }), ' · ',
        L(`${r.righe} righe`, `${r.righe} rows`, `${r.righe} filas`),
        r.canali.length ? ' · ' + r.canali.join(', ') : '')))
      : el('p', { classe: 'grande', testo: L('Non sappiamo niente di te: non c’è niente da cancellare.', 'We know nothing about you: there is nothing to delete.', 'No sabemos nada de ti: no hay nada que borrar.') });
    const conferma = el('input', { type: 'text', id: 'miei-conferma', autocomplete: 'off', placeholder: d.chi.login });
    const cancella = el('button', { classe: 'azione pericolo', id: 'btn-miei-cancella', type: 'button', disabled: true }, L('Cancella tutto', 'Delete everything', 'Borrar todo'));
    conferma.addEventListener('input', () => { cancella.disabled = conferma.value.trim().toLowerCase() !== d.chi.login; });
    cancella.addEventListener('click', async () => {
      cancella.disabled = true; m.className = 'msg'; m.textContent = L('Un attimo…', 'One moment…', 'Un momento…');
      try {
        await chiama('/api/miei-dati/cancella', { conferma: conferma.value.trim() });
        metti(el('h1', { testo: L('Fatto', 'Done', 'Hecho') }),
          el('p', { classe: 'grande', testo: L('Quello che SocialBot sapeva di te non c’è più. Se torni in una chat, si ricomincia da zero.', 'What SocialBot knew about you is gone. If you come back to a chat, it starts from scratch.', 'Lo que SocialBot sabía de ti ya no está. Si vuelves a un chat, se empieza de cero.') }),
          el('a', { classe: 'azione', href: '/' }, L('Torna al sito', 'Back to the site', 'Volver al sitio')));
      } catch (e) { m.className = 'msg err'; m.textContent = errore(e); cancella.disabled = false; }
    });
    const esci = el('button', { classe: 'link-indietro', type: 'button', suclick: async () => { await chiama('/api/miei-dati/esci', {}).catch(() => {}); fuori(); } }, L('Esci', 'Sign out', 'Salir'));
    metti(el('h1', { testo: L('I tuoi dati', 'Your data', 'Tus datos') }),
      el('p', { testo: L(`Sei ${d.chi.login} su ${d.chi.piattaforma === 'kick' ? 'Kick' : 'Twitch'}. Ecco cosa sappiamo di te, in tutti i canali:`, `You are ${d.chi.login} on ${d.chi.piattaforma === 'kick' ? 'Kick' : 'Twitch'}. Here is what we know about you, across all channels:`, `Eres ${d.chi.login} en ${d.chi.piattaforma === 'kick' ? 'Kick' : 'Twitch'}. Esto es lo que sabemos de ti, en todos los canales:`) }),
      lista,
      d.riepilogo.length ? el('a', { classe: 'azione', href: '/api/miei-dati/scarica', download: '' }, L('Scarica i miei dati', 'Download my data', 'Descargar mis datos')) : null,
      d.riepilogo.length ? el('div', { classe: 'con-mail' },
        el('label', { for: 'miei-conferma', testo: L(`Per cancellare tutto, scrivi «${d.chi.login}»`, `To delete everything, type “${d.chi.login}”`, `Para borrarlo todo, escribe «${d.chi.login}»`) }),
        conferma, cancella, m) : null,
      esci);
  }

  chiama('/api/miei-dati').then((d) => (d?.chi ? dentro(d) : fuori())).catch(() => fuori());
})();
