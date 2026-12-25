// world.js — the Vale itself: size, landmarks, roads, people, quests, scenery.
// Everything is placed by hand or by a seeded generator, so the world is the
// same on every visit and screenshots always show a real, finished place.

export const WORLD = { w: 3400, h: 2500 };

// Deterministic random source for scenery placement.
export function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Named places the route visits. Each is drawn as a distinct landmark and
// labelled on the map, so a screenshot reads as an open world at a glance.
export const LANDMARKS = [
  { id: 'village',  name: 'Lantern Village', x: 520,  y: 1750, icon: '⌂', kind: 'village' },
  { id: 'market',   name: 'Ember Market',    x: 980,  y: 1500, icon: '▲', kind: 'market' },
  { id: 'windmill', name: 'Wheatwind Mill',  x: 760,  y: 1050, icon: '✿', kind: 'windmill' },
  { id: 'forest',   name: 'Whisperwood',     x: 1450, y: 820,  icon: '♣', kind: 'forest' },
  { id: 'ruins',    name: 'Sunken Ruins',    x: 1950, y: 620,  icon: 'Ω', kind: 'ruins' },
  { id: 'lake',     name: 'Mirror Lake',     x: 2350, y: 1250, icon: '⚓', kind: 'lake' },
  { id: 'castle',   name: 'Emberfall Keep',  x: 2850, y: 520,  icon: '♜', kind: 'castle' },
  { id: 'shrine',   name: 'Great Lantern',   x: 3050, y: 1850, icon: '✦', kind: 'shrine' },
  { id: 'farm',     name: 'Clover Farm',     x: 1500, y: 1950, icon: '♞', kind: 'farm' },
  { id: 'falls',    name: 'Silver Falls',    x: 420,  y: 480,  icon: '≈', kind: 'falls' },
];

export const landmarkById = (id) => LANDMARKS.find((l) => l.id === id);

// The Lantern Road: a golden route threading every landmark, drawn on the
// ground and on the map. Walking it crosses the whole world.
export const ROAD = [
  [520, 1750], [760, 1600], [980, 1500], [900, 1280], [760, 1050],
  [1050, 920], [1450, 820], [1720, 720], [1950, 620], [2250, 700],
  [2550, 620], [2850, 520], [2900, 950], [2700, 1300], [2350, 1250],
  [2600, 1550], [3050, 1850], [2450, 2050], [1500, 1950], [950, 1900], [520, 1750],
];

// The river that cuts the Vale in two; one stone bridge carries the road over.
export const RIVER = [
  [1250, -40], [1320, 350], [1240, 700], [1380, 1050], [1300, 1400],
  [1420, 1800], [1340, 2150], [1400, 2540],
];
export const BRIDGE = { x: 1335, y: 1175, w: 190, h: 120 };
export const LAKE = { x: 2350, y: 1250, rx: 430, ry: 300 };

// People of the Vale. Talking to each one advances or flavours the journey.
export const NPCS = [
  { name: 'Elder Maren', x: 560, y: 1680, color: '#8e6cc8', home: 'village',
    lines: ['The shards scattered when the great lantern cracked, child.',
            'Follow the golden Lantern Road. It touches every corner of the Vale.',
            'Take my horse from Clover Farm when your feet tire — press F to ride.'] },
  { name: 'Pip the Trader', x: 1010, y: 1470, color: '#e08a3c', home: 'market',
    lines: ['Shards glow gold, friend. Twelve of them, no more, no less.',
            'Slimes nest in Whisperwood. A sword swing — Space — settles them.',
            'Bring me three glowberries and I will pay in honest coin.'] },
  { name: 'Miller Bram', x: 800, y: 1090, color: '#5c9e6e', home: 'windmill',
    lines: ['Wind is good today. The mill sails have not stopped since dawn.',
            'A shard fell in my wheat. Mind the scarecrow, he judges everyone.'] },
  { name: 'Warden Syl', x: 1480, y: 860, color: '#3c7a5c', home: 'forest',
    lines: ['Whisperwood remembers every footstep. Walk soft, strike true.',
            'The ruins east of here hum at dusk. Something old is awake.'] },
  { name: 'Fisher Una', x: 2120, y: 1330, color: '#3c8ac8', home: 'lake',
    lines: ['Mirror Lake shows the sky twice. Best fishing in the Vale.',
            'A shard sank by the old dock. Shallow water — wade in and grab it.'] },
  { name: 'Captain Rho', x: 2810, y: 600, color: '#b84a5c', home: 'castle',
    lines: ['Emberfall Keep stands guard, but the night is longer every year.',
            'Relight the great lantern south-east of here and we all sleep safe.'] },
  { name: 'Farmer June', x: 1530, y: 1900, color: '#c8a83c', home: 'farm',
    lines: ['That is Biscuit, fastest horse in the Vale. F to climb on.',
            'She knows the road better than you do. Trust her nose.'] },
];

