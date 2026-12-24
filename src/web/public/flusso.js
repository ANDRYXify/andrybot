// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprieta intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live

(function () {
  'use strict';
  var PASSI = [1000, 2000, 4000, 8000, 15000];
  var ora = function () { return (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now(); };

  function apri(sorgente, o) {
    o = o || {};
    var es = null, chiuso = false, caduto = false, tentativi = 0, timer = 0, guardia = 0, chiesta = 0;
    var ultimo = ora(), apertoUnaVolta = false, cadutoDa = 0;

    function passo() { return PASSI[Math.min(tentativi++, PASSI.length - 1)]; }
    function segnaCaduta() {
      if (caduto) return;
      caduto = true;
      cadutoDa = ora();
      if (o.suCaduta) { try { o.suCaduta(); } catch (e) {} }
    }
    function riapri(dopo) {
      if (chiuso || timer) return;
      timer = setTimeout(function () { timer = 0; collega(); }, dopo);
    }
    function collega() {
      if (chiuso) return;
      if (es) { try { es.close(); } catch (e) {} }
      es = null;
      ultimo = ora();
      if (typeof sorgente !== 'function') { apriSu(sorgente); return; }
      var mia = ++chiesta, scade = 0;
      var scaduta = new Promise(function (_, no) { scade = setTimeout(function () { no(new Error('tempo')); }, 15000); });
      Promise.race([Promise.resolve().then(sorgente), scaduta]).then(function (url) {
        clearTimeout(scade);
        if (!chiuso && mia === chiesta) apriSu(url);
      }, function () {
        clearTimeout(scade);
        if (!chiuso && mia === chiesta) { segnaCaduta(); riapri(passo()); }
      });
    }
    function apriSu(url) {
      try { es = new EventSource(url); }
      catch (e) { es = null; segnaCaduta(); riapri(passo()); return; }
      es.onopen = function () {
        ultimo = ora();
        var tornato = caduto, n = tentativi, fermo = caduto ? Math.round(ora() - cadutoDa) : 0;
        caduto = false; tentativi = 0;
        if (!apertoUnaVolta) { apertoUnaVolta = true; if (o.suAperto) { try { o.suAperto(); } catch (e) {} } }
        else if (tornato && o.suRitorno) { try { o.suRitorno(n, fermo); } catch (e) {} }
        if (tornato && window.SB_VERSIONE) { try { window.SB_VERSIONE.controlla(); } catch (e) {} }
      };
      es.onmessage = function (m) {
        ultimo = ora();
        if (o.suMessaggio) o.suMessaggio(m);
      };
      es.onerror = function () {
        segnaCaduta();
        if (es) { try { es.close(); } catch (e) {} }
        es = null;
        riapri(passo());
      };
    }
    collega();
    if (o.silenzio > 0) {
      guardia = setInterval(function () {
        if (chiuso || !es || es.readyState === 2) return;
        if (ora() - ultimo > o.silenzio) { segnaCaduta(); tentativi++; collega(); }
      }, Math.max(1000, Math.min(o.silenzio / 3, 10000)));
    }
    return {
      chiudi: function () {
        chiuso = true;
        clearTimeout(timer); timer = 0;
        clearInterval(guardia); guardia = 0;
        if (es) { try { es.close(); } catch (e) {} }
        es = null;
      },
      stato: function () { return es ? es.readyState : 2; },
      caduto: function () { return caduto; }
    };
  }

  function tolta(t, r) {
    if ((r.da || 'twitch') !== t.piattaforma) return false;
    if (t.cosa === 'vuota') return true;
    if (t.cosa === 'cancellato') return !!t.id && r.mid === t.id;
    return (!!t.uid && r.uid === t.uid) || (!!t.chi && r.chi === t.chi);
  }

  window.SB_FLUSSO = { apri: apri, tolta: tolta };
})();
