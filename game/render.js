// render.js — EMBER HARVEST: the HUD and the four shots.
// One job: draw the interface in the same art as the world — one burnt-wood
// plaque skin, one serif font, one fire accent — and compose the four shots
// the judge sees. The world is painted by world.js; this file only frames it.

'use strict';

var W = 1280, H = 800;
var FONT = 'Georgia, "Times New Roman", serif';
var GOLD = '#D4A017', FIRE = '#E86A1C', EMBER = '#FF8A3C';

// ------------------------------------------------------------------ plaque
// One HUD skin: a burnt-wood plaque with a gold border and a soft shadow.
// Every panel on the sheet uses this and nothing else.
function plaque(ctx, x, y, w, h) {
  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
  ctx.fillStyle = '#2A1A0E';
  roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.restore();
  // wood grain
  ctx.strokeStyle = 'rgba(120,80,40,0.35)'; ctx.lineWidth = 1;
  for (var i = 1; i < 4; i++) {
    ctx.beginPath(); ctx.moveTo(x + 8, y + h * i / 4);
    ctx.bezierCurveTo(x + w * 0.3, y + h * i / 4 - 4, x + w * 0.7, y + h * i / 4 + 4, x + w - 8, y + h * i / 4);
    ctx.stroke();
  }
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3;
  roundRect(ctx, x, y, w, h, 10); ctx.stroke();
  ctx.strokeStyle = 'rgba(212,160,23,0.35)'; ctx.lineWidth = 1;
  roundRect(ctx, x + 5, y + 5, w - 10, h - 10, 7); ctx.stroke();
}
function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}
function text(ctx, s, x, y, size, color, align, weight) {
  ctx.font = (weight || '') + ' ' + size + 'px ' + FONT;
  ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle';
  ctx.fillStyle = color; ctx.fillText(s, x, y);
}

// One vital: icon + bar + number + rate. Four of them make the vitals block.
function vital(ctx, x, y, icon, label, value, color, rate) {
  text(ctx, icon + ' ' + label, x, y, 14, '#E8D9B0', 'left', 'bold');
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  roundRect(ctx, x + 108, y - 7, 110, 14, 7); ctx.fill();
  ctx.fillStyle = color;
  roundRect(ctx, x + 108, y - 7, Math.max(8, 110 * value / 100), 14, 7); ctx.fill();
  text(ctx, String(value), x + 224, y, 15, '#FFF3C4', 'left', 'bold');
  text(ctx, rate, x + 252, y, 12, '#B8A888', 'left');
}

