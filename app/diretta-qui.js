// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// LA DIRETTA CHE PARTE DA QUI. Risponde alle stesse cinque chiamate del server
// (/api/diretta/…), con lo stesso tramite: la pagina dello Studio non cambia.
// Le chiavi di trasmissione arrivano a questo processo e la pagina non le vede.
const CHIAMATA = /^\/api\/diretta\/(avvio|pacchi|riserva|stato|fine)(?:\?(.*))?$/;
const b64 = (x) => (typeof x === 'string' && x.length <= 4096 ? Buffer.from(x, 'base64') : Buffer.alloc(0));
const byte = (x) => (x instanceof ArrayBuffer ? Buffer.from(x) : ArrayBuffer.isView(x) ? Buffer.from(x.buffer, x.byteOffset, x.byteLength) : Buffer.alloc(0));

export function creaDirettaQui({ creaTramite, creaUscita, normalizzaMargine, chiavi, L, alCambio = null, ora }) {
  const MOTIVI = {
    gia: () => L('Sei già in diretta dallo Studio.', 'You are already live from the Studio.', 'Ya estás en directo desde el Estudio.'),
    destinazioni: () => L('Scegli almeno una destinazione valida.', 'Choose at least one valid destination.', 'Elige al menos un destino válido.'),
    video: () => L('Questa scheda video non dà il video in H.264.', 'This graphics card does not provide H.264 video.', 'Esta tarjeta gráfica no da vídeo en H.264.'),
    audio: () => L('Questo computer non sa preparare l’audio in AAC. Nella scheda Studio scegli «Passando dal server» e riprova.', 'This computer cannot prepare AAC audio. In the Studio tab choose “Through the server” and try again.', 'Este ordenador no sabe preparar audio AAC. En la pestaña Estudio elige «Pasando por el servidor» y vuelve a intentarlo.'),
    nessuna: () => L('Nessuna diretta in corso.', 'No stream running.', 'Ningún directo en curso.'),
    altrove: () => L('La diretta è passata a un’altra finestra.', 'The stream moved to another window.', 'El directo pasó a otra ventana.'),
    troppo: () => L('Stai mandando più di quanto hai dichiarato: la diretta è stata fermata.', 'You are sending more than declared: the stream was stopped.', 'Envías más de lo declarado: el directo se ha parado.'),
  };
  const tramite = creaTramite({ creaUscita, risorse: { prova: () => () => {} }, sondaVod: async () => true, sondaCapacita: async () => null, bandaMbps: 1000, alCambio, ...(ora ? { ora } : {}) });
  const chiave = (f) => (f === 'v' ? 'qui#v' : 'qui');
  const no = (motivo, stato = 400) => ({ stato, dati: { errore: (MOTIVI[motivo] || (() => L('La diretta non è partita.', 'The stream did not start.', 'El directo no ha empezado.')))(), motivo } });
  const esito = (r) => (r.ok ? { stato: 200, dati: r.chiave ? { ok: true, chiave: true } : { ok: true } } : no(r.motivo, r.motivo === 'nessuna' || r.motivo === 'altrove' ? 409 : 400));

  async function avvio(b) {
    const f = b.formato === 'v' ? 'v' : 'o', altra = tramite.stato(chiave(f === 'v' ? 'o' : 'v'));
    const scelte = (Array.isArray(b.destinazioni) ? b.destinazioni : []).map(String);
    if (altra.live && altra.ids.some((id) => scelte.includes(id))) return { stato: 409, dati: { errore: L('Questa destinazione sta già ricevendo l’altro formato.', 'This destination is already receiving the other format.', 'Este destino ya está recibiendo el otro formato.'), motivo: 'doppia' } };
    if (b.audio?.codec !== 'aac') return no('audio');
    const k = await chiavi({ destinazioni: scelte, formato: f });
    if (k.stato !== 200) return k;
    const v = b.video || {}, a = b.audio;
    const r = tramite.avvia(chiave(f), {
      destinazioni: k.dati.destinazioni,
      video: { codec: String(v.codec || ''), config: b64(v.config), larghezza: Number(v.larghezza) || 0, altezza: Number(v.altezza) || 0, fps: Number(v.fps) || 0 },
      audio: { codec: 'aac', config: a.config ? b64(a.config) : null, frequenza: Number(a.frequenza) || 0, canali: Number(a.canali) || 0 },
      kbps: Number(b.kbps) || 0, assenzaMaxMs: Math.min(30, Math.max(1, Number(b.assenzaMin) || 10)) * 60_000,
      margineMs: normalizzaMargine(b.margine), riprendi: b.riprendi === true, vod: b.vod === true,
    });
    if (!r.ok) return no(r.motivo);
    return { stato: 200, dati: { ok: true, turno: r.turno, ripresa: !!r.ripresa, vod: !!r.vod, margine: Math.round((r.margineMs || 0) / 1000), destinazioni: k.dati.destinazioni.map((d) => d.nome), chiuse: k.dati.chiuse || [] } };
  }

  return {
    async chiama(percorso, corpo) {
      const m = CHIAMATA.exec(String(percorso));
      if (!m) return { stato: 404, dati: { errore: 'rotta' } };
      const q = new URLSearchParams(m[2] || ''), s = chiave(q.get('f')), t = q.get('t') || '';
      if (m[1] === 'pacchi') return esito(tramite.pacchi(s, Number(q.get('n')), byte(corpo), t));
      if (m[1] === 'riserva') return esito(tramite.riserva(s, byte(corpo), t));
      if (m[1] === 'stato') return { stato: 200, dati: tramite.stato(s) };
      let b;
      try { b = JSON.parse(corpo || '{}'); } catch { return { stato: 400, dati: { errore: 'corpo' } }; }
      if (m[1] === 'avvio') return avvio(b);
      return { stato: 200, dati: { ok: true, fermata: tramite.ferma(chiave(b.formato), 'fermata', b.turno ? String(b.turno) : null) } };
    },
    inOnda: () => ['o', 'v'].some((f) => tramite.attiva(chiave(f))),
    // Chiudere l'app e' una fine voluta: le piattaforme lo devono sapere.
    chiudiTutto: () => tramite.chiudiTutto('fermata'),
    congedo: () => tramite.congedo(),
  };
}
