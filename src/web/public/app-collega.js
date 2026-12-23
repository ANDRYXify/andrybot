// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
(function () {
  'use strict';
  const { L, el, chiama } = window.SB_INGRESSO;
  const scatola = document.getElementById('collega'), logo = scatola.querySelector('img');
  const q = new URLSearchParams(location.search);
  const sfida = q.get('sfida') || '', porta = Number(q.get('porta')), stato = q.get('stato') || '', nome = (q.get('nome') || '').slice(0, 40), sistema = q.get('sistema') || '';
  document.title = L('Collega l’app', 'Link the app', 'Vincula la app') + ' | SocialBot';
  const mostra = (...x) => scatola.replaceChildren(logo, ...x);
  const testo = (t, classe) => el('p', { testo: t, classe });
  const dice = (titolo, ...altro) => mostra(el('h1', { testo: titolo }), ...altro);
  const torna = (dati) => { location.href = `http://127.0.0.1:${porta}/?${new URLSearchParams({ stato, ...dati })}`; };

  async function via() {
    if (!/^[A-Za-z0-9_-]{43}$/.test(sfida) || !(porta > 1023 && porta < 65536) || !/^[A-Za-z0-9_-]{16,64}$/.test(stato)) {
      return dice(L('Questa pagina si apre dall’app', 'This page opens from the app', 'Esta página se abre desde la app'), testo(L('Apri SocialBot Studio sul computer e premi «Collega il canale».', 'Open SocialBot Studio on your computer and press “Link your channel”.', 'Abre SocialBot Studio en el ordenador y pulsa «Vincular el canal».')));
    }
    let chi;
    try { chi = await chiama('/api/app/collega'); } catch (e) { return dice(L('Non riesco a guardare chi sei', 'I can’t check who you are', 'No puedo comprobar quién eres'), testo(L('Ricarica la pagina fra poco.', 'Reload the page shortly.', 'Recarga la página en un rato.'))); }
    if (!chi.canale) {
      return dice(L('Prima entra in SocialBot', 'Sign in to SocialBot first', 'Primero entra en SocialBot'),
        testo(chi.delegato ? L('Adesso sei dentro come moderatore: per collegare l’app serve il proprietario del canale.', 'You are signed in as a moderator: only the channel owner can link the app.', 'Has entrado como moderador: para vincular la app hace falta el propietario del canal.')
          : L('Entra qui, in un’altra scheda, col conto del tuo canale. Poi torna su questa pagina e premi «Ho fatto».', 'Sign in from here, in another tab, with your channel’s account. Then come back to this page and press “Done”.', 'Entra desde aquí, en otra pestaña, con la cuenta de tu canal. Luego vuelve a esta página y pulsa «Listo».')),
        el('a', { classe: 'azione', href: '/ingresso', target: '_blank', rel: 'noopener' }, L('Entra', 'Sign in', 'Entrar')),
        el('button', { type: 'button', classe: 'azione secondaria', suclick: via, testo: L('Ho fatto', 'Done', 'Listo') }));
    }
    if (!chi.iscritto) {
      return dice(L('Manca l’iscrizione alla beta', 'You need to join the beta', 'Falta apuntarse a la beta'),
        testo(L('L’app è in prova: compila il modulo nella scheda Studio, poi torna qui e premi «Ho fatto».', 'The app is being tested: fill in the form in the Studio tab, then come back here and press “Done”.', 'La app está en pruebas: rellena el formulario en la pestaña Estudio, vuelve aquí y pulsa «Listo».')),
        el('a', { classe: 'azione', href: '/#studio', target: '_blank', rel: 'noopener' }, L('Apri il modulo', 'Open the form', 'Abrir el formulario')),
        el('button', { type: 'button', classe: 'azione secondaria', suclick: via, testo: L('Ho fatto', 'Done', 'Listo') }));
    }
    const si = el('button', { type: 'button', classe: 'azione', testo: L('Sì, collega', 'Yes, link it', 'Sí, vincular') });
    si.addEventListener('click', async () => {
      si.disabled = true;
      try { const r = await chiama('/api/app/autorizza', { sfida, nome, sistema }); torna({ codice: r.codice }); }
      catch (e) { si.disabled = false; dice(L('Non è andata', 'That didn’t work', 'No ha funcionado'), testo(L('Torna nell’app e premi di nuovo «Collega il canale».', 'Go back to the app and press “Link your channel” again.', 'Vuelve a la app y pulsa otra vez «Vincular el canal».'))); }
    });
    dice(L('Colleghi l’app a questo canale?', 'Link the app to this channel?', '¿Vinculas la app a este canal?'),
      el('p', { classe: 'grande' }, el('strong', { testo: chi.nome || chi.canale })),
      testo(L(`${nome || 'Il computer'} chiede di entrare nel tuo pannello e di trasmettere sulle tue piattaforme. Dì di sì solo se l’app l’hai aperta tu, adesso, su questo computer.`, `${nome || 'The computer'} asks to open your panel and to stream to your platforms. Say yes only if you opened the app yourself, just now, on this computer.`, `${nome || 'El ordenador'} pide entrar en tu panel y emitir en tus plataformas. Di que sí solo si has abierto tú la app, ahora mismo, en este ordenador.`)),
      si, el('button', { type: 'button', classe: 'azione secondaria', suclick: () => torna({ no: '1' }), testo: L('No', 'No', 'No') }),
      testo(L('La scolleghi quando vuoi dalla scheda Studio.', 'You can unlink it any time from the Studio tab.', 'Puedes desvincularla cuando quieras desde la pestaña Estudio.')));
  }
  via();
})();