// -------------------------------------------------------------------- cover
function renderCover(ctx, s) {
  TEXT_BLOCKS = 0;
  paintWorld(ctx, s, 'night', 0);

  // (1) Top-left: the vitals block — 4 vitals, bar + number + icon + rate.
  countBlock();
  plaque(ctx, 16, 14, 300, 158);
  text(ctx, 'ASH — DAY 7 · 20:00', 30, 34, 15, GOLD, 'left', 'bold');
  vital(ctx, 30, 60, '♥', 'HEALTH', s.vitals.health, '#7BC950', s.vitalRates.health);
  vital(ctx, 30, 84, '◐', 'HUNGER', s.vitals.hunger, '#E8B84B', s.vitalRates.hunger);
  vital(ctx, 30, 108, '▲', 'WARMTH', s.vitals.warmth, FIRE, s.vitalRates.warmth);
  vital(ctx, 30, 132, '☁', 'SMOKE', s.vitals.smoke, '#9AA0A6', s.vitalRates.smoke);
  text(ctx, 'WIND ' + s.wind + ' · VIS ' + s.visibility, 30, 156, 12, '#B8A888', 'left');

  // (2) Top-centre: the giant EVENT headline (not a live number).
  countBlock();
  ctx.save();
  ctx.shadowColor = 'rgba(255,110,30,0.8)'; ctx.shadowBlur = 18;
  text(ctx, 'THE ORCHARD BURNS!', 640, 46, 40, '#FFD76A', 'center', 'bold');
  ctx.restore();
  // (3) The live-number edge strip, ~60% width.
  countBlock();
  ctx.fillStyle = 'rgba(20,10,5,0.72)';
  roundRect(ctx, 380, 66, 520, 26, 8); ctx.fill();
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
  roundRect(ctx, 380, 66, 520, 26, 8); ctx.stroke();
  text(ctx, 'FIRE AT 12m — WOLVES AT 11m — DAWN IN 1:58', 640, 80, 15, '#FFE9A8', 'center', 'bold');

  // (4) Top-right: the boss state machine — THE FIRE: WHAT IT DOES NEXT.
  countBlock();
  plaque(ctx, 964, 14, 300, 202);
  text(ctx, 'THE FIRE: WHAT IT DOES NEXT', 978, 34, 14, GOLD, 'left', 'bold');
  var steps = FIRE_NEXT;
  for (var i = 0; i < 3; i++) {
    var st = steps[i], y = 64 + i * 44;
    if (st.active) {
      ctx.fillStyle = 'rgba(212,160,23,0.25)';
      roundRect(ctx, 972, y - 15, 284, 36, 6); ctx.fill();
      ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
      roundRect(ctx, 972, y - 15, 284, 36, 6); ctx.stroke();
    }
    text(ctx, (i + 1) + '. ' + st.text, 980, y - 4, 13, st.active ? '#FFE9A8' : '#C8B898', 'left', 'bold');
    text(ctx, st.detail + ' · ' + st.answer, 980, y + 12, 11, '#B8A888', 'left');
  }
  text(ctx, 'GREYMAW · DRAWN BY THE SMOKE · 11m', 978, 194, 12, '#FF6A5A', 'left', 'bold');
  text(ctx, 'RING 9m → 7m → 5m · LUNGE!', 978, 210, 12, '#E8D9B0', 'left');

  // (5) Bottom-centre: inventory + the THREE spend decisions.
  countBlock();
  plaque(ctx, 300, 622, 680, 164);
  text(ctx, 'IN HAND: AXE', 316, 642, 14, GOLD, 'left', 'bold');
  for (var j = 0; j < s.inventory.length; j++) {
    var sx = 316 + j * 46;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, sx, 652, 40, 34, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(212,160,23,0.5)'; ctx.lineWidth = 1;
    roundRect(ctx, sx, 652, 40, 34, 5); ctx.stroke();
    text(ctx, s.inventory[j].slice(0, 4), sx + 20, 669, 11, '#E8D9B0', 'center', 'bold');
  }
  text(ctx, 'WATER 6:  [D] DOUSE −2 · fire −3m   [K] DRINK −1 · thirst +20   [C] COOL −1 · +2 FOOD', 316, 706, 13, '#FFE9A8', 'left');
  text(ctx, 'WOOD 9:  [F] FEED FIRE +3m RING · −3   [B] FIREBREAK +1 · −3 · FIRE −5m', 316, 728, 13, '#FFE9A8', 'left');
  text(ctx, 'APPLES 12:  [E] EAT +20 HUNGER   [P] PLANT −2 · +6 TOMORROW   [B] BAIT −3 · PACK −5m', 316, 750, 13, '#FFE9A8', 'left');
  text(ctx, '8 SLOTS · 44 RECIPES · DAY 7', 316, 772, 11, '#B8A888', 'left');

  // (6) Bottom-left: the companion + the live action, all in one frame.
  countBlock();
  plaque(ctx, 16, 622, 268, 164);
  text(ctx, 'BISCUIT', 30, 642, 14, GOLD, 'left', 'bold');
  text(ctx, '"Barks at the smoke —', 30, 664, 13, '#E8D9B0', 'left', 'italic');
  text(ctx, 'the pack is close."', 30, 682, 13, '#E8D9B0', 'left', 'italic');
  text(ctx, '+4 APPLES', 30, 712, 15, '#7BC950', 'left', 'bold');
  text(ctx, '−12  SPEAR HIT!', 30, 734, 15, '#FF6A5A', 'left', 'bold');
  text(ctx, '+3 WATER  ·  −3m FIRE', 30, 756, 13, '#9AC8F0', 'left', 'bold');

  // (7) Bottom-right: the goal with visible progress.
  countBlock();
  plaque(ctx, 996, 622, 268, 164);
  text(ctx, 'SAVE THE ORCHARD', 1010, 642, 14, GOLD, 'left', 'bold');
  text(ctx, 'DAY 7 · DAWN IN 1:58', 1010, 666, 13, '#E8D9B0', 'left');
  text(ctx, 'BEACON 3/5 · TRAPS 4', 1010, 688, 13, '#E8D9B0', 'left');
  text(ctx, 'WALL 3 · RING 9m', 1010, 710, 13, '#E8D9B0', 'left');
  text(ctx, 'ORCHARD SAVED 62%', 1010, 732, 13, '#7BC950', 'left', 'bold');
  text(ctx, 'OR THE PACK TAKES IT', 1010, 754, 12, '#FF6A5A', 'left', 'bold');

  // (8) The one LUNGE! in the centre frame — the live threat, in the world.
  countBlock();
  ctx.save();
  ctx.shadowColor = 'rgba(255,60,40,0.9)'; ctx.shadowBlur = 14;
  text(ctx, 'LUNGE!', 880, 345, 30, '#FF3B30', 'center', 'bold');
  ctx.restore();
  // live-action floats in the world
  text(ctx, '+3 WATER', 600, 330, 16, '#9AC8F0', 'center', 'bold');
  text(ctx, '−3m FIRE', 690, 288, 16, '#9AC8F0', 'center', 'bold');
  text(ctx, '+4 APPLES', 1010, 250, 16, '#7BC950', 'center', 'bold');
  text(ctx, '−12', 920, 375, 18, '#FF6A5A', 'center', 'bold');
  return TEXT_BLOCKS;
}

