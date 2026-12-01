// sim.js — EMBER HARVEST: the survival simulation (data + save state).
// One job: hold the game's numbers — the save state, the recipes, the
// creatures, the record of one long run. No DOM, no canvas, no input here.

'use strict';

// ---------------------------------------------------------------- save state
// DAY 7, 20:00. The same numbers in all four shots (one save state).
var SAVE = {
  day: 7, clock: '20:00', dawnIn: '1:58',
  vitals: { health: 87, hunger: 78, warmth: 76, smoke: 60 },
  vitalRates: { health: '+0/h', hunger: '-3/h', warmth: '-2/h', smoke: '+6/h' },
  resources: { wood: 9, water: 6, apples: 12, stone: 4, herbs: 3, seeds: 4, oil: 2 },
  ring: 9, fireAt: 12, wolvesAt: 11, greymawAt: 11,
  firebreak: 3, beacon: 3, beaconMax: 5, traps: 4, bossHits: 3,
  wind: 'NW 16 kn', visibility: '-40%',
  inHand: 'AXE',
  inventory: ['AXE', 'BUCKET', 'TORCH', 'APPLE', 'SEED', 'ROPE', 'HERB', 'FLINT'],
  companion: 'BISCUIT',
  companionLine: 'Barks at the smoke — the pack is close.',
  goal: 'SAVE THE ORCHARD',
  // The live moment on the cover: Ash is dousing the wildfire right now.
  liveAction: { douse: '+3 WATER', fire: '-3m FIRE', apples: '+4 APPLES', hit: '-12' },
  dawnVitals: { health: 82, hunger: 64, warmth: 71, smoke: 44 },
};

