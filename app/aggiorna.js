// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'APP SI AGGIORNA DA SOLA (docs/DIRETTA.md, «Aggiornarsi»). Il sito dice qual
// e' la versione buona, dove sta e che impronta ha; l'app la scarica quando non
// disturba, la controlla e si scambia con lei mentre si chiude.
//
// L'aggiornatore di Electron sul Mac vuole la firma di Apple, che durante la beta
// non c'e': per questo lo scambio lo facciamo noi. Le regole:
//  · mai in diretta e mai mentre si registra: lo scarico si ferma e riprende dopo;
//  · si installa solo un pacchetto con l'impronta detta dal sito, ricontrollata
//    un attimo prima; una versione ritirata non si installa piu';
//  · uno scambio non riuscito rimette com'era, e non si ritenta da solo: si dice
//    cosa fare a mano, col pacchetto gia' scaricato.
import { execFile, spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { accessSync, constants, createReadStream, existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { open, statfs } from 'node:fs/promises';
import { basename, dirname, join } from 'node:path';
import { promisify } from 'node:util';

export const COME = ['sola', 'chiedi', 'mai'];
export const numero = (v) => (/^\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(v || '') ? v.split('.').reduce((t, n) => t * 1000 + Number(n), 0) : 0);
const DOVE = /^https:\/\/github\.com\/ANDRYXify\/andrybot\/releases\/download\/app-v(\d+\.\d+\.\d+)\/SocialBot-Studio-(?:windows\.exe|macos\.dmg)$/;
export const nostra = (url, versione) => DOVE.exec(url)?.[1] === versione;
const MUTO_MS = 60_000;
const corri = promisify(execFile);
const togli = (via) => rmSync(via, { recursive: true, force: true, maxRetries: 3 });

export async function improntaDi(via) {
  const h = createHash('sha256');
  for await (const pezzo of createReadStream(via)) h.update(pezzo);
  return h.digest('hex');
}

// Dov'e' il pacchetto .app di questo programma, e se lo si puo' sostituire: non
// dal disco dello scarico, non dal posto finto in cui il Mac apre le app appena
// scaricate, non da una cartella di un altro utente.
export function casaMac(eseguibile) {
  const casa = dirname(dirname(dirname(eseguibile)));
  if (!casa.endsWith('.app') || casa.startsWith('/Volumes/') || casa.includes('/AppTranslocation/')) return '';
  try { accessSync(dirname(casa), constants.W_OK); accessSync(casa, constants.W_OK); return casa; } catch { return ''; }
}

export function scambia(casa, nuova, vecchia) {
  togli(vecchia);
  renameSync(casa, vecchia);
  try { renameSync(nuova, casa); } catch (e) { renameSync(vecchia, casa); throw e; }
}

// Il pacchetto del Mac si apre prima, con calma: alla chiusura restano due nomi da cambiare.
export async function apriDmg(file, officina, versione, { firma = true } = {}) {
  const disco = join(officina, 'disco'), nuova = join(officina, 'nuova.app');
  togli(nuova);
  mkdirSync(disco, { recursive: true });
  await corri('/usr/bin/hdiutil', ['attach', '-nobrowse', '-readonly', '-noautoopen', '-mountpoint', disco, file], { timeout: 180_000 });
  try {
    const dentro = readdirSync(disco).find((x) => x.endsWith('.app'));
    if (!dentro) throw new Error('nel pacchetto non c\'e\' l\'app');
    await corri('/usr/bin/ditto', [join(disco, dentro), nuova], { timeout: 300_000 });
  } finally { await corri('/usr/bin/hdiutil', ['detach', '-force', disco], { timeout: 60_000 }).catch(() => {}); }
  const di = async (k) => (await corri('/usr/bin/plutil', ['-extract', k, 'raw', '-o', '-', join(nuova, 'Contents', 'Info.plist')])).stdout.trim();
  if (await di('CFBundleShortVersionString') !== versione || await di('CFBundleIdentifier') !== 'live.socialbot.studio') throw new Error('non e\' la versione che aspettavo');
  if (firma) await corri('/usr/bin/codesign', ['--verify', '--deep', '--strict', nuova], { timeout: 120_000 });
  return nuova;
}

// L'installatore di Windows aspetta che l'app si chiuda, mette la nuova sopra e,
// se glielo si chiede, la riapre. Dati e scelte restano.
export const lanciaExe = (file, riapri) => new Promise((ok, no) => {
  const p = spawn(file, ['--updated', '/S', ...(riapri ? ['--force-run'] : [])], { detached: true, stdio: 'ignore' });
  p.once('error', no);
  p.once('spawn', () => { p.unref(); ok(); });
});

export function creaAggiorna({ versione, sistema, cartella, eseguibile = process.execPath, memoria = {}, ricorda = () => {}, chiedi, scarica: prendi, occupata = () => false, quando = () => {},
  buono = nostra, prepara = apriDmg, lancia = lanciaExe, casa = casaMac }) {
  const s = { fase: 'ferma', nuova: '', parte: 0, perche: '', appena: '' };
  let offerta = null, inCorso = null, stop = null, voluta = false, pronta = '';
  const come = () => (COME.includes(memoria.come) ? memoria.come : 'sola');
  const allaChiusura = () => s.fase === 'pronta' && (voluta || come() === 'sola');
  const stato = () => ({ ...s, versione, come: come(), allaChiusura: allaChiusura() });
  const di = (x) => { Object.assign(s, { perche: '' }, x); quando(stato()); return stato(); };
  const ext = sistema === 'macos' ? '.dmg' : '.exe';
  const intero = (o) => join(cartella, `SocialBot-Studio-${o.versione}${ext}`);
  // Sullo stesso disco dell'app lo scambio e' un cambio di nome, tutto o niente.
  const officina = () => {
    if (sistema !== 'macos') return cartella;
    const c = casa(eseguibile);
    if (!c) return '';
    try { return statSync(dirname(c)).dev === statSync(cartella).dev ? cartella : join(dirname(c), '.socialbot-studio'); } catch { return ''; }
  };
  const pulisci = (tieni = []) => { try { for (const f of readdirSync(cartella)) if (!tieni.includes(f)) togli(join(cartella, f)); } catch { /* non c'e' ancora */ } };

  // Dopo uno scambio: riuscito se adesso siamo quella versione.
  const provata = memoria.tentata;
  if (provata && numero(versione) >= numero(provata)) { s.appena = versione === provata ? memoria.da || '' : ''; memoria.tentata = memoria.da = ''; ricorda(); pulisci(); const o = officina(); if (o && o !== cartella) togli(o); }

  async function scarica() {
    const o = offerta, parziale = intero(o) + '.parziale';
    mkdirSync(cartella, { recursive: true });
    pulisci([basename(parziale), basename(intero(o))]);
    if (!existsSync(intero(o))) {
      const libero = await statfs(cartella).then((x) => x.bavail * x.bsize, () => Infinity);
      if (libero < o.peso * (sistema === 'macos' ? 5 : 3)) throw Object.assign(new Error('spazio'), { perche: 'spazio' });
      let ho = 0;
      try { ho = statSync(parziale).size; } catch { /* da capo */ }
      if (ho > o.peso) { togli(parziale); ho = 0; }
      stop = new AbortController();
      const mio = stop;
      di({ fase: 'scarico', nuova: o.versione, parte: Math.floor(100 * ho / o.peso) });
      if (ho < o.peso) {
        let muto = setTimeout(() => mio.abort(), MUTO_MS), f = null;
        try {
          const r = await prendi(o.url, { signal: mio.signal, headers: ho ? { range: `bytes=${ho}-` } : {} });
          if (!r.ok) throw new Error('risposta ' + r.status);
          const riprende = r.status === 206;
          if (!riprende) ho = 0;
          f = await open(parziale, riprende ? 'a' : 'w');
          for await (const pezzo of r.body) {
            clearTimeout(muto); muto = setTimeout(() => mio.abort(), MUTO_MS);
            if (mio.signal.aborted) throw new Error('fermato');
            ho += pezzo.length;
            if (ho > o.peso) break;
            await f.writeFile(pezzo);
            const parte = Math.floor(100 * ho / o.peso);
            if (parte !== s.parte) di({ parte });
          }
        } finally { clearTimeout(muto); await f?.close(); }
      }
      if (ho !== o.peso && ho < o.peso) throw new Error('a meta\'');
      renameSync(parziale, intero(o));
    }
    if (await improntaDi(intero(o)) !== o.sha256) { togli(intero(o)); throw Object.assign(new Error('impronta'), { perche: 'impronta' }); }
    if (sistema === 'macos') {
      const dove = officina();
      if (!dove) return di({ fase: 'mano', nuova: o.versione, perche: 'posto' });
      mkdirSync(dove, { recursive: true });
      try { pronta = await prepara(intero(o), dove, o.versione); } catch { return di({ fase: 'mano', nuova: o.versione, perche: 'pacchetto' }); }
    } else pronta = intero(o);
    if (offerta !== o) { pronta = ''; return stato(); }
    return di({ fase: 'pronta', nuova: o.versione, parte: 100 });
  }
  function vai() {
    inCorso ||= scarica().catch((e) => {
      const fermata = stop?.signal.aborted && occupata();
      return di(fermata || !e.perche ? { fase: 'trovata', perche: fermata ? 'diretta' : 'rete' } : { fase: 'errore', perche: e.perche });
    }).finally(() => { inCorso = null; stop = null; });
    return inCorso;
  }

  return {
    stato,
    pronta: allaChiusura,
    voglio() { voluta = true; },
    ferma() { stop?.abort(); },
    scegli(c) { if (COME.includes(c)) { memoria.come = c; ricorda(); quando(stato()); if (c === 'sola' && s.fase === 'trovata' && !occupata()) vai(); } return stato(); },
    // A mano si dice sempre com'e' andata; da sola si parla solo se c'e' qualcosa.
    async cerca(aMano = false) {
      if (inCorso) return stato();
      if (!aMano && come() === 'mai') return stato();
      if (aMano && s.fase !== 'pronta') di({ fase: 'cerco' });
      let r = null;
      try { r = await chiedi(); } catch { /* senza rete */ }
      if (!r) return aMano && s.fase !== 'pronta' ? di({ fase: 'errore', perche: 'rete' }) : stato();
      const p = r.pacchetto;
      if (numero(r.versione) <= numero(versione)) { offerta = null; pronta = ''; pulisci(); return di({ fase: 'pari', nuova: '' }); }
      if (!p || !buono(p.url, r.versione) || !/^[0-9a-f]{64}$/.test(p.sha256 || '') || !(p.peso > 0 && p.peso < 2 ** 31)) { offerta = null; pronta = ''; return di({ fase: 'mano', nuova: r.versione, perche: 'sito' }); }
      if (offerta && offerta.sha256 === p.sha256 && s.fase === 'pronta') return stato();
      offerta = { versione: r.versione, url: p.url, sha256: p.sha256, peso: p.peso };
      pronta = '';
      if (memoria.tentata === r.versione && !aMano) return di({ fase: 'mano', nuova: r.versione, perche: 'tentata' });
      di({ fase: 'trovata', nuova: r.versione, parte: 0 });
      return come() === 'sola' && !occupata() ? vai() : stato();
    },
    scarica() { voluta = true; return offerta && s.fase !== 'pronta' && !occupata() ? vai() : Promise.resolve(stato()); },
    // Il pacchetto intero e controllato, da aprire a mano se lo scambio non riesce.
    file: () => (offerta && existsSync(intero(offerta)) ? intero(offerta) : ''),
    // L'ultima cosa che l'app fa. Dice se la riapre l'installatore.
    async installa({ riapri = false } = {}) {
      if (!offerta || !pronta) return { ok: false };
      memoria.tentata = offerta.versione; memoria.da = versione; ricorda();
      try {
        if (sistema === 'macos') {
          const c = casa(eseguibile);
          scambia(c, pronta, join(officina(), 'vecchia.app'));
          return { ok: true, riapre: false };
        }
        if (await improntaDi(pronta) !== offerta.sha256) throw new Error('impronta');
        await lancia(pronta, riapri);
        return { ok: true, riapre: riapri };
      } catch (e) { return { ok: false, errore: e.message }; }
    },
  };
}
