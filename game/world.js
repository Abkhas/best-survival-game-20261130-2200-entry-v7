// world.js — EMBER HARVEST: the painted world.
// One job: draw the orchard at night — the wall of fire, the campfire, the
// trees, the barn, the well, the wolves, Ash, the smoke. No HUD here; the
// HUD lives in render.js. All drawing is deterministic (seeded) so a shot
// renders the same every time it loads.

'use strict';

// Text-block counter: every distinct text BLOCK on the sheet (a plaque, a
// headline, a strip, a number written in the world) counts once. The cover
// target is 12-16 blocks, each one a system with a changing number.
var TEXT_BLOCKS = 0;
function countBlock() { TEXT_BLOCKS++; }

// Seeded random: the same layout on every load (cover-freeze holds).
function rng(seed) {
  var a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    var t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ------------------------------------------------------------------ helpers
function ellipse(ctx, x, y, rx, ry) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); }

// One flame tongue: red outer, orange mid, yellow inner, white-hot core.
// t wobbles the tip so live play flickers; frozen shots use t = 0.
function flame(ctx, x, y, w, h, t) {
  var wob = Math.sin(t * 3 + x * 0.05) * w * 0.12;
  var tipX = x + wob, tipY = y - h;
  function tongue(scale, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(x - w * scale / 2, y);
    ctx.bezierCurveTo(x - w * scale * 0.55, y - h * scale * 0.45, x - w * scale * 0.2, y - h * scale * 0.8, tipX, tipY * scale + y * (1 - scale));
    ctx.bezierCurveTo(x + w * scale * 0.2, y - h * scale * 0.8, x + w * scale * 0.55, y - h * scale * 0.45, x + w * scale / 2, y);
    ctx.closePath(); ctx.fill();
  }
  tongue(1.0, '#B3271E'); tongue(0.72, '#E86A1C'); tongue(0.48, '#F5A623'); tongue(0.26, '#FFF3C4');
}

// A wolf silhouette: body, head, ears, legs, tail, glowing eyes.
// Longer and lower than a round blob — a hunter, not a sheep.
function wolf(ctx, x, y, s, fur, eyeColor, tornEar) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = fur;
  ellipse(ctx, 0, 0, 38, 13);                    // long low body
  ctx.beginPath(); ctx.moveTo(-36, -2); ctx.quadraticCurveTo(-56, -16, -50, 4); ctx.closePath(); ctx.fill(); // bushy tail
  ctx.beginPath(); ctx.arc(34, -10, 12, 0, Math.PI * 2); ctx.fill(); // head
  ctx.beginPath(); ctx.moveTo(26, -19); ctx.lineTo(30, -32); ctx.lineTo(34, -19); ctx.closePath(); ctx.fill(); // ear L
  if (tornEar) { ctx.beginPath(); ctx.moveTo(38, -19); ctx.lineTo(41, -25); ctx.lineTo(44, -19); ctx.closePath(); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(38, -19); ctx.lineTo(42, -32); ctx.lineTo(46, -19); ctx.closePath(); ctx.fill(); } // ear R
  ctx.beginPath(); ctx.moveTo(44, -10); ctx.lineTo(56, -4); ctx.lineTo(44, -2); ctx.closePath(); ctx.fill(); // long snout
  ctx.fillRect(-28, 8, 5, 20); ctx.fillRect(-12, 10, 5, 18); // legs — visible
  ctx.fillRect(10, 10, 5, 18); ctx.fillRect(24, 8, 5, 20);
  if (tornEar) { // GREYMAW's scar across the flank
    ctx.strokeStyle = 'rgba(160,30,20,0.9)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(-6, -10); ctx.lineTo(6, 8); ctx.stroke();
  }
  ctx.fillStyle = eyeColor; // glowing eyes — the only light on the wolf
  ctx.beginPath(); ctx.arc(37, -13, 2.4, 0, Math.PI * 2); ctx.arc(43, -12, 2.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
}

