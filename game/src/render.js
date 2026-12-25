// game/src/render.js
// Emberfall Vale — The Lantern Road
// All Canvas drawing: terrain, road, river, landmarks, buildings, trees,
// NPCs, hero, horse, slimes, shards, day-night cycle, minimap, big map overlay.

import { WORLD_WIDTH, WORLD_HEIGHT, LANDMARKS, BUILDINGS, NPCS, SHARD_SPOTS, ROAD_POINTS, BRIDGE } from './world.js';

export function renderWorld(ctx, canvas, state) {
  const { hero, horse, slimes, shards, time, timeOfDay, camera, mapOpen, quest, scenery, activeDialogue, dialogueNpc } = state;

  ctx.save();
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // timeOfDay: 0 = bright noon, 1 = midnight
  const isNight = timeOfDay > 0.6;

  // Camera transform
  ctx.save();
  ctx.translate(canvas.width / 2 - camera.x, canvas.height / 2 - camera.y);

  // 1. TERRAIN BASE
  drawTerrainBase(ctx, isNight);

  // 2. RIVER & BRIDGE
  drawRiver(ctx);
  drawBridge(ctx);

  // 3. GOLDEN ROAD
  drawRoad(ctx);

  // 4. SCENERY (Grass patches, Flowers, Rocks, Trees)
  drawScenery(ctx, scenery);

  // 5. LANDMARKS & BUILDINGS
  drawLandmarksAndBuildings(ctx);

  // 6. SHARD SPOTS
  drawShards(ctx, shards, time);

  // 7. SLIMES
  drawSlimes(ctx, slimes, time);

  // 8. NPCs
  drawNPCs(ctx, NPCS, time);

  // 9. HORSE & HERO
  if (hero.riding) {
    drawHeroAndHorse(ctx, horse, hero, time);
  } else {
    drawHorse(ctx, horse, time);
    drawHero(ctx, hero, time);
  }

  // 10. PARTICLES / FIREFLIES AT NIGHT
  if (isNight || timeOfDay > 0.4) {
    drawFireflies(ctx, time, camera);
  }

  ctx.restore(); // restore camera transform

  // 11. DAY-NIGHT COLOR TINT OVERLAY (cap darkness overlay alpha at 0.45 for night)
  applyLightingTint(ctx, canvas, timeOfDay);

  // 12. HUD (Health, Stamina, Shards, Quests, Minimap)
  drawHUD(ctx, canvas, state, timeOfDay);

  // 13. DIALOGUE BOX
  if (activeDialogue && dialogueNpc) {
    drawDialogueBox(ctx, canvas, dialogueNpc, activeDialogue);
  }

  // 14. BIG MAP OVERLAY
  if (mapOpen) {
    drawBigMap(ctx, canvas, state);
  }

  ctx.restore();
}

