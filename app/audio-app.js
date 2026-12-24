// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'AUDIO DI UNA APPLICAZIONE SOLA (docs/DIRETTA.md, «L'audio di una sola applicazione»):
// Spotify su un canale suo, il gioco su un altro. Chromium sa prenderlo: vuole
// come sorgente «applicationLoopback:» col processo (Windows) o con
// l'identificativo dell'app (macOS). Un nome scritto male farebbe cadere l'app
// intera, percio' da qui escono solo numeri e identificativi controllati.
import { execFile } from 'node:child_process';
import { basename, join } from 'node:path';

const esegui = (cosa, con, ms = 8000) => new Promise((ok) => execFile(cosa, con, { timeout: ms, maxBuffer: 16 << 20, windowsHide: true, encoding: 'utf8' }, (e, fuori) => ok(e ? '' : fuori)));

// Quelle che si cercano di solito: si mostrano anche ridotte accanto all'ora.
const NOTE = { spotify: 'Spotify', applemusic: 'Apple Music', itunes: 'iTunes', tidal: 'TIDAL', deezer: 'Deezer', 'amazon music': 'Amazon Music', musicbee: 'MusicBee', foobar2000: 'foobar2000', winamp: 'Winamp', aimp: 'AIMP', vlc: 'VLC', discord: 'Discord', teamspeak: 'TeamSpeak', ts3client_win64: 'TeamSpeak 3', telegram: 'Telegram', whatsapp: 'WhatsApp', chrome: 'Google Chrome', msedge: 'Microsoft Edge', firefox: 'Firefox', opera: 'Opera', brave: 'Brave', vivaldi: 'Vivaldi' };
const DI_SISTEMA = /^(explorer|svchost|dwm|csrss|winlogon|sihost|ctfmon|conhost|powershell|pwsh|cmd|taskmgr|systemsettings|applicationframehost|textinputhost|searchhost|searchapp|startmenuexperiencehost|shellexperiencehost|lockapp|runtimebroker|nvidia overlay|nvcontainer)$/i;
const FUORI = /^(com\.apple\.(finder|dock|loginwindow|systempreferences|activitymonitor|terminal)|live\.socialbot\.studio)$/i;
const PACCHETTO = /^[A-Za-z0-9][A-Za-z0-9.-]{1,150}$/;

const ELENCO_WINDOWS = "[Console]::OutputEncoding=[Text.Encoding]::UTF8;$s=(Get-Process -Id $PID).SessionId;ConvertTo-Json -Compress @(Get-Process|?{$_.SessionId -eq $s}|%{$t='0';try{$t=[string]$_.StartTime.ToFileTimeUtc()}catch{};[pscustomobject]@{p=$_.Id;n=$_.ProcessName;w=[string]$_.MainWindowTitle;h=[string]$_.MainWindowHandle;d=[string]$_.Description;t=$t}})";

// Un programma e' una famiglia di processi con lo stesso nome: quello da
// ascoltare ha la finestra, o e' nato per primo (i figli vengono con lui).
const righe = (testo) => { try { return [JSON.parse(String(testo).replace(/^\uFEFF/, '').trim() || '[]')].flat(); } catch { return []; } };
export function daWindows(testo, mio = '') {
  const famiglie = new Map();
  for (const x of righe(testo)) {
    const pid = Number(x?.p), nome = String(x?.n || '').trim();
    if (!Number.isInteger(pid) || pid <= 4 || !nome || DI_SISTEMA.test(nome) || nome.toLowerCase() === mio.toLowerCase()) continue;
    const k = nome.toLowerCase();
    famiglie.set(k, [...(famiglie.get(k) || []), { pid, nome, finestra: String(x.w || '').trim(), dice: String(x.d || '').trim(), nato: BigInt(/^\d+$/.test(x.t) ? x.t : 0) }]);
  }
  const fuori = [];
  for (const [chiave, xs] of famiglie) {
    xs.sort((a, b) => !!b.finestra - !!a.finestra || (a.nato < b.nato ? -1 : a.nato > b.nato ? 1 : a.pid - b.pid));
    const [capo] = xs;
    if (!capo.finestra && !NOTE[chiave]) continue;
    fuori.push({ chiave, nome: NOTE[chiave] || capo.dice.slice(0, 60) || capo.nome, pid: capo.pid, sorgente: 'applicationLoopback:' + capo.pid });
  }
  return fuori;
}