// An apple tree: trunk, canopy blobs, glowing apples.
function appleTree(ctx, x, y, s, r, mode) {
  var i;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.fillStyle = mode === 'dawn' ? '#4A3220' : '#3A2415';
  ctx.fillRect(-7, -10, 14, 62); // trunk
  ctx.beginPath(); ctx.moveTo(-7, 10); ctx.lineTo(-26, 34); ctx.lineTo(-18, 38); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(7, 10); ctx.lineTo(26, 30); ctx.lineTo(18, 36); ctx.closePath(); ctx.fill();
  var greens = mode === 'dawn' ? ['#4E7A2E', '#5E8F38', '#6FA344'] : ['#2C4A1E', '#385C26', '#274018'];
  for (i = 0; i < 5; i++) {
    ctx.fillStyle = greens[i % 3];
    ellipse(ctx, -28 + i * 14 + (r() - 0.5) * 8, -34 - (i % 2) * 12, 30 - (i % 3) * 4, 22);
  }
  if (mode === 'dawn') { // a few apples left after the fire
    ctx.fillStyle = '#D43D2A';
    for (i = 0; i < 6; i++) { ctx.beginPath(); ctx.arc(-30 + r() * 60, -44 + r() * 26, 4, 0, Math.PI * 2); ctx.fill(); }
  } else { // night: the apples glow in the firelight
    ctx.fillStyle = '#FF5A3C';
    ctx.shadowColor = '#FF7A3C'; ctx.shadowBlur = 10;
    for (i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(-30 + r() * 60, -44 + r() * 26, 4.5, 0, Math.PI * 2); ctx.fill(); }
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}

// Text written ON the world (on the ground, on a wall, on a tree) —
// earthy, slightly skewed, part of the scene, not a HUD label.
function groundText(ctx, text, x, y, color, size) {
  countBlock(); // a number written in the world is a text element
  ctx.save();
  ctx.translate(x, y); ctx.transform(1, 0, -0.12, 1, 0, 0);
  ctx.font = 'bold ' + size + 'px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillText(text, 2, 3);
  ctx.fillStyle = color; ctx.fillText(text, 0, 0);
  ctx.restore();
}

// ---------------------------------------------------------------------- sky
function paintSky(ctx, mode) {
  var g;
  if (mode === 'dawn') {
    g = ctx.createLinearGradient(0, 0, 0, 200);
    g.addColorStop(0, '#7FB2E5'); g.addColorStop(0.55, '#F6C453'); g.addColorStop(1, '#F9E08A');
  } else {
    g = ctx.createLinearGradient(0, 0, 0, 200);
    g.addColorStop(0, '#0B1030'); g.addColorStop(0.55, '#2A1A3E'); g.addColorStop(1, '#8A3A1E');
  }
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 200);
  if (mode === 'dawn') {
    ctx.fillStyle = '#FFF6C8'; ctx.shadowColor = '#FFE98A'; ctx.shadowBlur = 60;
    ctx.beginPath(); ctx.arc(1050, 90, 42, 0, Math.PI * 2); ctx.fill(); ctx.shadowBlur = 0;
  } else {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    var r = rng(77), i;
    for (i = 0; i < 40; i++) { ctx.fillRect(r() * 1280, r() * 110, 1.6, 1.6); }
    ctx.fillStyle = '#E8E0C8'; ctx.beginPath(); ctx.arc(180, 60, 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0B1030'; ctx.beginPath(); ctx.arc(172, 54, 22, 0, Math.PI * 2); ctx.fill();
  }
}

// ------------------------------------------------------------------- ground
function paintGround(ctx, mode, r) {
  var g, i;
  if (mode === 'dawn') {
    g = ctx.createLinearGradient(0, 150, 0, 800);
    g.addColorStop(0, '#8A6B3A'); g.addColorStop(0.4, '#7A7A3A'); g.addColorStop(1, '#4A5A26');
  } else {
    g = ctx.createLinearGradient(0, 150, 0, 800);
    g.addColorStop(0, '#3A2418'); g.addColorStop(0.45, '#2A1A12'); g.addColorStop(1, '#17100A');
  }
  ctx.fillStyle = g; ctx.fillRect(0, 140, 1280, 660);
  // texture: grass strokes + stones + ash flecks
  for (i = 0; i < 420; i++) {
    var x = r() * 1280, y = 160 + r() * 620;
    ctx.strokeStyle = mode === 'dawn' ? 'rgba(90,120,50,0.5)' : 'rgba(120,90,50,0.28)';
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (r() - 0.5) * 6, y - 4 - r() * 5); ctx.stroke();
  }
  for (i = 0; i < 60; i++) {
    ctx.fillStyle = mode === 'dawn' ? 'rgba(60,50,35,0.5)' : 'rgba(90,70,50,0.35)';
    ellipse(ctx, r() * 1280, 170 + r() * 600, 2 + r() * 4, 1.5 + r() * 2.5);
  }
  // the warm glow pool of the campfire (night) / the sunlit centre (dawn)
  var glow = ctx.createRadialGradient(640, 470, 20, 640, 470, 330);
  if (mode === 'dawn') { glow.addColorStop(0, 'rgba(255,220,120,0.35)'); glow.addColorStop(1, 'rgba(255,220,120,0)'); }
  else { glow.addColorStop(0, 'rgba(255,150,50,0.34)'); glow.addColorStop(0.6, 'rgba(200,90,30,0.12)'); glow.addColorStop(1, 'rgba(200,90,30,0)'); }
  ctx.fillStyle = glow; ctx.fillRect(0, 140, 1280, 660);
}

