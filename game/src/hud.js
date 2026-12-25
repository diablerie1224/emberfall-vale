import { WORLD_WIDTH, WORLD_HEIGHT, LANDMARKS, ROAD_POINTS } from './world.js';
import { ART_PORTRAITS, ART_MAP } from './art.js';
const imgP = new Image(); imgP.src = ART_PORTRAITS;
const imgMap = new Image(); imgMap.src = ART_MAP;

let lastPulse = 0;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function wrap(ctx, text, x, y, maxW, lh) {
  const words = String(text || '').split(' ');
  let line = '';
  let curY = y;
  const lines = [];
  for (let i = 0; i < words.length; i++) {
    const testLine = line + words[i] + ' ';
    const metrics = ctx.measureText(testLine);
    if (metrics.width > maxW && i > 0) {
      lines.push({ text: line.trim(), x, y: curY });
      line = words[i] + ' ';
      curY += lh;
    } else {
      line = testLine;
    }
  }
  if (line.trim().length > 0) {
    lines.push({ text: line.trim(), x, y: curY });
  }
  return lines;
}

function panel(ctx, x, y, w, h) {
  ctx.save();
  rr(ctx, x, y, w, h, 8);
  ctx.fillStyle = 'rgba(18, 22, 14, 0.82)';
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#d4af37';
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(212, 175, 55, 0.3)';
  rr(ctx, x + 2, y + 2, w - 4, h - 4, 6);
  ctx.stroke();
  ctx.restore();
}

function drawRiver(ctx, scaleX, scaleY) {
  ctx.beginPath();
  ctx.moveTo(1200 * scaleX, 0);
  ctx.bezierCurveTo(1400 * scaleX, 800 * scaleY, 900 * scaleX, 1500 * scaleY, 1300 * scaleX, WORLD_HEIGHT * scaleY);
  ctx.strokeStyle = 'rgba(70, 130, 180, 0.7)';
  ctx.lineWidth = 5;
  ctx.stroke();
}

