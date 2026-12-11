// © 2024–2026 Andrea Taliento (ANDRYXify) — Tutti i diritti riservati — socialbot.live
// Proprietà intellettuale · ANDRYX-IP::a7f39c1e8b424d90-4f7b-taliento::socialbot.live
// L'OCCHIELLO DELLA HOME dice le porte davvero aperte su questo server: con
// Kick spento non promette Kick (la regola di porteAperte, vetrina-vista.js).
import test from 'node:test';
import assert from 'node:assert/strict';
import { vetrinaHtml, porteAParole, porteAperte } from '../../src/web/vetrina-vista.js';

const occhiello = (h) => /<span class="vt-occhiello">([\s\S]*?)<\/span>/.exec(h)[1].replace(/<[^>]+>/g, '');
const IT = (it) => it, EN = (_it, en) => en, ES = (_it, _en, es) => es;

test('le porte a parole, nelle tre lingue', () => {
  assert.equal(porteAParole(porteAperte(false, false), IT), 'Twitch');
  assert.equal(porteAParole(porteAperte(true, false), IT), 'Twitch e Kick');
  assert.equal(porteAParole(porteAperte(true, true), EN), 'Twitch, Kick and YouTube');
  assert.equal(porteAParole(porteAperte(false, true), ES), 'Twitch y YouTube');
});

test('la home con Kick spento non dice Kick; acceso, lo dice', () => {
  assert.equal(occhiello(vetrinaHtml('it', { kick: false })), 'Per Twitch · di andryxify.it');
  assert.equal(occhiello(vetrinaHtml('it', { kick: true })), 'Per Twitch e Kick · di andryxify.it');
  assert.equal(occhiello(vetrinaHtml('en', { kick: true, youtube: true })), 'For Twitch, Kick and YouTube · by andryxify.it');
});