// Il processo che ha aperto quella finestra: «window:<maniglia>:0».
export function dellaFinestra(testo, finestra) {
  const h = /^window:(\d+):/.exec(finestra)?.[1], x = h && h !== '0' ? righe(testo).find((y) => y?.h === h) : null;
  return Number.isInteger(x?.p) && x.p > 4 ? { id: 'applicationLoopback:' + x.p, name: String(x.n || '') } : null;
}

export function daMac(testo) {
  const fuori = [];
  for (const b of String(testo).split(/^\s*\d+\) /m).slice(1)) {
    const nome = /^"([^"]*)"/.exec(b)?.[1], chiave = /bundleID="([^"]+)"/.exec(b)?.[1] || '', pid = Number(/\bpid = (\d+)/.exec(b)?.[1]);
    if (!nome || !/type="Foreground"/.test(b) || !PACCHETTO.test(chiave) || FUORI.test(chiave)) continue;
    fuori.push({ chiave, nome: nome.slice(0, 60), pid, sorgente: 'applicationLoopback:' + chiave });
  }
  return fuori;
}

export function creaAudioApp({ sistema = process.platform, versione = '', mio = basename(process.execPath, '.exe'), chiama = esegui, vivo = (pid) => { try { process.kill(pid, 0); return true; } catch (e) { return e.code === 'EPERM'; } }, sparita = () => {}, ogniMs = 4000 } = {}) {
  const [a, b, c] = String(versione).split('.').map(Number), prese = new Map();
  // Windows 10 dalla 2004, macOS dalla 14.2: prima il sistema non lo sa fare.
  const sa = sistema === 'win32' ? a > 10 || (a === 10 && (b > 0 || c >= 19041)) : sistema === 'darwin' ? a > 14 || (a === 14 && b >= 2) : false;
  const processi = () => chiama(join(process.env.SystemRoot || 'C:\\Windows', 'System32\\WindowsPowerShell\\v1.0\\powershell.exe'), ['-NoProfile', '-NonInteractive', '-Command', ELENCO_WINDOWS]);
  const elenco = async () => {
    if (!sa) return [];
    const tutte = sistema === 'win32' ? daWindows(await processi(), mio) : daMac(await chiama('/usr/bin/lsappinfo', ['list']));
    return tutte.sort((x, y) => x.nome.localeCompare(y.nome));
  };
  let giro = null;
  const guarda = () => {
    for (const [k, pid] of prese) if (!vivo(pid)) { prese.delete(k); sparita(k); }
    if (!prese.size) { clearInterval(giro); giro = null; }
  };
  return {
    sa,
    elenco: async () => (await elenco()).map(({ chiave, nome }) => ({ chiave, nome })),
    // null: quell'applicazione adesso non e' aperta.
    async trova(chiave) {
      const x = (await elenco()).find((y) => y.chiave === chiave);
      if (!x) return null;
      // Su Windows si ascolta un processo: chiuso e riaperto il programma e' un
      // altro. Su macOS il sistema segue l'app da solo.
      if (sistema === 'win32') { prese.set(chiave, x.pid); giro ||= setInterval(guarda, ogniMs); giro.unref?.(); }
      return { id: x.sorgente, nome: x.nome };
    },
    perFinestra: async (id) => (sa && sistema === 'win32' ? dellaFinestra(await processi(), id) : null),
    lascia: (chiave) => { prese.delete(chiave); },
    guarda,
    chiudi: () => { prese.clear(); clearInterval(giro); giro = null; },
  };
}
