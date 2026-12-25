// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
const UNO = 'M134 648Q119 606 111 583Q103 560 112 546Q120 532 150 505Q179 478 206 449Q233 420 258 396Q283 371 304 356Q324 341 348 335Q372 330 405 330Q438 330 469 324Q501 318 519 324Q538 330 543 348Q549 365 546 396Q543 426 542 463Q542 500 546 532Q549 564 551 597Q552 629 551 665Q550 701 552 729Q554 758 557 791Q560 823 558 855Q557 887 554 916Q550 944 551 979Q552 1014 553 1046Q554 1078 551 1110Q549 1142 548 1179Q548 1216 552 1247Q556 1278 564 1297Q571 1315 587 1324Q603 1332 618 1329Q633 1325 653 1333Q672 1341 676 1357Q680 1373 677 1406Q674 1438 676 1477Q677 1515 673 1531Q669 1547 650 1554Q631 1562 598 1566Q566 1570 537 1568Q509 1566 478 1568Q448 1571 414 1571Q379 1570 347 1567Q314 1563 284 1566Q253 1568 219 1566Q184 1563 148 1563Q112 1563 95 1561Q78 1559 74 1540Q70 1521 68 1489Q66 1457 65 1424Q63 1391 72 1370Q81 1350 101 1346Q120 1342 169 1336Q219 1331 235 1322Q251 1312 258 1297Q265 1281 263 1246Q261 1211 257 1181Q252 1151 253 1122Q253 1093 256 1060Q258 1026 258 998Q257 970 256 938Q255 906 258 872Q261 838 262 808Q264 779 260 743Q257 707 251 692Q244 677 233 684Q222 690 215 693Q208 695 189 703Q171 712 161 702Q150 691 134 648Z';
const PUNTO = 'M818 1438Q819 1385 830 1359Q842 1333 871 1322Q900 1312 950 1307Q1001 1302 1024 1313Q1047 1325 1057 1350Q1068 1375 1070 1432Q1072 1488 1061 1519Q1050 1550 1023 1557Q997 1564 941 1566Q886 1569 862 1561Q837 1553 828 1523Q818 1492 818 1438Z';
const FESTA = 'lanterne';
const attesa = (ms) => new Promise((f) => setTimeout(f, ms));

function stile() {
  return new Promise((f) => {
    if (document.querySelector('link[href="/uno.css"]')) { f(); return; }
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/uno.css'; l.onload = l.onerror = () => f(); document.head.append(l);
  });
}

const zero = (extra = '') => `<span class="uno-zero"${extra}><i></i><img class="uno-viso" src="/img/versione/zero-viso.webp" alt="" width="900" height="1101"><img src="/img/versione/zero-corpo.webp" alt="" width="900" height="1101"></span>`;

async function dentroLoSchermo(da, scuro) {
  const r = da.getBoundingClientRect(), v = document.createElement('div'); v.className = 'uno-tuffo'; v.setAttribute('aria-hidden', 'true');
  if (v.popover !== undefined) v.popover = 'manual';
  v.innerHTML = zero(` style="left:${r.left}px;top:${r.top}px;width:${r.width}px"`); document.body.append(v); v.showPopover?.(); da.style.visibility = 'hidden';
  const z = v.firstElementChild, cx = r.left + r.width * .5, cy = r.top + r.height * .588, k = 1.15 * Math.max(innerWidth / (r.width * .44), innerHeight / (r.height * .37)), dx = innerWidth / 2 - cx, dy = innerHeight / 2 - cy;
  z.querySelector('.uno-viso').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380, delay: 160, fill: 'both', easing: 'ease-in' });
  await z.animate([{ transform: 'none', easing: 'cubic-bezier(.3, 0, .6, 1)' }, { transform: 'scale(.93) rotate(-2deg)', offset: .2, easing: 'cubic-bezier(.6, 0, .75, .35)' }, { transform: `translate(${dx}px, ${dy}px) scale(${k})` }], { duration: 980, fill: 'forwards' }).finished.catch(() => {});
  v.style.background = scuro;
  return () => v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 520, easing: 'ease-out', fill: 'forwards' }).finished.catch(() => {}).then(() => v.remove());
}

