// render.js — draws the Vale: terrain, river and lake, the golden road,
// landmarks, people, slimes, the hero and horse, day-night light, minimap
// and the big map. Pure canvas, no images, so every screenshot is the game.

import { WORLD, LANDMARKS, ROAD, RIVER, BRIDGE, LAKE, BUILDINGS } from './world.js';

const TAU = Math.PI * 2;

function circle(ctx, x, y, r, fill) {
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fillStyle = fill; ctx.fill();
}
function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill();
}
function roundRect(ctx, x, y, w, h, r, fill) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
}
function shadow(ctx, x, y, rx, ry = rx * 0.32) {
  ellipse(ctx, x, y, rx, ry, 'rgba(20,40,25,.28)');
}

// ---- terrain -------------------------------------------------------------
function drawTerrain(ctx, cam, vw, vh, t) {
  // Meadow base with soft biome washes: forest north, wheat west, shore east.
  const g = ctx.createLinearGradient(0, -cam.y, 0, WORLD.h - cam.y);
  g.addColorStop(0, '#7fae5a'); g.addColorStop(0.45, '#8fbf63');
  g.addColorStop(0.75, '#a8c96a'); g.addColorStop(1, '#93bd5e');
  ctx.fillStyle = g; ctx.fillRect(-vw * 0.4, -vh * 0.4, vw * 1.8, vh * 1.8);
  const wash = (x, y, r, color) => {
    const rg = ctx.createRadialGradient(x - cam.x, y - cam.y, 0, x - cam.x, y - cam.y, r);
    rg.addColorStop(0, color); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.fillRect(x - cam.x - r, y - cam.y - r, r * 2, r * 2);
  };
  wash(1520, 760, 720, 'rgba(46,94,52,.55)');   // Whisperwood floor
  wash(800, 1100, 520, 'rgba(232,196,96,.5)');  // wheat fields
  wash(2850, 520, 560, 'rgba(150,150,160,.45)');// castle rock
  wash(520, 1750, 520, 'rgba(240,214,150,.4)'); // village green
  wash(420, 480, 480, 'rgba(120,170,190,.45)'); // falls mist
  // Mown checker patches around the village and farm.
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++)
    if ((i + j) % 2 === 0) ctx.fillRect(240 + i * 90 - cam.x, 1500 + j * 90 - cam.y, 90, 90);
  // World edge: a ring of far mountains so the Vale feels enclosed, not cut.
  ctx.fillStyle = '#5d7a8c';
  for (let x = -80; x < WORLD.w + 80; x += 130) {
    mountain(ctx, x - cam.x, 26 - cam.y, 120, 130);
    mountain(ctx, x - cam.x, WORLD.h - 10 - cam.y, 120, 130);
  }
  for (let y = 0; y < WORLD.h; y += 130) {
    mountain(ctx, 10 - cam.x, y - cam.y, 110, 120);
    mountain(ctx, WORLD.w - 10 - cam.x, y - cam.y, 110, 120);
  }
  drawWater(ctx, cam, t);
  drawRoad(ctx, cam, t);
}

function mountain(ctx, x, y, w, h) {
  ctx.beginPath();
  ctx.moveTo(x - w / 2, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w / 2, y); ctx.closePath();
  ctx.fillStyle = '#647f92'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x - w * 0.16, y - h * 0.72); ctx.lineTo(x, y - h); ctx.lineTo(x + w * 0.16, y - h * 0.72);
  ctx.lineTo(x + w * 0.05, y - h * 0.62); ctx.lineTo(x, y - h * 0.7); ctx.lineTo(x - w * 0.06, y - h * 0.6);
  ctx.closePath(); ctx.fillStyle = '#eef4f8'; ctx.fill();
}

function drawWater(ctx, cam, t) {
  // Mirror Lake with a sandy shore and moving sparkle.
  ellipse(ctx, LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx + 26, LAKE.ry + 22, '#e6d29a');
  const lg = ctx.createRadialGradient(LAKE.x - cam.x, LAKE.y - cam.y, 40, LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx);
  lg.addColorStop(0, '#57b6d9'); lg.addColorStop(1, '#2e7fb8');
  ellipse(ctx, LAKE.x - cam.x, LAKE.y - cam.y, LAKE.rx, LAKE.ry, lg);
  ctx.strokeStyle = 'rgba(255,255,255,.5)'; ctx.lineWidth = 2;
  for (let i = 0; i < 14; i++) {
    const a = i * 2.399 + t * 0.0004;
    const r = 0.25 + (i % 5) * 0.16;
    const x = LAKE.x + Math.cos(a) * LAKE.rx * r - cam.x;
    const y = LAKE.y + Math.sin(a) * LAKE.ry * r - cam.y;
    ctx.beginPath(); ctx.moveTo(x - 16, y); ctx.quadraticCurveTo(x, y - 5, x + 16, y); ctx.stroke();
  }
  // The river, a smooth ribbon with banks.
  const ribbon = (width, style) => {
    ctx.beginPath();
    RIVER.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y));
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.stroke();
  };
  ribbon(96, '#e6d29a'); ribbon(78, '#3f96c4'); ribbon(52, '#57b6d9');
  ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 3; ctx.setLineDash([26, 34]);
  ctx.lineDashOffset = -t * 0.03;
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y));
  ctx.stroke(); ctx.setLineDash([]);
  // Silver Falls: a cliff, falling water and a plunge pool.
  const fx = 420 - cam.x, fy = 430 - cam.y;
  roundRect(ctx, fx - 130, fy - 190, 260, 210, 26, '#7d8b96');
  roundRect(ctx, fx - 130, fy - 190, 260, 46, 22, '#93a5b1');
  const wg = ctx.createLinearGradient(0, fy - 170, 0, fy + 30);
  wg.addColorStop(0, 'rgba(220,245,255,.95)'); wg.addColorStop(1, 'rgba(120,200,240,.75)');
  roundRect(ctx, fx - 42, fy - 172, 84, 205, 30, wg);
  ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = 3;
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(fx + i * 16, fy - 160 + ((t * 0.25 + i * 37) % 60));
    ctx.lineTo(fx + i * 16, fy - 60 + ((t * 0.25 + i * 37) % 60));
    ctx.stroke();
  }
  ellipse(ctx, fx, fy + 44, 120, 34, '#57b6d9');
  ellipse(ctx, fx, fy + 40, 84, 22, 'rgba(255,255,255,.55)');
  // Stone bridge where the road crosses.
  const bx = BRIDGE.x - cam.x, by = BRIDGE.y - cam.y;
  roundRect(ctx, bx - BRIDGE.w / 2, by - BRIDGE.h / 2, BRIDGE.w, BRIDGE.h, 18, '#9aa3ab');
  roundRect(ctx, bx - BRIDGE.w / 2 + 8, by - BRIDGE.h / 2 + 10, BRIDGE.w - 16, BRIDGE.h - 20, 12, '#b7bfc6');
  ctx.strokeStyle = 'rgba(90,100,110,.5)'; ctx.lineWidth = 2;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(bx + i * 26, by - BRIDGE.h / 2 + 8); ctx.lineTo(bx + i * 26, by + BRIDGE.h / 2 - 8); ctx.stroke();
  }
  ctx.fillStyle = '#7d8791';
  ctx.fillRect(bx - BRIDGE.w / 2, by - BRIDGE.h / 2 - 8, BRIDGE.w, 12);
  ctx.fillRect(bx - BRIDGE.w / 2, by + BRIDGE.h / 2 - 4, BRIDGE.w, 12);
}