// ------------------------------------------------------------------ recipes
// 44 recipes: TOOLS 11 / STRUCTURES 13 / FOOD 10 / GEAR 10.
// Each recipe is a real craft in the game: a name, a cost, an effect.
var RECIPES = {
  TOOLS: [
    { name: 'Stone Axe', cost: '2 STONE + 1 WOOD', effect: 'Chop +2 WOOD per swing' },
    { name: 'Iron Axe', cost: '3 IRON + 2 WOOD', effect: 'Chop +4 WOOD per swing' },
    { name: 'Bucket', cost: '1 WOOD + 1 ROPE', effect: 'Carry +2 WATER from the well' },
    { name: 'Lantern', cost: '2 OIL + 1 GLASS', effect: 'Beam reveals the wraiths in smoke' },
    { name: 'Torch', cost: '1 WOOD + 1 OIL', effect: 'Light 3m, wolves -5m' },
    { name: 'Spear', cost: '2 WOOD + 1 STONE + 1 BONE', effect: 'Throw 12 DMG, keeps the pack back' },
    { name: 'Bow', cost: '2 WOOD + 1 ROPE', effect: 'Shoot 8 DMG from the wall' },
    { name: 'Knife', cost: '1 STONE + 1 BONE', effect: 'Harvest +2 APPLES per tree' },
    { name: 'Saw', cost: '2 IRON + 1 WOOD', effect: 'Cut planks for the firebreak' },
    { name: 'Shovel', cost: '1 WOOD + 1 IRON', effect: 'Dig a firebreak +1 per hour' },
    { name: 'Rope', cost: '2 HERBS', effect: 'Tie the fence, trap the fox' },
  ],
  STRUCTURES: [
    { name: 'Campfire', cost: '3 WOOD + 1 STONE', effect: 'Firelight ring 9m, wolves will not cross' },
    { name: 'Firebreak', cost: '3 WOOD + 1 STONE', effect: 'Wall +1, wildfire -5m' },
    { name: 'Wall', cost: '4 WOOD + 2 STONE', effect: 'Blocks the pack, burn it for +40s fire' },
    { name: 'Well', cost: '4 STONE + 2 WOOD', effect: 'Draw +6 WATER per visit' },
    { name: 'Barn', cost: '6 WOOD + 2 STONE', effect: 'Stores 20 APPLES, safe from the fox' },
    { name: 'Orchard Fence', cost: '3 WOOD', effect: 'Keeps the fox out of the trees' },
    { name: 'Smoke Vent', cost: '2 WOOD + 1 STONE', effect: 'Smoke -20%, visibility +15%' },
    { name: 'Beacon', cost: '4 WOOD + 2 OIL', effect: 'Light the beacon, dawn comes sooner' },
    { name: 'Trap', cost: '1 WOOD + 1 ROPE', effect: 'Catches the fox, +2 MEAT' },
    { name: 'Scarecrow', cost: '2 WOOD + 1 HERB', effect: 'Scares the fox, stores -0' },
    { name: 'Cider Press', cost: '3 WOOD + 1 STONE', effect: 'Press apples into cider, +4 FOOD' },
    { name: 'Smokehouse', cost: '4 WOOD + 2 STONE', effect: 'Smoke meat, keeps 3 days' },
    { name: 'Root Cellar', cost: '3 STONE + 2 WOOD', effect: 'Stores 30 FOOD through the night' },
  ],
  FOOD: [
    { name: 'Roast Apple', cost: '2 APPLES + 1 WOOD', effect: 'Eat +20 HUNGER, warm +5' },
    { name: 'Apple Pie', cost: '3 APPLES + 1 HERB', effect: 'Eat +35 HUNGER, morale +10' },
    { name: 'Cider', cost: '4 APPLES', effect: 'Drink +15 HUNGER, +10 WARMTH' },
    { name: 'Smoked Meat', cost: '2 MEAT + 1 WOOD', effect: 'Eat +30 HUNGER, keeps 3 days' },
    { name: 'Berry Jam', cost: '3 BERRIES + 1 HERB', effect: 'Eat +15 HUNGER, +5 HEALTH' },
    { name: 'Herb Tea', cost: '2 HERBS + 1 WATER', effect: 'Drink +10 HEALTH, smoke -10%' },
    { name: 'Seed Bread', cost: '2 SEEDS + 1 WATER', effect: 'Eat +25 HUNGER' },
    { name: 'Apple Butter', cost: '3 APPLES + 1 HERB', effect: 'Eat +20 HUNGER, +5 WARMTH' },
    { name: 'Dried Apples', cost: '2 APPLES', effect: 'Eat +10 HUNGER, keeps 7 days' },
    { name: 'Honey Glaze', cost: '1 HONEY + 2 APPLES', effect: 'Eat +30 HUNGER, +10 HEALTH' },
  ],
  GEAR: [
    { name: 'Wool Cloak', cost: '3 WOOL', effect: 'Warmth -1/h, smoke -5%' },
    { name: 'Leather Boots', cost: '2 LEATHER', effect: 'Move +20%, gather +1' },
    { name: 'Smoke Mask', cost: '2 HERBS + 1 ROPE', effect: 'Smoke -30%, visibility +20%' },
    { name: 'Fire Gloves', cost: '2 LEATHER', effect: 'Douse +1m, no burn damage' },
    { name: 'Quiver', cost: '1 WOOD + 1 LEATHER', effect: 'Carry +6 arrows' },
    { name: 'Water Skin', cost: '1 LEATHER + 1 ROPE', effect: 'Carry +3 WATER' },
    { name: 'Seed Pouch', cost: '1 LEATHER + 2 SEEDS', effect: 'Plant +2 SEEDS per action' },
    { name: 'Lantern Oil', cost: '2 OIL', effect: 'Lantern +50% range, +6 DMG' },
    { name: 'Wolf Pelt', cost: '1 PELT', effect: 'Warmth +10, wolves -2m' },
    { name: 'Ember Charm', cost: '1 EMBER + 1 HERB', effect: 'Fire +1m ring, fear -10%' },
  ],
};
var RECIPE_COUNT = 11 + 13 + 10 + 10; // 44

// --------------------------------------------------------------- creatures
// The pack: GREYMAW the white boss (1.8x) + 7 named wolves + the fox thief.
var CREATURES = [
  { name: 'GREYMAW', kind: 'boss', size: 1.8, fur: 'white', mark: 'torn ear + scar', at: 11 },
  { name: 'RUST', kind: 'wolf', size: 1.0, fur: 'rust-red', mark: 'burnt tail', at: 12 },
  { name: 'SABLE', kind: 'wolf', size: 1.0, fur: 'black', mark: 'glowing amber eyes', at: 13 },
  { name: 'FROST', kind: 'wolf', size: 1.0, fur: 'grey', mark: 'frosted muzzle', at: 14 },
  { name: 'BRISTLE', kind: 'wolf', size: 1.0, fur: 'brown', mark: 'raised hackles', at: 15 },
  { name: 'ASHEN', kind: 'wolf', size: 1.0, fur: 'ash-grey', mark: 'smoke-stained paws', at: 16 },
  { name: 'KRAA', kind: 'wolf', size: 1.0, fur: 'dark brown', mark: 'crow feather in fur', at: 17 },
  { name: 'VIPER', kind: 'wolf', size: 1.0, fur: 'sandy', mark: 'thin scar, fast', at: 18 },
  { name: 'FOX', kind: 'thief', size: 0.6, fur: 'red', mark: 'steals the stores', at: 9 },
];