function drawTerrainBase(ctx, isNight) {
  // Rich grassy valley background (bright green meadow in daytime)
  ctx.fillStyle = isNight ? '#162b1b' : '#55af4e';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Add subtle patches of varied grass tone
  ctx.fillStyle = isNight ? '#1a3320' : '#62c25a';
  for (let i = 0; i < 40; i++) {
    const px = (i * 97) % WORLD_WIDTH;
    const py = (i * 131) % WORLD_HEIGHT;
    ctx.beginPath();
    ctx.arc(px, py, 180, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawRiver(ctx) {
  ctx.strokeStyle = '#2b7dbd';
  ctx.lineWidth = 70;
  ctx.lineCap = 'round';
  ctx.beginPath();
  // Winding river across the vale
  ctx.moveTo(1200, 0);
  ctx.bezierCurveTo(1000, 800, 1800, 1200, 2200, 2500);
  ctx.stroke();

  // Sparkling river water center
  ctx.strokeStyle = '#5bc0eb';
  ctx.lineWidth = 35;
  ctx.beginPath();
  ctx.moveTo(1200, 0);
  ctx.bezierCurveTo(1000, 800, 1800, 1200, 2200, 2500);
  ctx.stroke();
}

function drawBridge(ctx) {
  ctx.fillStyle = '#6e5034';
  ctx.fillRect(BRIDGE.x - BRIDGE.w / 2, BRIDGE.y - BRIDGE.h / 2, BRIDGE.w, BRIDGE.h);

  // Stone details on bridge
  ctx.strokeStyle = '#4a3520';
  ctx.lineWidth = 4;
  ctx.strokeRect(BRIDGE.x - BRIDGE.w / 2, BRIDGE.y - BRIDGE.h / 2, BRIDGE.w, BRIDGE.h);
}

function drawRoad(ctx) {
  ctx.strokeStyle = '#e6c687'; // golden road
  ctx.lineWidth = 32;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(ROAD_POINTS[0].x, ROAD_POINTS[0].y);
  for (let i = 1; i < ROAD_POINTS.length; i++) {
    ctx.lineTo(ROAD_POINTS[i].x, ROAD_POINTS[i].y);
  }
  ctx.stroke();

  // Road inner golden glow
  ctx.strokeStyle = '#ffebb3';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.moveTo(ROAD_POINTS[0].x, ROAD_POINTS[0].y);
  for (let i = 1; i < ROAD_POINTS.length; i++) {
    ctx.lineTo(ROAD_POINTS[i].x, ROAD_POINTS[i].y);
  }
  ctx.stroke();
}

function drawScenery(ctx, scenery) {
  // Flowers
  for (const f of scenery.flowers) {
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Rocks
  for (const r of scenery.rocks) {
    ctx.fillStyle = '#7a7a7a';
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#9c9c9c';
    ctx.beginPath();
    ctx.arc(r.x - r.size * 0.3, r.y - r.size * 0.3, r.size * 0.4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Trees
  for (const t of scenery.trees) {
    // Drop shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(t.x, t.y + t.size * 0.4, t.size * 0.6, t.size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();

    // Trunk
    ctx.fillStyle = '#5c4033';
    ctx.fillRect(t.x - t.size * 0.15, t.y - t.size * 0.2, t.size * 0.3, t.size * 0.6);

    // Foliage
    if (t.type === 'pine') {
      ctx.fillStyle = '#1e4d2b';
      ctx.beginPath();
      ctx.moveTo(t.x, t.y - t.size * 1.4);
      ctx.lineTo(t.x - t.size * 0.6, t.y - t.size * 0.3);
      ctx.lineTo(t.x + t.size * 0.6, t.y - t.size * 0.3);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#26613c';
      ctx.beginPath();
      ctx.moveTo(t.x, t.y - t.size * 1.0);
      ctx.lineTo(t.x - t.size * 0.7, t.y + t.size * 0.2);
      ctx.lineTo(t.x + t.size * 0.7, t.y + t.size * 0.2);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = '#228b22';
      ctx.beginPath();
      ctx.arc(t.x, t.y - t.size * 0.5, t.size * 0.7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2ecc71';
      ctx.beginPath();
      ctx.arc(t.x - t.size * 0.2, t.y - t.size * 0.7, t.size * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawLandmarksAndBuildings(ctx) {
  // Draw buildings
  for (const b of BUILDINGS) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(b.x - b.w / 2 - 5, b.y - b.h / 2 - 5, b.w + 10, b.h + 10);

    ctx.fillStyle = b.color;
    ctx.fillRect(b.x - b.w / 2, b.y - b.h / 2, b.w, b.h);

    // Roof / details
    if (b.type === 'house' || b.type === 'inn' || b.type === 'barn') {
      ctx.fillStyle = '#5c2c16';
      ctx.beginPath();
      ctx.moveTo(b.x - b.w / 2 - 10, b.y - b.h / 2);
      ctx.lineTo(b.x, b.y - b.h / 2 - 35);
      ctx.lineTo(b.x + b.w / 2 + 10, b.y - b.h / 2);
      ctx.closePath();
      ctx.fill();
    } else if (b.type === 'castle_keep') {
      ctx.fillStyle = '#556b2f';
      ctx.fillRect(b.x - b.w / 2 - 10, b.y - b.h / 2 - 30, b.w + 20, 30);
    } else if (b.type === 'shrine_structure') {
      // Great Lantern Shrine glowing top with warm glow
      ctx.fillStyle = '#ffd700';
      ctx.beginPath();
      ctx.arc(b.x, b.y - b.h / 2 - 20, 25, 0, Math.PI * 2);
      ctx.fill();

      // Warm glow halo for shrine at night
      ctx.fillStyle = 'rgba(255, 200, 50, 0.5)';
      ctx.beginPath();
      ctx.arc(b.x, b.y - b.h / 2 - 20, 60, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw landmark name labels on the world map
  for (const l of LANDMARKS) {
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(l.x - 70, l.y + 35, 140, 24);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 12px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(l.name, l.x, l.y + 51);
  }
}

function drawShards(ctx, shards, time) {
  for (const s of shards) {
    if (s.found) continue;
    const floatOffset = Math.sin(time * 4 + s.id) * 6;
    const x = s.x;
    const y = s.y + floatOffset;

    // Outer aura
    ctx.fillStyle = 'rgba(255, 215, 0, 0.4)';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    // Shard diamond crystal
    ctx.fillStyle = '#ffdf00';
    ctx.beginPath();
    ctx.moveTo(x, y - 16);
    ctx.lineTo(x + 12, y);
    ctx.lineTo(x, y + 16);
    ctx.lineTo(x - 12, y);
    ctx.closePath();
    ctx.fill();

    // Sparkle
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(x - 3, y - 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawSlimes(ctx, slimes, time) {
  for (const s of slimes) {
    if (s.hp <= 0) continue;
    const squish = Math.sin(time * 8 + s.x) * 4;

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y + 12, 16, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    // Slime body
    ctx.fillStyle = s.color || '#9370db';
    ctx.beginPath();
    ctx.ellipse(s.x, s.y, 18 - squish * 0.5, 14 + squish, 0, 0, Math.PI * 2);
    ctx.fill();

    // Eyes
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(s.x - 5, s.y - 3, 3, 0, Math.PI * 2);
    ctx.arc(s.x + 5, s.y - 3, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(s.x - 5, s.y - 3, 1, 0, Math.PI * 2);
    ctx.arc(s.x + 5, s.y - 3, 1, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawNPCs(ctx, npcs, time) {
  for (const npc of npcs) {
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(npc.x, npc.y + 16, 14, 7, 0, 0, Math.PI * 2);
    ctx.fill();

    // Body
    ctx.fillStyle = npc.color;
    ctx.beginPath();
    ctx.arc(npc.x, npc.y, 15, 0, Math.PI * 2);
    ctx.fill();

    // Head / hat
    ctx.fillStyle = '#ffdead';
    ctx.beginPath();
    ctx.arc(npc.x, npc.y - 10, 9, 0, Math.PI * 2);
    ctx.fill();

    // Name tag & interaction hint
    ctx.fillStyle = 'rgba(0,0,0,0.75)';
    ctx.fillRect(npc.x - 55, npc.y - 38, 110, 20);
    ctx.fillStyle = '#ffdf00';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(npc.name, npc.x, npc.y - 24);
  }
}

function drawHorse(ctx, horse, time) {
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.ellipse(horse.x, horse.y + 16, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();

  // Horse body
  ctx.fillStyle = '#8b5a2b';
  ctx.beginPath();
  ctx.ellipse(horse.x, horse.y, 24, 14, 0, 0, Math.PI * 2);
  ctx.fill();

  // Head & neck
  ctx.fillStyle = '#8b5a2b';
  ctx.fillRect(horse.x + 10, horse.y - 18, 12, 16);

  // Mane / tail
  ctx.fillStyle = '#3a2208';
  ctx.fillRect(horse.x - 22, horse.y - 10, 6, 18);
}

function drawHero(ctx, hero, time) {
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.4)';
  ctx.beginPath();
  ctx.ellipse(hero.x, hero.y + 14, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Cape / cloak
  ctx.fillStyle = '#8b0000';
  ctx.beginPath();
  ctx.arc(hero.x, hero.y, 12, 0, Math.PI * 2);
  ctx.fill();

  // Body / tunic
  ctx.fillStyle = '#2e6930';
  ctx.beginPath();
  ctx.arc(hero.x, hero.y, 10, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = '#ffdbac';
  ctx.beginPath();
  ctx.arc(hero.x, hero.y - 10, 7, 0, Math.PI * 2);
  ctx.fill();

  // Warm lantern glow around hero at night
  ctx.fillStyle = 'rgba(255, 200, 80, 0.35)';
  ctx.beginPath();
  ctx.arc(hero.x, hero.y, 45, 0, Math.PI * 2);
  ctx.fill();

  // Sword swinging animation
  if (hero.swingTimer > 0) {
    ctx.strokeStyle = '#e0e0e0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(hero.x, hero.y, 25, hero.facing - 1, hero.facing + 1);
    ctx.stroke();
  }
}

function drawHeroAndHorse(ctx, horse, hero, time) {
  // Draw horse first, then rider on top
  drawHorse(ctx, horse, time);
  // Rider (hero positioned slightly higher on horse)
  const rx = horse.x;
  const ry = horse.y - 8;

  ctx.fillStyle = '#8b0000'; // cloak
  ctx.beginPath();
  ctx.arc(rx, ry, 12, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#2e6930';
  ctx.beginPath();
  ctx.arc(rx, ry, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffdbac';
  ctx.beginPath();
  ctx.arc(rx, ry - 10, 6, 0, Math.PI * 2);
  ctx.fill();

  // Warm lantern glow around hero on horse at night
  ctx.fillStyle = 'rgba(255, 200, 80, 0.35)';
  ctx.beginPath();
  ctx.arc(rx, ry, 50, 0, Math.PI * 2);
  ctx.fill();
}

function drawFireflies(ctx, time, camera) {
  ctx.fillStyle = 'rgba(255, 255, 150, 0.7)';
  for (let i = 0; i < 40; i++) {
    const fx = (Math.sin(time + i * 45.3) * 1500 + camera.x + i * 80) % WORLD_WIDTH;
    const fy = (Math.cos(time * 0.8 + i * 23.1) * 1000 + camera.y + i * 60) % WORLD_HEIGHT;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

function applyLightingTint(ctx, canvas, timeOfDay) {
  // timeOfDay ranges 0 (noon) to 1 (midnight)
  // cap the darkness overlay alpha at 0.45 so night is clearly visible with warm glow
  if (timeOfDay > 0.3) {
    const nightFactor = Math.min(1.0, (timeOfDay - 0.3) / 0.6);
    const alpha = nightFactor * 0.45;
    ctx.fillStyle = `rgba(10, 20, 50, ${alpha})`;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
}

function drawHUD(ctx, canvas, state, timeOfDay) {
  const { hero, shards, quest, win } = state;

  ctx.save();
  ctx.resetTransform();

  // Top-left: Health & Stamina Bars
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(20, 20, 240, 90);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.strokeRect(20, 20, 240, 90);

  // Health
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('HP:', 30, 42);
  ctx.fillStyle = '#444';
  ctx.fillRect(60, 30, 180, 14);
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(60, 30, (hero.hp / hero.maxHp) * 180, 14);

  // Stamina
  ctx.fillStyle = '#fff';
  ctx.fillText('STM:', 30, 68);
  ctx.fillStyle = '#444';
  ctx.fillRect(60, 56, 180, 14);
  ctx.fillStyle = '#3498db';
  ctx.fillRect(60, 56, (hero.stamina / hero.maxStamina) * 180, 14);

  // Shards count & Coins
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 14px sans-serif';
  ctx.fillText(`Lantern Shards: ${shards.filter(s => s.found).length} / 12`, 30, 96);

  // Top-right: Quest tracker
  ctx.fillStyle = 'rgba(0,0,0,0.6)';
  ctx.fillRect(canvas.width - 310, 20, 290, 80);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.strokeRect(canvas.width - 310, 20, 290, 80);

  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('ACTIVE QUEST:', canvas.width - 295, 42);
  ctx.fillStyle = '#fff';
  ctx.font = '12px sans-serif';
  ctx.fillText(quest.title, canvas.width - 295, 62);
  ctx.fillStyle = '#aaa';
  ctx.fillText(quest.objective, canvas.width - 295, 84);

  // Bottom-left: Minimap
  const mmSize = 130;
  const mmX = 30;
  const mmY = canvas.height - mmSize - 30;
  ctx.fillStyle = 'rgba(10, 30, 10, 0.85)';
  ctx.fillRect(mmX, mmY, mmSize, mmSize);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 2;
  ctx.strokeRect(mmX, mmY, mmSize, mmSize);

  // Draw minimap blips (hero, horse, landmarks)
  const scale = mmSize / WORLD_WIDTH;
  for (const l of LANDMARKS) {
    ctx.fillStyle = '#ffd700';
    ctx.fillRect(mmX + l.x * scale - 2, mmY + l.y * scale - 2, 4, 4);
  }
  // Hero blip
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(mmX + hero.x * scale, mmY + hero.y * scale, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = '10px sans-serif';
  ctx.fillText('VALE MINIMAP (M: Big Map)', mmX + 5, mmY - 6);

  // Controls tip bottom-center
  ctx.fillStyle = 'rgba(0,0,0,0.7)';
  ctx.fillRect(canvas.width / 2 - 230, canvas.height - 45, 460, 32);
  ctx.fillStyle = '#fff';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WASD: Move | Shift: Sprint | F: Mount Horse | Space: Attack | E: Talk | M: Map', canvas.width / 2, canvas.height - 25);

  // WIN SCREEN OVERLAY
  if (win) {
    ctx.fillStyle = 'rgba(0,0,0,0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = '#ffd700';
    ctx.font = 'bold 38px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('THE GREAT LANTERN IS LIT!', canvas.width / 2, canvas.height / 2 - 40);
    ctx.fillStyle = '#fff';
    ctx.font = '18px sans-serif';
    ctx.fillText('Emberfall Vale is saved from eternal dusk. Peace returns to the Lantern Road.', canvas.width / 2, canvas.height / 2 + 10);
    ctx.font = '14px sans-serif';
    ctx.fillStyle = '#aaa';
    ctx.fillText('Press R to play again', canvas.width / 2, canvas.height / 2 + 60);
  }

  ctx.restore();
}

function drawDialogueBox(ctx, canvas, npc, dialogueIndex) {
  ctx.save();
  ctx.resetTransform();

  const boxW = 600;
  const boxH = 140;
  const boxX = (canvas.width - boxW) / 2;
  const boxY = canvas.height - boxH - 60;

  ctx.fillStyle = 'rgba(20, 20, 30, 0.92)';
  ctx.fillRect(boxX, boxY, boxW, boxH);
  ctx.strokeStyle = '#ffd700';
  ctx.lineWidth = 3;
  ctx.strokeRect(boxX, boxY, boxW, boxH);

  // NPC Name
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 16px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(npc.name, boxX + 25, boxY + 32);

  // Dialogue text
  ctx.fillStyle = '#fff';
  ctx.font = '14px sans-serif';
  const line = npc.dialogue[dialogueIndex] || npc.dialogue[0];
  ctx.fillText(line, boxX + 25, boxY + 70);

  // Prompt to continue / close
  ctx.fillStyle = '#aaa';
  ctx.font = 'italic 12px sans-serif';
  ctx.fillText('Press E or SPACE to continue...', boxX + 25, boxY + 115);

  ctx.restore();
}

function drawBigMap(ctx, canvas, state) {
  ctx.save();
  ctx.resetTransform();

  const { hero, shards, customRoute } = state;

  // Dark overlay
  ctx.fillStyle = 'rgba(10, 10, 15, 0.92)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const mapW = Math.min(canvas.width - 100, 900);
  const mapH = Math.min(canvas.height - 100, 650);
  const mapX = (canvas.width - mapW) / 2;
  const mapY = (canvas.height - mapH) / 2;

  // Map background
  ctx.fillStyle = '#2d5a27';
  ctx.fillRect(mapX, mapY, mapW, mapH);
  ctx.strokeStyle = '#d4af37';
  ctx.lineWidth = 4;
  ctx.strokeRect(mapX, mapY, mapW, mapH);

  // Title
  ctx.fillStyle = '#ffd700';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('EMBERFALL VALE — THE LANTERN ROAD (WORLD MAP)', canvas.width / 2, mapY - 15);

  const scaleX = mapW / WORLD_WIDTH;
  const scaleY = mapH / WORLD_HEIGHT;

  // Draw River on map
  ctx.strokeStyle = '#2b7dbd';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(mapX + 1200 * scaleX, mapY);
  ctx.bezierCurveTo(mapX + 1000 * scaleX, mapY + 800 * scaleY, mapX + 1800 * scaleX, mapY + 1200 * scaleY, mapX + 2200 * scaleX, mapY + mapH);
  ctx.stroke();

  // Draw Road on map
  ctx.strokeStyle = '#e6c687';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(mapX + ROAD_POINTS[0].x * scaleX, mapY + ROAD_POINTS[0].y * scaleY);
  for (let i = 1; i < ROAD_POINTS.length; i++) {
    ctx.lineTo(mapX + ROAD_POINTS[i].x * scaleX, mapY + ROAD_POINTS[i].y * scaleY);
  }
  ctx.stroke();

  // Draw Landmarks on map
  for (const l of LANDMARKS) {
    ctx.fillStyle = '#ffd700';
    ctx.beginPath();
    ctx.arc(mapX + l.x * scaleX, mapY + l.y * scaleY, 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.font = '11px sans-serif';
    ctx.fillText(l.name, mapX + l.x * scaleX, mapY + l.y * scaleY - 10);
  }

  // Draw Shards on map
  for (const s of shards) {
    if (s.found) continue;
    ctx.fillStyle = '#ff0';
    ctx.beginPath();
    ctx.arc(mapX + s.x * scaleX, mapY + s.y * scaleY, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw custom route line if clicked
  if (customRoute && customRoute.length > 0) {
    ctx.strokeStyle = '#00ffff';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(mapX + hero.x * scaleX, mapY + hero.y * scaleY);
    for (const pt of customRoute) {
      ctx.lineTo(mapX + pt.x * scaleX, mapY + pt.y * scaleY);
    }
    ctx.stroke();
  }

  // Hero position on map
  ctx.fillStyle = '#e74c3c';
  ctx.beginPath();
  ctx.arc(mapX + hero.x * scaleX, mapY + hero.y * scaleY, 8, 0, Math.PI * 2);
  ctx.fill();

  // Close prompt
  ctx.fillStyle = '#aaa';
  ctx.font = '14px sans-serif';
  ctx.fillText('Press M or ESC to close map (Click map to mark route)', canvas.width / 2, mapY + mapH + 30);

  ctx.restore();
}
