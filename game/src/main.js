// main.js — game state and play: walking and riding across the Vale,
// talking, fighting slimes, gathering shards, quests, day and night,
// and the screenshot poses the entry is judged by.

import { WORLD, LANDMARKS, NPCS, QUESTS, SHARD_SPOTS, SLIME_NESTS, RIVER, LAKE, BRIDGE, buildScenery, landmarkById } from './world.js';
import { drawWorld, drawMinimap } from './render.js';
import { initAudio, sfx } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const minimap = document.getElementById('minimap');
const mmCtx = minimap.getContext('2d');
const $ = (id) => document.getElementById(id);

const state = {
  vw: 1280, vh: 720,
  cam: { x: 0, y: 0 },
  player: { x: 520, y: 1830, color: '#2e7d6b', face: 1, moving: false, hp: 100, maxHp: 100, stamina: 100 },
  horse: { x: 1560, y: 1960, face: -1, moving: false },
  riding: false,
  npcs: NPCS.map((n) => ({ ...n, face: 1, marker: n.name === 'Elder Maren', wanderT: Math.random() * 4, homeX: n.x, homeY: n.y })),
  slimes: SLIME_NESTS.map(([x, y], i) => ({ x, y, homeX: x, homeY: y, hp: 30, maxHp: 30, seed: i * 0.37, hurt: 0, hopT: Math.random() * 2 })),
  shards: SHARD_SPOTS.map(([x, y]) => ({ x, y, taken: false })),
  scenery: buildScenery(),
  particles: [],
  quest: 0,
  coins: 0, xp: 0, level: 1,
  swing: 0, swingCooldown: 0,
  marker: null,
  objective: { x: 560, y: 1680 },
  bigMap: false,
  zoom: 1,
  lit: false,
  started: false,
  dialog: null,
  dayMinutes: 8 * 60,
  night: 0,
  stepT: 0,
  toastT: 0,
};

const keys = new Set();
let lastTime = performance.now();