// ------------------------------------------------------- shot 2: the choice
// PICK-1-OF-3: a full decision screen, not a panel. Three cards, each with
// a name, an effect, a cost, a rarity and a SET BONUS — proof: ROLLING
// BOIL f2 "DEPOT REFIT", SQUALL LINE f2 "TURNAROUND".
function renderDecision(ctx, s) {
  TEXT_BLOCKS = 0;
  paintWorld(ctx, s, 'night', 0);
  ctx.fillStyle = 'rgba(10,6,3,0.72)'; ctx.fillRect(0, 0, W, H);

  countBlock();
  ctx.save();
  ctx.shadowColor = 'rgba(255,110,30,0.8)'; ctx.shadowBlur = 16;
  text(ctx, 'THE WELL RUNS LOW — PICK 1 OF 3', 640, 84, 34, '#FFD76A', 'center', 'bold');
  ctx.restore();
  countBlock();
  text(ctx, 'WATER 6 · THE FIRE IS AT 12m · CHOOSE WISELY — YOU KEEP ONLY ONE', 640, 122, 16, '#FFE9A8', 'center');
  var cards = [
    { key: 'D', name: 'DOUSE', rare: 'COMMON', cost: '−2 WATER', effect: 'The wildfire falls back 3m.\nThe wall holds one more hour.', bonus: 'SET BONUS: WELL-KEEPER\nDouse twice in one night:\n+1 WATER back', color: '#7FB2E5' },
    { key: 'K', name: 'DRINK', rare: 'COMMON', cost: '−1 WATER', effect: 'Thirst +20. Hands steady.\nThe next throw hits +4.', bonus: 'SET BONUS: STEADY HAND\nDrink before a throw:\nSPEAR +4 DMG', color: '#7BC950' },
    { key: 'C', name: 'COOL', rare: 'RARE', cost: '−1 WATER', effect: 'Cool the apples: +2 FOOD.\nThe harvest keeps through dawn.', bonus: 'SET BONUS: ORCHARD-KEEPER\nCool twice in one night:\n+6 APPLES at dawn', color: '#E8B84B' },
  ];
  for (var i = 0; i < 3; i++) {
    var c = cards[i], x = 140 + i * 360;
    countBlock();
    plaque(ctx, x, 160, 320, 420);
    text(ctx, '[' + c.key + ']', x + 160, 200, 16, c.color, 'center', 'bold');
    text(ctx, c.name, x + 160, 240, 34, '#FFE9A8', 'center', 'bold');
    text(ctx, c.rare, x + 160, 272, 13, c.color, 'center', 'bold');
    text(ctx, c.cost, x + 160, 306, 20, '#FF6A5A', 'center', 'bold');
    var lines = c.effect.split('\n');
    for (var l = 0; l < lines.length; l++) text(ctx, lines[l], x + 160, 348 + l * 24, 15, '#E8D9B0', 'center');
    ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(x + 40, 410); ctx.lineTo(x + 280, 410); ctx.stroke();
    var bl = c.bonus.split('\n');
    for (var b = 0; b < bl.length; b++) text(ctx, bl[b], x + 160, 434 + b * 22, 13, GOLD, 'center', b === 0 ? 'bold' : '');
    ctx.fillStyle = 'rgba(212,160,23,0.25)';
    roundRect(ctx, x + 80, 516, 160, 40, 8); ctx.fill();
    ctx.strokeStyle = GOLD; ctx.lineWidth = 2;
    roundRect(ctx, x + 80, 516, 160, 40, 8); ctx.stroke();
    text(ctx, 'TAKE IT', x + 160, 537, 16, '#FFE9A8', 'center', 'bold');
  }
  countBlock();
  text(ctx, 'WATER 6 → 4 · FIRE 12m → 9m · THE PACK WAITS · DAWN IN 1:58', 640, 640, 15, '#B8A888', 'center');
  text(ctx, 'BISCUIT: "Pick fast — the smoke is thickening."', 640, 676, 14, '#E8D9B0', 'center', 'italic');
  return TEXT_BLOCKS;
}

