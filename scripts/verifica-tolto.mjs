// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// QUELLO CHE ESCE DALLA CHAT ESCE DAGLI SCHERMI (docs/SCUDO.md, «Tolto dalla
// chat, tolto dagli schermi»). Lo scudo banna un bot in un secondo, ma chi
// guarda la diretta vede l'overlay: se le sue righe restano li', il ban non e'
// servito. In un browser vero si apre l'overlay e la finestra dello Studio, si
// manda la notizia come la manda il server, e si guarda cosa resta a schermo.
//
// Uso: node scripts/verifica-tolto.mjs             (esce 1 se una promessa non tiene)
//      node scripts/verifica-tolto.mjs --selftest  (rimette i difetti e li vuole tutti rossi)
import './_dati-usa-e-getta.mjs';
import { apriSito, apriBrowser, overlayFinto } from './_sito.mjs';
import { apriStudio, autoprova, avvisi, promesse, CON_DISPOSITIVI } from './_studio.mjs';
import { tolto } from '../src/features/tolto.js';

const DIFETTI = [
  ['/overlay-app.js', 'if (window.SB_FLUSSO.tolta(ev, riga.dataset)) riga.remove();', ';', 'le righe restano sull\'overlay', /overlay: tolto un messaggio/],
  ['/overlay-app.js', "if (codaAlert[i].chi === ev.chi) codaAlert.splice(i, 1);", ';', 'l\'avviso del bannato esce lo stesso', /avviso di un bannato/],
  ['/overlay-app.js', "if (card.dataset.chi === ev.chi) card.togliSubito?.();", ';', 'l\'avviso a schermo resta', /avviso che si vede gi/, 2],
  ['/flusso.js', "if (t.cosa === 'vuota') return true;", '', 'svuotare la chat non svuota gli schermi', /chat svuotata/, 2],
  ['/flusso.js', "if ((r.da || 'twitch') !== t.piattaforma) return false;", '', 'un ban su Twitch toglie anche chi si chiama uguale su Kick', /stesso nome su Kick/, 2],
  ['/app.js', "riga.classList.add('tolta');", '', 'nello Studio non si vede che e\' stata tolta', /nello Studio la riga resta/],
  ['/app.js', '  studioTelVoceTolta(tocca);\n', '', 'la voce legge un messaggio tolto', /non si legge ad alta voce/],
  ['/app.js', '#tel-chat-piena .studio-chat-riga\')) if (tocca(riga.dataset))', '#tel-chat-piena .studio-chat-riga\')) if (false)', 'sulla regia del telefono la riga resta', /regia a schermo intero/],
  ['/js/studio-obs.js', "      '-', ...(azioni.vociDock?.(d) || []), { testo: L('Nascondi', 'Hide', 'Ocultar'), fai: () => cambia(", "      '-', { testo: L('Nascondi', 'Hide', 'Ocultar'), fai: () => cambia(", 'la scelta non si trova', /si sceglie dal menu/],
  ['/js/studio-modera.js', 'if (puo && !mia) {', 'if (puo) {', 'ci si può bannare da soli', /tue righe/, 3],
  ['/app.js', "if (!r.ok) return toast(studioModeraNo(r.codice, d.da, dove), 'errore');", '', 'dà per fatto quello che la piattaforma ha rifiutato', /se la piattaforma dice di no/, 3],
  ['/app.js', "if (motivo !== null) return fai('ban', { motivo });", "return fai('ban', { motivo: motivo || '' });", 'cambi idea e banna lo stesso', /prima di bannare/, 3],
  ['/app.js', "if (cosa === 'riammetti') { studioChatRiammessa(d);", "if (cosa === 'riammetti') {", 'riammesso, ma resta barrato', /si torna indietro/, 3],
  ['/app.js', 'if (altro) { nome.tabIndex = -1; altro.tabIndex = 0; altro.focus(); }', '', 'da tastiera non ci si muove', /da tastiera/, 3],
  ['/style.css', 'body.tel-aperta .bv-velo { z-index: 1050;', 'body.tel-aperta .bv-velo {', 'sul telefono la domanda resta dietro la regia', /dal telefono il menu/, 3],
  ['/app.js', "riga.closest('.tel, .obs-fuori')", "riga.closest('.obs-fuori')", 'sul telefono il menu resta dietro la regia', /dal telefono il menu/, 4],
  ['/style.css', '  .studio-chat .studio-chat-user { color: oklch(from var(--chi, var(--acc)) var(--luce-nomi) min(c, .2) h); }\n', '', 'un nome blu notte non si legge sul nero', /ogni nome si legge/, 4],
];
const rotti = autoprova(DIFETTI);
const b = await apriBrowser(CON_DISPOSITIVI.slice(0, 1));
if (!b) { console.log('Chromium o Playwright non ci sono su questa macchina: collaudo saltato.'); process.exit(0); }
const ov = overlayFinto({ tema: () => ({ mostra: { chat: true, alert: true }, stile: {} }) });
const { base, chiudi } = await apriSito({ overlay: ov }), { ok, rossi } = promesse(), errori = [];
const riga = (chi, testo, extra = {}) => ({ user: chi[0].toUpperCase() + chi.slice(1), testo, chi, uid: 'u-' + chi, mid: 'm-' + chi, piattaforma: 'twitch', ...extra });
const quando = (p, f, a) => p.waitForFunction(f, a, { timeout: 6000 }).then(() => true, () => false);

