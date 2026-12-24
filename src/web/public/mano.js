// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live

(function (G) {
  'use strict';
  var SCELTE = ['auto', 'dito', 'mouse', 'pad'], K = 'sb-mano', D = G.document;
  var SI = '(min-width: 0px)', NO = '(max-width: 0px)';

  function traduci(regola, mano) {
    var dito = mano !== 'mouse';
    var t = regola
      .replace(/\((any-)?pointer:\s*coarse\)/g, dito ? SI : NO)
      .replace(/\((any-)?pointer:\s*fine\)/g, dito ? NO : SI);
    if (mano === 'pad') return t;
    return t.replace(/\((any-)?hover:\s*hover\)/g, dito ? NO : SI).replace(/\((any-)?hover:\s*none\)/g, dito ? SI : NO);
  }

  function creaOcchio() {
    var x = null, y = null, strada = 0, passi = 0, da = 0, premuti = 0;
    return {
      vede: function (e) {
        if (e.tipo === 'pointerdown') { premuti++; passi = strada = 0; return ''; }
        if (e.tipo === 'pointerup' || e.tipo === 'pointercancel') {
          premuti = Math.max(0, premuti - 1);
          return e.con === 'touch' && !premuti ? 'dito' : '';
        }
        if (e.con !== 'mouse' || premuti || e.tasti) return '';
        if (e.ora - da > 800) { passi = strada = 0; da = e.ora; x = e.x; y = e.y; return ''; }
        strada += Math.abs(e.x - x) + Math.abs(e.y - y); x = e.x; y = e.y; passi++;
        return passi >= 4 && strada >= 40 ? 'mouse' : '';
      },
      fermo: function () { return !premuti; }
    };
  }

  function creaPolso() {
    var riposo = [0, 0], fermoDa = [0, 0], ultimo = [0, 0], tasti = null;
    return function (gp, ora) {
      var bt = gp.buttons || [], ax = gp.axes || [], prima = tasti, mosso = false, i;
      tasti = [];
      for (i = 0; i < bt.length; i++) { tasti[i] = !!(bt[i] && bt[i].pressed); if (prima && tasti[i] && !prima[i]) mosso = true; }
      for (i = 0; i < 2; i++) {
        var v = ax[i] || 0;
        if (!prima) { riposo[i] = ultimo[i] = v; fermoDa[i] = ora; continue; }
        if (Math.abs(v - ultimo[i]) > 0.05) { ultimo[i] = v; fermoDa[i] = ora; }
        if (Math.abs(v - riposo[i]) > 0.5) { if (ora - fermoDa[i] > 1000) riposo[i] = v; else mosso = true; }
      }
      return mosso;
    };
  }

  G.SB_MANO = { SCELTE: SCELTE, traduci: traduci, creaOcchio: creaOcchio, creaPolso: creaPolso };
  if (!D) return;

  function casa() { try { return G.matchMedia('(pointer: coarse)').matches ? 'dito' : 'mouse'; } catch (e) { return 'mouse'; } }
  function letta() { try { var v = localStorage.getItem(K); return SCELTE.indexOf(v) > 0 ? v : 'auto'; } catch (e) { return 'auto'; } }
  var scelta = letta(), vista = casa(), ora = '', vere = new Map(), attesa = 0;

  function perOgni(regole, fai) {
    for (var i = 0; i < regole.length; i++) {
      var r = regole[i];
      if (r.media && r.type === 4) fai(r);
      if (r.cssRules && r.cssRules.length && r.type !== 1) perOgni(r.cssRules, fai);
    }
  }
  function regole() {
    var pari = ora === casa();
    if (pari && !vere.size) return;
    for (var i = 0; i < D.styleSheets.length; i++) {
      var f = null; try { f = D.styleSheets[i].cssRules; } catch (e) { continue; }
      if (f) perOgni(f, function (r) {
        var vera = vere.get(r) || r.media.mediaText;
        if (!/(pointer|hover):/.test(vera)) return;
        vere.set(r, vera);
        var t = pari ? vera : traduci(vera, ora);
        if (r.media.mediaText !== t) r.media.mediaText = t;
      });
    }
    if (pari) vere.clear();
  }
  function applica(da) {
    var nuova = scelta === 'auto' ? vista : scelta;
    if (nuova === ora) return;
    var prima = ora; ora = nuova;
    D.documentElement.dataset.mano = ora;
    regole();
    G.dispatchEvent(new CustomEvent('sb-mano', { detail: { prima: prima, ora: ora, da: da } }));
  }
  function usa(m) { if (SCELTE.indexOf(m) < 1) return; vista = m; applica('uso'); }
  function scegli(v) {
    scelta = SCELTE.indexOf(v) < 0 ? 'auto' : v;
    try { if (scelta === 'auto') localStorage.removeItem(K); else localStorage.setItem(K, scelta); } catch (e) {}
    applica('scelta');
  }

  G.SB_MANO.ora = function () { return ora; };
  G.SB_MANO.scelta = function () { return scelta; };
  G.SB_MANO.scegli = scegli;
  G.SB_MANO.usa = usa;
  G.SB_MANO.padPuo = function () { return scelta === 'auto' || scelta === 'pad'; };

  var occhio = creaOcchio();
  function guarda(e) {
    if (!e.isTrusted) return;
    var m = occhio.vede({ tipo: e.type, con: e.pointerType, x: e.clientX, y: e.clientY, tasti: e.buttons, ora: e.timeStamp });
    if (e.type === 'pointerdown') clearTimeout(attesa);
    if (!m || m === vista) return;
    clearTimeout(attesa);
    if (m === 'mouse') { usa(m); return; }
    attesa = setTimeout(function () { if (occhio.fermo()) usa(m); }, 350);
  }
  ['pointerdown', 'pointerup', 'pointercancel', 'pointermove'].forEach(function (t) { G.addEventListener(t, guarda, { passive: true, capture: true }); });
  D.addEventListener('load', function (e) { if (e.target && e.target.rel === 'stylesheet') regole(); }, true);
  G.addEventListener('storage', function (e) { if (e.key === K) { scelta = letta(); applica('scelta'); } });
  G.addEventListener('gamepaddisconnected', function () { if (vista === 'pad') { vista = casa(); applica('uso'); } });
  applica('avvio');
})(typeof window === 'undefined' ? globalThis : window);