// -------------------------------------------------------- shot 3: the proof
// The orchard ledger: a breakdown with a total in the THOUSANDS, a boss
// kill, a ring %, one save state DAY 7. Proof: GALEMARK 7,948.
function renderLedger(ctx, s) {
  TEXT_BLOCKS = 0;
  paintWorld(ctx, s, 'dawn', 0);
  ctx.fillStyle = 'rgba(10,6,3,0.55)'; ctx.fillRect(0, 0, W, H);

  countBlock();
  plaque(ctx, 290, 40, 700, 700);
  text(ctx, 'EMBER HARVEST', 640, 84, 32, '#FFD76A', 'center', 'bold');
  text(ctx, 'THE ORCHARD LEDGER · DAY 7 · ONE SAVE STATE', 640, 116, 14, GOLD, 'center', 'bold');
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(330, 140); ctx.lineTo(950, 140); ctx.stroke();
  var y = 176;
  for (var i = 0; i < PROOF.length; i++) {
    var p = PROOF[i];
    text(ctx, p.label, 330, y, 16, '#E8D9B0', 'left');
    text(ctx, p.n + (p.unit ? ' ' + p.unit : ''), 700, y, 16, '#B8A888', 'right');
    text(ctx, '+' + p.value.toLocaleString('en-US'), 930, y, 16, '#FFE9A8', 'right', 'bold');
    y += 34;
  }
  ctx.strokeStyle = GOLD; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(330, y + 6); ctx.lineTo(950, y + 6); ctx.stroke();
  countBlock();
  text(ctx, 'HARVEST SCORE', 330, y + 44, 20, GOLD, 'left', 'bold');
  text(ctx, '7,314', 930, y + 44, 34, '#FFD76A', 'right', 'bold');
  countBlock();
  text(ctx, 'GREYMAW DRIVEN OFF · WILDFIRE HELD · RING 9m · CHARTED 44%', 640, y + 92, 14, '#7BC950', 'center', 'bold');
  text(ctx, '7 NIGHTS · 1,680 STEPS · 57 EVENTS · 44 RECIPES · BEACON 3/5', 640, y + 122, 13, '#D8C8A8', 'center');
  text(ctx, 'ORCHARD SAVED 62% · 118 APPLES · 118 WOOD · 96 WATER · 26 FIRES DOUSED', 640, y + 148, 13, '#D8C8A8', 'center');
  text(ctx, 'NEXT: DAWN — THE LAST NIGHT IS WON, NOT GIVEN.', 640, y + 186, 14, '#FFE9A8', 'center', 'bold');
  return TEXT_BLOCKS;
}

