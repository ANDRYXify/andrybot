// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// I PERMESSI DEL COMPUTER, TUTTI SUBITO (docs/DIRETTA.md, «L'app per il computer»).
// macOS chiede schermo, audio, fotocamera e microfono uno per volta, ognuno la
// prima volta che serve: cioe' a live partita. Qui si chiedono insieme, al
// primo avvio. Su Windows non chiede niente nessuno, ma le impostazioni della
// privacy possono spegnere fotocamera e microfono: se e' cosi' lo si dice.
import { execFile } from 'node:child_process';

const PRIVACY = 'x-apple.systempreferences:com.apple.preference.security?Privacy_';
const RIQUADRO = {
  darwin: { camera: PRIVACY + 'Camera', microfono: PRIVACY + 'Microphone', schermo: PRIVACY + 'ScreenCapture', audio: PRIVACY + 'ScreenCapture' },
  win32: { camera: 'ms-settings:privacy-webcam', microfono: 'ms-settings:privacy-microphone' },
};
const NEL_SISTEMA = { camera: 'camera', microfono: 'microphone', schermo: 'screen' };
const SERVIZI = ['Camera', 'Microphone', 'ScreenCapture', 'AudioCapture'];

export function creaPermessi({ sistema = process.platform, versione = '', pacchetto = '', preferenze, apriFuori, toccaSchermo, ricorda = {}, chiama = (c, a) => new Promise((ok) => execFile(c, a, { timeout: 5000 }, () => ok())) }) {
  const [a, b] = String(versione).split('.').map(Number), mac = sistema === 'darwin';
  // L'audio del computer un Mac lo da' dalla 14.2, e non c'e' modo di chiedergli
  // a che punto siamo: vale l'ultima prova andata a buon fine.
  const audioSi = mac && (a > 14 || (a === 14 && b >= 2));
  const voci = mac ? ['camera', 'microfono', ...(audioSi ? ['audio'] : []), 'schermo'] : sistema === 'win32' ? ['camera', 'microfono'] : [];
  const uno = (k) => {
    if (k === 'audio') return ricorda.audio === true ? 'si' : ricorda.audio === false ? 'no' : 'chiedi';
    const s = preferenze.getMediaAccessStatus(NEL_SISTEMA[k]);
    return s === 'granted' ? 'si' : s === 'not-determined' ? 'chiedi' : s === 'unknown' ? 'si' : 'no';
  };
  const stati = () => Object.fromEntries(voci.map((k) => [k, uno(k)]));
  return {
    voci, stati,
    manca: () => voci.some((k) => uno(k) !== 'si'),
    async chiedi(k) {
      if (!voci.includes(k)) return stati();
      if (mac && uno(k) === 'chiedi') {
        if (k === 'schermo') await toccaSchermo(); else if (k !== 'audio') await preferenze.askForMediaAccess(NEL_SISTEMA[k]);
      }
      return stati();
    },
    audio(ok) { ricorda.audio = ok === true; return stati(); },
    apri: (k) => { const u = RIQUADRO[sistema]?.[k]; if (u) apriFuori(u); },
    // Dopo un aggiornamento il Mac puo' tenere acceso un permesso che non vale
    // piu': si azzera quello di quest'app, e solo quello, e si richiede.
    async azzera() {
      if (!mac || !pacchetto) return stati();
      for (const s of SERVIZI) await chiama('/usr/bin/tccutil', ['reset', s, pacchetto]);
      delete ricorda.audio;
      return stati();
    },
  };
}