// ------------------------------------------------------- the wall of fire
// The boss: THE WILDFIRE as a wall of flame along the far edge — a SHAPE
// in the world, not a cone. In dawn it is a charred, smoking treeline.
function paintFireWall(ctx, mode, t) {
  var x, i;
  if (mode === 'dawn') {
    ctx.fillStyle = '#241A12';
    ctx.beginPath(); ctx.moveTo(0, 200);
    for (x = 0; x <= 1280; x += 40) ctx.lineTo(x, 168 + Math.sin(x * 0.02) * 14);
    ctx.lineTo(1280, 210); ctx.lineTo(0, 210); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(200,120,60,0.25)';
    for (i = 0; i < 8; i++) { ellipse(ctx, 120 + i * 150, 185, 26, 8); }
    return;
  }
  // the fire's red glow on the horizon
  var g = ctx.createLinearGradient(0, 110, 0, 230);
  g.addColorStop(0, 'rgba(255,80,20,0)'); g.addColorStop(0.5, 'rgba(255,90,25,0.5)'); g.addColorStop(1, 'rgba(255,120,30,0.15)');
  ctx.fillStyle = g; ctx.fillRect(0, 110, 1280, 120);
  // the wall itself: a row of big flame tongues + embers
  for (x = -20; x < 1300; x += 46) {
    var h = 62 + Math.sin(x * 0.11 + t) * 16 + ((x * 7) % 23);
    flame(ctx, x + 23, 215, 52, h, t + x * 0.01);
  }
  // embers rising
  ctx.fillStyle = '#FFB347';
  for (i = 0; i < 26; i++) {
    var ex = (i * 53 + t * 12) % 1280, ey = 150 - ((i * 37 + t * 30) % 120);
    ctx.globalAlpha = 0.9 - (150 - ey) / 160;
    ctx.fillRect(ex, ey, 3, 3);
  }
  ctx.globalAlpha = 1;
}

// ------------------------------------------------------------------ orchard
function paintOrchard(ctx, mode, r) {
  appleTree(ctx, 180, 330, 1.0, r, mode);
  appleTree(ctx, 330, 270, 0.85, r, mode);
  appleTree(ctx, 1010, 330, 1.25, r, mode); // the big tree — APPLES 12 lives here
  appleTree(ctx, 1140, 450, 0.95, r, mode);
  appleTree(ctx, 140, 540, 0.9, r, mode);
  appleTree(ctx, 1160, 600, 0.85, r, mode);
  appleTree(ctx, 430, 660, 0.7, r, mode);
  appleTree(ctx, 880, 660, 0.7, r, mode);
}