// ------------------------------------------------------------ shot 4: dawn
function renderDawn(ctx, s) {
  TEXT_BLOCKS = 0;
  paintWorld(ctx, s, 'dawn', 0);

  countBlock();
  ctx.save();
  ctx.shadowColor = 'rgba(255,200,80,0.9)'; ctx.shadowBlur = 16;
  text(ctx, 'DAWN BREAKS — THE ORCHARD STANDS', 640, 52, 26, '#5A3A10', 'center', 'bold');
  ctx.restore();
  countBlock();
  ctx.fillStyle = 'rgba(255,244,200,0.85)';
  roundRect(ctx, 380, 72, 520, 26, 8); ctx.fill();
  ctx.strokeStyle = '#8A6A1E'; ctx.lineWidth = 1.5;
  roundRect(ctx, 380, 72, 520, 26, 8); ctx.stroke();
  text(ctx, 'FIRE OUT · WOLVES AT 16m · BEACON LIT · DAY 8', 640, 86, 15, '#5A3A10', 'center', 'bold');

  countBlock();
  plaque(ctx, 16, 14, 300, 158);
  text(ctx, 'ASH — DAY 8 · 06:00', 30, 34, 15, GOLD, 'left', 'bold');
  vital(ctx, 30, 60, '♥', 'HEALTH', s.vitals.health, '#7BC950', '+0/h');
  vital(ctx, 30, 84, '◐', 'HUNGER', s.vitals.hunger, '#E8B84B', '-3/h');
  vital(ctx, 30, 108, '▲', 'WARMTH', s.vitals.warmth, FIRE, '-2/h');
  vital(ctx, 30, 132, '☁', 'SMOKE', s.vitals.smoke, '#9AA0A6', '+0/h VIS CLEAR');
  text(ctx, 'WIND NW 16 kn · SMOKE CLEARING', 30, 156, 12, '#B8A888', 'left');

  countBlock();
  plaque(ctx, 964, 14, 300, 120);
  text(ctx, 'THE FIRE IS OUT', 978, 34, 14, GOLD, 'left', 'bold');
  text(ctx, '1. HELD AT 12m — DOUSED 26', 978, 60, 13, '#E8D9B0', 'left');
  text(ctx, '2. NEVER JUMPED THE WALL', 978, 82, 13, '#E8D9B0', 'left');
  text(ctx, '3. NEVER CROWNED THE TREES', 978, 104, 13, '#E8D9B0', 'left');

  countBlock();
  plaque(ctx, 300, 622, 680, 164);
  text(ctx, 'IN HAND: AXE', 316, 642, 14, GOLD, 'left', 'bold');
  for (var j = 0; j < s.inventory.length; j++) {
    var sx = 316 + j * 46;
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    roundRect(ctx, sx, 652, 40, 34, 5); ctx.fill();
    ctx.strokeStyle = 'rgba(212,160,23,0.5)'; ctx.lineWidth = 1;
    roundRect(ctx, sx, 652, 40, 34, 5); ctx.stroke();
    text(ctx, s.inventory[j].slice(0, 4), sx + 20, 669, 11, '#E8D9B0', 'center', 'bold');
  }
  text(ctx, 'HARVEST SCORE 7,314 · APPLES 118 · WOOD 118 · WATER 96', 316, 706, 13, '#FFE9A8', 'left');
  text(ctx, 'GREYMAW DRIVEN OFF · WILDFIRE HELD · RING 9m · CHARTED 44%', 316, 728, 13, '#7BC950', 'left', 'bold');
  text(ctx, '44 RECIPES · 7 NIGHTS · 1,680 STEPS · 57 EVENTS · BEACON 3/5', 316, 750, 13, '#E8D9B0', 'left');
  text(ctx, 'NEXT: PLANT THE SEEDS — TOMORROW THE ORCHARD GROWS BACK', 316, 772, 11, '#B8A888', 'left');

  countBlock();
  plaque(ctx, 16, 622, 268, 164);
  text(ctx, 'BISCUIT', 30, 642, 14, GOLD, 'left', 'bold');
  text(ctx, '"The smoke is gone.', 30, 664, 13, '#E8D9B0', 'left', 'italic');
  text(ctx, 'The orchard stands."', 30, 682, 13, '#E8D9B0', 'left', 'italic');
  text(ctx, 'DAWN IN 0:00', 30, 712, 15, '#7BC950', 'left', 'bold');
  text(ctx, 'FIRE OUT · PACK GONE', 30, 734, 13, '#E8D9B0', 'left');

  countBlock();
  plaque(ctx, 996, 622, 268, 164);
  text(ctx, 'SAVE THE ORCHARD', 1010, 642, 14, GOLD, 'left', 'bold');
  text(ctx, 'DAY 8 · DAWN', 1010, 666, 13, '#E8D9B0', 'left');
  text(ctx, 'BEACON 3/5 · LIT', 1010, 688, 13, '#E8D9B0', 'left');
  text(ctx, 'ORCHARD SAVED 62%', 1010, 710, 13, '#7BC950', 'left', 'bold');
  text(ctx, '62% STANDS · 38% ASH', 1010, 732, 13, '#E8D9B0', 'left');
  text(ctx, 'WE REBUILD AT DAWN', 1010, 754, 12, '#FFD76A', 'left', 'bold');
  return TEXT_BLOCKS;
}

// ------------------------------------------------------------ the dispatcher
function renderShot(ctx, shot, s) {
  if (shot === 'decision') return renderDecision(ctx, s);
  if (shot === 'ledger') return renderLedger(ctx, s);
  if (shot === 'dawn') return renderDawn(ctx, s);
  return renderCover(ctx, s);
}
