// game/src/world.js
// Emberfall Vale — The Lantern Road
// World data: continuous 3400x2500 world, 10 landmarks, golden road, river, bridge,
// trees/scenery, 7 NPCs, 3-chapter quest chain, shard spots, slime nests.

export const WORLD_WIDTH = 3400;
export const WORLD_HEIGHT = 2500;

export const LANDMARKS = [
  { id: 'village', name: 'Oakhaven Village', x: 800, y: 1200, type: 'settlement', desc: 'A peaceful starting village nestled among ancient oaks.' },
  { id: 'market', name: 'Sunlit Market', x: 1250, y: 950, type: 'trade', desc: 'Stalls of traders, herbs, and traveler goods.' },
  { id: 'windmill', name: 'Whispering Windmill', x: 450, y: 750, type: 'structure', desc: 'Old wooden vanes turning lazily in the valley breeze.' },
  { id: 'forest', name: 'Deepwood Thicket', x: 500, y: 1850, type: 'nature', desc: 'Dense, shadowy woods where glowing spores drift.' },
  { id: 'ruins', name: 'Forgotten Ruins', x: 1600, y: 1600, type: 'landmark', desc: 'Crumbling stone pillars of an ancient civilization.' },
  { id: 'lake', name: 'Crystal Glass Lake', x: 2200, y: 900, type: 'water', desc: 'A vast shimmering lake with a moored wooden sailboat.' },
  { id: 'castle', name: 'Emberfall Keep', x: 2800, y: 700, type: 'castle', desc: 'The majestic castle guarding the valley north.' },
  { id: 'farm', name: 'Golden Wheat Farm', x: 1450, y: 450, type: 'farm', desc: 'Rolling amber fields and a cozy farmhouse.' },
  { id: 'waterfall', name: 'Tears of the Vale', x: 2950, y: 1850, type: 'nature', desc: 'Cascading roaring waters plunging into a cool pool.' },
  { id: 'shrine', name: 'Great Lantern Shrine', x: 3100, y: 1200, type: 'shrine', desc: 'The sacred beacon destined to banish the eternal dusk.' }
];

export const BUILDINGS = [
  // Village houses
  { x: 720, y: 1130, w: 90, h: 70, type: 'house', color: '#8b4513' },
  { x: 880, y: 1120, w: 90, h: 75, type: 'house', color: '#a0522d' },
  { x: 720, y: 1280, w: 100, h: 80, type: 'inn', color: '#cd853f' },
  { x: 880, y: 1270, w: 90, h: 75, type: 'house', color: '#8b5a2b' },
  // Market stalls
  { x: 1200, y: 900, w: 50, h: 40, type: 'stall', color: '#d2691e' },
  { x: 1270, y: 900, w: 50, h: 40, type: 'stall', color: '#b8860b' },
  { x: 1340, y: 900, w: 50, h: 40, type: 'stall', color: '#cd853f' },
  // Farm buildings
  { x: 1400, y: 400, w: 110, h: 80, type: 'barn', color: '#b22222' },
  { x: 1530, y: 420, w: 80, h: 65, type: 'house', color: '#d2b48c' },
  // Castle walls & keep
  { x: 2700, y: 600, w: 200, h: 140, type: 'castle_keep', color: '#708090' },
  { x: 2650, y: 550, w: 300, h: 30, type: 'wall', color: '#696969' },
  // Ruins pillars
  { x: 1550, y: 1550, w: 35, h: 35, type: 'pillar', color: '#778899' },
  { x: 1670, y: 1570, w: 35, h: 35, type: 'pillar', color: '#778899' },
  { x: 1600, y: 1670, w: 35, h: 35, type: 'pillar', color: '#778899' },
  { x: 1720, y: 1650, w: 35, h: 35, type: 'pillar', color: '#778899' },
  // Shrine structure
  { x: 3050, y: 1130, w: 100, h: 140, type: 'shrine_structure', color: '#d4af37' }
];