// ------------------------------------------------------------- the campfire
function paintCampfire(ctx, cx, cy, t) {
  var i;
  // stone circle
  ctx.fillStyle = '#6E6E6E';
  for (i = 0; i < 8; i++) {
    var a = i / 8 * Math.PI * 2;
    ellipse(ctx, cx + Math.cos(a) * 34, cy + Math.sin(a) * 12, 9, 6);
  }
  // logs
  ctx.strokeStyle = '#4A2E14'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx - 24, cy + 2); ctx.lineTo(cx + 24, cy - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 24, cy - 4); ctx.lineTo(cx + 24, cy + 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx - 20, cy + 6); ctx.lineTo(cx + 20, cy + 6); ctx.stroke();
  // three asymmetric flame tongues + a white-hot core + embers
  flame(ctx, cx - 10, cy, 22, 46, t);
  flame(ctx, cx + 8, cy, 26, 62, t + 1.3);
  flame(ctx, cx + 2, cy, 16, 34, t + 2.1);
  ctx.fillStyle = '#FFB347';
  for (i = 0; i < 10; i++) { ctx.fillRect(cx - 26 + i * 5.5, cy - 34 - (i % 3) * 9, 2.5, 2.5); }
}

// Smoking embers: the campfire after dawn — no flames, just a warm glow,
// a few orange coals, and thin smoke wisps rising.
function paintEmbers(ctx, cx, cy) {
  var i;
  ctx.fillStyle = '#6E6E6E';
  for (i = 0; i < 8; i++) {
    var a = i / 8 * Math.PI * 2;
    ellipse(ctx, cx + Math.cos(a) * 34, cy + Math.sin(a) * 12, 9, 6);
  }
  ctx.fillStyle = '#3A2415';
  ellipse(ctx, cx, cy, 26, 10);
  ctx.fillStyle = '#E86A1C';
  for (i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(cx - 16 + i * 8, cy - 2 + (i % 2) * 4, 3, 0, Math.PI * 2); ctx.fill(); }
  ctx.fillStyle = '#FFB347';
  ctx.beginPath(); ctx.arc(cx - 4, cy - 2, 2.5, 0, Math.PI * 2); ctx.arc(cx + 8, cy + 2, 2.5, 0, Math.PI * 2); ctx.fill();
  // thin smoke wisps
  ctx.strokeStyle = 'rgba(180,175,170,0.5)'; ctx.lineWidth = 2;
  for (i = 0; i < 3; i++) {
    ctx.beginPath(); ctx.moveTo(cx - 10 + i * 10, cy - 8);
    ctx.bezierCurveTo(cx - 16 + i * 10, cy - 30, cx - 2 + i * 10, cy - 44, cx - 8 + i * 10, cy - 62); ctx.stroke();
  }
}

