import { ART_KEY } from './art.js';
// game/src/main.js
// Emberfall Vale — The Lantern Road
// Game logic: WASD/arrows movement, camera follow, sprint, horse riding (F),
// sword combat vs slimes, quests, NPC dialogue (E), day-night cycle, minimap & big map (M),
// screenshot query support (?shot=cover, ?shot=quest, ?shot=map, ?shot=night).

import { WORLD_WIDTH, WORLD_HEIGHT, LANDMARKS, NPCS, SHARD_SPOTS, SLIME_NESTS, generateScenery } from './world.js';
import { renderWorld } from './render.js';
import { playSound, startMusic } from './audio.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');

  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();

  const urlParams = new URLSearchParams(window.location.search);
  const shotMode = urlParams.get('shot');

  if (shotMode) {
    const titleOverlay = document.getElementById('titleOverlay');
    if (titleOverlay) titleOverlay.style.display = 'none';
  }

  // Game State
  const state = {
    time: 0,
    timeOfDay: 0, // 0 = bright noon, 1 = midnight
    camera: { x: 800, y: 1200 },
    hero: {
      x: 800,
      y: 1250,
      speed: 3.5,
      hp: 100,
      maxHp: 100,
      stamina: 100,
      maxStamina: 100,
      riding: false,
      swingTimer: 0,
      facing: 0
    },
    horse: {
      x: 850,
      y: 1250,
      speed: 6.5
    },
    slimes: [],
    shards: SHARD_SPOTS.map(s => ({ ...s })),
    scenery: generateScenery(),
    quest: {
      title: "Chapter 1: The Elder's Request",
      objective: "Talk to Elder Thomas in Oakhaven Village."
    },
    activeDialogue: null,
    dialogueNpc: null,
    mapOpen: false,
    customRoute: [],
    win: false,
    started: shotMode ? true : false,
    shotMode: shotMode || null
  };

  // Initialize slimes from nests
  for (const nest of SLIME_NESTS) {
    for (let i = 0; i < nest.count; i++) {
      state.slimes.push({
        x: nest.x + (Math.random() - 0.5) * 80,
        y: nest.y + (Math.random() - 0.5) * 80,
        hp: 30,
        maxHp: 30,
        speed: 1.2
      });
    }
  }

  // Handle Shot Modes for Screenshots
  if (shotMode === 'cover') {
    state.hero.x = 1000;
    state.hero.y = 1080;
    state.horse.x = 1000;
    state.horse.y = 1080;
    state.hero.riding = true;
    state.camera.x = 1025;
    state.camera.y = 1075;
    state.shards.forEach((s, idx) => { if (idx < 5) s.found = true; });
    state.timeOfDay = 0;
    state.time = 100.0;
    state.started = true;
  } else if (shotMode === 'quest') {
    state.hero.x = 830;
    state.hero.y = 1230; // In village near Elder Thomas
    state.camera.x = 830;
    state.camera.y = 1200;
    state.timeOfDay = 0;
    state.time = 100.0;
    state.activeDialogue = 0;
    state.dialogueNpc = NPCS[0];
    state.started = true;
  } else if (shotMode === 'map') {
    state.hero.x = 1600;
    state.hero.y = 1600;
    state.camera.x = 1600;
    state.camera.y = 1600;
    state.timeOfDay = 0;
    state.time = 100.0;
    state.mapOpen = true;
    state.started = true;
  } else if (shotMode === 'night') {
    state.hero.x = 3100;
    state.hero.y = 1200; // Great lantern shrine at night
    state.camera.x = 3100;
    state.camera.y = 1200;
    state.timeOfDay = 0.92; // Night time setting (0.92 for warm cozy glow)
    state.time = 100.0;
    state.started = true;
    // Collect some shards for atmosphere
    state.shards.forEach((s, idx) => { if (idx < 10) s.found = true; });
  }

  // Input tracking
  const keys = {};
  window.addEventListener('keydown', e => {
    keys[e.code] = true;

    if (!state.started && (e.code === 'Space' || e.code === 'Enter')) {
      state.started = true;
      const titleOverlay = document.getElementById('titleOverlay');
      if (titleOverlay) titleOverlay.style.display = 'none';
      startMusic();
    }

    if (e.code === 'KeyM') {
      state.mapOpen = !state.mapOpen;
    }

    if (e.code === 'KeyF') {
      // Mount / dismount horse
      const dist = Math.hypot(state.hero.x - state.horse.x, state.hero.y - state.horse.y);
      if (!state.hero.riding && dist < 70) {
        state.hero.riding = true;
        playSound('neigh');
      } else if (state.hero.riding) {
        state.hero.riding = false;
        state.horse.x = state.hero.x + 20;
        state.horse.y = state.hero.y;
      }
    }

    if (e.code === 'Space' || e.code === 'KeyX') {
      if (state.activeDialogue !== null) {
        // Advance dialogue
        state.activeDialogue++;
        if (state.activeDialogue >= state.dialogueNpc.dialogue.length) {
          state.activeDialogue = null;
          state.dialogueNpc = null;
          playSound('quest');
        }
      } else if (!state.hero.riding) {
        // Sword swing
        state.hero.swingTimer = 0.2;
        playSound('swing');

        // Check hits on slimes
        state.slimes.forEach(slime => {
          if (slime.hp > 0 && Math.hypot(state.hero.x - slime.x, state.hero.y - slime.y) < 45) {
            slime.hp -= 30;
            playSound('hit');
          }
        });
      }
    }

    if (e.code === 'KeyE') {
      // Check NPC interaction
      NPCS.forEach(npc => {
        if (Math.hypot(state.hero.x - npc.x, state.hero.y - npc.y) < 60) {
          state.dialogueNpc = npc;
          state.activeDialogue = 0;
          playSound('quest');

          // Progress quest chapter if talking to elder
          if (npc.id === 'elder') {
            state.quest.title = "Chapter 2: The 12 Lantern Shards";
            state.quest.objective = "Collect 12 Lantern Shards scattered across the vale.";
          }
        }
      });
    }

    if (e.code === 'KeyR' && state.win) {
      window.location.reload();
    }
  });

  window.addEventListener('keyup', e => {
    keys[e.code] = false;
  });

  // Click on big map to set custom route
  canvas.addEventListener('click', e => {
    if (state.mapOpen) {
      const mapW = Math.min(canvas.width - 100, 900);
      const mapH = Math.min(canvas.height - 100, 650);
      const mapX = (canvas.width - mapW) / 2;
      const mapY = (canvas.height - mapH) / 2;

      const clickX = e.clientX;
      const clickY = e.clientY;

      if (clickX >= mapX && clickX <= mapX + mapW && clickY >= mapY && clickY <= mapY + mapH) {
        const worldX = ((clickX - mapX) / mapW) * WORLD_WIDTH;
        const worldY = ((clickY - mapY) / mapH) * WORLD_HEIGHT;
        state.customRoute.push({ x: worldX, y: worldY });
      }
    }
  });

  // Main Game Loop
  let lastTime = performance.now();
  function gameLoop(now) {
    const dt = (now - lastTime) / 1000;
    lastTime = now;

    if (state.started && !state.win) {
      updateGame(dt, state, keys);
    }

    renderWorld(ctx, canvas, state);
    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
});

