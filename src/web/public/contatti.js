// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live

(function () {
  'use strict';
  const { L, LINGUA, el, chiama, errore, prova } = window.SB_INGRESSO;
  const scatola = document.getElementById('contatti');
  document.title = L('Contatti', 'Contact', 'Contacto') + ' | SocialBot';
  const logo = scatola.querySelector('img');
  const metti = (...x) => scatola.append(...x.filter((v) => v != null && v !== false));
  const campo = (id, etichetta, attr = {}) => [el('label', { for: id, testo: etichetta }), el('input', { type: 'text', id, autocomplete: 'off', ...attr })];
  const TEMI = [
    ['domanda', L('Una domanda', 'A question', 'Una pregunta')],
    ['problema', L('Qualcosa non funziona', 'Something does not work', 'Algo no funciona')],
    ['sospeso', L('Il mio conto è sospeso', 'My account is suspended', 'Mi cuenta está suspendida')],
    ['soldi', L('Pagamenti e rimborsi', 'Payments and refunds', 'Pagos y reembolsos')],
    ['dati', L('I miei dati', 'My data', 'Mis datos')],
    ['altro', L('Altro', 'Something else', 'Otra cosa')],
  ];
  const ERR = {
    testo: () => L('Scrivi il messaggio (almeno qualche parola).', 'Write the message (at least a few words).', 'Escribe el mensaje (al menos unas palabras).'),
    contatti: () => L('Lascia almeno un contatto giusto, così possiamo risponderti.', 'Leave at least one valid contact, so we can reply.', 'Deja al menos un contacto válido, para poder responderte.'),
  };
  const gia = new URLSearchParams(location.search).get('tema');

  function mandato() {
    scatola.replaceChildren(logo);
    metti(el('h1', { testo: L('Messaggio arrivato', 'Message received', 'Mensaje recibido') }),
      el('p', { classe: 'grande', testo: L('Lo legge andryxify, a mano, e ti risponde sul contatto che hai lasciato.', 'andryxify reads it by hand and replies on the contact you left.', 'Lo lee andryxify, a mano, y te responde en el contacto que dejaste.') }),
      el('a', { classe: 'azione', href: '/' }, L('Torna al sito', 'Back to the site', 'Volver al sitio')));
  }

  const m = el('div', { classe: 'msg', role: 'status' });
  const tema = el('select', { id: 'contatti-tema' }, TEMI.map(([v, t]) => el('option', { value: v, selected: v === gia }, t)));
  const [lNome, nome] = campo('contatti-nome', L('Il tuo nome o il tuo canale', 'Your name or your channel', 'Tu nombre o tu canal'), { maxlength: '80' });
  const testo = el('textarea', { id: 'contatti-testo', maxlength: '2000', rows: '6', placeholder: L('Cosa ci vuoi dire', 'What you want to tell us', 'Qué nos quieres decir') });
  const [lMl, ml] = campo('contatti-mail', L('Una mail che leggi', 'An email you read', 'Un correo que lees'), { type: 'email', placeholder: L('nome@esempio.it', 'name@example.com', 'nombre@ejemplo.es') });
  const [lTg, tg] = campo('contatti-telegram', 'Telegram', { placeholder: '@nome' });
  const [lDc, dc] = campo('contatti-discord', 'Discord', { placeholder: L('il tuo nome su Discord', 'your Discord name', 'tu nombre en Discord') });
  const manda = el('button', { classe: 'azione', id: 'btn-contatti-manda', type: 'button' }, L('Manda il messaggio', 'Send the message', 'Enviar el mensaje'));
  manda.addEventListener('click', async () => {
    m.className = 'msg'; m.textContent = L('Un attimo…', 'One moment…', 'Un momento…');
    manda.disabled = true;
    try {
      const p = await prova('contatti');
      await chiama('/api/contatti', { tema: tema.value, nome: nome.value, testo: testo.value, lingua: LINGUA,
        contatti: { mail: ml.value, telegram: tg.value, discord: dc.value }, ...p });
      mandato();
    } catch (e) { m.className = 'msg err'; m.textContent = (ERR[e?.codice] || (() => errore(e)))(); manda.disabled = false; }
  });
  metti(el('h1', { testo: L('Scrivici', 'Write to us', 'Escríbenos') }),
    el('p', { testo: L('Una domanda, un problema, il tuo conto, i tuoi dati: lo legge andryxify, a mano.', 'A question, a problem, your account, your data: andryxify reads it by hand.', 'Una pregunta, un problema, tu cuenta, tus datos: lo lee andryxify, a mano.') }),
    el('p', { classe: 'minuta' }, L('Non riesci a entrare? ', 'Cannot sign in? ', '¿No puedes entrar? '),
      el('a', { href: '/aiuto-accesso', testo: L('C’è una strada apposta.', 'There is a way just for that.', 'Hay un camino pensado para eso.') })),
    el('div', { classe: 'con-mail modulo-aiuto' },
      el('label', { for: 'contatti-tema', testo: L('Di cosa si tratta', 'What it is about', 'De qué se trata') }), tema,
      lNome, nome,
      el('label', { for: 'contatti-testo', testo: L('Il messaggio', 'The message', 'El mensaje') }), testo,
      el('p', { classe: 'minuta', testo: L('Dove ti rispondiamo (almeno uno).', 'Where we reply to you (at least one).', 'Dónde te respondemos (al menos uno).') }),
      lMl, ml, lTg, tg, lDc, dc, manda, m));
  (gia ? testo : nome).focus();
})();
