// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
export function chiediAudio({ L, esc, app, durata, solo, vod, ingressi, usate, daDiritti, diritti, coperto }) {
  return new Promise((risolvi) => {
    const perApp = !!app?.audio && app.sa.includes('audio-app'), el = document.createElement('div');
    let aperte = [], tutto = false, chiuso = false, presa = false, messa = false;
    el.className = 'bv-velo mdl-chiedi';
    el.innerHTML = `<form class="bv-carta mdl-carta aa" role="dialog" aria-modal="true" aria-labelledby="aa-titolo">
      <h2 id="aa-titolo">${solo ? L('Cambia applicazione', 'Change application', 'Cambiar aplicación') : L('Aggiungi audio', 'Add audio', 'Añadir audio')}</h2>
      <fieldset><legend>${L('Da dove', 'From where', 'De dónde')}</legend>
        <input type="search" class="campo-largo" name="cerca" placeholder="${L('Cerca un’applicazione', 'Find an application', 'Busca una aplicación')}" aria-label="${L('Cerca un’applicazione', 'Find an application', 'Busca una aplicación')}" autocomplete="off" hidden>
        <div class="aa-voci"></div>
        <p class="suggerimento" data-aa="nota" hidden></p>
      </fieldset>
      ${solo ? '' : `<fieldset><legend>${L('Dove va', 'Where it goes', 'A dónde va')}</legend>
        <label class="aa-voce"><input type="radio" name="vie" value="live"><span>${L('Solo live', 'Live only', 'Solo directo')}</span><small>${L('Chi guarda lo sente, nel VOD di Twitch non resta.', 'Viewers hear it, the Twitch VOD does not keep it.', 'Quien mira lo oye, en el VOD de Twitch no queda.')}</small></label>
        <label class="aa-voce"><input type="radio" name="vie" value="vod"><span>${L('Live e VOD', 'Live and VOD', 'Directo y VOD')}</span><small>${L('Resta anche nel video che Twitch conserva.', 'It also stays in the video Twitch keeps.', 'Queda también en el vídeo que Twitch guarda.')}</small></label>
        <p class="aa-consiglio" role="status"></p>
        ${vod ? `<p class="suggerimento">${esc(vod)}</p>` : ''}
        <label class="riga-check"><input type="checkbox" name="rec" checked> ${L('Anche nelle registrazioni su questo computer', 'Also in recordings on this computer', 'También en las grabaciones de este ordenador')}</label>
        <label class="riga-check"><input type="checkbox" name="cuffia"> ${L('Fammelo sentire in cuffia', 'Let me hear it in my headphones', 'Que lo oiga en mis auriculares')}</label>
        <label class="riga-check" hidden><input type="checkbox" name="zittisci" checked> ${esc(coperto)}</label>
      </fieldset>`}
      <div class="bv-azioni"><button class="btn grande"></button><button type="button" class="btn grande secondario" data-aa="no">${L('Lascia stare', 'Never mind', 'Déjalo')}</button></div>
    </form>`;
    const f = el.firstElementChild, casa = f.querySelector('.aa-voci'), nota = f.querySelector('[data-aa="nota"]'), consiglio = f.querySelector('.aa-consiglio'), ok = f.querySelector('.bv-azioni .btn');
    const campo = (n) => f.elements[n], qui = () => f.querySelector('[name="da"]:checked');

    function gruppi() {
      const cerca = campo('cerca').value.trim().toLowerCase();
      return [
        [L('Applicazioni aperte', 'Open applications', 'Aplicaciones abiertas'), aperte.filter((a) => a.nome.toLowerCase().includes(cerca)).map((a) => ({ v: 'app:' + a.chiave, nome: a.nome }))],
        ['', solo ? [] : [
          tutto && !usate.has('computer') && { v: 'app:computer', nome: L('Tutto il computer', 'The whole computer', 'Todo el ordenador'), cosa: L('ogni suono che esce, tranne quelli dello Studio', 'every sound it plays, except the Studio’s own', 'todo lo que suena, menos lo del Estudio') },
          !app?.audio && navigator.mediaDevices?.getDisplayMedia && { v: 'app:', nome: L('Una scheda, una finestra o lo schermo', 'A tab, a window or the screen', 'Una pestaña, una ventana o la pantalla'), cosa: L('la scegli nel riquadro che si apre: lascia accesa la condivisione dell’audio', 'you choose it in the box that opens: keep audio sharing on', 'la eliges en el cuadro que se abre: deja activado compartir el audio') },
          { v: 'file:', nome: L('Un file audio', 'An audio file', 'Un archivo de audio'), cosa: L('musica, una base, un jingle', 'music, a backing track, a jingle', 'música, una base, un jingle') },
        ]],
        [L('Ingressi audio', 'Audio inputs', 'Entradas de audio'), solo ? [] : ingressi.map((m, i) => ({ v: 'ingresso:' + m.deviceId, nome: m.label || L('Ingresso ', 'Input ', 'Entrada ') + (i + 1) }))],
      ];
    }
    function disegna() {
      const prima = qui()?.value, g = gruppi();
      casa.innerHTML = g.map(([t, voci]) => { const v = voci.filter(Boolean); return v.length ? (t ? `<h3>${t}</h3>` : '') + v.map((x) => `<label class="aa-voce"><input type="radio" name="da" value="${esc(x.v)}" data-nome="${esc(x.nome)}"><span>${esc(x.nome)}</span>${x.cosa ? `<small>${x.cosa}</small>` : ''}</label>`).join('') : ''; }).join('');
      const tutte = [...casa.querySelectorAll('input')], scelta = (presa && tutte.find((i) => i.value === prima)) || tutte.find((i) => /^app:./.test(i.value) && daDiritti(i.value.slice(4), i.dataset.nome)) || tutte[0];
      if (scelta) scelta.checked = true;
      const dice = perApp ? (!aperte.length && L('Non vedo altre applicazioni aperte: apri quella che ti serve e torna qui.', 'I cannot see other open applications: open the one you need and come back.', 'No veo otras aplicaciones abiertas: abre la que necesites y vuelve aquí.')) : app && L('Per prendere una sola applicazione servono Windows 10 versione 2004 o macOS 14.2, e l’app aggiornata.', 'Taking a single application needs Windows 10 version 2004 or macOS 14.2, and an up-to-date app.', 'Para coger una sola aplicación hacen falta Windows 10 versión 2004 o macOS 14.2, y la app actualizada.');
      nota.hidden = !dice; nota.textContent = dice || '';
      cambiato(scelta?.value !== prima);
    }
    function cambiato(nuova) {
      const i = qui(), [da, chiave] = (i?.value || '').split(/:(.*)/s), nome = i?.dataset.nome || '';
      ok.disabled = !i;
      ok.textContent = solo ? L('Usa questa', 'Use this one', 'Usar esta') : da === 'file' ? L('Scegli il file…', 'Choose the file…', 'Elige el archivo…') : da === 'app' && !chiave ? L('Scegli…', 'Choose…', 'Elige…') : L('Aggiungi', 'Add', 'Añadir');
      if (solo) return;
      const protetta = da === 'app' && !!chiave && daDiritti(chiave, nome);
      if (nuova) { if (!messa) f.querySelector(`[name="vie"][value="${protetta ? 'live' : 'vod'}"]`).checked = true; campo('cuffia').checked = da === 'file'; }
      consiglio.textContent = campo('vie').value === 'vod' ? (protetta ? diritti(nome) : da === 'file' || (da === 'app' && (!chiave || chiave === 'computer')) ? diritti() : '') : '';
      campo('zittisci').closest('label').hidden = !(coperto && da === 'app' && chiave && chiave !== 'computer');
    }
    async function carica() {
      if (!app?.audio) return disegna();
      const e = await app.audio('elenco').catch(() => null);
      if (chiuso) return;
      tutto = !!e?.computer; aperte = (e?.app || []).filter((a) => !usate.has(a.chiave));
      campo('cerca').hidden = aperte.length < 8;
      disegna();
    }

    const via = (v) => {
      if (chiuso) return; chiuso = true;
      document.removeEventListener('keydown', tasti, true); window.removeEventListener('focus', carica);
      el.classList.remove('dentro'); setTimeout(() => el.remove(), durata + 20);
      risolvi(v);
    };
    const tasti = (ev) => {
      if (ev.key === 'Escape') { ev.preventDefault(); ev.stopPropagation(); return via(null); }
      if (ev.key !== 'Tab') return;
      const q = [...f.querySelectorAll('input, button')].filter((x) => !x.disabled && x.offsetParent && (x.type !== 'radio' || x.checked)), ora = q.indexOf(document.activeElement);
      if (ev.shiftKey ? ora <= 0 : ora === q.length - 1) { ev.preventDefault(); q.at(ev.shiftKey ? -1 : 0)?.focus(); }
    };
    f.addEventListener('input', (ev) => { if (ev.target.name === 'cerca') return disegna(); if (ev.target.name === 'vie') messa = true; if (ev.target.name === 'da') presa = true; cambiato(ev.target.name === 'da'); });
    f.addEventListener('submit', (ev) => {
      ev.preventDefault();
      const i = qui(); if (!i) return;
      const [da, chiave] = i.value.split(/:(.*)/s);
      via({ da, chiave, nome: i.dataset.nome, zittisci: !solo && !campo('zittisci').closest('label').hidden && campo('zittisci').checked, vie: solo ? {} : { live: true, vod: campo('vie').value === 'vod', rec: campo('rec').checked, cuffia: campo('cuffia').checked } });
    });
    el.addEventListener('click', (ev) => { if (ev.target === el || ev.target.closest('[data-aa="no"]')) via(null); });
    document.addEventListener('keydown', tasti, true); window.addEventListener('focus', carica);
    document.body.append(el);
    requestAnimationFrame(() => el.classList.add('dentro'));
    disegna(); qui()?.focus();
    carica().then(() => { if (!chiuso && !f.contains(document.activeElement)) qui()?.focus(); });
  });
}
