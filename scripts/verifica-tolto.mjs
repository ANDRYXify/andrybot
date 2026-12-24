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
import { apriStudio, autoprova, promesse, CON_DISPOSITIVI } from './_studio.mjs';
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
ok('nessun errore in pagina', !errori.length, errori.slice(0, 3).join(' | '));
await b.close(); chiudi();
console.log(rossi() ? `ROSSO: ${rossi()} promesse non tengono.` : 'Tolto dalla chat, tolto dagli schermi: tutto regge.');
process.exit(rossi() ? 1 : 0);