function drawRoad(ctx, cam, t) {
  const path = (width, style, dash) => {
    ctx.beginPath();
    ROAD.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x - cam.x, y - cam.y) : ctx.lineTo(x - cam.x, y - cam.y));
    ctx.strokeStyle = style; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (dash) ctx.setLineDash(dash);
    ctx.stroke(); ctx.setLineDash([]);
  };
  path(46, 'rgba(190,150,95,.85)');
  path(36, '#d9b878');
  path(4, 'rgba(255,240,200,.75)', [2, 30]);
  // A travelling golden pulse so the route reads as alive in a still frame.
  const seg = Math.floor(t / 900) % (ROAD.length - 1);
  const frac = (t % 900) / 900;
  const [ax, ay] = ROAD[seg], [bx, by] = ROAD[seg + 1];
  const px = ax + (bx - ax) * frac - cam.x, py = ay + (by - ay) * frac - cam.y;
  const pg = ctx.createRadialGradient(px, py, 0, px, py, 46);
  pg.addColorStop(0, 'rgba(255,214,120,.85)'); pg.addColorStop(1, 'rgba(255,214,120,0)');
  circle(ctx, px, py, 46, pg);
}

// ---- scenery and buildings ----------------------------------------------
function drawSceneryItem(ctx, it, cam, t) {
  const x = it.x - cam.x, y = it.y - cam.y, s = it.s;
  if (x < -460 || y < -460 || x > ctx.canvas.width + 460 || y > ctx.canvas.height + 460) return;
  const sway = Math.sin(t * 0.001 + it.seed * 9) * 2;
  if (it.kind === 'pine') {
    shadow(ctx, x, y, 26 * s);
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(x - 4 * s, y - 16 * s, 8 * s, 18 * s);
    for (let i = 0; i < 3; i++) {
      const w = (52 - i * 13) * s, top = y - (34 + i * 30) * s;
      ctx.beginPath();
      ctx.moveTo(x - w / 2 + sway * i * 0.4, top + 34 * s);
      ctx.lineTo(x + sway * i * 0.4, top);
      ctx.lineTo(x + w / 2 + sway * i * 0.4, top + 34 * s);
      ctx.closePath();
      ctx.fillStyle = ['#2e6b45', '#357a4e', '#3f8a58'][i]; ctx.fill();
    }
  } else if (it.kind === 'tree') {
    shadow(ctx, x, y, 30 * s);
    ctx.fillStyle = '#7a5233'; ctx.fillRect(x - 5 * s, y - 26 * s, 10 * s, 28 * s);
    const greens = ['#4d944f', '#5cab57', '#74c365'];
    [[0, -58, 34], [-24, -40, 26], [24, -42, 27], [0, -34, 28]].forEach(([dx, dy, r], i) => {
      circle(ctx, x + dx * s + sway, y + dy * s, r * s, greens[i % 3]);
    });
    if (it.seed > 0.72) for (let i = 0; i < 5; i++)
      circle(ctx, x + (Math.sin(i * 7 + it.seed * 20) * 26) * s, y + (-58 + Math.cos(i * 5) * 20) * s, 4.5 * s, '#e5484d');
  } else if (it.kind === 'rock') {
    shadow(ctx, x, y, 20 * s);
    ctx.beginPath();
    ctx.moveTo(x - 22 * s, y); ctx.lineTo(x - 12 * s, y - 20 * s); ctx.lineTo(x + 6 * s, y - 27 * s);
    ctx.lineTo(x + 22 * s, y - 8 * s); ctx.lineTo(x + 18 * s, y); ctx.closePath();
    ctx.fillStyle = '#8d99a3'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x - 12 * s, y - 20 * s); ctx.lineTo(x + 6 * s, y - 27 * s); ctx.lineTo(x + 10 * s, y - 10 * s);
    ctx.lineTo(x - 4 * s, y - 8 * s); ctx.closePath();
    ctx.fillStyle = '#a9b5be'; ctx.fill();
  } else if (it.kind === 'flower') {
    const cols = ['#ff8fab', '#ffd166', '#c77dff', '#ffffff', '#ff9770'];
    for (let i = 0; i < 4; i++) {
      const fx = x + Math.sin(i * 9 + it.seed * 30) * 16, fy = y + Math.cos(i * 7) * 9;
      circle(ctx, fx, fy, 4.2, cols[(i + Math.floor(it.seed * 9)) % cols.length]);
      circle(ctx, fx, fy, 1.7, '#fff3b0');
    }
  } else if (it.kind === 'wheat') {
    ctx.strokeStyle = '#d9a83c'; ctx.lineWidth = 2.4;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 6, y);
      ctx.quadraticCurveTo(x + i * 6 + sway, y - 20 * s, x + i * 8 + sway * 1.6, y - 34 * s); ctx.stroke();
      ellipse(ctx, x + i * 8 + sway * 1.6, y - 38 * s, 4, 8, '#eec25e');
    }
  } else if (it.kind === 'grass') {
    ctx.strokeStyle = 'rgba(60,130,60,.75)'; ctx.lineWidth = 2;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 5, y);
      ctx.quadraticCurveTo(x + i * 5 + sway, y - 10, x + i * 7 + sway * 1.5, y - 16 * s); ctx.stroke();
    }
  } else if (it.kind === 'mushroom') {
    ctx.fillStyle = '#f2e4c8'; ctx.fillRect(x - 3, y - 10 * s, 6, 10 * s);
    ctx.beginPath(); ctx.arc(x, y - 9 * s, 11 * s, Math.PI, 0); ctx.fillStyle = '#d94f4f'; ctx.fill();
    circle(ctx, x - 4 * s, y - 14 * s, 2.2, '#fff'); circle(ctx, x + 4 * s, y - 12 * s, 1.8, '#fff');
  } else if (it.kind === 'lamp') {
    shadow(ctx, x, y, 12);
    ctx.fillStyle = '#4a3a28'; ctx.fillRect(x - 2.5, y - 44, 5, 44);
    const glow = ctx.createRadialGradient(x, y - 52, 0, x, y - 52, 34);
    glow.addColorStop(0, 'rgba(255,205,110,.8)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
    circle(ctx, x, y - 52, 34, glow);
    roundRect(ctx, x - 8, y - 62, 16, 20, 4, '#5a4632');
    roundRect(ctx, x - 5.5, y - 59, 11, 14, 3, '#ffd98a');
  }
}

