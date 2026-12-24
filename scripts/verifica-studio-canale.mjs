// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// TITOLO E CATEGORIA, SEMPRE A PORTATA (docs/DIRETTA.md, «Titolo e categoria»).
// In un browser vero, con le piattaforme finte: la barra dice cosa c'e' in onda,
// un tocco e si cambia, prima di andare live si ricontrolla, e niente di questo
// puo' impedire di partire.
//
// Uso: node scripts/verifica-studio-canale.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-studio-canale.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser } from './_sito.mjs';
import { apriStudio, autoprova, avvisi, promesse, CON_DISPOSITIVI } from './_studio.mjs';

const M = '/js/studio-canale.js';
const DIFETTI = [
  [M, "if (n.titolo && n.titolo !== ora.titolo) corpo.titolo = n.titolo;", 'corpo.titolo = n.titolo;', 'manda anche quello che non è cambiato', /si manda solo quello/],
  [M, "b.hidden = !ora?.dove.length;", 'b.hidden = true;', 'la barra resta vuota', /la barra dice/, 4],
  [M, "if (r.ok) { aggiornato = Date.now(); ricorda(voce(ora)); }", 'if (r.ok) aggiornato = Date.now();', 'i recenti non si ricordano', /recenti/],
  [M, "f.querySelector('[data-esci]').addEventListener('click', () => f.close());", "f.querySelector('[data-esci]').addEventListener('click', () => { risposta = true; f.close(); });", '«Non ancora» parte lo stesso', /non parte/, 2],
  [M, "if (c && testo(bozza.titolo, LIMITI.titolo)) { const tutto", "if (c && !perLive) { const tutto", 'quello che cambi nella conferma si perde', /cambi nella conferma/, 2],
  [M, "s.chiediCanale = false; salva();", 'salva();', '«non chiedermelo» non si ricorda', /smette di chiedere/, 2],
  [M, "new Promise((r) => setTimeout(r, 4000))", 'new Promise(() => {})', 'se la piattaforma non risponde non si parte', /non risponde/, 3],
  [M, "if (!tutto && !perLive) return;", 'if (!tutto) return;', 'un permesso negato ferma la diretta', /si parte lo stesso e lo si dice/, 3],
  [M, "dove.push({ id: 'twitch', puo: !!r.permessi?.broadcast,", "dove.push({ id: 'twitch', puo: true,", 'il permesso che manca non si dice', /permesso/, 3],
  [M, "chiedi !== false && !fresco &&", 'chiedi !== false &&', 'chiede anche se l\'hai appena cambiato', /appena cambiato/],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser(CON_DISPOSITIVI);
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const { base, chiudi } = await apriSito(), { ok, rossi } = promesse(), errori = [];

const R = { permessi: { broadcast: true }, canale: { title: 'Ranked fino a tardi', gameName: 'VALORANT', tags: ['italiano'] }, piattaforme: { twitch: { collegato: true }, kick: null } };
// Le piattaforme finte: `come` puo' cambiare le risposte. Partire vuol dire
// arrivare alla bolla, che e' il primo passo dopo la conferma.
const prepara = (p, come = {}) => p.evaluate(async ([R, come]) => {
  window.__vera ||= api; window.__mandati = []; window.__partite = 0;
  const stato = structuredClone({ ...R, ...come.regia });
  api = (via, o) => {
    if (via === '/api/streamer/regia') return come.muta ? new Promise(() => {}) : Promise.resolve(structuredClone(stato));
    if (via === '/api/streamer/regia/canale') {
      window.__mandati.push(o.body);
      const cose = [o.body.titolo && 'titolo', o.body.giocoNome && 'categoria', o.body.tags && 'tag'].filter(Boolean);
      if (come.nega) return Promise.resolve({ ok: false, esiti: cose.map((cosa) => ({ dove: 'twitch', cosa, permesso: true })) });
      if (o.body.titolo) stato.canale.title = o.body.titolo; if (o.body.giocoNome) stato.canale.gameName = o.body.giocoNome;
      return Promise.resolve({ ok: true, esiti: cose.map((cosa) => ({ dove: 'twitch', cosa, ok: true })) });
    }
    return window.__vera(via, o);
  };
  bollaApriDaSola = async () => { window.__partite++; throw new Error('partita'); };
  chiediComeAndata = async () => {};
  document.querySelector('.can-finestra')?.close();
  STUDIO.dir = { twitch: { su: true, keyOk: true }, kick: { su: false }, destinazioni: [{ id: 'abc', nome: 'Mio', attiva: true, keyOk: true }] };
  Object.assign(STUDIO.doc.scelte, { dest: come.dest || ['twitch'], titoli: [], chiediCanale: true });
  STUDIO.canale = null; { const c = document.getElementById('studio-canale-box'); c.replaceWith(Object.assign(document.createElement('div'), { id: c.id })); }
  studioCanaleMonta(); await new Promise((r) => setTimeout(r, 250));
}, [R, come]);
const vedi = (p) => p.evaluate(() => {
  const f = document.querySelector('.can-finestra'), r = f?.getBoundingClientRect();
  return { aperta: !!f?.open, tit: f?.querySelector('h2')?.textContent || '', campi: Object.fromEntries([...(f?.querySelectorAll('[data-campo]') || [])].map((c) => [c.dataset.campo, c.value])), fuoco: document.activeElement?.dataset.campo || document.activeElement?.textContent.trim() || '',
    sta: !f || (r.left >= 0 && r.right <= innerWidth && r.top >= 0 && r.bottom <= innerHeight), barra: document.getElementById('studio-canale').innerText.replace(/\s+/g, ' ').trim(), nascosta: document.getElementById('studio-canale').hidden,
    mandati: window.__mandati, partite: window.__partite, titoli: STUDIO.doc.scelte.titoli.map((x) => x.titolo), chiedi: STUDIO.doc.scelte.chiediCanale };
});
const vaiLive = async (p) => { await p.click('#studio-live'); await p.waitForTimeout(350); };

// Una casa per giro: due Studi dello stesso canale si passano la regia.
const apri = async () => apriStudio(await b.newContext({ serviceWorkers: 'block' }), base, { width: 1440, height: 860, rotti, errori });
const giri = [
  async () => {
    const p = await apri();
    await prepara(p);
    let v = await vedi(p);
    ok('la barra dice titolo e categoria di adesso', !v.nascosta && /Ranked fino a tardi/.test(v.barra) && /VALORANT/.test(v.barra), JSON.stringify(v));
    if (v.nascosta) return p.close();
    await p.click('#studio-canale'); await p.waitForTimeout(250);
    v = await vedi(p);
    ok('un tocco e sei già nel titolo', v.aperta && v.fuoco === 'titolo' && v.campi.titolo === 'Ranked fino a tardi', JSON.stringify(v));
    await p.fill('.can-finestra [data-campo="categoria"]', 'min'); await p.waitForSelector('.can-finestra .cat-opt');
    await p.keyboard.press('ArrowDown'); await p.keyboard.press('Enter');
    const scelta = (await vedi(p)).campi.categoria;
    await p.click('.can-finestra [data-vai]'); await p.waitForTimeout(250);
    v = await vedi(p);
    ok('si manda solo quello che è cambiato, una volta', !v.aperta && v.mandati.length === 1 && JSON.stringify(v.mandati[0]) === JSON.stringify({ giocoNome: scelta }) && v.barra.includes(scelta), JSON.stringify([scelta, v.mandati, v.barra]));
    await vaiLive(p);
    v = await vedi(p);
    ok('se l’hai appena cambiato non te lo richiede: parte', !v.aperta && v.partite === 1, JSON.stringify(v));
    await p.evaluate(() => { document.querySelector('.can-finestra')?.close(); STUDIO.regia.mostra('canale'); }); await p.waitForTimeout(300);
    await p.fill('#studio-canale-box textarea', 'Stasera Balatro'); await p.keyboard.press('Enter'); await p.waitForTimeout(250);
    v = await vedi(p);
    ok('dal pannello basta Invio, e i recenti li ritrovi', v.barra.includes('Stasera Balatro') && v.titoli.join('|') === 'Stasera Balatro|Ranked fino a tardi', JSON.stringify([v.barra, v.titoli]));
    await p.close();
  },
  async () => {
    const p = await apri();
    await prepara(p);
    await vaiLive(p);
    let v = await vedi(p);
    ok('prima di partire mostra quello dell’ultima diretta, col fuoco su «Vai live»', v.aperta && /così/.test(v.tit) && v.campi.titolo === 'Ranked fino a tardi' && v.fuoco === 'Vai live', JSON.stringify(v));
    if (!v.aperta) return p.close();
    await p.keyboard.press('Escape'); await p.waitForTimeout(200);
    const esc = await vedi(p);
    await vaiLive(p); await p.click('.can-finestra [data-esci]'); await p.waitForTimeout(200);
    v = await vedi(p);
    ok('con Esc o «Non ancora» non parte', !esc.aperta && esc.partite === 0 && !v.aperta && v.partite === 0, JSON.stringify([esc.partite, v.partite]));
    await p.evaluate(() => { window.__partite = 0; }); await vaiLive(p); await p.click('.can-finestra [data-vai]'); await p.waitForTimeout(300);
    v = await vedi(p);
    ok('confermato così com’è, parte e non manda niente', v.partite === 1 && v.mandati.length === 0, JSON.stringify(v.mandati));
    await vaiLive(p); await p.fill('.can-finestra textarea', 'Si chiacchiera'); await p.keyboard.press('Enter'); await p.waitForTimeout(300);
    v = await vedi(p);
    ok('quello che cambi nella conferma si aggiorna mentre parti', v.partite === 2 && v.mandati.length === 1 && v.mandati[0].titolo === 'Si chiacchiera', JSON.stringify([v.partite, v.mandati]));
    await prepara(p); await vaiLive(p); await p.check('#can-mai'); await p.click('.can-finestra [data-vai]'); await p.waitForTimeout(300);
    const spento = await vedi(p), casella = await p.evaluate(() => document.getElementById('studio-chiedi-canale').checked);
    await vaiLive(p); v = await vedi(p);
    ok('se lo dici smette di chiedere, e nelle impostazioni lo riaccendi', spento.chiedi === false && !casella && !v.aperta && v.partite === 2, JSON.stringify([spento.chiedi, casella, v.aperta, v.partite]));
    await p.evaluate(() => { document.querySelector('.can-finestra')?.close(); const c = document.getElementById('studio-chiedi-canale'); c.checked = true; c.dispatchEvent(new Event('change', { bubbles: true })); });
    await vaiLive(p);
    ok('riacceso, richiede', (await vedi(p)).aperta);
    await p.close();
  },
  async () => {
    const p = await apri();
    await prepara(p, { nega: true }); await vaiLive(p); await p.fill('.can-finestra textarea', 'Altro'); await avvisi(p); await p.click('.can-finestra [data-vai]'); await p.waitForTimeout(300);
    let v = await vedi(p); const detto = await avvisi(p);
    ok('se la piattaforma rifiuta il titolo si parte lo stesso e lo si dice', v.partite === 1 && /permesso/.test(detto), JSON.stringify([v.partite, detto]));
    await prepara(p, { dest: ['abc'] }); await vaiLive(p); v = await vedi(p);
    ok('se vai solo altrove, dove il titolo non arriva, non chiede', !v.aperta && v.partite === 1, JSON.stringify(v));
    await prepara(p, { regia: { permessi: { broadcast: false } } });
    await p.click('#studio-canale'); await p.waitForTimeout(250);
    const senza = await p.evaluate(() => ({ link: document.querySelector('.can-finestra .can-note a')?.getAttribute('href'), fermi: [...document.querySelectorAll('.can-finestra [data-campo]')].every((c) => c.disabled) }));
    await p.keyboard.press('Escape'); await vaiLive(p); v = await vedi(p);
    ok('se manca il permesso lo dice, dà la strada, e non ti ferma', senza.link === '/auth/permessi' && senza.fermi && !v.aperta && v.partite === 1, JSON.stringify([senza, v.aperta, v.partite]));
    await prepara(p, { muta: true }); await p.click('#studio-live'); await p.waitForTimeout(5000); v = await vedi(p);
    ok('se la piattaforma non risponde, dopo pochi secondi si parte', v.partite === 1, JSON.stringify(v.partite));
    await p.setViewportSize({ width: 700, height: 480 }); await prepara(p); await p.click('#studio-canale'); await p.waitForTimeout(300); v = await vedi(p);
    ok('anche in una finestra piccola ci sta tutta', v.aperta && v.sta, JSON.stringify(v));
    await p.close();
  },
];
// Il giro 4 rifa' le prove del primo: senza la barra le altre non partono.
const solo = Number(process.argv.find((a) => a.startsWith('--rompi='))?.slice(8));
await Promise.all(giri.filter((_, i) => !solo || i === (solo - 1) % 3).map((g) => g()));
ok('nessun errore nella pagina', !errori.length, errori.slice(0, 2).join(' | '));
await b.close(); await chiudi();
console.log(rossi() ? `\n${rossi()} promesse non tengono. ✗` : '\nTitolo e categoria: sempre a portata, e mai d’intralcio. ✓');
process.exit(rossi() ? 1 : 0);