console.log('L\'overlay, quello che vede chi guarda:');
{
  const ctx = await b.newContext({ serviceWorkers: 'block' });
  if (rotti.size) await ctx.route((u) => rotti.has(u.pathname), async (r) => r.fulfill({ response: await r.fetch(), body: rotti.get(new URL(r.request().url()).pathname) }));
  const p = await ctx.newPage();
  p.on('pageerror', (e) => errori.push(e.message));
  await p.goto(base + '/overlay/prova?key=k', { waitUntil: 'load' });
  await quando(p, () => typeof MIO !== 'undefined' && MIO.mostra?.chat === true);
  const chat = (...righe) => { for (const r of righe) ov.manda({ tipo: 'chat', posizione: 'basso-sinistra', max: 10, fadeSec: 0, stile: {}, ...r }); };
  const righe = () => p.evaluate(() => [...document.getElementById('chatlive').children].map((x) => x.textContent.trim()));
  const via = (ev) => ov.manda(tolto(ev)), pausa = () => p.waitForTimeout(250);
  chat(riga('marta', 'ciao a tutti'), riga('spammone', 'prima riga', { mid: 's1' }), riga('spammone', 'seconda riga', { mid: 's2' }), riga('spammone', 'sono un altro', { mid: 'k1', uid: '9', piattaforma: 'kick' }));
  await quando(p, () => document.getElementById('chatlive').children.length === 4);
  via({ tipo: 'cancellato', id: 's1' }); await pausa();
  const uno = await righe();
  ok('overlay: tolto un messaggio, sparisce quello e solo quello', uno.length === 3 && !uno.some((t) => /prima riga/.test(t)), uno.join(' | '));
  via({ tipo: 'ban', user: 'Spammone' }); await pausa();
  const due = await righe();
  ok('bannato: spariscono tutte le sue righe, chi ha lo stesso nome su Kick resta', due.length === 2 && /ciao a tutti/.test(due[0]) && /un altro/.test(due[1]), due.join(' | '));
  via({ tipo: 'vuota' }); via({ tipo: 'vuota', piattaforma: 'kick' }); await pausa();
  ok('chat svuotata: non resta niente', (await righe()).length === 0);

  const alert = (chi, durata) => ov.manda({ tipo: 'alert', kind: 'follow', testo: `${chi} segue il canale`, durata, chi, stile: {} });
  const aSchermo = () => p.evaluate(() => document.getElementById('alert').textContent.trim());
  alert('marta', 2000); alert('spammone', 2000); alert('luca', 9000);
  await quando(p, () => /marta/.test(document.getElementById('alert').textContent));
  via({ tipo: 'ban', user: 'spammone' });
  await quando(p, () => !/marta/.test(document.getElementById('alert').textContent));
  const visto = await p.waitForFunction(() => /spammone|luca/.exec(document.getElementById('alert').textContent)?.[0], null, { timeout: 6000 }).then((h) => h.jsonValue(), () => '');
  ok('l\'avviso di un bannato che aspettava il suo turno non esce', visto === 'luca', visto || 'niente a schermo');
  if (visto !== 'luca') await quando(p, () => /luca/.test(document.getElementById('alert').textContent));
  via({ tipo: 'ban', user: 'luca' }); await pausa();
  ok('l\'avviso che si vede già va via subito', !/luca/.test(await aSchermo()), await aSchermo());
  await ctx.close();
}