function drawBuilding(ctx, b, cam, t) {
  const x = b.x - cam.x, y = b.y - cam.y;
  if (x < -460 || y < -460 || x > ctx.canvas.width + 460 || y > ctx.canvas.height + 460) return;
  if (b.kind === 'lanternPost') { drawSceneryItem(ctx, { kind: 'lamp', x: b.x, y: b.y, s: 1.4, seed: 0.5 }, cam, t); return; }
  shadow(ctx, x, y + b.h / 2, b.w * 0.62, 16);
  // Walls with a warm gradient, timber beams, door and lit windows.
  const wg = ctx.createLinearGradient(0, y - b.h / 2, 0, y + b.h / 2);
  wg.addColorStop(0, '#f4e3c2'); wg.addColorStop(1, '#dec49c');
  roundRect(ctx, x - b.w / 2, y - b.h / 2, b.w, b.h, 6, wg);
  ctx.strokeStyle = 'rgba(122,82,51,.65)'; ctx.lineWidth = 4;
  ctx.strokeRect(x - b.w / 2 + 3, y - b.h / 2 + 3, b.w - 6, b.h - 6);
  ctx.beginPath();
  ctx.moveTo(x - b.w / 2, y); ctx.lineTo(x + b.w / 2, y);
  ctx.moveTo(x, y - b.h / 2); ctx.lineTo(x, y + b.h / 2); ctx.stroke();
  // Roof: a big readable triangle with ridge highlight and chimney smoke.
  ctx.beginPath();
  ctx.moveTo(x - b.w / 2 - 14, y - b.h / 2 + 4);
  ctx.lineTo(x, y - b.h / 2 - b.h * 0.62);
  ctx.lineTo(x + b.w / 2 + 14, y - b.h / 2 + 4);
  ctx.closePath(); ctx.fillStyle = b.roof; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x, y - b.h / 2 - b.h * 0.62); ctx.lineTo(x + b.w / 2 + 14, y - b.h / 2 + 4);
  ctx.lineTo(x + b.w / 4, y - b.h / 2 + 4); ctx.closePath();
  ctx.fillStyle = 'rgba(0,0,0,.14)'; ctx.fill();
  if (b.kind === 'house' || b.kind === 'barn') {
    ctx.fillStyle = '#8d99a3'; ctx.fillRect(x + b.w * 0.24, y - b.h / 2 - b.h * 0.52, 13, 26);
    for (let i = 0; i < 3; i++) {
      const sy = y - b.h / 2 - b.h * 0.52 - 8 - ((t * 0.02 + i * 16) % 44);
      circle(ctx, x + b.w * 0.24 + 7 + Math.sin(t * 0.001 + i) * 5, sy, 6 + i * 3, 'rgba(255,255,255,.5)');
    }
  }
  roundRect(ctx, x - 11, y + b.h / 2 - 36, 22, 36, 9, '#6b4a2f');
  circle(ctx, x + 6, y + b.h / 2 - 18, 2.6, '#ffd98a');
  const win = (wx, wy) => {
    roundRect(ctx, wx - 9, wy - 10, 18, 20, 3, '#ffe9a8');
    ctx.strokeStyle = '#7a5233'; ctx.lineWidth = 2.5; ctx.strokeRect(wx - 9, wy - 10, 18, 20);
    ctx.beginPath(); ctx.moveTo(wx, wy - 10); ctx.lineTo(wx, wy + 10); ctx.stroke();
  };
  win(x - b.w * 0.3, y - 4); win(x + b.w * 0.3, y - 4);
  if (b.kind === 'stall') {
    // Striped market awning and goods crates.
    for (let i = 0; i < 6; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : b.roof;
      ctx.fillRect(x - b.w / 2 - 8 + i * (b.w + 16) / 6, y - b.h / 2 - 26, (b.w + 16) / 6, 22);
    }
    const goods = ['#e5484d', '#f0a840', '#2fbf71', '#c77dff'];
    goods.forEach((c, i) => circle(ctx, x - 24 + i * 16, y + b.h / 2 - 12, 7, c));
  }
  if (b.kind === 'barn') {
    ctx.strokeStyle = '#fff'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x - 20, y + b.h / 2 - 44); ctx.lineTo(x + 20, y + b.h / 2);
    ctx.moveTo(x + 20, y + b.h / 2 - 44); ctx.lineTo(x - 20, y + b.h / 2); ctx.stroke();
  }
}