export const NPCS = [
  {
    id: 'elder',
    name: 'Elder Thomas',
    landmark: 'village',
    x: 830,
    y: 1190,
    color: '#deb887',
    dialogue: [
      "Welcome, traveler, to Oakhaven. The valley has grown dim, and shadows creep from the woods.",
      "Long ago, the Great Lantern at the eastern shrine kept the vale in eternal warmth. Now its light flickers.",
      "If you are brave, seek out 12 scattered Lantern Shards across the vale. Bring them to the shrine!",
      "Take this rusty blade and seek our horse stable to ride swiftly across the golden road."
    ]
  },
  {
    id: 'merchant',
    name: 'Merchant Silas',
    landmark: 'market',
    x: 1270,
    y: 930,
    color: '#ff8c00',
    dialogue: [
      "Fine goods! Potions, trinkets, and traveler's salt!",
      "If you're heading toward the Eastern Shrine, watch out for the ooze slimes near the ruins.",
      "The golden road is safe, but straying into Deepwood Thicket at twilight is perilous!"
    ]
  },
  {
    id: 'miller',
    name: 'Miller Hans',
    landmark: 'windmill',
    x: 480,
    y: 770,
    color: '#bc8f8f',
    dialogue: [
      "The winds have been fierce lately. They carry whispers from the western peaks.",
      "My grandfather used to say a golden road connects all hearts in Emberfall Vale."
    ]
  },
  {
    id: 'hermit',
    name: 'Hermit Lyra',
    landmark: 'forest',
    x: 540,
    y: 1820,
    color: '#2e8b57',
    dialogue: [
      "Shhh... The trees are speaking. They sense the lantern shards nearby.",
      "Look closely beneath the mossy roots and damp glades for glowing fragments."
    ]
  },
  {
    id: 'scholar',
    name: 'Scholar Vane',
    landmark: 'ruins',
    x: 1640,
    y: 1610,
    color: '#4682b4',
    dialogue: [
      "Fascinating architecture! These pillars date back to the First Era of Light.",
      "The inscription warns that only a pure heart holding 12 shards may rekindle the Great Lantern."
    ]
  },
  {
    id: 'captain',
    name: 'Captain Kaelen',
    landmark: 'castle',
    x: 2780,
    y: 690,
    color: '#cd5c5c',
    dialogue: [
      "Halt! Eager traveler, Emberfall Keep stands vigilant over the northern pass.",
      "The slimes have multiplied near the lake and ruins. Clear them out if you wish to pass freely."
    ]
  },
  {
    id: 'fisherman',
    name: 'Old Barnaby',
    landmark: 'lake',
    x: 2150,
    y: 940,
    color: '#20b2aa',
    dialogue: [
      "Ahoy! The fish are biting, but the water glows with strange magical currents.",
      "There's a lantern shard hidden on the little island in the middle of Crystal Glass Lake."
    ]
  }
];

// 12 Lantern Shard fixed locations across the world
export const SHARD_SPOTS = [
  { id: 1, x: 500, y: 700, found: false },   // Windmill
  { id: 2, x: 920, y: 1250, found: false },  // Village outskirts
  { id: 3, x: 1320, y: 920, found: false },  // Market
  { id: 4, x: 1500, y: 480, found: false },  // Farm
  { id: 5, x: 480, y: 1900, found: false },  // Forest deep
  { id: 6, x: 700, y: 2000, found: false },  // Southern woods
  { id: 7, x: 1650, y: 1620, found: false }, // Ruins
  { id: 8, x: 2250, y: 920, found: false },  // Lake island
  { id: 9, x: 2750, y: 650, found: false },  // Castle courtyard
  { id: 10, x: 2980, y: 1800, found: false }, // Waterfall
  { id: 11, x: 2600, y: 1400, found: false }, // Open meadow
  { id: 12, x: 3050, y: 1150, found: false }  // Shrine steps
];

// Slime nests / wandering slimes spawn definitions
export const SLIME_NESTS = [
  { x: 1050, y: 1400, count: 3 },
  { x: 1850, y: 1400, count: 4 },
  { x: 2400, y: 1100, count: 3 },
  { x: 650, y: 1600, count: 3 },
  { x: 2800, y: 1500, count: 4 }
];