// The boss state machine: THE WILDFIRE. Each step has a visible cost/answer.
var FIRE_NEXT = [
  { n: 1, text: 'SPREADS 3m', detail: 'fire at 12m', answer: 'DOUSE -2 WATER', active: true },
  { n: 2, text: 'JUMPS THE FIREBREAK', detail: 'if firebreak < 2', answer: 'FIREBREAK +1 -3 WOOD', active: false },
  { n: 3, text: 'CROWNS THE TREES', detail: 'if ring < 5m', answer: 'FEED FIRE -3 WOOD', active: false },
];

// The three spend decisions on the cover. Each: a resource, 2-3 spends,
// each spend with a cost, an effect, and the threat it answers.
var DECISIONS = {
  WATER: { resource: 'WATER', amount: 6, spends: [
    { key: 'D', name: 'DOUSE', cost: '-2 WATER', effect: 'fire -3m', threat: 'the wildfire' },
    { key: 'K', name: 'DRINK', cost: '-1 WATER', effect: 'thirst +20', threat: 'the thirst' },
    { key: 'C', name: 'COOL', cost: '-1 WATER', effect: '+2 FOOD', threat: 'the harvest' },
  ]},
  WOOD: { resource: 'WOOD', amount: 9, spends: [
    { key: 'F', name: 'FEED FIRE', cost: '-3 WOOD', effect: '+3m RING', threat: 'the dark' },
    { key: 'B', name: 'FIREBREAK', cost: '-3 WOOD', effect: '+1 WALL, fire -5m', threat: 'the wildfire' },
  ]},
  APPLES: { resource: 'APPLES', amount: 12, spends: [
    { key: 'E', name: 'EAT', cost: '', effect: '+20 HUNGER', threat: 'the hunger' },
    { key: 'P', name: 'PLANT', cost: '-2 APPLES', effect: 'harvest +6 tomorrow', threat: 'tomorrow' },
    { key: 'B', name: 'BAIT', cost: '-3 APPLES', effect: 'pack -5m', threat: 'the wolves' },
  ]},
};

// ------------------------------------------------------------ the long run
// One run: 7 nights, 1,680 steps, 57 events. The totals are the record the
// proof screen adds up (shot 3) — the same numbers everywhere.
var RECORD = {
  steps: 1680, events: 57, nights: 7, recipes: 44,
  wood: 118, stone: 74, apples: 118, water: 96, herbs: 31,
  fish: 24, meat: 18, crafted: 14, repelled: 12,
  doused: 26, seedsPlanted: 14, firesHeld: 7,
  beacon: 3, beaconMax: 5, traps: 4, bossHits: 3,
  orchardSaved: 62, charted: 44,
  score: 7314,
};
// Proof-screen breakdown: each line is a total x a value; the sum is 7,314.
var PROOF = [
  { label: 'APPLES SAVED', n: 118, unit: 'x10', value: 1180 },
  { label: 'WOOD GATHERED', n: 118, unit: 'x5', value: 590 },
  { label: 'WATER DRAWN', n: 96, unit: 'x5', value: 480 },
  { label: 'FIRES DOUSED', n: 26, unit: 'x50', value: 1300 },
  { label: 'WOLVES REPELLED', n: 12, unit: 'x100', value: 1200 },
  { label: 'WILDFIRE HELD', n: 1, unit: '', value: 1000 },
  { label: 'GREYMAW DRIVEN OFF', n: 1, unit: '', value: 1000 },
  { label: 'SEEDS PLANTED', n: 14, unit: 'x10', value: 140 },
  { label: 'ORCHARD SAVED 62%', n: 1, unit: '', value: 424 },
];