// Big one-off landmarks: windmill, ruins, castle, great lantern, dock.
function drawLandmark(ctx, lm, cam, t, lit) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  if (x < -520 || y < -560 || x > ctx.canvas.width + 520 || y > ctx.canvas.height + 520) return;
  if (lm.kind === 'windmill') {
    shadow(ctx, x, y + 66, 62, 18);
    ctx.beginPath();
    ctx.moveTo(x - 46, y + 66); ctx.lineTo(x - 30, y - 92); ctx.lineTo(x + 30, y - 92); ctx.lineTo(x + 46, y + 66);
    ctx.closePath(); ctx.fillStyle = '#efe0c4'; ctx.fill();
    ctx.strokeStyle = 'rgba(122,82,51,.5)'; ctx.lineWidth = 3; ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 40, y - 88); ctx.lineTo(x, y - 138); ctx.lineTo(x + 40, y - 88); ctx.closePath();
    ctx.fillStyle = '#b84a3c'; ctx.fill();
    roundRect(ctx, x - 12, y + 26, 24, 40, 10, '#6b4a2f');
    roundRect(ctx, x - 9, y - 62, 18, 22, 4, '#ffe9a8');
    // Turning sails.
    ctx.save(); ctx.translate(x, y - 96); ctx.rotate(t * 0.00045);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = '#f7efdc';
      ctx.beginPath();
      ctx.moveTo(0, 0); ctx.lineTo(13, -26); ctx.lineTo(17, -118); ctx.lineTo(2, -118);
      ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#8a6a44'; ctx.lineWidth = 3; ctx.stroke();
    }
    ctx.restore();
    circle(ctx, x, y - 96, 10, '#6b4a2f');
  } else if (lm.kind === 'ruins') {
    shadow(ctx, x, y + 54, 120, 24);
    ellipse(ctx, x, y + 30, 128, 46, 'rgba(160,155,140,.55)');
    const pillar = (px, h, broken) => {
      roundRect(ctx, x + px - 15, y + 34 - h, 30, h, 5, '#cfc8b4');
      ctx.fillStyle = 'rgba(0,0,0,.12)'; ctx.fillRect(x + px + 4, y + 34 - h, 11, h);
      roundRect(ctx, x + px - 20, y + 26 - h, 40, 13, 4, '#bdb49e');
      if (broken) {
        ctx.beginPath();
        ctx.moveTo(x + px - 15, y + 34 - h); ctx.lineTo(x + px + 15, y + 20 - h);
        ctx.lineTo(x + px + 15, y + 34 - h); ctx.closePath(); ctx.fillStyle = '#a89f88'; ctx.fill();
      }
    };
    pillar(-92, 128, false); pillar(-34, 86, true); pillar(34, 140, false); pillar(92, 64, true);
    roundRect(ctx, x - 112, y - 118, 224, 22, 6, '#c4bba4'); // architrave
    // A glowing rune circle in the middle.
    ctx.strokeStyle = `rgba(120,220,255,${0.55 + Math.sin(t * 0.004) * 0.3})`;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(x, y + 38, 62, 20, 0, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(x, y + 38, 40, 13, 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const a = t * 0.001 + i * TAU / 6;
      circle(ctx, x + Math.cos(a) * 62, y + 38 + Math.sin(a) * 20, 4, '#aee9ff');
    }
  } else if (lm.kind === 'castle') {
    shadow(ctx, x, y + 96, 150, 30);
    const tower = (tx, h, w, roof) => {
      roundRect(ctx, x + tx - w / 2, y + 92 - h, w, h, 6, '#aeb9c4');
      ctx.fillStyle = 'rgba(0,0,0,.13)'; ctx.fillRect(x + tx + w * 0.12, y + 92 - h, w * 0.38, h);
      for (let i = -1; i <= 1; i++) ctx.fillRect(x + tx + i * w * 0.34 - 7, y + 80 - h, 14, 16);
      ctx.beginPath();
      ctx.moveTo(x + tx - w / 2 - 10, y + 84 - h); ctx.lineTo(x + tx, y + 84 - h - 66);
      ctx.lineTo(x + tx + w / 2 + 10, y + 84 - h); ctx.closePath();
      ctx.fillStyle = roof; ctx.fill();
      roundRect(ctx, x + tx - 7, y + 40 - h, 14, 22, 6, '#ffe9a8');
      // Pennant flag.
      const wave = Math.sin(t * 0.006 + tx) * 5;
      ctx.beginPath();
      ctx.moveTo(x + tx, y + 18 - h); ctx.lineTo(x + tx + 34, y + 26 - h + wave);
      ctx.lineTo(x + tx, y + 36 - h); ctx.closePath();
      ctx.fillStyle = '#e5484d'; ctx.fill();
    };
    roundRect(ctx, x - 118, y - 6, 236, 100, 8, '#9fabb8'); // curtain wall
    ctx.fillStyle = 'rgba(0,0,0,.1)'; ctx.fillRect(x + 30, y - 6, 88, 100);
    tower(-104, 196, 62, '#5c6ee0'); tower(104, 196, 62, '#5c6ee0'); tower(0, 262, 84, '#7c5cff');
    // Gate with portcullis and torches.
    ctx.beginPath();
    ctx.moveTo(x - 30, y + 94); ctx.lineTo(x - 30, y + 34);
    ctx.quadraticCurveTo(x, y + 2, x + 30, y + 34); ctx.lineTo(x + 30, y + 94); ctx.closePath();
    ctx.fillStyle = '#3a2c20'; ctx.fill();
    ctx.strokeStyle = 'rgba(200,210,220,.6)'; ctx.lineWidth = 3;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.moveTo(x + i * 12, y + 16); ctx.lineTo(x + i * 12, y + 94); ctx.stroke();
    }
    [-52, 52].forEach((dx) => {
      const fg = ctx.createRadialGradient(x + dx, y + 30, 0, x + dx, y + 30, 30);
      fg.addColorStop(0, 'rgba(255,170,70,.9)'); fg.addColorStop(1, 'rgba(255,170,70,0)');
      circle(ctx, x + dx, y + 30, 30, fg);
      circle(ctx, x + dx, y + 30, 6, '#ffb347');
    });
  } else if (lm.kind === 'shrine') {
    // The Great Lantern: a stone shrine holding one enormous lantern.
    shadow(ctx, x, y + 78, 110, 26);
    ellipse(ctx, x, y + 56, 118, 40, 'rgba(190,170,140,.6)');
    [-84, 84].forEach((dx) => {
      roundRect(ctx, x + dx - 13, y - 66, 26, 138, 6, '#b8ab90');
      roundRect(ctx, x + dx - 19, y - 80, 38, 16, 5, '#a2947a');
    });
    ctx.beginPath();
    ctx.moveTo(x - 118, y - 74); ctx.quadraticCurveTo(x, y - 150, x + 118, y - 74);
    ctx.lineTo(x + 96, y - 56); ctx.quadraticCurveTo(x, y - 118, x - 96, y - 56);
    ctx.closePath(); ctx.fillStyle = '#8e3b34'; ctx.fill();
    const glowR = lit ? 190 : 90;
    const gg = ctx.createRadialGradient(x, y - 6, 0, x, y - 6, glowR);
    gg.addColorStop(0, lit ? 'rgba(255,214,130,.95)' : 'rgba(255,190,100,.5)');
    gg.addColorStop(1, 'rgba(255,190,100,0)');
    circle(ctx, x, y - 6, glowR, gg);
    // Lantern body: ribbed paper globe.
    const lg2 = ctx.createRadialGradient(x - 14, y - 26, 8, x, y - 4, 62);
    lg2.addColorStop(0, '#fff3cf'); lg2.addColorStop(0.6, lit ? '#ffd166' : '#e8b96a'); lg2.addColorStop(1, '#e08a3c');
    ellipse(ctx, x, y - 4, 52, 60, lg2);
    ctx.strokeStyle = 'rgba(160,90,30,.55)'; ctx.lineWidth = 2.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath(); ctx.ellipse(x, y - 4, Math.abs(i) * 20 + 6, 60, 0, 0, TAU); ctx.stroke();
    }
    roundRect(ctx, x - 24, y - 72, 48, 12, 4, '#6b4a2f');
    roundRect(ctx, x - 24, y + 52, 48, 12, 4, '#6b4a2f');
    ctx.strokeStyle = '#c0392b'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(x, y + 64); ctx.lineTo(x, y + 92 + Math.sin(t * 0.004) * 4); ctx.stroke();
    circle(ctx, x, y + 98 + Math.sin(t * 0.004) * 4, 7, '#e5484d');
    if (lit) for (let i = 0; i < 16; i++) {
      const a = t * 0.0006 + i * TAU / 16;
      circle(ctx, x + Math.cos(a) * (86 + Math.sin(t * 0.002 + i) * 16),
             y - 10 + Math.sin(a) * 66, 3.4, 'rgba(255,230,160,.95)');
    }
  } else if (lm.kind === 'lake') {
    // Wooden dock and a little sailboat bobbing on Mirror Lake.
    const dx = x - 300, dy = y + 60;
    ctx.fillStyle = '#8a6a44';
    for (let i = 0; i < 7; i++) ctx.fillRect(dx + i * 30, dy - 12, 26, 24);
    ctx.fillStyle = '#6b4a2f';
    [0, 90, 180].forEach((o) => { ctx.fillRect(dx + o, dy + 8, 8, 22); ctx.fillRect(dx + o, dy - 26, 8, 16); });
    const bob = Math.sin(t * 0.002) * 4;
    const bx2 = x - 60, by2 = y - 40 + bob;
    ctx.beginPath();
    ctx.moveTo(bx2 - 52, by2); ctx.lineTo(bx2 + 52, by2); ctx.lineTo(bx2 + 34, by2 + 24); ctx.lineTo(bx2 - 34, by2 + 24);
    ctx.closePath(); ctx.fillStyle = '#a85f35'; ctx.fill();
    ctx.fillStyle = '#6b4a2f'; ctx.fillRect(bx2 - 3, by2 - 92, 6, 94);
    ctx.beginPath();
    ctx.moveTo(bx2 + 4, by2 - 90); ctx.lineTo(bx2 + 4, by2 - 8); ctx.lineTo(bx2 + 52, by2 - 8);
    ctx.closePath(); ctx.fillStyle = '#fff7e6'; ctx.fill();
    ctx.beginPath();
    ctx.moveTo(bx2 - 4, by2 - 78); ctx.lineTo(bx2 - 4, by2 - 8); ctx.lineTo(bx2 - 38, by2 - 8);
    ctx.closePath(); ctx.fillStyle = '#ffd166'; ctx.fill();
    circle(ctx, bx2 + 22, by2 - 34, 9, '#e5484d');
  }
  // Name plate so every landmark is readable in a screenshot.
  ctx.font = 'bold 17px Georgia, serif';
  const label = `${lm.icon} ${lm.name}`;
  const w = ctx.measureText(label).width + 26;
  const ly = y - (lm.kind === 'castle' ? 212 : lm.kind === 'windmill' ? 196 : lm.kind === 'shrine' ? 168 : 128);
  roundRect(ctx, x - w / 2, ly - 17, w, 32, 16, 'rgba(16,22,40,.78)');
  ctx.strokeStyle = 'rgba(240,200,120,.7)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x - w / 2, ly - 17, w, 32, 16); ctx.stroke();
  ctx.fillStyle = '#ffe9b8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, ly);
}

