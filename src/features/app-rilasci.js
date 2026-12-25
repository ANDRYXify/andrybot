// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// QUALE VERSIONE DELL'APP OFFRIRE (docs/DIRETTA.md). Lo dice la pagina dei
// rilasci: il sito non nomina mai un pacchetto che non c'e', e una versione nuova
// arriva a chi usa l'app senza un secondo aggiornamento del sito. Se GitHub non
// risponde resta l'ultima buona, e all'inizio quella di src/app-pubblicata.json.
// A chi ha gia' l'app dice anche quanto pesa il pacchetto e che impronta ha:
// l'app installa solo quello (app/aggiorna.js). Un rilascio tolto, o rimesso in
// bozza, smette di essere offerto da solo. Una versione che aspetta la sua uscita
// (`chiusa`, features/uscita.js) si offre solo a chi la prova prima: `prima`.
const ELENCO = 'https://api.github.com/repos/ANDRYXify/andrybot/releases?per_page=20';
const CASA = 'https://github.com/ANDRYXify/andrybot/releases/download/';
const FILE = { windows: 'SocialBot-Studio-windows.exe', macos: 'SocialBot-Studio-macos.dmg' };
const peso = (v) => v.split('.').reduce((t, n) => t * 1000 + Number(n), 0);

// L'impronta la scrive GitHub quando il pacchetto finisce di salire.
const pacco = (a) => { const sha256 = /^sha256:([0-9a-f]{64})$/.exec(a?.digest || '')?.[1]; return sha256 && a.size > 0 ? { sha256, peso: a.size } : null; };

// La piu' alta che ha tutti e due i pacchetti, finiti di caricare.
export function scegliRilascio(elenco, va = () => true) {
  let meglio = null;
  for (const r of Array.isArray(elenco) ? elenco : []) {
    const versione = /^app-v(\d{1,3}\.\d{1,3}\.\d{1,3})$/.exec(r?.tag_name || '')?.[1];
    if (!versione || r.draft || !va(versione) || (meglio && peso(versione) <= peso(meglio.versione))) continue;
    const pronti = new Map((Array.isArray(r.assets) ? r.assets : []).filter((a) => a?.state === 'uploaded').map((a) => [a.name, a]));
    const per = (cosa) => Object.fromEntries(Object.entries(FILE).map(([s, f]) => [s, cosa(f)]));
    if (Object.values(FILE).every((f) => pronti.has(f))) meglio = { versione, scarichi: per((f) => `${CASA}app-v${versione}/${f}`), pacchi: per((f) => pacco(pronti.get(f))) };
  }
  return meglio;
}

export function creaRilasci({ partenza, prendi = fetch, chiusa = () => false, log = null }) {
  let elenco = [];
  const adesso = (prima = false) => scegliRilascio(elenco, (v) => prima || !chiusa(v)) || partenza;
  const guarda = async () => {
    try {
      const r = await prendi(ELENCO, { headers: { accept: 'application/vnd.github+json', 'user-agent': 'SocialBot' }, signal: AbortSignal.timeout(10_000) });
      if (!r.ok) throw new Error('GitHub ha risposto ' + r.status);
      const nuovo = await r.json();
      if (scegliRilascio(nuovo)) elenco = nuovo;
    } catch (e) { log?.warn('versione dell\'app:', e?.message || e); }
    return adesso();
  };
  const pacchetto = (sistema, prima) => { const a = adesso(prima), url = a?.scarichi?.[sistema], p = a?.pacchi?.[sistema]; return url && p ? { url, ...p } : null; };
  return { adesso, guarda, pacchetto };
}
