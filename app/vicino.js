// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// VICINO ALL'OROLOGIO (docs/DIRETTA.md, «L'app che resta aperta»). L'icona nella
// barra dei menu o accanto all'orologio dice com'e' messa l'app e tiene i comandi
// che servono quando la finestra non c'e'. Da qui passano anche le abitudini:
// cosa fa la X, se c'e' l'icona, e se l'app parte col computer.

// La X di serie fa quello che fa ovunque su quel sistema: sul Mac chiude la
// finestra e il programma resta, su Windows chiude il programma.
export function abitudiniPulite(x, mac) {
  return { resta: typeof x?.resta === 'boolean' ? x.resta : mac, icona: x?.icona !== false };
}
export const vivoPulito = (x) => {
  const t = (v) => (/^\d{1,3}(:\d\d){1,2}$/.test(String(v || '')) ? String(v) : '');
  return { live: t(x?.live), rec: t(x?.rec), mic: x?.mic === true };
};
export function titolo({ live, rec }, L) {
  return live ? `● ${L('In diretta', 'Live', 'En directo')} ${live}` : rec ? `● ${L('Registro', 'Recording', 'Grabando')} ${rec}` : 'SocialBot Studio';
}

// Un cerchio pieno disegnato qui: niente file in piu' nel pacchetto.
export function pallino(lato, [r, g, b]) {
  const dati = Buffer.alloc(lato * lato * 4), c = (lato - 1) / 2;
  for (let y = 0; y < lato; y++) for (let x = 0; x < lato; x++) {
    const a = Math.max(0, Math.min(1, lato / 2 - Math.hypot(x - c, y - c))), i = (y * lato + x) * 4;
    dati[i] = b * a; dati[i + 1] = g * a; dati[i + 2] = r * a; dati[i + 3] = 255 * a;
  }
  return dati;
}

export function creaVicino({ app, Menu, Tray, nativeImage, L, mac, icona, finestra, apri, esci, comanda, scelte, ricorda }) {
  let tray = null, ora = vivoPulito(null), prima = '';
  const mie = () => abitudiniPulite(scelte(), mac);
  const voci = () => [
    { label: L('Apri SocialBot Studio', 'Open SocialBot Studio', 'Abrir SocialBot Studio'), click: apri },
    { type: 'separator' },
    ...(ora.live || ora.rec ? [{ label: titolo(ora, L), enabled: false }] : []),
    { label: L('Microfono acceso', 'Microphone on', 'Micrófono encendido'), type: 'checkbox', checked: ora.mic, click: () => comanda('azione:mic') },
    // Andare in diretta si conferma nella finestra: qui la si apre e basta.
    { label: L('Vai allo Studio', 'Go to the Studio', 'Ir al Estudio'), click: () => { apri(); comanda('vai:studio'); } },
    { type: 'separator' },
    { label: L('Esci', 'Quit', 'Salir'), click: esci },
  ];
  function disegna() {
    // Il titolo coi secondi, i menu solo quando cambia lo stato: rifarli ogni
    // secondo li chiuderebbe in mano a chi li sta leggendo.
    const w = finestra(), t = titolo(ora, L), stato = `${!!ora.live}${!!ora.rec}${ora.mic}${!!tray}`;
    if (w && !w.isDestroyed() && w.getTitle() !== t) w.setTitle(t);
    tray?.setToolTip(t);
    if (mac && tray) tray.setTitle(ora.live ? ' ' + ora.live : '', { fontType: 'monospacedDigit' });
    if (stato === prima) return;
    prima = stato;
    tray?.setContextMenu(Menu.buildFromTemplate(voci()));
    const acceso = !!(ora.live || ora.rec);
    if (mac) { app.dock?.setBadge(ora.live ? 'LIVE' : ora.rec ? 'REC' : ''); app.dock?.setMenu(Menu.buildFromTemplate(voci().slice(2, -2))); }
    else if (process.platform === 'win32') w?.setOverlayIcon(acceso ? nativeImage.createFromBitmap(pallino(16, [224, 36, 94]), { width: 16, height: 16 }) : null, acceso ? t : '');
  }
  function accendi() {
    const si = mie().icona || mie().resta;
    if (si && !tray) {
      try {
        tray = new Tray(nativeImage.createFromPath(icona).resize({ width: mac ? 18 : 16, height: mac ? 18 : 16, quality: 'best' }));
        tray.on('click', () => { if (!mac) apri(); });
      } catch { tray = null; /* un desktop senza area di notifica */ }
    }
    if (!si && tray) { tray.destroy(); tray = null; }
    prima = ''; disegna();
  }
  return {
    accendi, resta: () => mie().resta && (mac || !!tray),
    vivo(x) { ora = vivoPulito(x); disegna(); },
    abitudini(x) {
      if (x && typeof x === 'object') {
        const s = scelte();
        for (const k of ['resta', 'icona']) if (typeof x[k] === 'boolean') s[k] = x[k];
        if (typeof x.avvio === 'boolean' && app.isPackaged) app.setLoginItemSettings({ openAtLogin: x.avvio });
        ricorda(); accendi();
      }
      return { ...mie(), avvio: app.isPackaged ? app.getLoginItemSettings().openAtLogin : false, sistema: mac ? 'mac' : 'win' };
    },
  };
}