// ---- characters ----------------------------------------------------------
export function drawPerson(ctx, p, cam, t, opts = {}) {
  const x = p.x - cam.x, y = p.y - cam.y;
  const moving = opts.moving;
  const bob = moving ? Math.abs(Math.sin(t * 0.014)) * 5 : Math.sin(t * 0.002 + p.x) * 1.4;
  const legSwing = moving ? Math.sin(t * 0.014) * 11 : 0;
  shadow(ctx, x, y + 4, 17);
  // Legs and boots.
  ctx.strokeStyle = '#4a3a5c'; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 5, y - 16 - bob * 0.4); ctx.lineTo(x - 5 + legSwing, y + 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5, y - 16 - bob * 0.4); ctx.lineTo(x + 5 - legSwing, y + 2); ctx.stroke();
  // Cloak / tunic body.
  const bodyY = y - 44 - bob;
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 12 - bob);
  ctx.quadraticCurveTo(x - 17, bodyY, x, bodyY - 4);
  ctx.quadraticCurveTo(x + 17, bodyY, x + 15, y - 12 - bob);
  ctx.closePath(); ctx.fillStyle = p.color; ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  ctx.beginPath();
  ctx.moveTo(x - 15, y - 12 - bob); ctx.quadraticCurveTo(x - 16, bodyY, x - 2, bodyY - 3);
  ctx.lineTo(x - 2, y - 12 - bob); ctx.closePath(); ctx.fill();
  // Belt and satchel.
  ctx.fillStyle = '#6b4a2f'; ctx.fillRect(x - 14, y - 24 - bob, 28, 6);
  roundRect(ctx, x + 8, y - 22 - bob, 13, 15, 3, '#8a5a33');
  // Arms.
  ctx.strokeStyle = p.color; ctx.lineWidth = 7;
  const armSwing = moving ? Math.sin(t * 0.014) * 9 : 2;
  ctx.beginPath(); ctx.moveTo(x - 13, bodyY + 8); ctx.lineTo(x - 19, bodyY + 26 - armSwing * 0.5); ctx.stroke();
  if (!opts.swordSwing) {
    ctx.beginPath(); ctx.moveTo(x + 13, bodyY + 8); ctx.lineTo(x + 19, bodyY + 26 + armSwing * 0.5); ctx.stroke();
  }
  // Head, hair and face.
  const hy = bodyY - 15;
  circle(ctx, x, hy, 13.5, '#f2c49b');
  ctx.beginPath(); ctx.arc(x, hy - 3, 13.5, Math.PI * 1.02, Math.PI * 1.98);
  ctx.lineTo(x + 13, hy - 8); ctx.quadraticCurveTo(x, hy - 22, x - 13, hy - 8); ctx.closePath();
  ctx.fillStyle = opts.hair || '#5a3a22'; ctx.fill();
  if (opts.hat) {
    ellipse(ctx, x, hy - 11, 21, 6, opts.hat);
    ctx.beginPath(); ctx.arc(x, hy - 11, 12, Math.PI, 0); ctx.fillStyle = opts.hat; ctx.fill();
    circle(ctx, x + 14, hy - 20, 4.5, '#ffd166');
  }
  const look = (opts.face || 1) * 2.4;
  circle(ctx, x - 4.5 + look, hy + 1, 1.9, '#2b2118');
  circle(ctx, x + 4.5 + look, hy + 1, 1.9, '#2b2118');
  ctx.strokeStyle = '#a86a4a'; ctx.lineWidth = 1.8;
  ctx.beginPath(); ctx.arc(x + look, hy + 4.5, 4.4, 0.25, Math.PI - 0.25); ctx.stroke();
  circle(ctx, x - 9 + look, hy + 5, 3, 'rgba(255,140,140,.55)');
  circle(ctx, x + 9 + look, hy + 5, 3, 'rgba(255,140,140,.55)');
  // Sword swing arc.
  if (opts.swordSwing) {
    const a = -2.1 + opts.swordSwing * 2.6;
    const hx = x + 16, hyy = bodyY + 16;
    ctx.save(); ctx.translate(hx, hyy); ctx.rotate(a * (opts.face || 1));
    ctx.strokeStyle = 'rgba(190,230,255,.55)'; ctx.lineWidth = 15;
    ctx.beginPath(); ctx.arc(0, 0, 44, -0.5, 0.15); ctx.stroke();
    ctx.fillStyle = '#dfe9f2';
    ctx.beginPath();
    ctx.moveTo(8, -3); ctx.lineTo(52, -3); ctx.lineTo(62, 0); ctx.lineTo(52, 3); ctx.lineTo(8, 3);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a6a44'; ctx.fillRect(-4, -3.4, 13, 6.8);
    ctx.fillStyle = '#f0a840'; ctx.fillRect(7, -7, 4, 14);
    ctx.restore();
  } else if (opts.sword) {
    ctx.save(); ctx.translate(x + 19, bodyY + 27); ctx.rotate(0.7);
    ctx.fillStyle = '#dfe9f2'; ctx.fillRect(0, -2.4, 34, 4.8);
    ctx.fillStyle = '#f0a840'; ctx.fillRect(-2, -6, 4, 12);
    ctx.restore();
  }
  if (opts.name) {
    ctx.font = 'bold 13.5px Georgia, serif'; ctx.textAlign = 'center';
    const w = ctx.measureText(opts.name).width + 18;
    roundRect(ctx, x - w / 2, hy - 44, w, 21, 10, 'rgba(16,22,40,.72)');
    ctx.fillStyle = '#ffe9b8'; ctx.textBaseline = 'middle';
    ctx.fillText(opts.name, x, hy - 33);
    if (opts.marker) {
      ctx.font = 'bold 19px Georgia, serif';
      ctx.fillStyle = '#ffd166';
      ctx.fillText('!', x, hy - 58 + Math.sin(t * 0.006) * 3);
    }
  }
}

