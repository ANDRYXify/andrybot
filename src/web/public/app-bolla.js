// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
(function () {
  'use strict';
  const { L, LINGUA, el, chiama, errore, segnaDopo, passkeySegreto } = window.SB_INGRESSO;
  const scatola = document.getElementById('bolla'), logo = scatola.querySelector('img');
  const q = new URLSearchParams(location.search);
  const canale = (q.get('canale') || '').toLowerCase().slice(0, 60), aggiungi = q.get('fai') === 'aggiungi';
  document.title = L('Apri la bolla', 'Unlock the bubble', 'Abre la burbuja') + ' | SocialBot';
  const testo = (t, classe) => el('p', { testo: t, classe });
  const dice = (titolo, ...altro) => scatola.replaceChildren(logo, el('h1', { testo: titolo }), ...altro);
  const tasto = (t, fai) => el('button', { type: 'button', classe: 'azione', suclick: fai, testo: t });
  const entra = () => { segnaDopo(); location.href = '/ingresso?lang=' + LINGUA; };
  const NO = {
    prf: () => L('Questa passkey non apre la bolla da questo browser. Prova con Safari o Chrome aggiornati, oppure usa la parola nell’app.', 'This passkey cannot unlock the bubble from this browser. Try an up-to-date Safari or Chrome, or use the passphrase in the app.', 'Esta passkey no abre la burbuja desde este navegador. Prueba con Safari o Chrome actualizados, o usa la frase en la app.'),
    'bolla-chiusa': () => L('Intanto la bolla si è chiusa: riaprila dall’app.', 'The bubble locked in the meantime: unlock it again from the app.', 'Mientras tanto la burbuja se ha cerrado: vuelve a abrirla desde la app.'),
  };
  NO.sbagliato = NO.prf;

  function conPasskey(titolo, spiega, parola, ids, d, via) {
    const no = el('p', { classe: 'msg err', role: 'alert' }), b = tasto(parola, async () => {
      b.disabled = true; no.textContent = '';
      try { vedi(await chiama(via, { passkey: await passkeySegreto(ids, d.sale) }), true); }
      catch (e) { b.disabled = false; no.textContent = (NO[e?.codice] || (() => errore(e)))(); }
    });
    dice(titolo, testo(spiega), b, no);
  }
  function vedi(d, fatto) {
    const mie = d.mie || [], dentro = d.passkey || [];
    const sue = mie.filter((id) => dentro.includes(id)), nuove = mie.filter((id) => !dentro.includes(id));
    if (!d.esiste) return dice(L('Qui non c’è una bolla', 'There is no bubble here', 'Aquí no hay una burbuja'), testo(L('La crei dall’app o dal pannello, in «Il tuo account».', 'You create it from the app or the panel, under “Your account”.', 'La creas desde la app o desde el panel, en «Tu cuenta».')));
    if (!d.aperta && sue.length) return conPasskey(L('Apri la tua bolla', 'Unlock your bubble', 'Abre tu burbuja'), L('Conferma con impronta, volto o codice di questo computer. SocialBot Studio se ne accorge da solo.', 'Confirm with this computer’s fingerprint, face or code. SocialBot Studio will notice by itself.', 'Confirma con la huella, la cara o el código de este ordenador. SocialBot Studio se da cuenta solo.'), L('Aprila con la passkey', 'Unlock with your passkey', 'Ábrela con la passkey'), sue, d, '/api/bolla/apri');
    if (!d.aperta) return dice(L('Qui serve la parola', 'The passphrase is needed', 'Aquí hace falta la frase'), testo(L('Nessuna delle tue passkey apre ancora questa bolla. Torna nell’app, aprila con la parola e poi premi «Aggiungi una passkey».', 'None of your passkeys unlock this bubble yet. Go back to the app, unlock it with the passphrase, then press “Add a passkey”.', 'Ninguna de tus passkeys abre todavía esta burbuja. Vuelve a la app, ábrela con la frase y pulsa «Añadir una passkey».')));
    if (aggiungi && !fatto && nuove.length) return conPasskey(L('Aggiungi una passkey alla bolla', 'Add a passkey to the bubble', 'Añade una passkey a la burbuja'), L('Da adesso si aprirà anche con questa, senza scrivere la parola.', 'From now on it will unlock with this too, without typing the passphrase.', 'A partir de ahora se abrirá también con esta, sin escribir la frase.'), L('Usa la passkey', 'Use the passkey', 'Usar la passkey'), nuove, d, '/api/bolla/passkey');
    if (aggiungi && !mie.length) return dice(L('Non hai ancora una passkey', 'You have no passkey yet', 'Todavía no tienes una passkey'), testo(L('Creala dal pannello, in «Il tuo account», poi torna qui.', 'Create one from the panel, under “Your account”, then come back here.', 'Créala desde el panel, en «Tu cuenta», y vuelve aquí.')), el('a', { classe: 'azione', href: '/#account' }, L('Apri il tuo account', 'Open your account', 'Abrir tu cuenta')));
    dice(aggiungi ? L('Passkey aggiunta', 'Passkey added', 'Passkey añadida') : L('La bolla è aperta', 'The bubble is unlocked', 'La burbuja está abierta'), testo(L('Torna in SocialBot Studio: puoi chiudere questa pagina.', 'Go back to SocialBot Studio: you can close this page.', 'Vuelve a SocialBot Studio: puedes cerrar esta página.')));
  }

  async function via() {
    try {
      const chi = await chiama('/api/app/collega');
      if (!chi.canale && !chi.delegato) return entra();
      if (!chi.canale || (canale && canale !== chi.canale.toLowerCase())) {
        return dice(L('Qui sei entrato con un altro conto', 'You are signed in with another account here', 'Aquí has entrado con otra cuenta'),
          testo(canale ? L(`L’app usa il canale ${canale}: entra con quello per aprire la sua bolla.`, `The app uses the channel ${canale}: sign in with that one to unlock its bubble.`, `La app usa el canal ${canale}: entra con ese para abrir su burbuja.`) : L('La bolla la apre solo il proprietario del canale.', 'Only the channel owner can unlock the bubble.', 'La burbuja solo la abre el propietario del canal.')),
          tasto(L('Entra con un altro conto', 'Sign in with another account', 'Entrar con otra cuenta'), async () => { await fetch('/auth/logout').catch(() => {}); entra(); }));
      }
      vedi(await chiama('/api/bolla'));
    } catch (e) {
      if (e?.stato === 401 || e?.stato === 403) return dice(L('Prima entra', 'Sign in first', 'Primero entra'), testo(L('Serve l’accesso al canale: poi ti riporto qui.', 'You need to be signed in to the channel: then I bring you back here.', 'Hace falta entrar en el canal: después te traigo de vuelta aquí.')), tasto(L('Entra', 'Sign in', 'Entrar'), entra));
      dice(L('Non riesco a leggere la bolla', 'I can’t read the bubble', 'No puedo leer la burbuja'), testo(L('Controlla la connessione e riprova.', 'Check your connection and try again.', 'Comprueba la conexión y vuelve a intentarlo.')), tasto(L('Riprova', 'Try again', 'Reintentar'), via));
    }
  }
  via();
})();
