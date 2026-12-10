// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live

(function () {
  'use strict';
  const { L, el, chiama, errore } = window.SB_INGRESSO;
  const scatola = document.getElementById('conferma');
  document.title = L('Conferma la mail', 'Confirm your email', 'Confirma tu correo') + ' | SocialBot';
  const logo = scatola.querySelector('img');
  const chiave = decodeURIComponent(location.hash.slice(1));
  try { history.replaceState(null, '', location.pathname); } catch {  }
  const metti = (...x) => { scatola.replaceChildren(logo); scatola.append(...x.filter(Boolean)); };
  const vaiAEntrare = () => el('a', { classe: 'azione', href: '/ingresso' }, L('Vai a entrare', 'Go and sign in', 'Ir a entrar'));

  if (!/^[\w-]{8,40}\.\w{4,12}$/.test(chiave)) {
    metti(el('h1', { testo: L('Questo link non è intero', 'This link is not complete', 'Este enlace no está completo') }),
      el('p', { testo: L('Aprilo dalla mail così com’è, oppure scrivi il codice nella pagina in cui ti sei iscritto.', 'Open it from the email as it is, or type the code on the page where you signed up.', 'Ábrelo desde el correo tal cual, o escribe el código en la página donde te registraste.') }), vaiAEntrare());
    return;
  }
  const m = el('div', { classe: 'msg', role: 'status' });
  const b = el('button', { classe: 'azione', id: 'btn-conferma-mail', type: 'button' }, L('Conferma la mail', 'Confirm the email', 'Confirmar el correo'));
  b.addEventListener('click', async () => {
    b.disabled = true; m.className = 'msg'; m.textContent = L('Un attimo…', 'One moment…', 'Un momento…');
    try {
      const r = await chiama('/api/ingresso/registra/link', { chiave });
      location.href = r.vai || '/primo-ingresso';
    } catch (e) {
      m.className = 'msg err';
      m.textContent = e?.codice === 'presa'
        ? L('Questa mail ha già un accesso: entra da lì.', 'This email already has a sign-in: use that.', 'Este correo ya tiene un acceso: entra por ahí.')
        : e?.codice === 'troppe' ? errore(e)
          : L('Il link è scaduto o è già stato usato. Iscriviti di nuovo: ti arriva una mail nuova.', 'The link has expired or was already used. Sign up again: you get a new email.', 'El enlace caducó o ya se usó. Regístrate de nuevo: te llega un correo nuevo.');
      scatola.append(vaiAEntrare());
    }
  });
  metti(el('h1', { testo: L('Conferma la mail', 'Confirm your email', 'Confirma tu correo') }),
    el('p', { testo: L('Un tasto e la tua iscrizione è fatta, anche se ti eri iscritto da un altro dispositivo.', 'One button and your sign-up is done, even if you signed up from another device.', 'Un botón y tu registro está hecho, aunque te hayas registrado desde otro dispositivo.') }),
    b, m);
})();