// Ash at dawn: standing, no bucket, no water arc — the work is done.
function paintAshDawn(ctx, s) {
  var x = 560, y = 440;
  ctx.fillStyle = '#8A6A3A';
  ellipse(ctx, x - 52, y + 34, 16, 9);
  ctx.beginPath(); ctx.arc(x - 38, y + 26, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 44, y + 20); ctx.lineTo(x - 42, y + 12); ctx.lineTo(x - 38, y + 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2A1A10'; ctx.beginPath(); ctx.arc(x - 32, y + 25, 2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7A5230';
  ctx.beginPath(); ctx.moveTo(x - 14, y + 30); ctx.quadraticCurveTo(x - 18, y - 6, x, y - 10); ctx.quadraticCurveTo(x + 18, y - 6, x + 14, y + 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#C8A878'; ctx.beginPath(); ctx.arc(x, y - 16, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3A2A18';
  ctx.beginPath(); ctx.moveTo(x - 13, y - 20); ctx.lineTo(x + 13, y - 20); ctx.lineTo(x + 9, y - 28); ctx.lineTo(x - 9, y - 28); ctx.closePath(); ctx.fill();
  ellipse(ctx, x, y - 20, 16, 4);
  ctx.strokeStyle = '#8A8A8A'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 10, y - 30); ctx.stroke();
}

// ------------------------------------------------------- barn, well, fence
function paintBarn(ctx, x, y, mode) {
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = mode === 'dawn' ? '#7A3B22' : '#5A2A18';
  ctx.fillRect(-52, -58, 104, 58);
  ctx.fillStyle = mode === 'dawn' ? '#8A4A2A' : '#6E3420';
  ctx.beginPath(); ctx.moveTo(-60, -58); ctx.lineTo(0, -96); ctx.lineTo(60, -58); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2A1608'; ctx.fillRect(-16, -30, 32, 30);
  ctx.strokeStyle = '#D4A017'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-16, -30); ctx.lineTo(16, 0); ctx.moveTo(16, -30); ctx.lineTo(-16, 0); ctx.stroke();
  ctx.fillStyle = '#FFD76A'; ctx.fillRect(-38, -44, 12, 12); ctx.fillRect(26, -44, 12, 12);
  ctx.restore();
}
function paintWell(ctx, x, y) {
  ctx.fillStyle = '#5A5A5A';
  ctx.beginPath(); ctx.arc(x, y, 26, 0, Math.PI); ctx.fill();
  ctx.fillStyle = '#1A1210'; ctx.beginPath(); ctx.arc(x, y, 20, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#4A2E14'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x - 26, y); ctx.lineTo(x - 26, y - 44); ctx.moveTo(x + 26, y); ctx.lineTo(x + 26, y - 44); ctx.stroke();
  ctx.fillStyle = '#7A3B22';
  ctx.beginPath(); ctx.moveTo(x - 32, y - 44); ctx.lineTo(x, y - 64); ctx.lineTo(x + 32, y - 44); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#C8B090'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x, y - 44); ctx.lineTo(x, y - 8); ctx.stroke();
}
function paintFence(ctx) {
  ctx.strokeStyle = '#4A2E14'; ctx.lineWidth = 5;
  [[120, 560, 500, 560], [780, 560, 1160, 560]].forEach(function (seg) {
    ctx.beginPath(); ctx.moveTo(seg[0], seg[1]); ctx.lineTo(seg[2], seg[3]); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(seg[0], seg[1] + 14); ctx.lineTo(seg[2], seg[3] + 14); ctx.stroke();
    for (var x = seg[0]; x <= seg[2]; x += 48) { ctx.beginPath(); ctx.moveTo(x, seg[1] - 12); ctx.lineTo(x, seg[3] + 20); ctx.stroke(); }
  });
}
function paintWoodpile(ctx, x, y) {
  ctx.fillStyle = '#6E4A22';
  for (var i = 0; i < 3; i++) for (var j = 0; j < 4 - i; j++) {
    ellipse(ctx, x + j * 16 + i * 8, y - i * 12, 9, 6);
  }
  ctx.fillStyle = '#D8B878';
  ellipse(ctx, x + 24, y - 24, 9, 6);
}

// -------------------------------------------------------------- the firebreak
// The low wall between the camp and the wildfire — WALL 3 is written on it.
function paintFirebreak(ctx, s) {
  ctx.fillStyle = '#5E5148';
  ctx.fillRect(380, 296, 520, 14);
  ctx.fillStyle = '#7A6E62';
  for (var x = 384; x < 896; x += 26) ctx.fillRect(x, 296, 22, 6);
  ctx.fillStyle = '#3A2E24';
  ctx.fillRect(380, 310, 520, 4);
  groundText(ctx, 'WALL 3', 460, 288, '#E8D9B0', 15);
}

// -------------------------------------------------------------------- wolves
// The pack in a ring around the campfire; GREYMAW big and white at the top
// right of the ring; the red threat ring drawn on the ground under them.
function paintWolves(ctx, s, t) {
  var cx = 640, cy = 470, R = 195, i;
  // the red threat ring on the ground
  ctx.strokeStyle = 'rgba(200,40,30,0.85)'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = 'rgba(200,40,30,0.3)'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.ellipse(cx, cy, R, R * 0.42, 0, 0, Math.PI * 2); ctx.stroke();
  // the pack — one wolf per named creature, each a different shape
  var pack = [
    { a: -0.5, s: 1.8, fur: '#E8E4DA', eye: '#FF3B30', torn: true },   // GREYMAW
    { a: -1.1, s: 1.0, fur: '#8A4A26', eye: '#FFB347', torn: false },  // RUST
    { a: -1.9, s: 1.0, fur: '#1E1A18', eye: '#FFB347', torn: false },  // SABLE
    { a: -2.6, s: 1.0, fur: '#7A7A72', eye: '#9AD1FF', torn: false },  // FROST
    { a: 0.3, s: 1.0, fur: '#6E4A26', eye: '#FFB347', torn: false },   // BRISTLE
    { a: 0.9, s: 1.0, fur: '#8A8A82', eye: '#FFB347', torn: false },   // ASHEN
    { a: 1.7, s: 1.0, fur: '#4A3220', eye: '#FFB347', torn: false },   // KRAA
    { a: 2.5, s: 1.0, fur: '#A88A5A', eye: '#FFB347', torn: false },   // VIPER
  ];
  for (i = 0; i < pack.length; i++) {
    var p = pack[i];
    var wx = cx + Math.cos(p.a) * R, wy = cy + Math.sin(p.a) * R * 0.42 - 8;
    var bob = Math.sin(t * 2 + i * 1.7) * 2;
    wolf(ctx, wx, wy + bob, p.s, p.fur, p.eye, p.torn);
  }
  // the fox thief, small and red, by the woodpile
  wolf(ctx, 800, 596, 0.6, '#C8542A', '#FFE9A8', false);
  // GREYMAW's name + the lunge
  countBlock(); // the boss name in the world is a text element
  ctx.save();
  ctx.font = 'bold 20px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#FF6A5A'; ctx.fillText('GREYMAW', 900, 292);
  ctx.restore();
}

// ----------------------------------------------------------------------- Ash
// Ash the farmer, mid-douse: bucket in hand, a water arc flying at the
// wildfire. Biscuit the dog at his heel.
function paintAsh(ctx, s, t) {
  var x = 560, y = 440;
  // Biscuit
  ctx.fillStyle = '#8A6A3A';
  ellipse(ctx, x - 52, y + 34, 16, 9);
  ctx.beginPath(); ctx.arc(x - 38, y + 26, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(x - 44, y + 20); ctx.lineTo(x - 42, y + 12); ctx.lineTo(x - 38, y + 20); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#2A1A10'; ctx.beginPath(); ctx.arc(x - 32, y + 25, 2, 0, Math.PI * 2); ctx.fill();
  // Ash: warm cloak (readable against the dark ground), hat, arm with bucket
  ctx.fillStyle = '#7A5230';
  ctx.beginPath(); ctx.moveTo(x - 14, y + 30); ctx.quadraticCurveTo(x - 18, y - 6, x, y - 10); ctx.quadraticCurveTo(x + 18, y - 6, x + 14, y + 30); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#C8A878'; ctx.beginPath(); ctx.arc(x, y - 16, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3A2A18';
  ctx.beginPath(); ctx.moveTo(x - 13, y - 20); ctx.lineTo(x + 13, y - 20); ctx.lineTo(x + 9, y - 28); ctx.lineTo(x - 9, y - 28); ctx.closePath(); ctx.fill();
  ellipse(ctx, x, y - 20, 16, 4);
  // the axe on his back
  ctx.strokeStyle = '#8A8A8A'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x - 8, y - 8); ctx.lineTo(x + 10, y - 30); ctx.stroke();
  // the water arc: a blue arc of drops from the bucket toward the fire wall
  ctx.strokeStyle = '#7FB2E5'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x + 16, y - 6);
  ctx.quadraticCurveTo(x + 60, y - 70, x + 96, y - 130); ctx.stroke();
  ctx.fillStyle = '#9AC8F0';
  for (var i = 0; i < 7; i++) {
    var q = i / 6;
    var px = (1 - q) * (1 - q) * (x + 16) + 2 * (1 - q) * q * (x + 60) + q * q * (x + 96);
    var py = (1 - q) * (1 - q) * (y - 6) + 2 * (1 - q) * q * (y - 70) + q * q * (y - 130);
    ctx.beginPath(); ctx.arc(px, py, 3.5, 0, Math.PI * 2); ctx.fill();
  }
  // the bucket
  ctx.fillStyle = '#6E6E6E'; ctx.fillRect(x + 12, y - 4, 12, 10);
}