export function drawHorse(ctx, horse, cam, t, rider) {
  const x = horse.x - cam.x, y = horse.y - cam.y;
  const dir = horse.face || 1;
  const gallop = horse.moving ? Math.sin(t * 0.02) : 0;
  const bob = horse.moving ? Math.abs(Math.sin(t * 0.02)) * 5 : 0;
  shadow(ctx, x, y + 6, 46, 13);
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(dir, 1);
  // Legs.
  ctx.strokeStyle = '#7a4a2c'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  const legs = horse.moving
    ? [[-30, gallop * 16], [-18, -gallop * 16], [26, -gallop * 16], [38, gallop * 16]]
    : [[-30, 0], [-18, 3], [26, 3], [38, 0]];
  legs.forEach(([lx, sw]) => {
    ctx.beginPath(); ctx.moveTo(lx, -26); ctx.lineTo(lx + sw, 4); ctx.stroke();
  });
  // Tail and body.
  ctx.strokeStyle = '#4a2e1a'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-46, -52);
  ctx.quadraticCurveTo(-66, -34 + Math.sin(t * 0.005) * 5, -58, -6); ctx.stroke();
  ellipse(ctx, 0, -44, 52, 27, '#9a6238');
  ellipse(ctx, -6, -52, 44, 20, '#b07a48');
  // Saddle and blanket.
  roundRect(ctx, -22, -74, 46, 22, 7, '#c0392b');
  roundRect(ctx, -16, -80, 34, 14, 6, '#7a4a2c');
  circle(ctx, 2, -62, 5, '#ffd166');
  // Neck, head, mane, ears.
  ctx.beginPath();
  ctx.moveTo(34, -58); ctx.lineTo(58, -92); ctx.lineTo(76, -84); ctx.lineTo(52, -40);
  ctx.closePath(); ctx.fillStyle = '#9a6238'; ctx.fill();
  ctx.beginPath();
  ctx.moveTo(56, -94); ctx.lineTo(88, -80); ctx.lineTo(92, -66); ctx.lineTo(64, -64);
  ctx.closePath(); ctx.fillStyle = '#a86e40'; ctx.fill();
  ellipse(ctx, 88, -71, 9, 7, '#c49a72');
  circle(ctx, 90, -70, 2.2, '#4a2e1a');
  circle(ctx, 68, -84, 3.2, '#241812');
  ctx.beginPath();
  ctx.moveTo(54, -94); ctx.lineTo(50, -110); ctx.lineTo(62, -98); ctx.closePath();
  ctx.fillStyle = '#7a4a2c'; ctx.fill();
  ctx.strokeStyle = '#4a2e1a'; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.moveTo(52, -98);
  ctx.quadraticCurveTo(34, -76, 30, -52); ctx.stroke();
  // Bridle.
  ctx.strokeStyle = '#5a3a22'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(66, -88); ctx.lineTo(88, -68); ctx.stroke();
  ctx.restore();
  if (rider) {
    drawPerson(ctx, { x: horse.x, y: horse.y - 52, color: rider.color }, cam, t,
      { moving: false, face: dir, hat: '#2e7d6b', hair: '#3a2a1c', sword: true });
  }
}

export function drawSlime(ctx, s, cam, t) {
  const x = s.x - cam.x, y = s.y - cam.y;
  const squash = 1 + Math.sin(t * 0.008 + s.seed * 9) * 0.13;
  shadow(ctx, x, y + 3, 21);
  ctx.save(); ctx.translate(x, y); ctx.scale(2 - squash > 1.13 ? 1.13 : 2 - squash, squash);
  const g = ctx.createRadialGradient(-7, -26, 4, 0, -14, 30);
  g.addColorStop(0, s.hurt > 0 ? '#ffb3b3' : '#b8f4c8');
  g.addColorStop(1, s.hurt > 0 ? '#e5484d' : '#3fbf72');
  ctx.beginPath(); ctx.arc(0, -4, 23, Math.PI, 0);
  ctx.quadraticCurveTo(23, 4, 0, 4); ctx.quadraticCurveTo(-23, 4, -23, -4);
  ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.restore();
  circle(ctx, x - 8, y - 20, 3.4, '#173d26');
  circle(ctx, x + 8, y - 20, 3.4, '#173d26');
  circle(ctx, x - 7, y - 21.5, 1.2, '#fff');
  circle(ctx, x + 9, y - 21.5, 1.2, '#fff');
  ctx.strokeStyle = '#173d26'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - 12, 5, 0.3, Math.PI - 0.3); ctx.stroke();
  if (s.hp < s.maxHp) {
    roundRect(ctx, x - 22, y - 44, 44, 7, 3.5, 'rgba(16,22,40,.7)');
    roundRect(ctx, x - 20.5, y - 42.5, 41 * Math.max(0, s.hp / s.maxHp), 4, 2, '#7ee787');
  }
}