// The quest chain: one clear task at a time, always pointing somewhere real.
export const QUESTS = [
  { title: 'Chapter 1 · The Cracked Lantern', target: 'village',
    text: 'Speak with Elder Maren in Lantern Village.' },
  { title: 'Chapter 2 · Shards of the Road', target: null,
    text: 'Gather the 12 lantern shards scattered across the Vale. Follow the golden road and your map.' },
  { title: 'Chapter 3 · Relight the Vale', target: 'shrine',
    text: 'Carry the shards to the Great Lantern in the south-east and press E to relight it.' },
  { title: '✦ The Vale Shines Again', target: null,
    text: 'The lantern burns bright. The Vale is yours to roam — every road, lake and ruin.' },
];

// Twelve shards, one near each landmark and a few in wild places between.
export const SHARD_SPOTS = [
  [640, 1620], [980, 1380], [700, 980], [1520, 760], [1980, 560], [2280, 1180],
  [2880, 640], [2980, 1720], [1580, 2030], [470, 560], [1750, 1450], [2550, 2050],
];

// Houses, stalls and tents, clustered at the settled landmarks.
export const BUILDINGS = [
  // Lantern Village
  { x: 430, y: 1660, w: 92, h: 76, roof: '#b84a3c', kind: 'house' },
  { x: 590, y: 1640, w: 84, h: 70, roof: '#c86a3c', kind: 'house' },
  { x: 470, y: 1840, w: 96, h: 78, roof: '#8e5aa8', kind: 'house' },
  { x: 640, y: 1850, w: 80, h: 66, roof: '#3c7a8e', kind: 'house' },
  { x: 520, y: 1740, w: 30, h: 30, roof: '#f0a840', kind: 'lanternPost' },
  // Ember Market stalls
  { x: 920, y: 1430, w: 76, h: 58, roof: '#e5484d', kind: 'stall' },
  { x: 1040, y: 1430, w: 76, h: 58, roof: '#2fbf71', kind: 'stall' },
  { x: 980, y: 1560, w: 76, h: 58, roof: '#4cc9f0', kind: 'stall' },
  // Clover Farm
  { x: 1420, y: 1880, w: 110, h: 84, roof: '#a83c3c', kind: 'barn' },
  { x: 1600, y: 1980, w: 84, h: 68, roof: '#c86a3c', kind: 'house' },
  // Fisher hut and warden lodge
  { x: 2060, y: 1400, w: 78, h: 62, roof: '#3c6a8e', kind: 'house' },
  { x: 1400, y: 920, w: 82, h: 66, roof: '#3c7a5c', kind: 'house' },
];

// Scenery scattered with the seeded generator: trees, pines, rocks, flowers,
// wheat, fences and lamps. Kept off the road, river and lake so paths stay clear.
export function buildScenery() {
  const rnd = seededRandom(20261225);
  const items = [];
  const nearRoad = (x, y) => ROAD.some(([rx, ry]) => Math.hypot(x - rx, y - ry) < 120);
  const inWater = (x, y) =>
    ((x - LAKE.x) / LAKE.rx) ** 2 + ((y - LAKE.y) / LAKE.ry) ** 2 < 1.05 ||
    RIVER.some(([rx, ry]) => Math.hypot(x - rx, y - ry) < 95);
  const place = (kind, count, test) => {
    let placed = 0, guard = 0;
    while (placed < count && guard++ < count * 40) {
      const x = 60 + rnd() * (WORLD.w - 120);
      const y = 60 + rnd() * (WORLD.h - 120);
      if (nearRoad(x, y) || inWater(x, y)) continue;
      if (test && !test(x, y)) continue;
      items.push({ kind, x, y, s: 0.75 + rnd() * 0.6, seed: rnd() });
      placed++;
    }
  };
  // Whisperwood is dense pine forest in the north-centre.
  place('pine', 260, (x, y) => x > 1150 && x < 1900 && y > 420 && y < 1150);
  place('pine', 90, (x, y) => y < 700);
  place('tree', 240, (x, y) => y > 900);
  place('tree', 70, null);
  place('rock', 130, null);
  place('flower', 420, (x, y) => y > 1100);
  place('wheat', 180, (x, y) => x > 560 && x < 1050 && y > 900 && y < 1300);
  place('grass', 500, null);
  place('mushroom', 60, (x, y) => x > 1150 && x < 1900 && y < 1200);
  // Lamps along the Lantern Road itself.
  for (let i = 0; i < ROAD.length - 1; i++) {
    const [ax, ay] = ROAD[i], [bx, by] = ROAD[i + 1];
    const steps = Math.floor(Math.hypot(bx - ax, by - ay) / 260);
    for (let sIdx = 1; sIdx <= steps; sIdx++) {
      const t = sIdx / (steps + 1);
      items.push({ kind: 'lamp', x: ax + (bx - ax) * t + 46, y: ay + (by - ay) * t + 30, s: 1, seed: rnd() });
    }
  }
  return items.sort((a, b) => a.y - b.y);
}

// Slimes that haunt the forest, ruins and the road's lonely stretches.
export const SLIME_NESTS = [
  [1500, 700], [1620, 900], [1900, 720], [2100, 900], [1150, 1250],
  [2400, 1650], [2750, 1050], [900, 2050], [600, 800], [3050, 1500],
];
