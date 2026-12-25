import { WORLD_WIDTH, WORLD_HEIGHT, LANDMARKS, BUILDINGS, NPCS, SHARD_SPOTS, ROAD_POINTS, BRIDGE } from './world.js';
import { drawHUD, drawDialogue, drawBigMap } from './hud.js';

const rnd = i => Math.abs(Math.sin(i * 12.9898 + 78.233) * 43758.5453) % 1;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function shadow(ctx, x, y, rx, ry = rx * 0.5, a = 0.3) {
  ctx.save();
  ctx.fillStyle = `rgba(20,30,20,${a})`;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function glow(ctx, x, y, r, color, alpha = 0.4) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.globalAlpha = alpha;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function label(ctx, text, x, y) {
  ctx.save();
  ctx.font = 'bold 13px sans-serif';
  const m = ctx.measureText(text);
  const w = m.width + 16, h = 24;
  ctx.fillStyle = 'rgba(30,25,20,0.82)';
  ctx.strokeStyle = '#dfc282';
  ctx.lineWidth = 1.5;
  rr(ctx, x - w / 2, y - h / 2, w, h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#fceea7';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y + 1);
  ctx.restore();
}

export function renderWorld(ctx, canvas, state) {
  const { hero, horse, slimes, shards, time, timeOfDay, camera, scenery, shotMode, mapOpen, activeDialogue, dialogueNpc, quest } = state;
  const cw = canvas.width, ch = canvas.height;
  const camX = camera.x, camY = camera.y;

  ctx.save();
  ctx.fillStyle = '#4c9e43';
  ctx.fillRect(0, 0, cw, ch);
  ctx.restore();

  ctx.save();
  ctx.translate(cw / 2 - camX, ch / 2 - camY);

  // 1 Terrain
  ctx.fillStyle = '#57b04e';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);

  // Meadow patches
  for (let i = 0; i < 90; i++) {
    const px = rnd(i * 3) * WORLD_WIDTH, py = rnd(i * 3 + 1) * WORLD_HEIGHT;
    const pw = 120 + rnd(i * 3 + 2) * 220, ph = 80 + rnd(i * 4) * 150;
    ctx.fillStyle = i % 2 === 0 ? '#4ea345' : '#5ec054';
    ctx.globalAlpha = 0.5;
    ctx.beginPath();
    ctx.ellipse(px, py, pw / 2, ph / 2, rnd(i) * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  // Grass speckles
  ctx.strokeStyle = '#438c3b';
  ctx.lineWidth = 2;
  for (let i = 0; i < 500; i++) {
    const gx = rnd(i * 7) * WORLD_WIDTH, gy = rnd(i * 7 + 1) * WORLD_HEIGHT;
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx + (rnd(i) - 0.5) * 6, gy - 8 - rnd(i * 2) * 6);
    ctx.stroke();
  }

  // Flower drifts
  const fCols = ['#e85d75', '#f4d35e', '#ffffff', '#e0a96d', '#b5838d'];
  for (let i = 0; i < 120; i++) {
    const fx = rnd(i * 11) * WORLD_WIDTH, fy = rnd(i * 11 + 1) * WORLD_HEIGHT;
    ctx.fillStyle = fCols[Math.floor(rnd(i * 12) * fCols.length)];
    ctx.beginPath();
    ctx.arc(fx, fy, 3 + rnd(i) * 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dirt clearings
  ctx.fillStyle = '#a6855b';
  [[800, 1200, 260, 200], [1250, 950, 200, 150], [1450, 450, 200, 160]].forEach(([dx, dy, dw, dh]) => {
    ctx.beginPath();
    ctx.ellipse(dx, dy, dw / 2, dh / 2, 0, 0, Math.PI * 2);
    ctx.fill();
  });

  // Wheat field at farm (1450,450) 420x260
  ctx.save();
  ctx.fillStyle = '#c49a45';
  ctx.fillRect(1450 - 210, 450 - 130, 420, 260);
  ctx.strokeStyle = '#e0be6c';
  ctx.lineWidth = 4;
  for (let wx = 1450 - 190; wx <= 1450 + 190; wx += 24) {
    ctx.beginPath();
    ctx.moveTo(wx, 450 - 120);
    ctx.lineTo(wx, 450 + 120);
    ctx.stroke();
  }
  ctx.restore();

  // Lake (2200,900) 270x175
  ctx.fillStyle = '#d9c08a';
  ctx.beginPath();
  ctx.ellipse(2200, 900, 150, 100, 0.2, 0, Math.PI * 2);
  ctx.fill();
  const lGrad = ctx.createRadialGradient(2200, 900, 10, 2200, 900, 130);
  lGrad.addColorStop(0, '#59b2e8');
  lGrad.addColorStop(0.8, '#2f86c4');
  lGrad.addColorStop(1, '#1e5f94');
  ctx.fillStyle = lGrad;
  ctx.beginPath();
  ctx.ellipse(2200, 900, 135, 88, 0.2, 0, Math.PI * 2);
  ctx.fill();

  // Sailboat on lake
  ctx.save();
  ctx.translate(2170, 880);
  ctx.fillStyle = '#8c5830';
  ctx.beginPath();
  ctx.moveTo(-20, 10); ctx.lineTo(20, 10); ctx.lineTo(12, 22); ctx.lineTo(-12, 22); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(-1, -12, 2, 24);
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(1, -12); ctx.lineTo(22, 2); ctx.lineTo(1, 14); ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Forest dark ellipse
  ctx.fillStyle = '#26542b';
  ctx.beginPath();
  ctx.ellipse(500, 1850, 280, 200, 0.4, 0, Math.PI * 2);
  ctx.fill();

  // Stone plaza circles at ruins & shrine
  ctx.fillStyle = '#8c8c8c';
  [[1600, 1600, 170], [3100, 1200, 180]].forEach(([px, py, pr]) => {
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#6e6e6e';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(px, py, pr - 10, 0, Math.PI * 2);
    ctx.stroke();
  });

  // 2 River bezier
  ctx.strokeStyle = '#d9c08a';
  ctx.lineWidth = 86;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1200, -50);
  ctx.bezierCurveTo(1000, 800, 1800, 1200, 2200, 2550);
  ctx.stroke();

  ctx.strokeStyle = '#2f86c4';
  ctx.lineWidth = 70;
  ctx.stroke();

  ctx.strokeStyle = '#63b8e8';
  ctx.lineWidth = 38;
  ctx.stroke();

  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.setLineDash([26, 54]);
  ctx.lineDashOffset = -time * 40;
  ctx.stroke();
  ctx.setLineDash([]);

  // 3 Bridge
  shadow(ctx, BRIDGE.x + BRIDGE.w / 2, BRIDGE.y + BRIDGE.h / 2, BRIDGE.w / 2, BRIDGE.h / 2, 0.4);
  ctx.fillStyle = '#8a6f47';
  ctx.fillRect(BRIDGE.x, BRIDGE.y, BRIDGE.w, BRIDGE.h);
  ctx.strokeStyle = '#5c462b';
  ctx.lineWidth = 3;
  for (let bx = BRIDGE.x + 12; bx < BRIDGE.x + BRIDGE.w; bx += 20) {
    ctx.beginPath();
    ctx.moveTo(bx, BRIDGE.y);
    ctx.lineTo(bx, BRIDGE.y + BRIDGE.h);
    ctx.stroke();
  }
  ctx.fillStyle = '#6e5535';
  ctx.fillRect(BRIDGE.x - 4, BRIDGE.y - 4, BRIDGE.w + 8, 8);
  ctx.fillRect(BRIDGE.x - 4, BRIDGE.y + BRIDGE.h - 4, BRIDGE.w + 8, 8);

  // 4 Road
  ctx.strokeStyle = '#b98d4f'; ctx.lineWidth = 64; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ROAD_POINTS.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
  ctx.strokeStyle = '#e3c07c'; ctx.lineWidth = 52;
  ctx.beginPath(); ROAD_POINTS.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();
  ctx.strokeStyle = '#f2d894'; ctx.lineWidth = 30;
  ctx.beginPath(); ROAD_POINTS.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)); ctx.stroke();

  // Edge stones & lantern posts along road
  ctx.fillStyle = '#8c8275';
  for (let i = 0; i < ROAD_POINTS.length - 1; i++) {
    const p1 = ROAD_POINTS[i], p2 = ROAD_POINTS[i + 1];
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const steps = Math.floor(dist / 46);
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const rx = p1.x + (p2.x - p1.x) * t + (s % 2 === 0 ? 32 : -32);
      const ry = p1.y + (p2.y - p1.y) * t + (s % 2 === 0 ? -15 : 15);
      ctx.beginPath(); ctx.arc(rx, ry, 6, 0, Math.PI * 2); ctx.fill();
    }
  }

  // Lantern posts every ~300px
  let roadLenAcc = 0;
  for (let i = 0; i < ROAD_POINTS.length - 1; i++) {
    const p1 = ROAD_POINTS[i], p2 = ROAD_POINTS[i + 1];
    const dist = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    roadLenAcc += dist;
    if (roadLenAcc > 300) {
      roadLenAcc = 0;
      const lx = p2.x + 25, ly = p2.y;
      shadow(ctx, lx, ly + 25, 8, 4, 0.3);
      ctx.fillStyle = '#4a3825';
      ctx.fillRect(lx - 3, ly - 30, 6, 60);
      ctx.fillStyle = '#d4af37';
      ctx.fillRect(lx - 8, ly - 45, 16, 18);
      glow(ctx, lx, ly - 35, 70, '#ffcc44', 0.25 + 0.5 * timeOfDay);
    }
  }

  // 5 Landmark extras
  // Windmill at (450,750)
  shadow(ctx, 450, 750, 50, 25, 0.4);
  ctx.fillStyle = '#d1c2a5';
  ctx.beginPath();
  ctx.moveTo(415, 800); ctx.lineTo(435, 680); ctx.lineTo(465, 680); ctx.lineTo(485, 800); ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a3b2e';
  ctx.beginPath(); ctx.arc(450, 675, 25, 0, Math.PI * 2); ctx.fill();
  // Windmill sails rotating time * 0.35
  ctx.save();
  ctx.translate(450, 675);
  ctx.rotate(time * 0.35);
  ctx.fillStyle = '#f2e8c9';
  for (let a = 0; a < 4; a++) {
    ctx.rotate(Math.PI / 2);
    ctx.fillRect(-6, -100, 12, 90);
    ctx.beginPath(); ctx.moveTo(6, -90); ctx.lineTo(24, -80); ctx.lineTo(24, -30); ctx.lineTo(6, -20); ctx.fill();
  }
  ctx.restore();

  // Waterfall at (2950,1850)
  ctx.fillStyle = '#787878';
  ctx.fillRect(2890, 1750, 120, 180);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 18]);
  ctx.lineDashOffset = -time * 60;
  for (let wx = 2910; wx <= 2990; wx += 20) {
    ctx.beginPath(); ctx.moveTo(wx, 1760); ctx.lineTo(wx, 1900); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.fillStyle = '#5fb6e8';
  ctx.beginPath(); ctx.ellipse(2950, 1920, 70, 30, 0, 0, Math.PI * 2); ctx.fill();
  glow(ctx, 2950, 1915, 50, '#ffffff', 0.4);

  // Market bunting between (1180,880)-(1420,880)
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(1180, 880); ctx.quadraticCurveTo(1300, 920, 1420, 880); ctx.stroke();
  const bCols = ['#e85d75', '#f4d35e', '#438c3b', '#2f86c4'];
  for (let bx = 1200; bx < 1400; bx += 30) {
    ctx.fillStyle = bCols[(bx / 30) % bCols.length | 0];
    ctx.beginPath();
    const by = 880 + Math.sin((bx - 1180) / 240 * Math.PI) * 20;
    ctx.moveTo(bx, by); ctx.lineTo(bx + 15, by + 22); ctx.lineTo(bx + 30, by); ctx.closePath();
    ctx.fill();
  }

  // Village well at (800,1210)
  shadow(ctx, 800, 1210, 22, 11, 0.4);
  ctx.fillStyle = '#8c8275';
  ctx.beginPath(); ctx.arc(800, 1210, 20, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#3b2f2f';
  ctx.beginPath(); ctx.arc(800, 1210, 14, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5c3a21';
  ctx.fillRect(788, 1185, 4, 30); ctx.fillRect(808, 1185, 4, 30);
  ctx.fillRect(784, 1182, 32, 6);

  // Fences near farm/village
  ctx.strokeStyle = '#8a5c36'; ctx.lineWidth = 4;
  [[1300, 380, 160, 0], [700, 1100, 0, 140]].forEach(([fx, fy, flw, flh]) => {
    ctx.beginPath();
    if (flw > 0) {
      ctx.moveTo(fx, fy); ctx.lineTo(fx + flw, fy);
      ctx.moveTo(fx, fy - 8); ctx.lineTo(fx + flw, fy - 8);
      for (let p = fx; p <= fx + flw; p += 40) { ctx.moveTo(p, fy - 14); ctx.lineTo(p, fy + 4); }
    } else {
      ctx.moveTo(fx, fy); ctx.lineTo(fx, fy + flh);
      ctx.moveTo(fx - 8, fy); ctx.lineTo(fx - 8, fy + flh);
      for (let p = fy; p <= fy + flh; p += 40) { ctx.moveTo(fx - 14, p); ctx.lineTo(fx + 4, p); }
    }
    ctx.stroke();
  });

  // 6 Buildings (sorted by y)
  const sortedBldgs = [...BUILDINGS].sort((a, b) => a.y - b.y);
  sortedBldgs.forEach(b => {
    const bx = b.x, by = b.y, bw = b.w, bh = b.h;
    shadow(ctx, bx, by + bh / 2, bw / 2, bh / 4, 0.4);

    if (b.type === 'house' || b.type === 'inn' || b.type === 'barn') {
      const wallCol = b.type === 'barn' ? '#8a3b2e' : '#f3e2c2';
      const roofCol = b.type === 'inn' ? '#8a4b2a' : (b.type === 'barn' ? '#7a3b2e' : '#b5502e');
      
      // Walls
      ctx.fillStyle = wallCol;
      ctx.fillRect(bx - bw / 2, by - bh / 2, bw, bh);
      
      // Timber beams
      ctx.strokeStyle = '#5c3a21'; ctx.lineWidth = 4;
      ctx.strokeRect(bx - bw / 2, by - bh / 2, bw, bh);
      ctx.beginPath();
      ctx.moveTo(bx - bw / 2, by); ctx.lineTo(bx + bw / 2, by);
      ctx.stroke();

      // Roof trapezoid
      ctx.fillStyle = roofCol;
      ctx.beginPath();
      ctx.moveTo(bx - bw / 2 - 12, by - bh / 2);
      ctx.lineTo(bx + bw / 2 + 12, by - bh / 2);
      ctx.lineTo(bx + bw / 2, by - bh / 2 - 35);
      ctx.lineTo(bx - bw / 2, by - bh / 2 - 35);
      ctx.closePath();
      ctx.fill();

      // Shingle lines
      ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
      for (let ry = by - bh / 2 - 30; ry < by - bh / 2; ry += 8) {
        ctx.beginPath(); ctx.moveTo(bx - bw / 2, ry); ctx.lineTo(bx + bw / 2, ry); ctx.stroke();
      }

      // Chimney & smoke
      ctx.fillStyle = '#8c6e54';
      ctx.fillRect(bx + bw / 4, by - bh / 2 - 45, 14, 25);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      for (let s = 0; s < 3; s++) {
        const so = Math.sin(time * 2 + s * 2);
        ctx.beginPath();
        ctx.arc(bx + bw / 4 + 7 + so * 8, by - bh / 2 - 50 - s * 14, 6 + s * 2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Door
      ctx.fillStyle = '#5c3a21';
      ctx.beginPath();
      ctx.arc(bx, by + bh / 2, 14, Math.PI, 0);
      ctx.fillRect(bx - 14, by + bh / 2, 28, 20);
      ctx.fill();

      // Glowing windows
      ctx.fillStyle = '#ffcc44';
      ctx.fillRect(bx - bw / 3 - 8, by - 12, 16, 20);
      ctx.fillRect(bx + bw / 3 - 8, by - 12, 16, 20);
      ctx.strokeStyle = '#5c3a21'; ctx.lineWidth = 2;
      ctx.strokeRect(bx - bw / 3 - 8, by - 12, 16, 20);
      ctx.strokeRect(bx + bw / 3 - 8, by - 12, 16, 20);
      glow(ctx, bx - bw / 3, by - 2, 35, '#ffcc44', 0.3);
      glow(ctx, bx + bw / 3, by - 2, 35, '#ffcc44', 0.3);

      // Flower box dots
      ctx.fillStyle = '#e85d75';
      [bx - bw / 3, bx + bw / 3].forEach(wx => {
        ctx.fillRect(wx - 10, by + 10, 20, 5);
        for (let fx = wx - 8; fx <= wx + 8; fx += 5) {
          ctx.beginPath(); ctx.arc(fx, by + 8, 3, 0, Math.PI * 2); ctx.fill();
        }
      });

    } else if (b.type === 'stall') {
      ctx.fillStyle = '#a67c52';
      ctx.fillRect(bx - bw / 2, by, bw, bh);
      // Awning
      ctx.fillStyle = '#e85d75';
      ctx.beginPath();
      ctx.moveTo(bx - bw / 2 - 10, by); ctx.lineTo(bx + bw / 2 + 10, by);
      ctx.lineTo(bx + bw / 2, by - 30); ctx.lineTo(bx - bw / 2, by - 30); ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      for (let ax = bx - bw / 2; ax < bx + bw / 2; ax += 20) {
        ctx.beginPath(); ctx.moveTo(ax, by); ctx.lineTo(ax + 10, by); ctx.lineTo(ax + 5, by - 30); ctx.closePath(); ctx.fill();
      }
      // Crates & barrels
      ctx.fillStyle = '#8c5830';
      ctx.fillRect(bx - bw / 2 - 15, by + 5, 20, 15);
      ctx.beginPath(); ctx.arc(bx + bw / 3, by + 12, 10, 0, Math.PI * 2); ctx.fill();

    } else if (b.type === 'castle_keep') {
      ctx.fillStyle = '#828282';
      ctx.fillRect(bx - bw / 2, by - bh / 2, bw, bh);
      ctx.strokeStyle = '#5e5e5e'; ctx.lineWidth = 4;
      ctx.strokeRect(bx - bw / 2, by - bh / 2, bw, bh);
      // Towers
      [-bw / 2, bw / 2].forEach(tx => {
        ctx.fillStyle = '#737373';
        ctx.fillRect(bx + tx - 20, by - bh / 2 - 30, 40, bh + 30);
        ctx.fillStyle = '#3c5a78';
        ctx.beginPath();
        ctx.moveTo(bx + tx - 25, by - bh / 2 - 30);
        ctx.lineTo(bx + tx + 25, by - bh / 2 - 30);
        ctx.lineTo(bx + tx, by - bh / 2 - 70);
        ctx.closePath();
        ctx.fill();
      });
      // Arched gate
      ctx.fillStyle = '#2b2b2b';
      ctx.beginPath(); ctx.arc(bx, by + bh / 2, 22, Math.PI, 0); ctx.fill();
      ctx.fillRect(bx - 22, by, 44, bh / 2);

    } else if (b.type === 'wall') {
      ctx.fillStyle = '#787878';
      ctx.fillRect(bx - bw / 2, by - bh / 2, bw, bh);
      ctx.fillStyle = '#5c5c5c';
      for (let wx = bx - bw / 2; wx < bx + bw / 2; wx += 24) {
        ctx.fillRect(wx, by - bh / 2 - 12, 14, 12);
      }

    } else if (b.type === 'pillar') {
      ctx.fillStyle = '#9e9e9e';
      ctx.fillRect(bx - 12, by - 40, 24, 80);
      ctx.fillStyle = '#438c3b';
      for (let py = by - 30; py < by + 30; py += 12) {
        ctx.beginPath(); ctx.arc(bx + (py % 2 === 0 ? 12 : -12), py, 6, 0, Math.PI * 2); ctx.fill();
      }

    } else if (b.type === 'shrine_structure') {
      ctx.fillStyle = '#a68c76';
      ctx.fillRect(bx - 60, by + 20, 120, 25);
      ctx.fillRect(bx - 45, by, 90, 20);
      // Red pillars
      ctx.fillStyle = '#b83b3b';
      ctx.fillRect(bx - 35, by - 60, 14, 65);
      ctx.fillRect(bx + 21, by - 60, 14, 65);
      // 3-tier curved roofs dark teal/gold
      [-60, -30, 0].forEach((ro, idx) => {
        const rw = 150 - idx * 25;
        ctx.fillStyle = '#1c5e6b';
        ctx.beginPath();
        ctx.moveTo(bx - rw / 2, by - 60 - idx * 30);
        ctx.lineTo(bx + rw / 2, by - 60 - idx * 30);
        ctx.lineTo(bx + rw / 2 + 10, by - 80 - idx * 30);
        ctx.lineTo(bx - rw / 2 - 10, by - 80 - idx * 30);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(bx - rw / 2 - 10, by - 80 - idx * 30); ctx.lineTo(bx + rw / 2 + 10, by - 80 - idx * 30); ctx.stroke();
      });
      // Giant glowing amber lantern center
      glow(ctx, bx, by - 40, 240, '#ffaa22', 0.5);
      ctx.fillStyle = '#ffbb33';
      ctx.beginPath(); ctx.arc(bx, by - 40, 18, 0, Math.PI * 2); ctx.fill();
      // Floating mini lanterns 8 bobbing
      for (let m = 0; m < 8; m++) {
        const ma = time * 2 + m * (Math.PI / 4);
        const mx = bx + Math.cos(ma) * 70, my = (by - 50) + Math.sin(ma * 2) * 15;
        ctx.fillStyle = '#ffcc44';
        ctx.beginPath(); ctx.arc(mx, my, 6, 0, Math.PI * 2); ctx.fill();
        glow(ctx, mx, my, 25, '#ffaa22', 0.4);
      }
    }
  });

  // 7 Scenery sorted y
    const sortedScenery=[...(scenery.trees||[]).map(t=>({...t,type:t.type==='pine'?'pine':'tree'})),...(scenery.rocks||[]).map(r=>({...r,type:'rock'})),...(scenery.flowers||[]).map(f=>({...f,type:'flower',size:8}))].sort((a,b)=>a.y-b.y);
  sortedScenery.forEach(s => {
    const sx = s.x, sy = s.y, sz = (s.size || 28) / 28;
    if (s.type === 'tree') {
      shadow(ctx, sx, sy, 22 * sz, 11 * sz, 0.35);
      ctx.fillStyle = '#5c3a21';
      ctx.fillRect(sx - 4 * sz, sy - 30 * sz, 8 * sz, 32 * sz);
      const cCols = ['#2d6a30', '#3a8a3e', '#4ba350'];
      cCols.forEach((col, ci) => {
        ctx.fillStyle = col;
        ctx.beginPath();
        ctx.arc(sx + (ci - 1) * 12 * sz, sy - 40 * sz - ci * 8 * sz, 20 * sz, 0, Math.PI * 2);
        ctx.fill();
      });
    } else if (s.type === 'pine') {
      shadow(ctx, sx, sy, 16 * sz, 8 * sz, 0.35);
      ctx.fillStyle = '#4a321a';
      ctx.fillRect(sx - 3 * sz, sy - 25 * sz, 6 * sz, 27 * sz);
      ctx.fillStyle = '#1e3f20';
      [0, 1, 2].forEach(pi => {
        ctx.beginPath();
        ctx.moveTo(sx, sy - 50 * sz - pi * 15 * sz);
        ctx.lineTo(sx - 20 * sz - pi * 4 * sz, sy - 25 * sz - pi * 15 * sz);
        ctx.lineTo(sx + 20 * sz + pi * 4 * sz, sy - 25 * sz - pi * 15 * sz);
        ctx.closePath();
        ctx.fill();
      });
    } else if (s.type === 'rock') {
      shadow(ctx, sx, sy, 18 * sz, 9 * sz, 0.3);
      ctx.fillStyle = '#7a7a7a';
      ctx.beginPath();
      ctx.moveTo(sx - 15 * sz, sy);
      ctx.lineTo(sx - 10 * sz, sy - 18 * sz);
      ctx.lineTo(sx + 8 * sz, sy - 22 * sz);
      ctx.lineTo(sx + 18 * sz, sy - 5 * sz);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#a1a1a1';
      ctx.beginPath();
      ctx.moveTo(sx - 10 * sz, sy - 18 * sz);
      ctx.lineTo(sx + 8 * sz, sy - 22 * sz);
      ctx.lineTo(sx + 2 * sz, sy - 8 * sz);
      ctx.closePath();
      ctx.fill();
    } else if (s.type === 'flower') {
      ctx.strokeStyle = '#438c3b'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx, sy - 14); ctx.stroke();
      ctx.fillStyle = '#e85d75';
      for (let p = 0; p < 5; p++) {
        const pa = p * ((Math.PI * 2) / 5);
        ctx.beginPath(); ctx.arc(sx + Math.cos(pa) * 5, sy - 14 + Math.sin(pa) * 5, 4, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#f4d35e';
      ctx.beginPath(); ctx.arc(sx, sy - 14, 3, 0, Math.PI * 2); ctx.fill();
    } else if (s.type === 'grass') {
      ctx.strokeStyle = '#57b04e'; ctx.lineWidth = 2.5;
      [-4, 0, 4].forEach(off => {
        ctx.beginPath(); ctx.moveTo(sx + off, sy); ctx.lineTo(sx + off + (off * 1.5), sy - 12); ctx.stroke();
      });
    }
  });

  // 8 Shards not found
  shards.forEach(sh => {
    if (!sh.found) {
      const bob = Math.sin(time * 4 + sh.x) * 8;
      shadow(ctx, sh.x, sh.y + 10, 14, 7, 0.3);
      glow(ctx, sh.x, sh.y + bob, 46, '#ffcc44', 0.6);
      ctx.save();
      ctx.translate(sh.x, sh.y + bob);
      ctx.rotate(time * 2);
      ctx.fillStyle = '#ffe873';
      ctx.beginPath();
      ctx.moveTo(0, -18); ctx.lineTo(12, 0); ctx.lineTo(0, 18); ctx.lineTo(-12, 0);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(0, -10); ctx.lineTo(6, 0); ctx.lineTo(0, 10); ctx.lineTo(-6, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  });

  // 9 Slimes
  slimes.forEach(sl => {
    const sq = Math.sin(time * 6 + sl.x * 0.05) * 4;
    shadow(ctx, sl.x, sl.y + 8, 16, 8, 0.35);
    const sg = ctx.createRadialGradient(sl.x - 3, sl.y - 8 + sq, 2, sl.x, sl.y + sq, 18);
    sg.addColorStop(0, '#c678dd');
    sg.addColorStop(1, '#883997');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.ellipse(sl.x, sl.y + sq, 18 - sq * 0.5, 14 + sq * 0.5, 0, 0, Math.PI * 2);
    ctx.fill();
    // Highlight
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.ellipse(sl.x - 5, sl.y - 4 + sq, 5, 3, -0.4, 0, Math.PI * 2); ctx.fill();
    // Eyes & Mouth
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(sl.x - 6, sl.y - 2 + sq, 4, 5);
    ctx.fillRect(sl.x + 2, sl.y - 2 + sq, 4, 5);
    ctx.fillStyle = '#000000';
    ctx.fillRect(sl.x - 5, sl.y - 1 + sq, 2, 3);
    ctx.fillRect(sl.x + 3, sl.y - 1 + sq, 2, 3);

    // HP bar if damaged
    if (sl.hp < sl.maxHp) {
      ctx.fillStyle = 'rgba(0,0,0,0.6)';
      ctx.fillRect(sl.x - 14, sl.y - 25, 28, 5);
      ctx.fillStyle = '#e85d75';
      ctx.fillRect(sl.x - 13, sl.y - 24, 26 * (sl.hp / sl.maxHp), 3);
    }
  });

  // 10 NPCs
  NPCS.forEach(npc => {
    const sx = npc.x - camX + cw / 2, sy = npc.y - camY + ch / 2;
    if (sx < -100 || sx > cw + 100 || sy < -100 || sy > ch + 100) return;

    shadow(ctx, npc.x, npc.y, 14, 7, 0.35);
    // Robe
    ctx.fillStyle = npc.color || '#3b708a';
    ctx.beginPath();
    ctx.moveTo(npc.x, npc.y - 24);
    ctx.lineTo(npc.x + 14, npc.y + 12);
    ctx.lineTo(npc.x - 14, npc.y + 12);
    ctx.closePath();
    ctx.fill();
    // Belt
    ctx.fillStyle = '#2b2118';
    ctx.fillRect(npc.x - 12, npc.y - 2, 24, 4);
    // Head
    ctx.fillStyle = '#e0ac69';
    ctx.beginPath(); ctx.arc(npc.x, npc.y - 30, 10, 0, Math.PI * 2); ctx.fill();

    // Hat / hair by id
    ctx.fillStyle = '#ffffff';
    if (npc.id === 'elder') {
      ctx.fillRect(npc.x - 12, npc.y - 34, 24, 14);
    } else if (npc.id === 'merchant') {
      ctx.fillStyle = '#b5502e';
      ctx.beginPath(); ctx.arc(npc.x, npc.y - 36, 10, Math.PI, 0); ctx.fill();
    } else if (npc.id === 'miller') {
      ctx.fillStyle = '#d1c2a5';
      ctx.fillRect(npc.x - 10, npc.y - 42, 20, 10);
    } else if (npc.id === 'hermit') {
      ctx.fillStyle = '#52433d';
      ctx.beginPath(); ctx.arc(npc.x, npc.y - 32, 12, Math.PI, 0); ctx.fill();
    } else if (npc.id === 'scholar') {
      ctx.fillStyle = '#2b3b5c';
      ctx.fillRect(npc.x - 11, npc.y - 40, 22, 8);
    } else if (npc.id === 'captain') {
      ctx.fillStyle = '#787878';
      ctx.beginPath(); ctx.arc(npc.x, npc.y - 34, 11, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#e85d75';
      ctx.fillRect(npc.x - 3, npc.y - 50, 6, 16);
    } else if (npc.id === 'fisherman') {
      ctx.fillStyle = '#f4d35e';
      ctx.beginPath(); ctx.arc(npc.x, npc.y - 34, 10, Math.PI, 0); ctx.fill();
    }

    // Label pill above (skip if screen y < 130 or under HUD corners)
    if (sy > 130 && !(sx < 180 && sy < 120)) {
      label(ctx, npc.name, npc.x, npc.y - 52);
    }
  });

  // 11 Horse + Hero
  ctx.save();
  const hx = hero.x, hy = hero.y;
  const facing = hero.facing || 1;

  if (hero.riding) {
    // Horse
    shadow(ctx, horse.x, horse.y + 4, 26, 13, 0.4);
    ctx.fillStyle = '#8c5830';
    ctx.beginPath(); ctx.ellipse(horse.x, horse.y, 24, 14, 0, 0, Math.PI * 2); ctx.fill();
    // Neck & Head
    ctx.beginPath(); ctx.moveTo(horse.x + 14, horse.y - 4); ctx.lineTo(horse.x + 24, horse.y - 20); ctx.lineTo(horse.x + 30, horse.y - 16); ctx.lineTo(horse.x + 18, horse.y + 2); ctx.closePath(); ctx.fill();
    // Mane & Tail
    ctx.fillStyle = '#3b2513';
    ctx.fillRect(horse.x + 12, horse.y - 18, 4, 14);
    ctx.fillRect(horse.x - 24, horse.y - 2, 6, 18);
    // Legs trot
    const trot = Math.sin(time * 10) * 8;
    ctx.strokeStyle = '#734623'; ctx.lineWidth = 5; ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(horse.x - 12, horse.y + 10); ctx.lineTo(horse.x - 12 + trot, horse.y + 24);
    ctx.moveTo(horse.x + 12, horse.y + 10); ctx.lineTo(horse.x + 12 - trot, horse.y + 24);
    ctx.stroke();
    // Saddle
    ctx.fillStyle = '#b5502e'; ctx.fillRect(horse.x - 8, horse.y - 15, 16, 8);
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 1.5; ctx.strokeRect(horse.x - 8, horse.y - 15, 16, 8);

    // Hero riding offset
    ctx.save();
    ctx.translate(hx, hy - 14);
    ctx.scale(1.35, 1.35);
    if (facing < 1) ctx.scale(-1, 1);
    shadow(ctx, 0, 16, 12, 6, 0.3);
    // Teal cloak
    ctx.fillStyle = '#2f7a8a';
    ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(12, 16); ctx.lineTo(-12, 16); ctx.closePath(); ctx.fill();
    // Head & Hair
    ctx.fillStyle = '#e0ac69'; ctx.beginPath(); ctx.arc(0, -14, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5c3a21'; ctx.beginPath(); ctx.arc(0, -17, 8, Math.PI, 0); ctx.fill();
    // Amber scarf flutter
    ctx.fillStyle = '#e0a96d';
    ctx.fillRect(-10 + Math.sin(time * 12) * 3, -8, 12, 4);
    ctx.restore();

  } else {
    // Hero walking/standing
    shadow(ctx, hx, hy + 12, 14, 7, 0.4);
    ctx.save();
    ctx.translate(hx, hy);
    ctx.scale(1.35, 1.35);
    if (facing < 1) ctx.scale(-1, 1);

    // Teal cloak trapezoid
    ctx.fillStyle = '#2f7a8a';
    ctx.beginPath();
    ctx.moveTo(0, -14); ctx.lineTo(10, 12); ctx.lineTo(-10, 12); ctx.closePath();
    ctx.fill();
    // Belt
    ctx.fillStyle = '#1c1714'; ctx.fillRect(-8, 2, 16, 3);
    // Head & Hair
    ctx.fillStyle = '#e0ac69'; ctx.beginPath(); ctx.arc(0, -22, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#5c3a21'; ctx.beginPath(); ctx.arc(0, -25, 9, Math.PI, 0); ctx.fill();
    // Amber scarf flutter
    ctx.fillStyle = '#e0a96d';
    ctx.fillRect(-12 + Math.sin(time * 12) * 4, -14, 14, 5);

    // Sword in right hand
    ctx.fillStyle = '#b8860b'; ctx.fillRect(10, -4, 4, 14);
    ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 2; ctx.strokeRect(10, -4, 4, 14);

    // Swing effect
    if (hero.swingTimer > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(16, -2, 24, -Math.PI * 0.75, Math.PI * 0.25);
      ctx.stroke();
    }

    // Lantern left hand
    ctx.fillStyle = '#4a3825'; ctx.fillRect(-14, -4, 6, 8);
    glow(ctx, -11, 0, 60, '#ffcc44', 0.4);

    ctx.restore();
  }
  ctx.restore();

  // 12 Landmark labels
  LANDMARKS.forEach(l => {
    if (Math.abs(l.x - camX) < 700 && Math.abs(l.y - camY) < 700) {
      const lsx = l.x - camX + cw / 2, lsy = l.y - camY + ch / 2;
      if (lsy > 170 && !(lsx < 180 && lsy < 120)) {
        label(ctx, l.name, l.x, l.y - 118);
      }
    }
  });

  // 13 Fireflies if timeOfDay > 0.35
  if (timeOfDay > 0.35) {
    ctx.fillStyle = '#ffff66';
    for (let f = 0; f < 70; f++) {
      const fx = camX + (rnd(f * 13) - 0.5) * cw * 1.4 + Math.sin(time * 3 + f) * 15;
      const fy = camY + (rnd(f * 13 + 1) - 0.5) * ch * 1.4 + Math.cos(time * 2 + f) * 15;
      ctx.globalAlpha = (0.3 + 0.7 * rnd(f * 13 + 2)) * timeOfDay;
      ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  ctx.restore(); // restore world camera transform

  // Screen-space overlays
  if (timeOfDay > 0) {
    ctx.save();
    ctx.fillStyle = `rgba(16,20,60,${timeOfDay * 0.58})`;
    ctx.fillRect(0, 0, cw, ch);
    ctx.restore();
  }

  // Warm vignette
  ctx.save();
  const vig = ctx.createRadialGradient(cw / 2, ch / 2, Math.min(cw, ch) * 0.35, cw / 2, ch / 2, Math.max(cw, ch) * 0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(30,18,4,0.34)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, cw, ch);
  ctx.restore();

  // Draw HUD, Dialogue, BigMap
  drawHUD(ctx, canvas, state);
  drawDialogue(ctx, canvas, state);
  drawBigMap(ctx, canvas, state);
}