console.log('La finestra dello Studio:');
{
  const ctx = await b.newContext({ serviceWorkers: 'block' });
  const p = await apriStudio(ctx, base, { rotti, errori, prima: () => {
    window.__detti = [];
    window.speechSynthesis.speak = (u) => { window.__detti.push(u.text); window.__inBocca = u; };
    window.speechSynthesis.cancel = () => { const u = window.__inBocca; window.__inBocca = null; u?.onerror?.(); };
  } });
  const metti = (l) => p.evaluate((x) => x.forEach(studioChatPanelPush), l), via = (ev) => p.evaluate((t) => studioChatTolta(t), tolto(ev));
  const dock = () => p.evaluate(() => [...document.querySelectorAll('#studio-chat .studio-chat-riga')].map((r) => ({ testo: r.textContent, tolta: r.classList.contains('tolta'), barrata: getComputedStyle(r).textDecorationLine === 'line-through', alto: r.getBoundingClientRect().height > 0 })));
  await p.evaluate(() => { document.querySelectorAll('#studio-chat .studio-chat-riga').forEach((x) => x.remove()); });
  await metti([riga('marta', 'ciao a tutti'), riga('spammone', 'compra viewer'), riga('luca', 'boh')]);
  await via({ tipo: 'timeout', user: 'spammone', durata: 600 });
  const d = await dock();
  ok('nello Studio la riga resta, barrata, e dice cosa è successo', d.length === 3 && d[1].tolta && d[1].barrata && d[1].alto && /in pausa 10 min$/.test(d[1].testo) && !d[0].tolta && !d[2].tolta, JSON.stringify(d));
  await via({ tipo: 'ban', user: 'spammone' });
  ok('se poi viene bannato si aggiorna, senza una seconda etichetta', /bannato$/.test((await dock())[1].testo) && !/pausa/.test((await dock())[1].testo));

  await p.locator('[data-obs-dock="chat"]').first().click();
  const trovata = await p.getByText('Fai vedere i messaggi tolti').first().click({ timeout: 2500 }).then(() => true, () => false);
  await metti([riga('spammone', 'di nuovo io', { mid: 'n1' })]);
  await via({ tipo: 'cancellato', id: 'n1' });
  const nascosti = await dock();
  ok('si sceglie dal menu del pannello di non vederli, e resta scelto', trovata && !nascosti.some((r) => /di nuovo io/.test(r.testo)) && await p.evaluate(() => studioToltiNascosti()), JSON.stringify({ trovata, n: nascosti.length }));

  await p.evaluate(() => { studioTelStato(); const s = document.createElement('div'); s.id = 'tel-chat'; if (!document.getElementById('tel-chat')) document.body.appendChild(s); STUDIO.tel.aperta = true; STUDIO.doc.scelte.telefono.voce = true; });
  await metti([riga('marta', 'leggimi', { mid: 'v1' }), riga('spammone', 'compra qui', { mid: 'v2' }), riga('luca', 'ultimo', { mid: 'v3' })]);
  await via({ tipo: 'ban', user: 'spammone' });
  const tel = await p.evaluate(() => [...document.querySelectorAll('#tel-chat .studio-chat-riga')].map((r) => r.textContent));
  ok('dalla regia a schermo intero sparisce', tel.length > 0 && !tel.some((t) => /compra qui/.test(t)), tel.join(' | '));
  await p.evaluate(async () => { for (let i = 0; i < 4; i++) { window.__inBocca?.onend?.(); await new Promise((r) => setTimeout(r, 90)); } });
  const detti = await p.evaluate(() => window.__detti);
  ok('un messaggio tolto non si legge ad alta voce, e la fila va avanti', detti.length === 2 && /leggimi/.test(detti[0]) && /ultimo/.test(detti[1]), detti.join(' | '));
  await ctx.close();
}

