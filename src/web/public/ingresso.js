// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live

(function () {
  'use strict';
  const { L, LINGUA, el, chiama, errore, prova, passkeyUsa, campoCodice, alleSei, arriva, app, passkeyFuori } = window.SB_INGRESSO;
  const porta = document.getElementById('porta');
  document.title = L('Entra', 'Sign in', 'Entrar') + ' | SocialBot';

  const tasto = (classe, href, testo) => el('a', { classe: 'azione ' + classe, href, 'aria-label': L('Entra con ', 'Sign in with ', 'Entra con ') + testo }, testo);

  const campoMail = (id) => el('input', { type: 'email', id, name: 'username', autocomplete: 'username', inputmode: 'email', required: true, placeholder: L('nome@esempio.it', 'name@example.com', 'nombre@ejemplo.es') });
  const campoParola = (id, nuova) => el('input', { type: 'password', id, name: nuova ? 'new-password' : 'password', autocomplete: nuova ? 'new-password' : 'current-password', minlength: '8', maxlength: '128' });
  const apribile = (id, testo, box, fuoco) => {
    const b = el('button', { classe: 'azione secondaria', id, type: 'button' }, testo);
    b.addEventListener('click', () => { b.hidden = true; box.hidden = false; fuoco.focus(); });
    return b;
  };

  function conMail() {
    const m = el('div', { classe: 'msg', role: 'status' });
    const mail = campoMail('porta-mail-indirizzo');
    const parola = campoParola('porta-parola', false);
    const entra = el('button', { classe: 'azione', id: 'btn-porta-parola-entra', type: 'submit' }, L('Entra', 'Sign in', 'Entrar'));
    const conCodice = el('button', { classe: 'azione secondaria', id: 'btn-porta-mail-manda', type: 'button' }, L('Mandami un codice per mail', 'Email me a code', 'Mándame un código por correo'));
    const primo = el('form', { classe: 'con-mail', id: 'porta-parola-box', method: 'post', action: '/ingresso' },
      el('label', { for: 'porta-mail-indirizzo', testo: L('La tua mail', 'Your email', 'Tu correo') }), mail,
      el('label', { for: 'porta-parola', testo: L('La password', 'The password', 'La contraseña') }), parola,
      el('div', { classe: 'riga-due' }, entra, conCodice));
    const dove = el('p');
    const codice = campoCodice('porta-mail-codice', L('Il codice della mail', 'The code from the email', 'El código del correo'));
    const conferma = el('button', { classe: 'azione', id: 'btn-porta-mail-entra', type: 'submit' }, L('Entra', 'Sign in', 'Entrar'));
    const ancora = el('button', { classe: 'link-indietro', id: 'btn-porta-mail-ancora', type: 'button' }, L('Mandalo di nuovo', 'Send it again', 'Mándalo otra vez'));
    const indietro = el('button', { classe: 'link-indietro', type: 'button' }, L('← Cambia mail', '← Change email', '← Cambiar correo'));
    const secondo = el('form', { classe: 'con-mail', id: 'porta-mail', hidden: true }, dove, codice, conferma, el('div', { classe: 'link-in-riga' }, indietro, ancora));

    const lavora = async (tasti, fai, sbagliato) => {
      m.className = 'msg'; m.textContent = L('Un attimo…', 'One moment…', 'Un momento…');
      for (const t of tasti) t.disabled = true;
      try { await fai(); m.textContent = ''; }
      catch (e) { m.className = 'msg err'; m.textContent = (e.codice === 'sbagliato' && sbagliato) || errore(e); }
      finally { for (const t of tasti) t.disabled = false; }
    };
    const manda = () => {
      if (!mail.reportValidity()) return;
      lavora([entra, conCodice, ancora], async () => {
        await chiama('/api/ingresso/mail/codice', { mail: mail.value, lingua: LINGUA, ...(await prova('mail')) });
        dove.textContent = L(`Se ${mail.value} è di casa, ti sono arrivate 6 cifre: scrivile qui. Guarda anche fra lo spam.`, `If ${mail.value} is one of ours, 6 digits have arrived: type them here. Check your spam folder too.`, `Si ${mail.value} es de casa, te han llegado 6 cifras: escríbelas aquí. Mira también en el spam.`);
        primo.hidden = true; secondo.hidden = false; codice.value = ''; codice.focus();
      });
    };
    primo.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (!parola.value) { manda(); return; }
      lavora([entra, conCodice], async () => {
        const r = await chiama('/api/ingresso/password', { mail: mail.value, password: parola.value, ...(await prova('password')) });
        arriva(r.vai || '/seconda-prova');
      }, L('La mail o la password non sono giuste. Se non ne hai mai messa una, entra in un altro modo e mettila in «Accesso e sicurezza».', 'The email or the password is not right. If you never set one, sign in another way and set it in “Sign-in and security”.', 'El correo o la contraseña no son correctos. Si nunca has puesto una, entra de otra forma y ponla en «Acceso y seguridad».'));
    });
    conCodice.addEventListener('click', manda);
    ancora.addEventListener('click', manda);
    indietro.addEventListener('click', () => { m.textContent = ''; secondo.hidden = true; primo.hidden = false; mail.focus(); });
    secondo.addEventListener('submit', (ev) => {
      ev.preventDefault();
      if (conferma.disabled) return;
      lavora([conferma, ancora], async () => {
        const r = await chiama('/api/ingresso/mail/entra', { mail: mail.value, codice: codice.value });
        arriva(r.vai || '/seconda-prova');
      });
    });
    alleSei(codice, () => secondo.requestSubmit());
    return [primo, secondo, m];
  }

  function registrati() {
    const m = el('div', { classe: 'msg', role: 'status' });
    const mail = campoMail('porta-nuovo-mail');
    const parola = campoParola('porta-nuovo-parola', true);
    const codice = campoCodice('porta-nuovo-codice', L('Il codice della mail', 'The code from the email', 'El código del correo'));
    const manda = el('button', { classe: 'azione', id: 'btn-porta-nuovo-manda', type: 'submit' }, L('Registrati', 'Sign up', 'Regístrate'));
    const conferma = el('button', { classe: 'azione', id: 'btn-porta-nuovo-conferma', type: 'button' }, L('Conferma la mail', 'Confirm the email', 'Confirmar el correo'));
    const primo = el('form', { classe: 'con-mail', method: 'post', action: '/ingresso' },
      el('label', { for: 'porta-nuovo-mail', testo: L('La tua mail', 'Your email', 'Tu correo') }), mail,
      el('label', { for: 'porta-nuovo-parola', testo: L('Una password, se la vuoi (almeno 8 caratteri)', 'A password, if you want one (at least 8 characters)', 'Una contraseña, si la quieres (al menos 8 caracteres)') }), parola,
      el('p', { classe: 'minuta', testo: L('Senza password entri con un codice per mail. Il portachiavi del telefono la può creare e ricordare per te.', 'Without a password you sign in with an email code. Your phone’s keychain can create and remember it for you.', 'Sin contraseña entras con un código por correo. El llavero del teléfono puede crearla y recordarla por ti.') }),
      manda);
    const secondo = el('div', { classe: 'con-mail', hidden: true },
      el('p', { classe: 'minuta', testo: L('Ti abbiamo scritto: scrivi qui le 6 cifre della mail. Guarda anche fra lo spam.', 'We wrote to you: type the 6 digits from the email here. Check your spam folder too.', 'Te hemos escrito: escribe aquí las 6 cifras del correo. Mira también en el spam.') }), codice, conferma);
    const box = el('div', { id: 'porta-nuovo', hidden: true }, primo, secondo, m);
    primo.addEventListener('submit', async (ev) => {
      ev.preventDefault();
      m.className = 'msg'; m.textContent = L('Un attimo…', 'One moment…', 'Un momento…');
      manda.disabled = true;
      try {
        const p = await prova('registra');
        await chiama('/api/ingresso/registra', { mail: mail.value, password: parola.value, lingua: LINGUA, ...p });
        m.textContent = ''; primo.hidden = true; secondo.hidden = false; codice.focus();
      } catch (e) { m.className = 'msg err'; m.textContent = errore(e); }
      finally { manda.disabled = false; }
    });
    conferma.addEventListener('click', async () => {
      m.className = 'msg'; m.textContent = '';
      conferma.disabled = true;
      try { const r = await chiama('/api/ingresso/registra/conferma', { codice: codice.value }); location.href = r.vai || '/primo-ingresso'; }
      catch (e) { m.className = 'msg err'; m.textContent = errore(e); conferma.disabled = false; }
    });
    alleSei(codice, () => conferma.click());
    return [el('p', { classe: 'separa', testo: L('Non hai ancora un account?', 'No account yet?', '¿Aún no tienes cuenta?') }),
      apribile('btn-porta-nuovo', L('Registrati con la mail', 'Sign up with email', 'Regístrate con el correo'), box, mail), box];
  }

  function disegna(s) {
    const msg = el('div', { classe: 'msg', id: 'msg-porta', role: 'status' });
    const btnPasskey = el('button', { classe: 'azione secondaria', id: 'btn-porta-passkey', type: 'button' }, L('Entra con la passkey', 'Sign in with a passkey', 'Entra con passkey'));
    btnPasskey.addEventListener('click', async () => {
      if (passkeyFuori) { location.href = '/accedi/passkey'; return; }
      msg.className = 'msg'; msg.textContent = '';
      btnPasskey.disabled = true;
      try {
        const r = await passkeyUsa('/api/passkey/login/inizio', '/api/passkey/login/fine');
        arriva((r && r.vai) || '/');
      } catch (e) {
        btnPasskey.disabled = false;
        msg.className = 'msg err'; msg.replaceChildren(errore(e), ...(app ? [' ', el('a', { href: '/accedi/passkey', testo: L('Prova dal browser', 'Try from the browser', 'Prueba desde el navegador') })] : []));
      }
    });
    const oppure = (testo) => el('p', { classe: 'separa riga', testo });
    const piattaforme = el('div', { classe: 'porte due' },
      tasto('twitch', '/entra', 'Twitch'),
      s.kick ? tasto('kick', '/accedi/kick', 'Kick') : null,
      s.youtube ? tasto('youtube', '/accedi/youtube', 'YouTube') : null,
      s.discord ? tasto('discord', '/accedi/discord', 'Discord') : null);
    const mie = [el('div', { classe: 'porte' }, btnPasskey), msg, ...(s.posta ? conMail() : [])];
    const vie = app
      ? [...mie, oppure(L('oppure dal browser con', 'or in your browser with', 'o desde el navegador con')), piattaforme]
      : [el('p', { testo: L('Entra con', 'Sign in with', 'Entra con') }), piattaforme, oppure(L('oppure', 'or', 'o')), ...mie];
    porta.append(...[
      el('h1', { testo: L('Entra in SocialBot', 'Sign in to SocialBot', 'Entra en SocialBot') }),
      s.avviso === 'anomalia' ? el('div', { classe: 'avviso-anomalia', role: 'alert', id: 'avviso-anomalia' },
        el('strong', { testo: L('Abbiamo notato un’anomalia', 'We noticed something unusual', 'Hemos notado una anomalía') }),
        el('p', { testo: L('Potrebbe non essere niente, ma per sicurezza rifai l’accesso.', 'It may be nothing, but to be safe please sign in again.', 'Puede que no sea nada, pero por seguridad vuelve a entrar.') }),
        el('p', { classe: 'minuta', testo: L('Dopo, se non l’hai ancora, attiva la seconda prova: ci vuole un minuto.', 'Afterwards, if you have not yet, turn on the second check: it takes a minute.', 'Después, si aún no la tienes, activa la segunda prueba: se tarda un minuto.') })) : null,
      ...vie,
      ...(s.posta ? registrati() : []),
      el('p', { classe: 'non-riesci' }, el('a', { href: '/aiuto-accesso', id: 'link-non-riesci', testo: L('Non riesci a entrare?', 'Cannot sign in?', '¿No puedes entrar?') })),
      el('p', { classe: 'piccolo', testo: L('Per entrare nel pannello ti chiediamo anche una seconda prova che sei tu: una passkey, un codice per mail o l’app dei codici.', 'To get into the panel we also ask for a second check that it is you: a passkey, an email code or a code app.', 'Para entrar en el panel también te pedimos una segunda prueba de que eres tú: una passkey, un código por correo o la app de códigos.') }),
      el('p', { classe: 'piccolo' },
        el('a', { href: '/mod', testo: L('Sei un moderatore? Entra da qui', 'Are you a moderator? Sign in here', '¿Eres moderador? Entra por aquí') }),
        ' · ',
        el('a', { href: '/privacy', testo: L('Privacy e sicurezza', 'Privacy and security', 'Privacidad y seguridad') })),
    ].filter(Boolean));
  }

  chiama('/api/ingresso/stato').then((s) => {
    if (s.dentro === 'aperta') { arriva('/'); return; }
    if (s.dentro === 'attesa') { location.href = '/seconda-prova'; return; }
    if (s.conto) { location.href = '/primo-ingresso'; return; }
    disegna(s);
  }).catch(() => disegna({}));
})();
