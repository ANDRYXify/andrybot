// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// QUALE VERSIONE DELL'APP OFFRIRE (docs/DIRETTA.md). Lo dice la pagina dei
// rilasci: il sito non nomina mai un pacchetto che non c'e', e una versione nuova
// arriva a chi usa l'app senza un secondo aggiornamento del sito. Se GitHub non
// risponde resta l'ultima buona, e all'inizio quella di src/app-pubblicata.json.
const ELENCO = 'https://api.github.com/repos/ANDRYXify/andrybot/releases?per_page=20';
const CASA = 'https://github.com/ANDRYXify/andrybot/releases/download/';
const FILE = { windows: 'SocialBot-Studio-windows.exe', macos: 'SocialBot-Studio-macos.dmg' };
const peso = (v) => v.split('.').reduce((t, n) => t * 1000 + Number(n), 0);

// La piu' alta che ha tutti e due i pacchetti, finiti di caricare.
export function scegliRilascio(elenco) {
  let meglio = null;
  for (const r of Array.isArray(elenco) ? elenco : []) {
    const versione = /^app-v(\d{1,3}\.\d{1,3}\.\d{1,3})$/.exec(r?.tag_name || '')?.[1];
    if (!versione || r.draft || (meglio && peso(versione) <= peso(meglio.versione))) continue;
    const pronti = (Array.isArray(r.assets) ? r.assets : []).filter((a) => a?.state === 'uploaded').map((a) => a.name);
    if (Object.values(FILE).every((f) => pronti.includes(f))) meglio = { versione, scarichi: Object.fromEntries(Object.entries(FILE).map(([s, f]) => [s, `${CASA}app-v${versione}/${f}`])) };
  }
  return meglio;
}

export function creaRilasci({ partenza, prendi = fetch, log = null }) {
  let adesso = partenza;
  const guarda = async () => {
    try {
      const r = await prendi(ELENCO, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'SocialBot' }, signal: AbortSignal.timeout(10_000) });
      if (!r.ok) throw new Error('GitHub ha risposto ' + r.status);
      adesso = scegliRilascio(await r.json()) || adesso;
    } catch (e) { log?.warn('versione dell\'app:', e?.message || e); }
    return adesso;
  };
  return { adesso: () => adesso, guarda };
}