// --------------------------------------------------------------------- smoke
// Smoke as a layer in the world — grey puffs drifting with the wind.
function paintSmoke(ctx, mode, t) {
  var i;
  for (i = 0; i < 14; i++) {
    var sx = ((i * 97 + t * 9) % 1400) - 60;
    var sy = 130 + (i * 53) % 300;
    var sr = 34 + (i % 4) * 14;
    var g = ctx.createRadialGradient(sx, sy, 4, sx, sy, sr);
    g.addColorStop(0, 'rgba(140,135,130,0.30)');
    g.addColorStop(1, 'rgba(140,135,130,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(sx, sy, sr, 0, Math.PI * 2); ctx.fill();
  }
}

// --------------------------------------------------------------------- beacon
// The dawn beacon: a lit tower with a gold beam (shot 4).
function paintBeacon(ctx, x, y) {
  ctx.fillStyle = '#4A3220'; ctx.fillRect(x - 8, y - 70, 16, 70);
  ctx.fillStyle = '#7A5A34'; ctx.fillRect(x - 14, y - 78, 28, 10);
  ctx.fillStyle = '#FFE98A'; ctx.shadowColor = '#FFD76A'; ctx.shadowBlur = 30;
  ctx.beginPath(); ctx.arc(x, y - 84, 10, 0, Math.PI * 2); ctx.fill();
  ctx.shadowBlur = 0;
  var g = ctx.createLinearGradient(x, y - 84, x + 260, y - 200);
  g.addColorStop(0, 'rgba(255,220,120,0.5)'); g.addColorStop(1, 'rgba(255,220,120,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.moveTo(x, y - 84); ctx.lineTo(x + 260, y - 200); ctx.lineTo(x + 260, y - 160); ctx.lineTo(x, y - 76); ctx.closePath(); ctx.fill();
}

// ------------------------------------------------------------------ the world
// Paint the whole world for a shot. mode: 'night' | 'dawn'. t: time (0 frozen).
function paintWorld(ctx, s, mode, t) {
  var r = rng(mode === 'dawn' ? 4242 : 1337);
  paintSky(ctx, mode);
  paintGround(ctx, mode, r);
  paintFireWall(ctx, mode, t);
  paintOrchard(ctx, mode, r);
  paintBarn(ctx, 1080, 380, mode);
  paintWell(ctx, 200, 400);
  paintFence(ctx);
  paintWoodpile(ctx, 780, 590);
  paintFirebreak(ctx, s);
  if (mode === 'dawn') {
    paintEmbers(ctx, 640, 470); // dawn: the fire is OUT — smoking embers
  } else {
    paintCampfire(ctx, 640, 470, t);
  }
  if (mode === 'night') {
    paintWolves(ctx, s, t);
    paintAsh(ctx, s, t);
    paintSmoke(ctx, mode, t);
  } else {
    // dawn: the wolves retreat to the treeline, the beacon is lit
    wolf(ctx, 150, 260, 1.0, '#1E1A18', '#FFB347', false);
    wolf(ctx, 1150, 300, 1.8, '#E8E4DA', '#FF3B30', true);
    paintBeacon(ctx, 950, 420);
    paintAshDawn(ctx, s);
  }
  // numbers written IN the world
  if (mode === 'night') {
    groundText(ctx, 'FIRE AT 12m', 640, 252, '#FF8A3C', 22);
    groundText(ctx, 'WOLVES AT 11m', 640, 700, '#FF6A5A', 20);
    groundText(ctx, 'APPLES 12', 1010, 268, '#FFD76A', 18);
    groundText(ctx, 'SEEDS 4', 280, 600, '#C8E8A8', 16);
  } else {
    groundText(ctx, 'ORCHARD SAVED 62%', 640, 600, '#3A5A1E', 22);
    groundText(ctx, 'BEACON 3/5 LIT', 860, 268, '#8A6A1E', 16);
  }
}