export function drawShard(ctx, shard, cam, t) {
  if (shard.taken) return;
  const x = shard.x - cam.x, y = shard.y - cam.y + Math.sin(t * 0.004 + shard.x) * 6;
  const glow = ctx.createRadialGradient(x, y - 18, 0, x, y - 18, 58);
  glow.addColorStop(0, 'rgba(255,209,102,.85)'); glow.addColorStop(1, 'rgba(255,209,102,0)');
  circle(ctx, x, y - 18, 58, glow);
  // Light pillar so shards are findable across the world.
  const pg = ctx.createLinearGradient(0, y - 190, 0, y);
  pg.addColorStop(0, 'rgba(255,214,120,0)'); pg.addColorStop(1, 'rgba(255,214,120,.4)');
  ctx.fillStyle = pg; ctx.fillRect(x - 7, y - 190, 14, 190);
  ctx.save(); ctx.translate(x, y - 18); ctx.rotate(Math.sin(t * 0.003 + shard.x) * 0.25);
  ctx.beginPath();
  ctx.moveTo(0, -24); ctx.lineTo(13, -4); ctx.lineTo(7, 20); ctx.lineTo(-7, 20); ctx.lineTo(-13, -4);
  ctx.closePath();
  const cg = ctx.createLinearGradient(-13, -24, 13, 20);
  cg.addColorStop(0, '#fff3cf'); cg.addColorStop(0.5, '#ffd166'); cg.addColorStop(1, '#f08c2e');
  ctx.fillStyle = cg; ctx.fill();
  ctx.strokeStyle = '#a86a1c'; ctx.lineWidth = 2; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, 20); ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 5; i++) {
    const a = t * 0.003 + i * TAU / 5 + shard.x;
    circle(ctx, x + Math.cos(a) * 30, y - 18 + Math.sin(a) * 22, 2.6, '#ffe9a8');
  }
}