function updateGame(dt, state, keys) {
  if (!state.shotMode) {
    state.time += dt;
    // Slowly cycle timeOfDay during normal play (e.g. full day/night cycle every 300 seconds)
    state.timeOfDay = (Math.sin(state.time * 0.02) + 1) / 2;
  }

  if (state.activeDialogue !== null || state.mapOpen) {
    return; // pause movement during dialogue or big map
  }

  const hero = state.hero;
  const horse = state.horse;

  // Movement inputs
  let dx = 0;
  let dy = 0;
  if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
  if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
  if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

  if (dx !== 0 && dy !== 0) {
    dx *= 0.7071;
    dy *= 0.7071;
  }

  const isSprinting = keys['ShiftLeft'] || keys['ShiftRight'];
  let currentSpeed = hero.speed;

  if (hero.riding) {
    currentSpeed = horse.speed;
    if (dx !== 0 || dy !== 0) {
      horse.x += dx * currentSpeed;
      horse.y += dy * currentSpeed;
      hero.x = horse.x;
      hero.y = horse.y;
    }
  } else {
    if (isSprinting && hero.stamina > 0 && (dx !== 0 || dy !== 0)) {
      currentSpeed *= 1.6;
      hero.stamina = Math.max(0, hero.stamina - dt * 25);
    } else {
      hero.stamina = Math.min(hero.maxStamina, hero.stamina + dt * 15);
    }

    if (dx !== 0 || dy !== 0) {
      hero.x += dx * currentSpeed;
      hero.y += dy * currentSpeed;
      hero.facing = Math.atan2(dy, dx);
    }
  }

  // Clamp within world bounds
  hero.x = Math.max(50, Math.min(WORLD_WIDTH - 50, hero.x));
  hero.y = Math.max(50, Math.min(WORLD_HEIGHT - 50, hero.y));
  if (hero.riding) {
    horse.x = hero.x;
    horse.y = hero.y;
  }

  // Camera smooth follow
  state.camera.x += (hero.x - state.camera.x) * 0.1;
  state.camera.y += (hero.y - state.camera.y) * 0.1;

  // Swing timer reduction
  if (hero.swingTimer > 0) {
    hero.swingTimer -= dt;
  }

  // Check Shard pickups
  state.shards.forEach(s => {
    if (!s.found && Math.hypot(hero.x - s.x, hero.y - s.y) < 30) {
      s.found = true;
      playSound('pickup');
      const foundCount = state.shards.filter(sh => sh.found).length;
      if (foundCount >= 12) {
        state.quest.title = "Chapter 3: Rekindle the Great Lantern";
        state.quest.objective = "Go to the Great Lantern Shrine in the East and light the beacon!";
      }
    }
  });

  // Check Great Lantern Shrine win condition
  const shrine = LANDMARKS.find(l => l.id === 'shrine');
  const foundCount = state.shards.filter(sh => sh.found).length;
  if (foundCount >= 12 && shrine && Math.hypot(hero.x - shrine.x, hero.y - shrine.y) < 60) {
    state.win = true;
    playSound('quest');
  }

  // Slime AI movement & attack
  state.slimes.forEach(slime => {
    if (slime.hp <= 0) return;
    const distToHero = Math.hypot(hero.x - slime.x, hero.y - slime.y);
    if (distToHero < 250) {
      const angle = Math.atan2(hero.y - slime.y, hero.x - slime.x);
      slime.x += Math.cos(angle) * slime.speed;
      slime.y += Math.sin(angle) * slime.speed;

      if (distToHero < 25 && Math.random() < 0.05) {
        hero.hp = Math.max(0, hero.hp - 10);
        playSound('hit');
      }
    }
  });
}