console.log('Moderare dalla chat dello Studio:');
{
  const ctx = await b.newContext({ serviceWorkers: 'block' }), p = await apriStudio(ctx, base, { app: true, rotti, errori }); p.setDefaultTimeout(5000);
  await p.evaluate(() => {
    window.__chiesti = []; window.__esito = { ok: true }; const vera = window.api;
    window.api = (via, o) => (via === '/api/studio/modera' ? (window.__chiesti.push(o.body), Promise.resolve({ ...window.__esito, ...(o.body.secondi ? { secondi: o.body.secondi } : {}) })) : vera(via, o));
  });
  const metti = (...l) => p.evaluate((x) => x.forEach(studioChatPanelPush), l), chiesti = () => p.evaluate(() => window.__chiesti.splice(0)), fermo = () => p.waitForTimeout(150);
  const segni = () => p.evaluate(() => Object.fromEntries([...document.querySelectorAll('#studio-chat .studio-chat-riga')].map((r) => [r.dataset.mid, r.querySelector('.studio-chat-tolto')?.textContent || ''])));
  const nome = (mid) => p.locator(`#studio-chat [data-mid="${mid}"] .studio-chat-user`), voci = () => p.locator('.obs-menu button').allInnerTexts().then((v) => v.map((x) => x.trim()));
  const aperto = () => p.waitForSelector('.obs-menu'), scegli = async (mid, testo) => { await nome(mid).click(); await p.locator('.obs-menu button', { hasText: testo }).click(); await fermo(); };
  const menuDi = async (mid) => { await nome(mid).click(); await aperto(); const v = await voci(); await p.keyboard.press('Escape'); return v; };
  // Ogni promessa ha le sue persone: se una cede, le altre si misurano lo stesso.
  const prova = async (detto, f) => { let r; try { r = await f(); } catch (e) { r = [false, String(e.message).split('\n')[0]]; } ok(detto, r[0], JSON.stringify(r[1])); await p.keyboard.press('Escape'); await p.waitForSelector('.mdl-chiedi', { state: 'detached' }).catch(() => {}); await chiesti(); };
  const io = await p.evaluate(() => studioChi());

  await prova('col tasto destro si toglie quel messaggio, e solo quello', async () => {
    await metti(riga('uno', 'compra viewer', { mid: 'uno-1' }), riga('uno', 'ultima occasione', { mid: 'uno-2' }));
    await p.locator('#studio-chat [data-mid="uno-1"]').click({ button: 'right', position: { x: 120, y: 8 } }); await aperto(); const menu = await voci();
    await p.locator('.obs-menu button', { hasText: 'Togli il messaggio' }).click(); await fermo(); const c = await chiesti(), s = await segni();
    return [menu.length >= 7 && c.length === 1 && c[0].cosa === 'cancella' && c[0].mid === 'uno-1' && c[0].piattaforma === 'twitch' && s['uno-1'] === 'tolto' && !s['uno-2'], { menu, c, s }];
  });
  await prova('una pausa si vede sulle sue righe, e dallo stesso menu si torna indietro', async () => {
    await metti(riga('due', 'eccomi', { mid: 'due-1', uid: '9' }), riga('altro', 'ciao')); await scegli('due-1', 'Pausa di 10 minuti'); const c = await chiesti(), s = await segni();
    await scegli('due-1', 'Togli la pausa'); const c2 = await chiesti(), s2 = await segni();
    return [c[0]?.cosa === 'pausa' && c[0].secondi === 600 && c[0].uid === '9' && s['due-1'] === 'in pausa 10 min' && !s['m-altro'] && c2[0]?.cosa === 'riammetti' && !s2['due-1'], { c, s, c2, s2 }];
  });
  await prova('la durata si scrive a parole, e la volta dopo è già nel menu', async () => {
    await metti(riga('tre', 'eccomi'), riga('trebis', 'anch’io')); await scegli('m-tre', 'Pausa di…'); await p.fill('.mdl-campo', '2 ore'); await p.keyboard.press('Enter'); await fermo();
    const c = await chiesti(); await p.waitForSelector('.mdl-chiedi', { state: 'detached' }); const poi = await menuDi('m-trebis');
    return [c[0]?.secondi === 7200 && poi.includes('Pausa di 2 ore'), { c, poi }];
  });
  await prova('prima di bannare lo chiede, con Esc non succede niente, e il motivo parte con lui', async () => {
    await metti(riga('quattro', 'eccomi'), riga('quattrobis', 'anch’io')); await scegli('m-quattro', 'Banna'); await p.waitForSelector('.mdl-chiedi'); await p.keyboard.press('Escape'); await fermo(); const c = await chiesti();
    await p.waitForSelector('.mdl-chiedi', { state: 'detached' }); await scegli('m-quattrobis', 'Banna'); await p.fill('.mdl-campo', 'pubblicità'); await p.keyboard.press('Enter'); await fermo(); const c2 = await chiesti(), s = await segni();
    return [!c.length && c2[0]?.cosa === 'ban' && c2[0].motivo === 'pubblicità' && s['m-quattrobis'] === 'bannato', { c, c2, s }];
  });
  await prova('se la piattaforma dice di no la riga resta com’era, e si legge perché', async () => {
    await avvisi(p); await metti(riga('cinque', 'eccomi')); await p.evaluate(() => { window.__esito = { ok: false, codice: 'intoccabile' }; }); await scegli('m-cinque', 'Togli il messaggio'); await p.evaluate(() => { window.__esito = { ok: true }; });
    const no = await p.locator('.toast.errore').allInnerTexts(), s = await segni(); return [!s['m-cinque'] && no.some((t) => /non lo permette/.test(t)), { no, s }];
  });
  await prova('sulle tue righe, e dove non si modera da qui, non si offre quello che non si può', async () => {
    await metti(riga(io, 'sono io', { mid: 'mio-1' }), riga('sei', 'da YouTube', { mid: 'tubo-1', piattaforma: 'youtube' })); const mie = await menuDi('mio-1'), tubo = await menuDi('tubo-1');
    return [mie.join() === 'Copia il messaggio,Vedi il profilo' && tubo.join() === 'Copia il messaggio', { mie, tubo }];
  });
  await prova('da tastiera si gira fra i nomi con le frecce, e si torna dov’eri', async () => {
    await metti(riga('sette', 'eccomi'), riga('otto', 'io'), riga('nove', 'anch’io')); const fermate = await p.evaluate(() => { const u = [...document.querySelectorAll('#studio-chat .studio-chat-user')]; u.at(-1).focus(); return u.filter((x) => x.tabIndex === 0).length; });
    await p.keyboard.press('ArrowUp'); await p.keyboard.press('ArrowUp'); await p.keyboard.press('Enter'); await aperto(); const chi = await p.locator('.obs-menu-chi').allInnerTexts(); await p.keyboard.press('Escape');
    const dove = await p.evaluate(() => document.activeElement.closest('[data-mid]')?.dataset.mid); return [fermate === 1 && chi[0] === 'Sette' && dove === 'm-sette', { fermate, chi, dove }];
  });
  await prova('ogni nome si legge, col colore che ha scelto e in tutti e due i temi', async () => {
    const colori = ['#0000ff', '#ffff00', '#000000', '#ffffff', '#ff0000', '#8a2be2', '#00ff7f', '']; await metti(...colori.map((c, i) => riga('col' + i, 'eccomi', { colore: c })));
    const minimi = {};
    for (const tema of ['chiaro', 'scuro']) {
      await p.emulateMedia({ colorScheme: tema === 'scuro' ? 'dark' : 'light' }); await p.waitForSelector(`html[data-theme="${tema === 'scuro' ? 'dark' : 'light'}"]`, { state: 'attached' });
      minimi[tema] = await p.evaluate(() => {
        const c = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), rgb = (v) => { c.clearRect(0, 0, 1, 1); c.fillStyle = v; c.fillRect(0, 0, 1, 1); return [...c.getImageData(0, 0, 1, 1).data]; };
        const luce = (v) => { const [r, g, b] = v.map((x) => (x /= 255) <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
        const sotto = (e) => { for (; e; e = e.parentElement) { const v = rgb(getComputedStyle(e).backgroundColor); if (v[3] === 255) return v; } return [255, 255, 255]; };
        return Math.min(...[...document.querySelectorAll('#studio-chat [data-mid^="m-col"] .studio-chat-user')].map((e) => { const a = luce(rgb(getComputedStyle(e).color).slice(0, 3)), b = luce(sotto(e).slice(0, 3)); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }));
      });
    }
    return [minimi.chiaro >= 4.5 && minimi.scuro >= 4.5, minimi];
  });
  await prova('dal telefono il menu e la domanda stanno davanti alla regia', async () => {
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForFunction(() => STUDIO.mobile); await p.evaluate(() => { studioTelApri(); studioTelFoglio('chat'); }); await metti(riga('dieci', 'eccomi'));
    const davanti = (chi) => p.evaluate((c) => { const r = document.querySelector(c).getBoundingClientRect(), x = r.x + r.width / 2; return [r.y + 12, r.bottom - 12].every((y) => document.elementFromPoint(x, y)?.closest(c)); }, chi);
    await p.locator('#tel-chat-piena [data-mid="m-dieci"] .studio-chat-user').click(); await aperto(); const menu = await davanti('.obs-menu'), alte = await p.evaluate(() => Math.min(...[...document.querySelectorAll('.obs-menu button')].map((x) => x.offsetHeight)));
    await p.locator('.obs-menu button', { hasText: 'Banna' }).click(); await p.waitForSelector('.mdl-chiedi.dentro'); await p.waitForTimeout(350); const domanda = await davanti('.mdl-chiedi .mdl-carta');
    await p.locator('.mdl-chiedi [data-mdl="ok"]').click(); await fermo(); const c = await chiesti(), resta = await p.locator('#tel-chat-piena [data-mid="m-dieci"]').count();
    return [menu && alte >= 44 && domanda && c[0]?.cosa === 'ban' && resta === 0, { menu, alte, domanda, c, resta }];
  });
  await ctx.close();
}
ok('nessun errore in pagina', !errori.length, errori.slice(0, 3).join(' | '));
await b.close(); chiudi();
console.log(rossi() ? `ROSSO: ${rossi()} promesse non tengono.` : 'Tolto dalla chat, tolto dagli schermi: tutto regge.');
process.exit(rossi() ? 1 : 0);