// Seeded random for scenery placement (trees, rocks, flowers)
function seededRandom(seed) {
  let x = Math.sin(seed++) * 10000;
  return x - Math.floor(x);
}

export function generateScenery() {
  const trees = [];
  const rocks = [];
  const flowers = [];

  // Generate trees across the world avoiding road/river centers
  let seed = 42;
  for (let i = 0; i < 350; i++) {
    const x = seededRandom(seed++) * (WORLD_WIDTH - 200) + 100;
    const y = seededRandom(seed++) * (WORLD_HEIGHT - 200) + 100;

    // Avoid immediate village / castle / road centers
    const distToRoad = getRoadDistance(x, y);
    const distToRiver = Math.abs(x - (1200 + (y - 500) * 0.4)); // diagonal river
    if (distToRoad > 45 && distToRiver > 50) {
      const type = seededRandom(seed++) > 0.3 ? 'pine' : 'oak';
      const size = 20 + seededRandom(seed++) * 25;
      trees.push({ x, y, type, size });
    }
  }

  // Generate rocks
  for (let i = 0; i < 120; i++) {
    const x = seededRandom(seed++) * (WORLD_WIDTH - 200) + 100;
    const y = seededRandom(seed++) * (WORLD_HEIGHT - 200) + 100;
    if (getRoadDistance(x, y) > 35) {
      rocks.push({ x, y, size: 10 + seededRandom(seed++) * 18 });
    }
  }

  // Generate wild flower patches
  for (let i = 0; i < 200; i++) {
    const x = seededRandom(seed++) * (WORLD_WIDTH - 100) + 50;
    const y = seededRandom(seed++) * (WORLD_HEIGHT - 100) + 50;
    if (getRoadDistance(x, y) > 25) {
      flowers.push({ x, y, color: ['#ff69b4', '#ffff00', '#da70d6', '#00ffff'][Math.floor(seededRandom(seed++) * 4)] });
    }
  }

  return { trees, rocks, flowers };
}

// The Golden Road path points forming a grand network connecting landmarks
export const ROAD_POINTS = [
  { x: 800, y: 1200 }, // Village
  { x: 1000, y: 1100 },
  { x: 1250, y: 950 },  // Market
  { x: 1380, y: 700 },
  { x: 1450, y: 450 },  // Farm
  { x: 1000, y: 550 },
  { x: 450, y: 750 },   // Windmill
  { x: 450, y: 1200 },
  { x: 800, y: 1200 },  // Loop back village
  { x: 800, y: 1550 },
  { x: 500, y: 1850 },  // Forest
  { x: 1050, y: 1700 },
  { x: 1600, y: 1600 }, // Ruins
  { x: 2200, y: 1300 },
  { x: 2200, y: 900 },  // Lake
  { x: 2500, y: 750 },
  { x: 2800, y: 700 },  // Castle
  { x: 2950, y: 950 },
  { x: 3100, y: 1200 }  // Shrine
];

// Bridge coordinates over the river
export const BRIDGE = { x: 1750, y: 1100, w: 90, h: 70 };

function getRoadDistance(x, y) {
  let minDst = 999999;
  for (let i = 0; i < ROAD_POINTS.length - 1; i++) {
    const p1 = ROAD_POINTS[i];
    const p2 = ROAD_POINTS[i + 1];
    const dst = distToSegment(x, y, p1.x, p1.y, p2.x, p2.y);
    if (dst < minDst) minDst = dst;
  }
  return minDst;
}

function distToSegment(x, y, x1, y1, x2, y2) {
  const A = x - x1;
  const B = y - y1;
  const C = x2 - x1;
  const D = y2 - y1;
  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  let param = -1;
  if (lenSq !== 0) param = dot / lenSq;
  let xx, yy;
  if (param < 0) {
    xx = x1;
    yy = y1;
  } else if (param > 1) {
    xx = x2;
    yy = y2;
  } else {
    xx = x1 + param * C;
    yy = y1 + param * D;
  }
  const dx = x - xx;
  const dy = y - yy;
  return Math.sqrt(dx * dx + dy * dy);
}