// ---- whole scene ---------------------------------------------------------
export function drawWorld(ctx, state, t) {
  const { cam, vw, vh } = state;
  drawTerrain(ctx, cam, vw, vh, t);
  // Route marker the player clicked.
  if (state.marker) {
    const mx = state.marker.x - cam.x, my = state.marker.y - cam.y;
    ctx.strokeStyle = 'rgba(255,209,102,.9)'; ctx.lineWidth = 3;
    ctx.setLineDash([8, 8]); ctx.lineDashOffset = -t * 0.03;
    ctx.beginPath(); ctx.moveTo(state.player.x - cam.x, state.player.y - cam.y); ctx.lineTo(mx, my); ctx.stroke();
    ctx.setLineDash([]);
    circle(ctx, mx, my, 12 + Math.sin(t * 0.008) * 3, 'rgba(255,209,102,.35)');
    ctx.font = '22px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('📍', mx, my - 14);
  }
  // Quest beacon: a bouncing arrow over the current objective.
  if (state.objective) {
    const ox = state.objective.x - cam.x, oy = state.objective.y - cam.y;
    const bounce = Math.sin(t * 0.006) * 8;
    ctx.beginPath();
    ctx.moveTo(ox, oy - 96 + bounce); ctx.lineTo(ox - 17, oy - 128 + bounce); ctx.lineTo(ox + 17, oy - 128 + bounce);
    ctx.closePath(); ctx.fillStyle = '#ffd166'; ctx.fill();
    ctx.strokeStyle = '#a86a1c'; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = `rgba(255,209,102,${0.5 + Math.sin(t * 0.006) * 0.3})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.ellipse(ox, oy + 6, 44 + Math.sin(t * 0.006) * 7, 15, 0, 0, TAU); ctx.stroke();
  }
  // Depth-sorted drawables: scenery, buildings, landmarks, shards, actors.
  const drawables = [];
  for (const it of state.scenery) drawables.push({ y: it.y, fn: () => drawSceneryItem(ctx, it, cam, t) });
  for (const b of BUILDINGS) drawables.push({ y: b.y + b.h / 2, fn: () => drawBuilding(ctx, b, cam, t) });
  for (const lm of LANDMARKS)
    if (['windmill', 'ruins', 'castle', 'shrine', 'lake'].includes(lm.kind))
      drawables.push({ y: lm.y + 70, fn: () => drawLandmark(ctx, lm, cam, t, state.lit) });
  for (const s of state.shards) drawables.push({ y: s.y, fn: () => drawShard(ctx, s, cam, t) });
  for (const n of state.npcs)
    drawables.push({ y: n.y, fn: () => drawPerson(ctx, n, cam, t, { name: n.name, marker: n.marker, face: n.face }) });
  for (const s of state.slimes) if (s.hp > 0) drawables.push({ y: s.y, fn: () => drawSlime(ctx, s, cam, t) });
  if (!state.riding)
    drawables.push({ y: state.horse.y, fn: () => drawHorse(ctx, state.horse, cam, t, null) });
  drawables.push({
    y: state.player.y + 2,
    fn: () => {
      if (state.riding) drawHorse(ctx, state.horse, cam, t, state.player);
      else drawPerson(ctx, state.player, cam, t, {
        moving: state.player.moving, face: state.player.face, hat: '#2e7d6b',
        hair: '#3a2a1c', sword: true, swordSwing: state.swing > 0 ? 1 - state.swing / 0.28 : 0,
      });
    },
  });
  drawables.sort((a, b) => a.y - b.y).forEach((d) => d.fn());
  // Landmark name plates for settled places (big ones draw their own).
  for (const lm of LANDMARKS)
    if (!['windmill', 'ruins', 'castle', 'shrine', 'lake'].includes(lm.kind))
      drawLandmarkPlate(ctx, lm, cam);
  drawParticles(ctx, state, t);
  drawDayNight(ctx, state, t);
  if (state.bigMap) drawBigMap(ctx, state, t);
}

function drawLandmarkPlate(ctx, lm, cam) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  if (x < -460 || y < -460 || x > ctx.canvas.width + 460 || y > ctx.canvas.height + 460) return;
  ctx.font = 'bold 17px Georgia, serif';
  const label = `${lm.icon} ${lm.name}`;
  const w = ctx.measureText(label).width + 26;
  roundRect(ctx, x - w / 2, y - 132, w, 32, 16, 'rgba(16,22,40,.78)');
  ctx.strokeStyle = 'rgba(240,200,120,.7)'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - 132, w, 32, 16); ctx.stroke();
  ctx.fillStyle = '#ffe9b8'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(label, x, y - 115);
}

function drawParticles(ctx, state, t) {
  for (const p of state.particles) {
    const x = p.x - state.cam.x, y = p.y - state.cam.y;
    ctx.globalAlpha = Math.max(0, p.life);
    circle(ctx, x, y, p.r, p.color);
  }
  ctx.globalAlpha = 1;
  // Drifting petals and fireflies give still frames life.
  for (let i = 0; i < 42; i++) {
    const x = ((i * 331 + t * 0.018 * (1 + (i % 3) * 0.4)) % (state.vw + 80)) - 40;
    const y = (i * 197 + Math.sin(t * 0.001 + i) * 26) % state.vh;
    ctx.globalAlpha = 0.35 + (i % 4) * 0.12;
    circle(ctx, x, y, 2.6, state.night > 0.45 ? '#ffe9a8' : '#fff0f6');
  }
  ctx.globalAlpha = 1;
}

function drawDayNight(ctx, state, t) {
  const n = state.night;
  if (n > 0.02) {
    ctx.fillStyle = `rgba(14,20,52,${n * 0.52})`;
    ctx.fillRect(-state.vw * 0.4, -state.vh * 0.4, state.vw * 1.8, state.vh * 1.8);
    // Warm pools of light around lamps, shards and the hero at night.
    ctx.globalCompositeOperation = 'lighter';
    const pool = (x, y, r, a) => {
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, `rgba(255,190,100,${a * n})`); g.addColorStop(1, 'rgba(255,190,100,0)');
      circle(ctx, x, y, r, g);
    };
    pool(state.player.x - state.cam.x, state.player.y - state.cam.y - 30, 210, 0.5);
    for (const it of state.scenery)
      if (it.kind === 'lamp') pool(it.x - state.cam.x, it.y - state.cam.y - 52, 105, 0.42);
    for (const s of state.shards) if (!s.taken) pool(s.x - state.cam.x, s.y - state.cam.y - 18, 120, 0.5);
    if (state.lit) {
      const shrine = LANDMARKS.find((l) => l.kind === 'shrine');
      pool(shrine.x - state.cam.x, shrine.y - state.cam.y - 10, 420, 0.65);
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  // Soft vignette for a finished, storybook frame.
  const v = ctx.createRadialGradient(state.vw / 2, state.vh / 2, state.vh * 0.42, state.vw / 2, state.vh / 2, state.vh * 0.95);
  v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(10,14,30,.34)');
  ctx.fillStyle = v; ctx.fillRect(-state.vw * 0.4, -state.vh * 0.4, state.vw * 1.8, state.vh * 1.8);
}

// ---- maps ----------------------------------------------------------------
function mapBase(ctx, x0, y0, w, h) {
  const sx = w / WORLD.w, sy = h / WORLD.h;
  const g = ctx.createLinearGradient(0, y0, 0, y0 + h);
  g.addColorStop(0, '#86b45e'); g.addColorStop(1, '#a3c46a');
  roundRect(ctx, x0, y0, w, h, 10, g);
  ctx.save();
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 10); ctx.clip();
  // Forest wash, lake, river.
  ellipse(ctx, x0 + 1520 * sx, y0 + 760 * sy, 560 * sx, 420 * sy, 'rgba(46,94,52,.5)');
  ellipse(ctx, x0 + LAKE.x * sx, y0 + LAKE.y * sy, LAKE.rx * sx, LAKE.ry * sy, '#3f96c4');
  ctx.beginPath();
  RIVER.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x0 + x * sx, y0 + y * sy) : ctx.lineTo(x0 + x * sx, y0 + y * sy));
  ctx.strokeStyle = '#3f96c4'; ctx.lineWidth = Math.max(3, 70 * sx); ctx.lineCap = 'round'; ctx.stroke();
  // The golden road.
  ctx.beginPath();
  ROAD.forEach(([x, y], i) => i === 0 ? ctx.moveTo(x0 + x * sx, y0 + y * sy) : ctx.lineTo(x0 + x * sx, y0 + y * sy));
  ctx.strokeStyle = '#e8c476'; ctx.lineWidth = Math.max(2.5, 34 * sx); ctx.lineJoin = 'round'; ctx.stroke();
  ctx.strokeStyle = 'rgba(255,244,210,.9)'; ctx.lineWidth = 1.4;
  ctx.setLineDash([4, 5]); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
  ctx.strokeStyle = 'rgba(240,200,120,.8)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(x0, y0, w, h, 10); ctx.stroke();
  return { sx, sy };
}

export function drawMinimap(ctx, state, t) {
  const w = ctx.canvas.width, h = ctx.canvas.height;
  ctx.clearRect(0, 0, w, h);
  const { sx, sy } = mapBase(ctx, 0, 0, w, h);
  for (const lm of LANDMARKS) circle(ctx, lm.x * sx, lm.y * sy, 3.4, '#fff3cf');
  for (const s of state.shards) if (!s.taken) circle(ctx, s.x * sx, s.y * sy, 3, '#ffd166');
  if (state.objective) {
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(state.objective.x * sx, state.objective.y * sy, 7 + Math.sin(t * 0.008) * 2, 0, TAU);
    ctx.stroke();
  }
  // Hero arrow.
  const px = state.player.x * sx, py = state.player.y * sy;
  circle(ctx, px, py, 6.5, 'rgba(255,255,255,.9)');
  circle(ctx, px, py, 4.4, '#e5484d');
}

export function drawBigMap(ctx, state, t) {
  const { vw, vh } = state;
  ctx.fillStyle = 'rgba(8,12,26,.72)'; ctx.fillRect(-vw * 0.4, -vh * 0.4, vw * 1.8, vh * 1.8);
  let h = Math.min(vh * 0.8, 760), w = h * WORLD.w / WORLD.h;
  if (w > vw * 0.92) { w = vw * 0.92; h = w * WORLD.h / WORLD.w; }
  const x0 = (vw - w) / 2, y0 = (vh - h) / 2 + 22;
  ctx.font = 'bold 30px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe3a3';
  ctx.fillText('✦ Map of Emberfall Vale', vw / 2, y0 - 24);
  const { sx, sy } = mapBase(ctx, x0, y0, w, h);
  for (const lm of LANDMARKS) {
    const x = x0 + lm.x * sx, y = y0 + lm.y * sy;
    circle(ctx, x, y, 13, 'rgba(16,22,40,.85)');
    ctx.font = '15px Georgia, serif'; ctx.textBaseline = 'middle';
    ctx.fillText(lm.icon, x, y + 1);
    ctx.font = 'bold 14.5px Georgia, serif';
    const label = lm.name;
    const tw = ctx.measureText(label).width + 16;
    roundRect(ctx, x - tw / 2, y + 15, tw, 22, 11, 'rgba(16,22,40,.8)');
    ctx.fillStyle = '#ffe9b8'; ctx.fillText(label, x, y + 27);
  }
  for (const s of state.shards) if (!s.taken) {
    ctx.font = '16px Georgia, serif';
    ctx.fillText('✦', x0 + s.x * sx, y0 + s.y * sy);
  }
  if (state.objective) {
    const ox = x0 + state.objective.x * sx, oy = y0 + state.objective.y * sy;
    ctx.strokeStyle = '#ffd166'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(ox, oy, 22 + Math.sin(t * 0.008) * 4, 0, TAU); ctx.stroke();
    ctx.font = 'bold 15px Georgia, serif'; ctx.fillStyle = '#ffd166';
    ctx.fillText('QUEST', ox, oy - 34);
  }
  const px = x0 + state.player.x * sx, py = y0 + state.player.y * sy;
  circle(ctx, px, py, 11, 'rgba(255,255,255,.95)');
  circle(ctx, px, py, 7.5, '#e5484d');
  ctx.font = 'bold 14px Georgia, serif'; ctx.fillStyle = '#fff';
  ctx.fillText('YOU', px, py - 20);
  ctx.font = '15px Georgia, serif'; ctx.fillStyle = '#cfe0ff';
  ctx.fillText('Golden line = the Lantern Road · ✦ = lantern shard · M or Esc to close', vw / 2, y0 + h + 34);
}