function resize() {
  state.vw = canvas.width = window.innerWidth;
  state.vh = canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// ---- helpers -------------------------------------------------------------
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

function inDeepWater(x, y) {
  const inLake = ((x - LAKE.x) / (LAKE.rx - 30)) ** 2 + ((y - LAKE.y) / (LAKE.ry - 24)) ** 2 < 1;
  const onBridge = Math.abs(x - BRIDGE.x) < BRIDGE.w / 2 && Math.abs(y - BRIDGE.y) < BRIDGE.h / 2 + 26;
  const inRiver = !onBridge && RIVER.some(([rx, ry]) => Math.hypot(x - rx, y - ry) < 52);
  return inLake || inRiver;
}

function burst(x, y, color, count = 16, speed = 130) {
  for (let i = 0; i < count; i++) {
    const a = Math.random() * Math.PI * 2;
    const v = speed * (0.35 + Math.random() * 0.85);
    state.particles.push({
      x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60,
      r: 2.5 + Math.random() * 3.5, color, life: 1,
    });
  }
}

function toast(text, seconds = 3.4) {
  const el = $('toast');
  el.textContent = text;
  el.style.opacity = '1';
  state.toastT = seconds;
}

function gainXp(amount) {
  state.xp += amount;
  const need = state.level * 60;
  if (state.xp >= need) {
    state.xp -= need;
    state.level++;
    state.player.maxHp += 12;
    state.player.hp = state.player.maxHp;
    toast(`★ Level ${state.level}! Health restored.`);
    sfx.quest();
    burst(state.player.x, state.player.y - 40, '#ffd166', 30, 170);
  }
}

function setQuest(index) {
  state.quest = index;
  const q = QUESTS[index];
  $('questTitle').textContent = q.title;
  $('questText').textContent = q.text;
  updateObjective();
}

function updateObjective() {
  const q = QUESTS[state.quest];
  if (state.quest === 0) state.objective = { x: 560, y: 1680 };
  else if (state.quest === 1) {
    const left = state.shards.filter((s) => !s.taken);
    if (!left.length) { setQuest(2); return; }
    left.sort((a, b) => dist(state.player, a) - dist(state.player, b));
    state.objective = { x: left[0].x, y: left[0].y };
  } else if (state.quest === 2) {
    const shrine = landmarkById('shrine');
    state.objective = { x: shrine.x, y: shrine.y };
  } else state.objective = null;
  if (state.objective) {
    const d = Math.round(dist(state.player, state.objective) / 10);
    $('questDist').textContent = `➤ Objective ${d} m away — follow the golden arrow`;
  } else $('questDist').textContent = '➤ Free roam — the whole Vale is open';
}

// ---- dialogue ------------------------------------------------------------
function openDialog(npc) {
  state.dialog = { npc, line: 0 };
  $('dialog').style.display = 'block';
  showDialogLine();
  sfx.talk();
}
function showDialogLine() {
  const { npc, line } = state.dialog;
  $('dialogName').textContent = npc.name;
  $('dialogText').textContent = npc.lines[line];
  $('dialogHint').textContent = line < npc.lines.length - 1 ? 'Press E to continue' : 'Press E to finish';
}
function advanceDialog() {
  const d = state.dialog;
  if (!d) return false;
  if (d.line < d.npc.lines.length - 1) { d.line++; showDialogLine(); sfx.talk(); }
  else {
    $('dialog').style.display = 'none';
    const npc = d.npc;
    state.dialog = null;
    if (npc.name === 'Elder Maren' && state.quest === 0) {
      npc.marker = false;
      setQuest(1);
      toast('✦ Quest updated: gather the 12 lantern shards!', 4.5);
      sfx.quest();
      gainXp(20);
    }
  }
  return true;
}

// ---- actions -------------------------------------------------------------
function interact() {
  if (advanceDialog()) return;
  const npc = state.npcs.find((n) => dist(state.player, n) < 86);
  if (npc) { openDialog(npc); return; }
  const shrine = landmarkById('shrine');
  if (dist(state.player, shrine) < 150) {
    if (state.quest === 2 && !state.lit) relightLantern();
    else if (state.lit) toast('✦ The Great Lantern burns bright over Emberfall Vale.');
    else toast(`✦ The Great Lantern is dark. Shards gathered: ${state.shards.filter((s) => s.taken).length}/12.`);
    return;
  }
  toast('Nothing to use here — try talking to someone, or follow the golden road.');
}

function relightLantern() {
  state.lit = true;
  setQuest(3);
  sfx.fanfare();
  const shrine = landmarkById('shrine');
  for (let i = 0; i < 5; i++)
    setTimeout(() => burst(shrine.x + (Math.random() - 0.5) * 260, shrine.y - 120 - Math.random() * 140,
      ['#ffd166', '#ff8fab', '#7ee787', '#4cc9f0'][i % 4], 42, 230), i * 260);
  toast('✦ The Great Lantern blazes again! Emberfall Vale is saved!', 6);
  gainXp(120);
  state.coins += 100;
}

function toggleRide() {
  if (state.riding) {
    state.riding = false;
    state.player.x = state.horse.x + 44;
    state.player.y = state.horse.y + 18;
    toast('You hop down. Biscuit waits patiently.');
  } else if (dist(state.player, state.horse) < 110) {
    state.riding = true;
    toast('♞ Riding Biscuit — much faster! F to dismount.');
    sfx.hoof();
  } else {
    const d = Math.round(dist(state.player, state.horse) / 10);
    toast(`♞ Your horse Biscuit is ${d} m away at Clover Farm. The map shows the way.`);
  }
}

function swingSword() {
  if (state.swingCooldown > 0 || state.riding) return;
  state.swing = 0.28;
  state.swingCooldown = 0.42;
  sfx.swing();
  for (const s of state.slimes) {
    if (s.hp > 0 && dist(state.player, s) < 104) {
      s.hp -= 15;
      s.hurt = 0.25;
      const a = Math.atan2(s.y - state.player.y, s.x - state.player.x);
      s.x += Math.cos(a) * 34; s.y += Math.sin(a) * 34;
      burst(s.x, s.y - 18, '#7ee787', 12, 150);
      sfx.hit();
      if (s.hp <= 0) {
        state.coins += 8;
        gainXp(18);
        burst(s.x, s.y - 16, '#ffd166', 24, 190);
        toast('♥ Slime splatted! +8 coins');
        sfx.coin();
        setTimeout(() => { s.hp = s.maxHp; s.x = s.homeX; s.y = s.homeY; }, 45000);
      }
    }
  }
}

// ---- update --------------------------------------------------------------
function update(dt, t) {
  // Day cycle: a full day in about six minutes of play.
  state.dayMinutes = (state.dayMinutes + dt * 4) % (24 * 60);
  const hour = state.dayMinutes / 60;
  state.night = hour < 5.5 || hour > 19.5 ? 1
    : hour < 7.5 ? 1 - (hour - 5.5) / 2
    : hour > 17.5 ? (hour - 17.5) / 2 : 0;

  if (!state.started) {
    // Title-screen backdrop: a slow pan across the village and road.
    state.cam.x = clamp(520 + Math.sin(t * 0.00008) * 420 - state.vw / 2, 0, WORLD.w - state.vw);
    state.cam.y = clamp(1500 + Math.cos(t * 0.00006) * 260 - state.vh / 2, 0, WORLD.h - state.vh);
    return;
  }

  const p = state.player;
  let mx = (keys.has('d') || keys.has('arrowright') ? 1 : 0) - (keys.has('a') || keys.has('arrowleft') ? 1 : 0);
  let my = (keys.has('s') || keys.has('arrowdown') ? 1 : 0) - (keys.has('w') || keys.has('arrowup') ? 1 : 0);
  const len = Math.hypot(mx, my) || 1;
  mx /= len; my /= len;
  const sprinting = (keys.has('shift')) && p.stamina > 2 && (mx || my);
  const speed = state.riding ? 470 : sprinting ? 335 : 218;
  p.moving = !!(mx || my) && !state.dialog && !state.bigMap;
  if (p.moving) {
    if (mx) p.face = mx > 0 ? 1 : -1;
    const nx = clamp(p.x + mx * speed * dt, 70, WORLD.w - 70);
    const ny = clamp(p.y + my * speed * dt, 90, WORLD.h - 60);
    // Deep water blocks the way; the bridge and shore shallows do not.
    if (!inDeepWater(nx, p.y)) p.x = nx;
    if (!inDeepWater(p.x, ny)) p.y = ny;
    if (state.riding) {
      state.horse.x = p.x; state.horse.y = p.y;
      state.horse.face = p.face; state.horse.moving = true;
    }
    state.stepT -= dt * (state.riding ? 2.2 : sprinting ? 1.7 : 1.25);
    if (state.stepT <= 0) {
      state.stepT = 0.34;
      if (state.riding) sfx.hoof(); else sfx.step();
      burst(p.x, p.y + 2, 'rgba(220,205,170,.9)', 2, 36);
    }
    if (state.marker && dist(p, state.marker) < 42) {
      state.marker = null;
      toast('⚑ You reached your marker.');
    }
  } else if (state.riding) state.horse.moving = false;

  p.stamina = clamp(p.stamina + (sprinting ? -26 : 17) * dt, 0, 100);
  p.hp = clamp(p.hp + dt * 0.55, 0, p.maxHp);
  state.swing = Math.max(0, state.swing - dt);
  state.swingCooldown = Math.max(0, state.swingCooldown - dt);

  // NPCs amble around their homes.
  for (const n of state.npcs) {
    n.wanderT -= dt;
    if (n.wanderT <= 0) {
      n.wanderT = 2.5 + Math.random() * 3.5;
      n.tx = n.homeX + (Math.random() - 0.5) * 190;
      n.ty = n.homeY + (Math.random() - 0.5) * 130;
    }
    if (n.tx !== undefined && dist(n, { x: n.tx, y: n.ty }) > 8 && dist(n, p) > 70) {
      const a = Math.atan2(n.ty - n.y, n.tx - n.x);
      n.x += Math.cos(a) * 42 * dt;
      n.y += Math.sin(a) * 42 * dt;
      n.face = Math.cos(a) >= 0 ? 1 : -1;
    }
  }

  // Slimes hop toward the hero when close, and bump for damage.
  for (const s of state.slimes) {
    if (s.hp <= 0) continue;
    s.hurt = Math.max(0, s.hurt - dt);
    const d = dist(s, p);
    s.hopT -= dt;
    if (d < 340 && s.hopT <= 0) {
      s.hopT = 0.85;
      const a = Math.atan2(p.y - s.y, p.x - s.x);
      s.x += Math.cos(a) * 58;
      s.y += Math.sin(a) * 58;
    } else if (d >= 340 && s.hopT <= 0) {
      s.hopT = 1.6;
      s.x += (Math.random() - 0.5) * 70;
      s.y += (Math.random() - 0.5) * 50;
    }
    if (d < 46 && !state.riding) {
      p.hp -= 9 * dt;
      if (Math.random() < dt * 2.2) { sfx.hurt(); burst(p.x, p.y - 34, '#ff8a8a', 7, 110); }
      if (p.hp <= 0) {
        p.hp = p.maxHp * 0.6;
        p.x = 520; p.y = 1830;
        toast('❀ The Vale carries you home to Lantern Village to recover.');
      }
    }
  }

  // Shard pickup.
  for (const s of state.shards) {
    if (!s.taken && dist(p, s) < 62) {
      s.taken = true;
      const got = state.shards.filter((x) => x.taken).length;
      burst(s.x, s.y - 20, '#ffd166', 34, 210);
      sfx.shard();
      gainXp(24);
      toast(`✦ Lantern shard ${got}/12 gathered!`);
      if (state.quest === 0) setQuest(1);
      if (got === 12 && state.quest === 1) {
        setQuest(2);
        toast('✦ All 12 shards! Carry them to the Great Lantern in the south-east.', 5.5);
        sfx.quest();
      } else updateObjective();
    }
  }

  // Particles.
  for (const pt of state.particles) {
    pt.x += pt.vx * dt; pt.y += pt.vy * dt;
    pt.vy += 190 * dt; pt.life -= dt * 1.15;
  }
  state.particles = state.particles.filter((pt) => pt.life > 0);

  // Camera follows, clamped to the world.
  state.cam.x = clamp(p.x - state.vw / state.zoom / 2, 0, Math.max(0, WORLD.w - state.vw / state.zoom));
  state.cam.y = clamp(p.y - state.vh / state.zoom / 2, 0, Math.max(0, WORLD.h - state.vh / state.zoom));

  if (state.toastT > 0) {
    state.toastT -= dt;
    if (state.toastT <= 0) $('toast').style.opacity = '0';
  }
  updateObjectiveTextOnly();
  updateHud();
}

let objectiveTextT = 0;
function updateObjectiveTextOnly() {
  objectiveTextT -= 1;
  if (objectiveTextT <= 0) { objectiveTextT = 45; if (state.quest === 1) updateObjective(); }
}

function updateHud() {
  const p = state.player;
  $('hpFill').style.width = `${(p.hp / p.maxHp) * 100}%`;
  $('stFill').style.width = `${p.stamina}%`;
  $('xpFill').style.width = `${(state.xp / (state.level * 60)) * 100}%`;
  $('lvl').textContent = state.level;
  const hh = String(Math.floor(state.dayMinutes / 60)).padStart(2, '0');
  const mm = String(Math.floor(state.dayMinutes % 60)).padStart(2, '0');
  $('coins').innerHTML =
    `● ${state.coins} &nbsp; ✦ shards ${state.shards.filter((s) => s.taken).length}/12 &nbsp; ` +
    `${state.night > 0.5 ? '☾' : '☀'} ${hh}:${mm}`;
}

// ---- input ---------------------------------------------------------------
window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (!state.started && (k === 'enter' || k === ' ')) { startGame(); return; }
  keys.add(k);
  if (!state.started) return;
  if (k === 'e') interact();
  else if (k === 'f') toggleRide();
  else if (k === ' ') swingSword();
  else if (k === 'm') state.bigMap = !state.bigMap;
  else if (k === 'escape') state.bigMap = false;
});
window.addEventListener('keyup', (e) => keys.delete(e.key.toLowerCase()));