// 57 events from the run (night by night, in order). Each is a real moment.
var EVENTS = [
  'N1 Ash lights the first campfire', 'N1 Biscuit finds the well', 'N1 Two wolves circle the fence',
  'N1 First apple picked', 'N1 Firebreak dug, wall 1', 'N1 Smoke rolls in from the west',
  'N1 GREYMAW seen at 40m', 'N1 Dawn breaks, orchard stands',
  'N2 Wildfire jumps the creek', 'N2 Ash douses the fence line', 'N2 Fox steals 2 apples',
  'N2 Scarecrow raised', 'N2 Torch lit, wolves -5m', 'N2 Cider pressed, +4 food',
  'N2 Stone axe crafted', 'N2 Dawn breaks, orchard stands',
  'N3 Fire at 20m, spreading', 'N3 Water skin sewn', 'N3 Trap catches the fox',
  'N3 GREYMAW tests the wall', 'N3 Wall +1, firebreak 2', 'N3 Smoke mask crafted',
  'N3 Apples roasted, +20 hunger', 'N3 Dawn breaks, orchard stands',
  'N4 Wildfire crowns the far trees', 'N4 Ash plants 6 seeds', 'N4 Lantern lit, beam 12m',
  'N4 Pack lunges, spear thrown -12', 'N4 Beacon lit 1/5', 'N4 Smoke vent built',
  'N4 Barn raised, stores safe', 'N4 Dawn breaks, orchard stands',
  'N5 Fire at 15m, wind NW 16kn', 'N5 Firebreak 3, wall holds', 'N5 Fox driven off by Biscuit',
  'N5 Apple pie baked, morale +10', 'N5 Beacon lit 2/5', 'N5 GREYMAW circles at 11m',
  'N5 Smoke 55%, visibility -35%', 'N5 Dawn breaks, orchard stands',
  'N6 Wildfire jumps the firebreak', 'N6 Ash douses with the last bucket',
  'N6 Well drawn, water +6', 'N6 Beacon lit 3/5', 'N6 Trap line set, 4 traps',
  'N6 Pack repelled, 12 total', 'N6 GREYMAW driven off, boss hit 3', 'N6 Dawn breaks, orchard stands',
  'N7 THE ORCHARD BURNS — fire at 12m', 'N7 Ash douses the wall, +3 water',
  'N7 Apples +4, bait laid for the pack', 'N7 LUNGE! GREYMAW at 11m, spear -12',
  'N7 Firebreak holds at 3', 'N7 Beacon 3/5, dawn in 1:58',
  'N7 Smoke 60%, visibility -40%', 'N7 Biscuit barks — the pack is close',
  'N7 DAWN BREAKS — the orchard stands',
];

// ------------------------------------------------------------- shot states
// A state for each shot. The cover is the live moment; dawn is the same
// save state one night later (vitals lower, smoke clearing, fire out).
function stateFor(shot) {
  var s = JSON.parse(JSON.stringify(SAVE));
  s.shot = shot;
  if (shot === 'dawn') {
    s.clock = '06:00';
    s.vitals = s.dawnVitals;
    s.fireAt = 0; s.ring = 5; s.wolvesAt = 16; s.greymawAt = 16;
    s.dawnIn = '0:00';
  }
  if (shot === 'decision') { s.clock = '20:14'; }
  if (shot === 'ledger') { s.clock = '06:12'; }
  return s;
}

// A keypress spends a resource and answers a threat. Returns a flash line.
function applyKey(s, key) {
  var f = null;
  if (key === 'f' && s.resources.wood >= 3) {
    s.resources.wood -= 3; s.ring += 3; f = 'FEED FIRE +3m RING';
  } else if (key === 'd' && s.resources.water >= 2) {
    s.resources.water -= 2; s.fireAt = Math.max(0, s.fireAt - 3); f = 'DOUSE -3m FIRE';
  } else if (key === 'k' && s.resources.water >= 1) {
    s.resources.water -= 1; s.vitals.hunger = Math.min(100, s.vitals.hunger + 20); f = 'DRINK +20 THIRST';
  } else if (key === 'c' && s.resources.water >= 1) {
    s.resources.water -= 1; s.resources.apples += 2; f = 'COOL +2 FOOD';
  } else if (key === 'e' && s.resources.apples >= 1) {
    s.resources.apples -= 1; s.vitals.hunger = Math.min(100, s.vitals.hunger + 20); f = 'EAT +20 HUNGER';
  } else if (key === 'p' && s.resources.apples >= 2) {
    s.resources.apples -= 2; s.resources.seeds += 6; f = 'PLANT +6 TOMORROW';
  } else if (key === 'b' && s.resources.apples >= 3) {
    s.resources.apples -= 3; s.wolvesAt += 5; f = 'BAIT PACK -5m';
  } else if (key === 'l') {
    f = 'LANTERN BEAM -12 WRAITH';
  } else if (key === 'q') {
    s.wolvesAt += 3; f = 'HORN! PACK -3m';
  }
  return f;
}