export function drawHUD(ctx, canvas, state) {
  const hero = state.hero || { x: 0, y: 0, hp: 100, maxHp: 100, stamina: 100, maxStamina: 100 };
  const shards = state.shards || [];
  const foundShards = shards.filter(s => s.found).length;
  const quest = state.quest || { title: 'The Lantern Road', objective: 'Explore Emberfall Vale and find the lost shards.' };
  const time = state.time || 0;

  // Top-Left Panel (HP, STM, Shards)
  panel(ctx, 16, 16, 250, 104);
  
  // HP Bar
  ctx.fillStyle = '#b22222';
  rr(ctx, 28, 28, 200, 12, 4);
  ctx.fill();
  const hpRatio = Math.max(0, Math.min(1, hero.hp / (hero.maxHp || 100)));
  const hpGrad = ctx.createLinearGradient(28, 0, 228, 0);
  hpGrad.addColorStop(0, '#e74c3c');
  hpGrad.addColorStop(1, '#c0392b');
  ctx.fillStyle = hpGrad;
  rr(ctx, 28, 28, 200 * hpRatio, 12, 4);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 10px sans-serif';
  ctx.fillText(`HP: ${Math.ceil(hero.hp)}/${hero.maxHp}`, 34, 37);

  // Stamina Bar
  ctx.fillStyle = '#2c3e50';
  rr(ctx, 28, 46, 200, 10, 4);
  ctx.fill();
  const stRatio = Math.max(0, Math.min(1, (hero.stamina || 100) / (hero.maxStamina || 100)));
  const stGrad = ctx.createLinearGradient(28, 0, 228, 0);
  stGrad.addColorStop(0, '#3498db');
  stGrad.addColorStop(1, '#2980b9');
  ctx.fillStyle = stGrad;
  rr(ctx, 28, 46, 200 * stRatio, 10, 4);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 9px sans-serif';
  ctx.fillText(`STM`, 34, 54);

  // Shards count
  ctx.fillStyle = '#d4af37';
  ctx.beginPath();
  ctx.moveTo(36, 78);
  ctx.lineTo(44, 70);
  ctx.lineTo(52, 78);
  ctx.lineTo(44, 86);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(`Lantern Shards: ${foundShards} / 12`, 60, 83);

  // Top-Right Quest Panel
  const qWidth = 320;
  const qHeight = 104;
  const qX = canvas.width - qWidth - 16;
  const qY = 16;
  panel(ctx, qX, qY, qWidth, qHeight);

  // Elder portrait crop
  if (imgP && imgP.complete && imgP.naturalWidth > 0) {
    ctx.save();
    rr(ctx, qX + 8, qY + 12, 64, 80, 6);
    ctx.clip();
    const natW = imgP.naturalWidth;
    const natH = imgP.naturalHeight;
    ctx.drawImage(imgP, natW * 0.25, 0, natW * 0.25, natH, qX + 8, qY + 12, 64, 80);
    ctx.restore();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 1.5;
    rr(ctx, qX + 8, qY + 12, 64, 80, 6);
    ctx.stroke();
  }

  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('ACTIVE QUEST', qX + 82, qY + 28);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(quest.title, qX + 82, qY + 48);

  ctx.fillStyle = '#dddddd';
  ctx.font = '13px sans-serif';
  const objLines = wrap(ctx, quest.objective, qX + 82, qY + 66, qWidth - 94, 16);
  for (let l of objLines) {
    ctx.fillText(l.text, l.x, l.y);
  }

  // Bottom-Left Minimap
  const mmW = 156;
  const mmH = 156;
  const mmX = 16;
  const mmY = canvas.height - mmH - 16;
  panel(ctx, mmX, mmY, mmW, mmH);

  ctx.save();
  rr(ctx, mmX + 4, mmY + 4, mmW - 8, mmH - 8, 6);
  ctx.clip();
  ctx.fillStyle = '#1c2818';
  ctx.fillRect(mmX + 4, mmY + 4, mmW - 8, mmH - 8);

  const scaleX = (mmW - 8) / WORLD_WIDTH;
  const scaleY = (mmH - 8) / WORLD_HEIGHT;

  // River on minimap
  drawRiver(ctx, scaleX, scaleY);

  // Road on minimap
  if (ROAD_POINTS && ROAD_POINTS.length > 0) {
    ctx.beginPath();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    for (let i = 0; i < ROAD_POINTS.length; i++) {
      const pt = ROAD_POINTS[i];
      const rx = mmX + 4 + pt.x * scaleX;
      const ry = mmY + 4 + pt.y * scaleY;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }

  // Landmarks on minimap
  for (let lm of LANDMARKS) {
    ctx.fillStyle = '#d4af37';
    ctx.beginPath();
    ctx.arc(mmX + 4 + lm.x * scaleX, mmY + 4 + lm.y * scaleY, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hero on minimap
  const hx = mmX + 4 + hero.x * scaleX;
  const hy = mmY + 4 + hero.y * scaleY;
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(hx, hy, 4, 0, Math.PI * 2);
  ctx.fill();

  // Pulse ring
  const pulse = (Math.sin(time * 4) + 1) * 6;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(hx, hy, 4 + pulse * 0.5, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();

  // Minimap Title
  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 11px sans-serif';
  ctx.fillText('VALE MAP (M)', mmX + 12, mmY + 18);

  // Bottom-Center Controls Pill
  const pillW = 520;
  const pillH = 30;
  const pillX = (canvas.width - pillW) / 2;
  const pillY = canvas.height - pillH - 16;
  panel(ctx, pillX, pillY, pillW, pillH);
  ctx.fillStyle = '#ffffff';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WASD Move · Shift Sprint · F Horse · Space Attack · E Talk · M Map', pillX + pillW / 2, pillY + 20);
  ctx.textAlign = 'left';

  // Shot Mode Title Plate
  if (state.shotMode === 'cover') {
    const spW = 460;
    const spH = 74;
    const spX = (canvas.width - spW) / 2;
    const spY = 24;
    panel(ctx, spX, spY, spW, spH);
    ctx.save();
    ctx.textAlign = 'center';
    ctx.fillStyle = '#d4af37';
    ctx.font = 'bold 34px Georgia, serif';
    ctx.fillText('EMBERFALL VALE', spX + spW / 2, spY + 36);
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'italic 16px Georgia, serif';
    ctx.fillText('The Lantern Road', spX + spW / 2, spY + 58);
    ctx.restore();
  }
}

export function drawDialogue(ctx, canvas, state) {
  if (state.activeDialogue === null || !state.dialogueNpc) return;
  const npc = state.dialogueNpc;
  const dList = npc.dialogue || [];
  const idx = state.activeDialogue;
  if (idx < 0 || idx >= dList.length) return;

  const dW = canvas.width - 286;
  const dH = 132;
  const dX = 196;
  const dY = canvas.height - 168;

  panel(ctx, dX, dY, dW, dH);

  // Portrait crop based on NPC id
  if (imgP && imgP.complete && imgP.naturalWidth > 0) {
    ctx.save();
    rr(ctx, dX + 14, dY + 14, 104, 104, 6);
    ctx.clip();
    const natW = imgP.naturalWidth;
    const natH = imgP.naturalHeight;
    let sxFrac = 0;
    const id = (npc.id || '').toLowerCase();
    if (id.includes('elder') || id.includes('sage')) sxFrac = 0.25;
    else if (id.includes('merchant') || id.includes('trader')) sxFrac = 0.50;
    else if (id.includes('fisherman') || id.includes('angler')) sxFrac = 0.75;
    
    ctx.drawImage(imgP, natW * sxFrac, 0, natW * 0.25, natH, dX + 14, dY + 14, 104, 104);
    ctx.restore();

    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    rr(ctx, dX + 14, dY + 14, 104, 104, 6);
    ctx.stroke();
  }

  // Name
  ctx.fillStyle = '#d4af37';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(npc.name || 'NPC', dX + 134, dY + 38);

  // Dialogue text
  ctx.fillStyle = '#ffffff';
  ctx.font = '17px sans-serif';
  const textLines = wrap(ctx, dList[idx], dX + 134, dY + 68, dW - 160, 24);
  for (let l of textLines) {
    ctx.fillText(l.text, l.x, l.y);
  }

  // Hint
  ctx.fillStyle = '#d4af37';
  ctx.font = '13px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('E / Space ▸', dX + dW - 16, dY + dH - 14);
  ctx.textAlign = 'left';
}

export function drawBigMap(ctx, canvas, state) {
  if (!state.mapOpen) return;

  // Dim full canvas
  ctx.fillStyle = 'rgba(5, 8, 5, 0.72)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const bmW = Math.min(900, canvas.width - 40);
  const bmH = Math.min(620, canvas.height - 40);
  const bmX = (canvas.width - bmW) / 2;
  const bmY = (canvas.height - bmH) / 2;

  // Panel background
  panel(ctx, bmX, bmY, bmW, bmH);

  // Map drawing area inset
  const insetL = 50;
  const insetR = 50;
  const insetT = 96;
  const insetB = 56;
  const mapW = bmW - insetL - insetR;
  const mapH = bmH - insetT - insetB;
  const mapX = bmX + insetL;
  const mapY = bmY + insetT;

  ctx.save();
  rr(ctx, mapX, mapY, mapW, mapH, 8);
  ctx.clip();

  // imgMap cover-crop
  if (imgMap && imgMap.complete && imgMap.naturalWidth > 0) {
    const nw = imgMap.naturalWidth;
    const nh = imgMap.naturalHeight;
    const imgAspect = nw / nh;
    const boxAspect = mapW / mapH;
    let dw = mapW, dh = mapH, dx = mapX, dy = mapY;
    if (imgAspect > boxAspect) {
      dw = mapH * imgAspect;
      dx = mapX - (dw - mapW) / 2;
    } else {
      dh = mapW / imgAspect;
      dy = mapY - (dh - mapH) / 2;
    }
    ctx.drawImage(imgMap, dx, dy, dw, dh);
  } else {
    ctx.fillStyle = '#1c2818';
    ctx.fillRect(mapX, mapY, mapW, mapH);
  }

  // Warm overlay
  ctx.fillStyle = 'rgba(60, 40, 10, 0.18)';
  ctx.fillRect(mapX, mapY, mapW, mapH);

  const scaleX = mapW / WORLD_WIDTH;
  const scaleY = mapH / WORLD_HEIGHT;

  // River
  drawRiver(ctx, scaleX, scaleY);

  // Roads
  if (ROAD_POINTS && ROAD_POINTS.length > 0) {
    ctx.beginPath();
    ctx.strokeStyle = '#4a2e12';
    ctx.lineWidth = 4;
    for (let i = 0; i < ROAD_POINTS.length; i++) {
      const pt = ROAD_POINTS[i];
      const rx = mapX + pt.x * scaleX;
      const ry = mapY + pt.y * scaleY;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    for (let i = 0; i < ROAD_POINTS.length; i++) {
      const pt = ROAD_POINTS[i];
      const rx = mapX + pt.x * scaleX;
      const ry = mapY + pt.y * scaleY;
      if (i === 0) ctx.moveTo(rx, ry);
      else ctx.lineTo(rx, ry);
    }
    ctx.stroke();
  }

  // Landmarks & Labels
  for (let i = 0; i < LANDMARKS.length; i++) {
    const lm = LANDMARKS[i];
    const lx = mapX + lm.x * scaleX;
    const ly = mapY + lm.y * scaleY;

    ctx.fillStyle = '#d4af37';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(lx, ly, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Label with parchment halo shadow
    ctx.save();
    ctx.font = 'bold 13px sans-serif';
    ctx.fillStyle = '#2a1c08';
    ctx.shadowColor = '#f5e6d3';
    ctx.shadowBlur = 4;
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = 0;
    const offsetY = i % 2 === 0 ? -12 : 20;
    ctx.textAlign = 'center';
    ctx.fillText(lm.name || `Landmark ${i+1}`, lx, ly + offsetY);
    ctx.restore();
  }

  // Hero marker
  const hero = state.hero || { x: 0, y: 0 };
  const hx = mapX + hero.x * scaleX;
  const hy = mapY + hero.y * scaleY;

  ctx.fillStyle = '#e74c3c';
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(hx, hy, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  const time = state.time || 0;
  const ringR = 7 + (Math.sin(time * 4) + 1) * 8;
  ctx.strokeStyle = 'rgba(231, 76, 60, 0.7)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(hx, hy, ringR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.save();
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#e74c3c';
  ctx.shadowColor = '#f5e6d3';
  ctx.shadowBlur = 4;
  ctx.fillText('YOU', hx + 12, hy + 4);
  ctx.restore();

  ctx.restore(); // End map clip

  // Gold double frame for Big Map panel
  ctx.save();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#d4af37';
  rr(ctx, bmX, bmY, bmW, bmH, 10);
  ctx.stroke();
  rr(ctx, bmX + 4, bmY + 4, bmW - 8, bmH - 8, 8);
  ctx.stroke();
  ctx.restore();

  // Title & Subtitle with parchment halo & gold title
  ctx.save();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.shadowColor = '#000000';
  ctx.shadowBlur = 8;
  ctx.font = 'bold 36px Georgia, serif';
  ctx.fillText('EMBERFALL VALE', bmX + bmW / 2, bmY + 42);

  ctx.font = '15px Georgia, serif';
  ctx.fillStyle = '#f0d080';
  ctx.fillText('The Lantern Road · 10 Landmarks · 12 Lantern Shards', bmX + bmW / 2, bmY + 68);
  ctx.restore();

  // Legend bottom
  ctx.save();
  ctx.fillStyle = '#ffd76a';
  ctx.shadowColor = '#000000';
  ctx.shadowBlur = 4;
  ctx.font = '13px sans-serif';
  ctx.fillText('● Landmark   ● You   — Golden Road   — River', bmX + 24, bmY + bmH - 22);

  ctx.textAlign = 'right';
  ctx.fillText('M / Click map to mark route', bmX + bmW - 24, bmY + bmH - 22);
  ctx.textAlign = 'left';
  ctx.restore();
}