canvas.addEventListener('click', (e) => {
  if (!state.started) return;
  const wx = e.clientX + state.cam.x, wy = e.clientY + state.cam.y;
  if (dist(state.player, { x: wx, y: wy }) < 130) swingSword();
  else {
    state.marker = { x: clamp(wx, 70, WORLD.w - 70), y: clamp(wy, 90, WORLD.h - 60) };
    toast('⚑ Route marked — follow the dashed line.');
  }
});

function startGame() {
  if (state.started) return;
  state.started = true;
  $('title').style.display = 'none';
  initAudio();
  setQuest(state.quest);
  toast('✦ Welcome to Emberfall Vale. Elder Maren waits by the village lantern.', 5);
  sfx.quest();
}
$('startBtn').addEventListener('click', startGame);

// ---- screenshot poses ------------------------------------------------------
// ?shot=cover|map|quest|night poses the real game for the entry screenshots:
// same code, same world, just the hero standing somewhere photogenic.
function applyShotPose() {
  const shot = new URLSearchParams(location.search).get('shot');
  if (!shot) return;
  state.started = true;
  $('title').style.display = 'none';
  const poses = {
    cover: { x: 2580, y: 860, zoom: 0.7, quest: 1, shards: 5, coins: 64, level: 3, minutes: 9.4 * 60, riding: true },
    quest: { x: 560, y: 1760, quest: 0, shards: 0, coins: 12, level: 1, minutes: 8.2 * 60, dialog: true },
    night: { x: 2740, y: 1970, zoom: 0.85, quest: 2, shards: 12, coins: 148, level: 5, minutes: 20.6 * 60, lit: true },
    map: { x: 1700, y: 1250, quest: 1, shards: 7, coins: 88, level: 4, minutes: 15.5 * 60, bigMap: true },
  };
  const pose = poses[shot] || poses.cover;
  state.player.x = pose.x; state.player.y = pose.y;
  state.player.face = 1;
  state.coins = pose.coins; state.level = pose.level;
  state.dayMinutes = pose.minutes;
  state.shards.forEach((s, i) => { s.taken = i < pose.shards; });
  if (pose.riding) {
    state.riding = true;
    state.horse.x = pose.x; state.horse.y = pose.y; state.horse.face = 1;
  }
  if (pose.lit) state.lit = true;
  if (pose.bigMap) state.bigMap = true;
  if (pose.zoom) state.zoom = pose.zoom;
  setQuest(pose.quest);
  if (pose.dialog) openDialog(state.npcs[0]);
  state.cam.x = clamp(pose.x - state.vw / state.zoom / 2, 0, Math.max(0, WORLD.w - state.vw / state.zoom));
  state.cam.y = clamp(pose.y - state.vh / state.zoom / 2, 0, Math.max(0, WORLD.h - state.vh / state.zoom));
  updateHud();
}
applyShotPose();
setQuest(state.quest);
updateHud();

// ---- main loop -------------------------------------------------------------
function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt, now);
  ctx.setTransform(state.zoom, 0, 0, state.zoom,
    state.vw / 2 * (1 - state.zoom), state.vh / 2 * (1 - state.zoom));
  drawWorld(ctx, state, now);
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  drawMinimap(mmCtx, state, now);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