export async function apriUno({ L, esc, A, posto, mie, prova, tieni, nomi, fermo, inOnda, puoi, vai, novita, chiuso, nastro = null, racconto = false, soloTu = false }) {
  const cinema = (n) => import('/js/film.js').then((c) => c.proietta(L, n)).catch(() => null);
  const [X] = await Promise.all([import('/js/mondi.js').catch(() => null), stile()]);
  const buio = nastro ? await cinema(nastro) : null;
  const prima = JSON.stringify(mie()), quieto = fermo(), f = document.createElement('dialog');
  let scelto = null, finito = false, mondo = null;
  const mondoDi = (id) => A.veste(A.completo(id, id === scelto ? mie() : {}), id === scelto ? posto() : 'scuro').mondo;
  f.id = 'finestra-uno'; f.className = 'uno'; f.setAttribute('aria-labelledby', 'uno-titolo');
  f.innerHTML = `<div class="uno-scena">
      <div class="uno-cifre${quieto ? ' uno-ferme' : ''}" aria-hidden="true"><svg class="uno-c1" viewBox="20 280 1100 1340"><g class="uno-uno"><path d="${UNO}"/></g><g class="uno-punto"><path d="${PUNTO}"/></g></svg>${zero()}</div>
      <button type="button" class="uno-chiudi" data-uno="chiudi" aria-label="${L('Chiudi', 'Close', 'Cerrar')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      ${racconto ? `<button type="button" class="uno-guarda" data-uno="film"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>${L('Guarda com’è nato', 'Watch how it began', 'Mira cómo nació')}</button>` : ''}
    </div>
    <div class="uno-corpo">
      <div class="uno-dice">
        <h2 id="uno-titolo">${L('SocialBot è alla 1.0', 'SocialBot has reached 1.0', 'SocialBot llega a la 1.0')}</h2>
        <p>${L('E con lui SocialBot Studio. Il bot in chat, la grafica della diretta e lo studio per trasmettere adesso stanno in un posto solo.', 'And SocialBot Studio with it. The chat bot, your stream graphics and the studio you go live from now live in one place.', 'Y con él, SocialBot Studio. El bot del chat, los gráficos del directo y el estudio para emitir ahora están en un solo sitio.')}</p>
        <ul class="uno-porte">
          ${puoi.studio ? `<li><button type="button" data-uno="studio"><strong>${L('Vai in diretta dallo Studio', 'Go live from the Studio', 'Emite desde el Estudio')}</strong><span>${L('Le tue scene, le tue transizioni, senza OBS. È in beta.', 'Your scenes, your transitions, no OBS. It is in beta.', 'Tus escenas, tus transiciones, sin OBS. Está en beta.')}</span></button></li>` : ''}
          ${puoi.app ? `<li><button type="button" data-uno="app"><strong>${L('Mettilo sul computer', 'Put it on your computer', 'Ponlo en tu ordenador')}</strong><span>${L('SocialBot Studio per Windows e macOS.', 'SocialBot Studio for Windows and macOS.', 'SocialBot Studio para Windows y macOS.')}</span></button></li>` : ''}
          <li><a href="${esc(novita)}"><strong>${L('Leggi tutte le novità', 'Read everything that’s new', 'Lee todas las novedades')}</strong><span>${L('Giorno per giorno, da quando si tiene il conto.', 'Day by day, since we started keeping track.', 'Día a día, desde que llevamos la cuenta.')}</span></a></li>
        </ul>
      </div>
      <fieldset class="uno-mondi"><legend>${L('Cosa vuoi vedere dietro il pannello?', 'What do you want behind your panel?', '¿Qué quieres ver detrás del panel?')}</legend>
        <div>${['', ...A.MONDI].map((id) => `<label><input type="radio" name="uno-mondo" value="${id}"${id ? '' : ' checked'}><span class="uno-foto" data-mondo="${id}"></span><span>${id ? esc(nomi[id][0]) : L('Com’è adesso', 'As it is now', 'Como está ahora')}</span></label>`).join('')}</div>
      </fieldset>
      <p class="uno-tasti">${soloTu ? `<span>${L('Per ora la vedi solo tu.', 'Only you can see it for now.', 'Por ahora solo la ves tú.')}</span>` : ''}<button type="button" class="btn" data-uno="entra" autofocus>${L('Entra', 'Come in', 'Entra')}</button></p>
    </div>`;
  document.body.append(f); document.body.classList.add('uno-aperto');
  const scena = f.querySelector('.uno-scena'), ilZero = f.querySelector('.uno-zero');
  const rimetti = () => prova(JSON.parse(prima));
  const via = () => { if (finito) return; finito = true; mondo?.via(); f.remove(); document.body.classList.remove('uno-aperto'); chiuso(); };
  const lascia = () => { if (scelto) rimetti(); f.close(); };
  f.addEventListener('close', via);
  f.addEventListener('cancel', (e) => { e.preventDefault(); lascia(); });
  f.addEventListener('change', (e) => {
    if (e.target.name !== 'uno-mondo') return;
    scelto = e.target.value || null;
    if (scelto) prova(A.completo(scelto, JSON.parse(prima))); else rimetti();
    mondo?.veste(mondoDi(scelto || FESTA), { fermo: quieto });
  });
  f.addEventListener('click', async (e) => {
    const t = e.target.closest('[data-uno]'), cosa = t?.dataset.uno; if (!cosa || f.dataset.va) return;
    if (cosa === 'chiudi') { lascia(); return; }
    if (cosa === 'film') { const luci = await cinema(); await luci?.(); t.focus({ preventScroll: true }); return; }
    f.dataset.va = '1';
    if (scelto) tieni();
    if (cosa === 'entra' && !quieto) { const scopri = await dentroLoSchermo(ilZero, 'var(--bg)'); f.close(); await attesa(60); await scopri(); return; }
    f.close();
    if (cosa !== 'entra') vai(cosa);
  });
  f.showModal(); buio?.();
  if (X) {
    mondo = X.creaMondo(scena, { id: 'uno-mondo' });
    mondo.veste(mondoDi(FESTA), { fermo: quieto }); if (inOnda()) mondo.onda(true); else setTimeout(() => mondo?.luce(1), quieto ? 0 : 1050);
    (async () => { for (const e of f.querySelectorAll('.uno-foto')) { await attesa(0); if (!f.open) return; const id = e.dataset.mondo, m = id ? A.veste(A.completo(id, {}), posto()).mondo : A.veste(JSON.parse(prima), posto()).mondo, c = m && await X.fotoMondo(m, 216, 132).catch(() => null); if (c && f.open) e.append(c); } })();
  }
  return f;
}
