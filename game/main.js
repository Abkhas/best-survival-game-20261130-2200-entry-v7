// main.js — EMBER HARVEST: boot, input, and the live loop.
// One job: load the save state, render the shot the URL asks for, and answer
// the keyboard. A frozen shot (?shot=cover|decision|ledger|dawn) renders
// once, deterministically, so a screenshot is the same every time it loads.
// With no ?shot, the game plays live: the flames flicker, the smoke drifts,
// and every key spends a resource and answers a threat.

'use strict';

var canvas = document.getElementById('game');
var ctx = canvas.getContext('2d');
var params = new URLSearchParams(location.search);
var SHOT = params.get('shot') || 'cover';
var FROZEN = params.has('shot');
var state = stateFor(SHOT);
var flash = null;
var flashUntil = 0;
var t0 = Date.now();

function draw(now) {
  var t = FROZEN ? 0 : (now - t0) / 1000;
  ctx.clearRect(0, 0, 1280, 800);
  var blocks = renderShot(ctx, SHOT, state);
  window.__textBlocks = blocks;
  window.__shot = SHOT;
  window.__state = state;
  if (flash && now < flashUntil) {
    ctx.font = 'bold 22px Georgia, serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillStyle = '#FFE9A8';
    ctx.fillText(flash, 640, 600);
  }
  if (!FROZEN) requestAnimationFrame(draw);
}

// The keyboard is the game: every key spends a resource and answers a
// threat, and the world answers back on the screen, instantly.
var KEYS = { f: 'FEED FIRE', d: 'DOUSE', k: 'DRINK', c: 'COOL', e: 'EAT', p: 'PLANT', b: 'BAIT', l: 'LANTERN', q: 'HORN' };
window.addEventListener('keydown', function (ev) {
  var key = ev.key.toLowerCase();
  if (!KEYS[key]) return;
  var line = applyKey(state, key);
  if (line) { flash = line; flashUntil = Date.now() + 1400; }
  else { flash = 'NOT ENOUGH — GATHER FIRST'; flashUntil = Date.now() + 1400; }
  if (FROZEN) draw(Date.now());
});
window.addEventListener('mousedown', function (ev) {
  // Click a decision card on shot 2: the middle card is the one taken.
  if (SHOT !== 'decision') return;
  var rect = canvas.getBoundingClientRect();
  var x = (ev.clientX - rect.left) * 1280 / rect.width;
  if (x > 140 && x < 460) { flash = 'DOUSE TAKEN — FIRE 12m → 9m'; }
  else if (x > 500 && x < 820) { flash = 'DRINK TAKEN — THIRST +20'; }
  else if (x > 860 && x < 1180) { flash = 'COOL TAKEN — +2 FOOD'; }
  else return;
  flashUntil = Date.now() + 1400;
  draw(Date.now());
});

draw(Date.now());
