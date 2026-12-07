// Every pixel of Warung Senja is drawn here, in code: the dusk sky, the wooden stall,
// Pak Darto behind his counter, the orange cat on its mat, the hotspots that invite a
// click, the dialogue box and the inventory strip. No image files, no network.
import { FIELD, FONT, FONT_DISPLAY, HOTSPOTS, INVENTORY, PALETTE } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, activeHotspots, itemInfo, objective } from './world.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, str, x, y, size, color, font = FONT, align = 'left', weight = '') {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function wrapText(ctx, str, x, y, maxWidth, lineHeight, size, color) {
  ctx.fillStyle = color;
  ctx.font = `${size}px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  const words = str.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawSky(ctx, world) {
  const g = ctx.createLinearGradient(0, 0, 0, 460);
  g.addColorStop(0, PALETTE.skyTop);
  g.addColorStop(0.55, PALETTE.skyMid);
  g.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, 470);
  // Low sun, half-sunk behind the rooftops.
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(1010, 392, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 217, 122, 0.25)';
  ctx.beginPath();
  ctx.arc(1010, 392, 74, 0, Math.PI * 2);
  ctx.fill();
  // Slow clouds.
  ctx.fillStyle = 'rgba(255, 190, 150, 0.35)';
  for (const [cx, cy, cw] of [[180, 120, 220], [520, 80, 180], [820, 150, 240]]) {
    ctx.beginPath();
    ctx.ellipse(cx + Math.sin(world.time * 0.05 + cx) * 8, cy, cw / 2, 16, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Rooftops on the horizon.
  ctx.fillStyle = '#3a1f4d';
  ctx.beginPath();
  ctx.moveTo(0, 470);
  ctx.lineTo(0, 420);
  ctx.lineTo(120, 420);
  ctx.lineTo(190, 380);
  ctx.lineTo(260, 420);
  ctx.lineTo(420, 420);
  ctx.lineTo(470, 395);
  ctx.lineTo(540, 420);
  ctx.lineTo(1280, 420);
  ctx.lineTo(1280, 470);
  ctx.closePath();
  ctx.fill();
  // Fireflies waking up as the light fades.
  for (const f of world.fireflies) {
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(world.time * f.speed + f.phase));
    ctx.fillStyle = `rgba(255, 230, 130, ${tw.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(f.x + Math.sin(world.time * 0.3 + f.phase) * 10, f.y, f.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // String lights across the top of the frame.
  ctx.strokeStyle = '#2c1a12';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.quadraticCurveTo(640, 110, 1280, 40);
  ctx.stroke();
  for (let i = 0; i < 14; i += 1) {
    const t = i / 13;
    const x = t * 1280;
    const y = 40 + (110 - 40) * 4 * t * (1 - t) * 0.9 + 14;
    const colors = ['#ffd97a', '#ff9d6b', '#9be8c8'];
    const flicker = 0.75 + 0.25 * Math.sin(world.time * 2 + i * 1.7);
    ctx.fillStyle = colors[i % 3];
    ctx.globalAlpha = flicker;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawGround(ctx) {
  ctx.fillStyle = '#5a3a22';
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(0, FIELD.groundY, FIELD.width, 8);
  // Scattered stones and grass tufts.
  ctx.fillStyle = '#4a2f1d';
  for (const [x, y, w] of [[80, 640, 26], [520, 668, 34], [900, 640, 22], [1180, 672, 30], [240, 690, 28]]) {
    ctx.beginPath();
    ctx.ellipse(x, y, w / 2, 6, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#7a9a4d';
  ctx.lineWidth = 2;
  for (const [x, y] of [[150, 630], [700, 690], [1050, 690], [60, 690]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 5, y - 12);
    ctx.moveTo(x + 4, y);
    ctx.lineTo(x + 8, y - 10);
    ctx.stroke();
  }
}

function drawDoor(ctx, world) {
  // Bamboo door on the left, slightly ajar with warm light spilling out.
  ctx.fillStyle = '#3a2412';
  ctx.fillRect(46, 198, 130, 348);
  ctx.fillStyle = '#c9a35f';
  for (let i = 0; i < 6; i += 1) ctx.fillRect(54 + i * 20, 206, 14, 332);
  ctx.strokeStyle = '#7a5a30';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(54, 300);
  ctx.lineTo(170, 300);
  ctx.moveTo(54, 420);
  ctx.lineTo(170, 420);
  ctx.stroke();
  ctx.fillStyle = '#2c1a12';
  ctx.beginPath();
  ctx.arc(158, 372, 7, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'PINTU', 111, 190, 13, PALETTE.muted, FONT, 'center', '600');
}

function drawEtalase(ctx, world) {
  const x = 1082;
  const y = 168;
  const w = 162;
  const h = 252;
  ctx.fillStyle = PALETTE.woodDark;
  rr(ctx, x - 6, y - 6, w + 12, h + 12, 8);
  ctx.fill();
  // Glass front with a diagonal shine.
  ctx.fillStyle = PALETTE.glass;
  rr(ctx, x, y, w, h, 6);
  ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.18)';
  ctx.beginPath();
  ctx.moveTo(x + 18, y + h);
  ctx.lineTo(x + 70, y);
  ctx.lineTo(x + 96, y);
  ctx.lineTo(x + 44, y + h);
  ctx.closePath();
  ctx.fill();
  // Shelves with cups inside.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(x + 8, y + 78, w - 16, 8);
  ctx.fillRect(x + 8, y + 168, w - 16, 8);
  ctx.fillStyle = '#e8dcc8';
  for (const [cx, cy] of [[x + 34, y + 62], [x + 82, y + 62], [x + 128, y + 62], [x + 34, y + 152], [x + 128, y + 152]]) {
    ctx.fillRect(cx - 12, cy - 4, 24, 18);
  }
  if (world.flags.chestOpen) {
    // Open doors: the watch glints on the middle shelf.
    ctx.fillStyle = 'rgba(242, 201, 76, 0.9)';
    ctx.beginPath();
    ctx.arc(x + 82, y + 132, 16, 0, Math.PI * 2);
    ctx.fill();
  }
  // Brass padlock while it is still shut.
  if (!world.flags.chestOpen) {
    ctx.fillStyle = '#c9a227';
    rr(ctx, x + 66, y + 178, 30, 26, 5);
    ctx.fill();
    ctx.strokeStyle = '#c9a227';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(x + 81, y + 176, 10, Math.PI, 0);
    ctx.stroke();
  }
  text(ctx, 'ETALASE', x + w / 2, y - 12, 13, PALETTE.muted, FONT, 'center', '600');
}

function drawShelves(ctx, world) {
  // Right-hand shelf with the sugar jar and the teapot's friends.
  ctx.fillStyle = PALETTE.wood;
  ctx.fillRect(940, 408, 220, 10);
  ctx.fillRect(940, 296, 220, 10);
  // Jars.
  const jars = [
    { x: 946, y: 330, c: '#b98a4a', label: 'KOPI' },
    { x: 1108, y: 330, c: '#d8c9a3', label: 'TEH' },
  ];
  for (const j of jars) {
    ctx.fillStyle = j.c;
    rr(ctx, j.x, j.y, 52, 66, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(j.x + 6, j.y + 8, 40, 10);
    text(ctx, j.label, j.x + 26, j.y + 44, 11, '#3a2412', FONT, 'center', '700');
  }
  // The sugar jar — the one that matters.
  ctx.fillStyle = '#f0e6cc';
  rr(ctx, 1004, 296, 92, 112, 10);
  ctx.fill();
  ctx.fillStyle = '#c9a227';
  rr(ctx, 1004, 296, 92, 18, 8);
  ctx.fill();
  text(ctx, 'GULA', 1050, 360, 12, '#3a2412', FONT, 'center', '700');
  text(ctx, 'GULA • KOPI • TEH', 1050, 288, 12, PALETTE.muted, FONT, 'center', '600');
}

function drawCounter(ctx, world) {
  // Long wooden counter across the stall.
  ctx.fillStyle = PALETTE.counter;
  ctx.fillRect(120, 470, 1040, 26);
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(120, 496, 1040, 64);
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.fillRect(120, 470, 1040, 4);
  // Plank seams on the counter front.
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  ctx.lineWidth = 2;
  for (const x of [300, 480, 660, 840, 1020]) {
    ctx.beginPath();
    ctx.moveTo(x, 500);
    ctx.lineTo(x, 556);
    ctx.stroke();
  }
  // Menu board nailed to the counter front.
  ctx.fillStyle = '#2c1a12';
  rr(ctx, 700, 512, 220, 38, 6);
  ctx.fill();
  text(ctx, 'KOPI TUBRUK • 5RB', 810, 537, 15, PALETTE.gold, FONT, 'center', '700');
  // Teapot steaming on the counter.
  const tx = 880;
  const ty = 448;
  ctx.fillStyle = '#3d3d4a';
  ctx.beginPath();
  ctx.ellipse(tx, ty, 26, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(tx - 8, ty - 30, 16, 14);
  ctx.beginPath();
  ctx.moveTo(tx + 24, ty - 8);
  ctx.quadraticCurveTo(tx + 44, ty - 14, tx + 38, ty - 26);
  ctx.lineWidth = 5;
  ctx.strokeStyle = '#3d3d4a';
  ctx.stroke();
  // Steam curls, drifting with the clock.
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i += 1) {
    const p = (world.time * 0.5 + i / 3) % 1;
    ctx.globalAlpha = 0.6 * (1 - p);
    ctx.beginPath();
    ctx.moveTo(tx - 8 + i * 8, ty - 34 - p * 26);
    ctx.quadraticCurveTo(tx - 2 + i * 8, ty - 44 - p * 26, tx - 8 + i * 8, ty - 52 - p * 26);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
}

function drawRadio(ctx, world) {
  const x = 148;
  const y = 398;
  ctx.fillStyle = '#5a3b28';
  rr(ctx, x, y, 122, 82, 10);
  ctx.fill();
  ctx.fillStyle = '#2c1a12';
  ctx.beginPath();
  ctx.arc(x + 32, y + 40, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c9a227';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 32, y + 40, 18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#f0e6cc';
  ctx.fillRect(x + 66, y + 16, 44, 18);
  ctx.fillStyle = '#7a2d2d';
  ctx.fillRect(x + 70, y + 20, world.flags.radioOn ? 30 : 8, 10);
  ctx.fillStyle = '#c9a227';
  ctx.beginPath();
  ctx.arc(x + 78, y + 58, 8, 0, Math.PI * 2);
  ctx.arc(x + 102, y + 58, 8, 0, Math.PI * 2);
  ctx.fill();
  // Antenna.
  ctx.strokeStyle = '#cbb89a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 110, y + 4);
  ctx.lineTo(x + 138, y - 34);
  ctx.stroke();
  if (world.flags.radioOn) {
    // Music notes drifting up from the speaker.
    ctx.fillStyle = PALETTE.gold;
    for (let i = 0; i < 3; i += 1) {
      const p = (world.time * 0.4 + i / 3) % 1;
      ctx.globalAlpha = 0.9 * (1 - p);
      text(ctx, '♪', x + 20 + i * 26, y - 6 - p * 44, 20 + i * 3, PALETTE.gold, FONT, 'center', '700');
    }
    ctx.globalAlpha = 1;
  }
}

function drawDarto(ctx, world) {
  const bob = Math.sin(world.time * 1.4) * 2;
  const cx = 607;
  // Body: batik shirt behind the counter.
  ctx.fillStyle = PALETTE.batik;
  rr(ctx, cx - 62, 348 + bob, 124, 132, 26);
  ctx.fill();
  // Batik motif dots.
  ctx.fillStyle = 'rgba(242, 201, 76, 0.7)';
  for (const [dx, dy] of [[-38, 380], [0, 396], [38, 380], [-18, 420], [20, 424], [0, 448]]) {
    ctx.beginPath();
    ctx.arc(cx + dx, dy + bob, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Arms resting on the counter.
  ctx.fillStyle = PALETTE.batik;
  rr(ctx, cx - 78, 420 + bob, 34, 58, 14);
  ctx.fill();
  rr(ctx, cx + 44, 420 + bob, 34, 58, 14);
  ctx.fill();
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(cx - 60, 470 + bob, 14, 0, Math.PI * 2);
  ctx.arc(cx + 60, 470 + bob, 14, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = PALETTE.skin;
  ctx.beginPath();
  ctx.arc(cx, 292 + bob, 46, 0, Math.PI * 2);
  ctx.fill();
  // Ears.
  ctx.beginPath();
  ctx.arc(cx - 46, 296 + bob, 9, 0, Math.PI * 2);
  ctx.arc(cx + 46, 296 + bob, 9, 0, Math.PI * 2);
  ctx.fill();
  // Peci (black cap).
  ctx.fillStyle = PALETTE.peci;
  ctx.beginPath();
  ctx.ellipse(cx, 258 + bob, 47, 22, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(cx - 47, 252 + bob, 94, 10);
  // Eyes (blink now and then) and a warm smile.
  const blink = Math.sin(world.time * 0.7) > 0.96 ? 1 : 4;
  ctx.fillStyle = '#1c1c22';
  ctx.beginPath();
  ctx.ellipse(cx - 18, 292 + bob, 5, blink, 0, 0, Math.PI * 2);
  ctx.ellipse(cx + 18, 292 + bob, 5, blink, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#5a2d18';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(cx, 306 + bob, 14, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // White moustache.
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(cx - 12, 314 + bob, 14, 5, -0.25, 0, Math.PI * 2);
  ctx.ellipse(cx + 12, 314 + bob, 14, 5, 0.25, 0, Math.PI * 2);
  ctx.fill();
  text(ctx, 'PAK DARTO', cx, 228 + bob, 13, PALETTE.muted, FONT, 'center', '600');
}

function drawCat(ctx, world) {
  const moved = world.flags.catMoved;
  const cx = moved ? 420 : 374;
  const cy = moved ? 588 : 596;
  // Woven mat.
  ctx.fillStyle = '#a4713f';
  ctx.beginPath();
  ctx.ellipse(374, 628, 110, 18, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#7a4a26';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(374, 628, 88, 13, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (!moved) {
    // Curled up asleep: a round orange loaf with ears and a tail.
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 30, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 44, cy - 18);
    ctx.lineTo(cx - 36, cy - 38);
    ctx.lineTo(cx - 24, cy - 20);
    ctx.closePath();
    ctx.moveTo(cx + 24, cy - 20);
    ctx.lineTo(cx + 36, cy - 38);
    ctx.lineTo(cx + 44, cy - 18);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.cat;
    ctx.lineWidth = 9;
    const wag = Math.sin(world.time * 2) * 6;
    ctx.beginPath();
    ctx.moveTo(cx + 58, cy + 8);
    ctx.quadraticCurveTo(cx + 84, cy + 2 + wag, cx + 78, cy - 18 + wag);
    ctx.stroke();
    // Closed sleepy eye.
    ctx.strokeStyle = '#5a2d18';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 6, 6, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  } else {
    // Sitting up, tail curled around its paws, watching the player.
    ctx.fillStyle = PALETTE.cat;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34, 40, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy - 44, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(cx - 22, cy - 62);
    ctx.lineTo(cx - 16, cy - 80);
    ctx.lineTo(cx - 4, cy - 64);
    ctx.closePath();
    ctx.moveTo(cx + 4, cy - 64);
    ctx.lineTo(cx + 16, cy - 80);
    ctx.lineTo(cx + 22, cy - 62);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath();
    ctx.arc(cx - 9, cy - 46, 3, 0, Math.PI * 2);
    ctx.arc(cx + 9, cy - 46, 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = PALETTE.cat;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(cx + 30, cy + 30);
    ctx.quadraticCurveTo(cx + 58, cy + 34, cx + 52, cy + 8);
    ctx.stroke();
  }
  // The coin glints on the mat once the cat has moved.
  if (moved && !world.inventory.includes('koin')) {
    const glint = 0.6 + 0.4 * Math.sin(world.time * 4);
    ctx.fillStyle = `rgba(242, 201, 76, ${glint.toFixed(2)})`;
    ctx.beginPath();
    ctx.arc(364, 618, 16, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#a8842a';
    text(ctx, 'Rp', 364, 623, 13, '#a8842a', FONT, 'center', '700');
  }
}

function drawRoofAndLamp(ctx, world) {
  // Slanted tile roof over the stall.
  ctx.fillStyle = PALETTE.roof;
  ctx.beginPath();
  ctx.moveTo(60, 200);
  ctx.lineTo(1220, 200);
  ctx.lineTo(1180, 128);
  ctx.lineTo(100, 128);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.roofEdge;
  ctx.fillRect(60, 192, 1160, 12);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let x = 160; x < 1180; x += 72) {
    ctx.beginPath();
    ctx.moveTo(x, 134);
    ctx.lineTo(x - 14, 196);
    ctx.stroke();
  }
  // Wooden posts.
  ctx.fillStyle = PALETTE.woodDark;
  ctx.fillRect(96, 200, 18, 272);
  ctx.fillRect(1166, 200, 18, 272);
  // The warung's sign.
  ctx.fillStyle = '#2c1a12';
  rr(ctx, 470, 138, 340, 52, 8);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  rr(ctx, 470, 138, 340, 52, 8);
  ctx.stroke();
  text(ctx, 'WARUNG SENJA', 640, 172, 30, PALETTE.gold, FONT_DISPLAY, 'center', '700');
  // Hanging lamp over the counter, swaying gently.
  const sway = Math.sin(world.time * 0.8) * 4;
  const lx = 640 + sway;
  ctx.strokeStyle = '#2c1a12';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 190);
  ctx.lineTo(lx, 226);
  ctx.stroke();
  const flicker = 0.9 + 0.1 * Math.sin(world.time * 7);
  const glow = ctx.createRadialGradient(lx, 252, 4, lx, 252, 90);
  glow.addColorStop(0, `rgba(255, 205, 110, ${0.5 * flicker})`);
  glow.addColorStop(1, 'rgba(255, 205, 110, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(lx, 252, 90, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.beginPath();
  ctx.arc(lx, 248, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#8a5a30';
  ctx.beginPath();
  ctx.moveTo(lx - 18, 232);
  ctx.lineTo(lx + 18, 232);
  ctx.lineTo(lx + 10, 252);
  ctx.lineTo(lx - 10, 252);
  ctx.closePath();
  ctx.fill();
}

function drawHotspots(ctx, world) {
  const pulse = 0.55 + 0.45 * Math.sin(world.time * 3);
  for (const h of activeHotspots(world)) {
    const hovered = world.hover === h.id;
    ctx.save();
    ctx.strokeStyle = hovered ? '#ffe9a3' : PALETTE.gold;
    ctx.globalAlpha = hovered ? 0.95 : 0.45 + 0.4 * pulse;
    ctx.lineWidth = hovered ? 3.5 : 2.5;
    ctx.setLineDash([10, 6]);
    ctx.lineDashOffset = -world.time * 24;
    rr(ctx, h.x, h.y, h.w, h.h, 12);
    ctx.stroke();
    ctx.restore();
    // A small sparkle at the hotspot's corner so it reads as usable at a glance.
    ctx.fillStyle = `rgba(255, 233, 163, ${0.6 + 0.4 * pulse})`;
    const sx = h.x + h.w - 8;
    const sy = h.y + 8;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 7);
    ctx.lineTo(sx + 2.5, sy - 2.5);
    ctx.lineTo(sx + 7, sy);
    ctx.lineTo(sx + 2.5, sy + 2.5);
    ctx.lineTo(sx, sy + 7);
    ctx.lineTo(sx - 2.5, sy + 2.5);
    ctx.lineTo(sx - 7, sy);
    ctx.lineTo(sx - 2.5, sy - 2.5);
    ctx.closePath();
    ctx.fill();
    if (hovered) {
      const label = h.label;
      ctx.font = `600 14px ${FONT}`;
      const w = ctx.measureText(label).width + 20;
      ctx.fillStyle = 'rgba(28, 16, 40, 0.92)';
      rr(ctx, h.x + h.w / 2 - w / 2, h.y - 34, w, 26, 6);
      ctx.fill();
      ctx.strokeStyle = PALETTE.gold;
      ctx.lineWidth = 1.5;
      rr(ctx, h.x + h.w / 2 - w / 2, h.y - 34, w, 26, 6);
      ctx.stroke();
      text(ctx, label, h.x + h.w / 2, h.y - 16, 14, PALETTE.text, FONT, 'center', '600');
    }
  }
}

function drawItemIcon(ctx, id, cx, cy, size) {
  if (id === 'koin') {
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a8842a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 - 4, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, 'Rp', cx, cy + 5, size * 0.36, '#a8842a', FONT, 'center', '700');
  } else if (id === 'kopi') {
    // A small cup of kopi tubruk, steam curling up.
    ctx.fillStyle = '#f0e6cc';
    ctx.beginPath();
    ctx.moveTo(cx - 13, cy - 8);
    ctx.lineTo(cx + 13, cy - 8);
    ctx.lineTo(cx + 10, cy + 12);
    ctx.lineTo(cx - 10, cy + 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3a2412';
    ctx.fillRect(cx - 11, cy - 8, 22, 5);
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 12);
    ctx.quadraticCurveTo(cx - 8, cy - 18, cx - 4, cy - 22);
    ctx.moveTo(cx + 4, cy - 12);
    ctx.quadraticCurveTo(cx + 8, cy - 18, cx + 4, cy - 22);
    ctx.stroke();
  } else if (id === 'kunci') {
    ctx.strokeStyle = PALETTE.gold;
    ctx.fillStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx - 8, cy - 4, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(cx, cy + 2);
    ctx.lineTo(cx + 14, cy + 12);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx + 10, cy + 8);
    ctx.lineTo(cx + 6, cy + 14);
    ctx.moveTo(cx + 14, cy + 12);
    ctx.lineTo(cx + 10, cy + 18);
    ctx.stroke();
  } else if (id === 'jam') {
    ctx.fillStyle = '#d8d8e0';
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 - 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8a8a96';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(cx, cy, size / 2 - 2, 0, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = '#2c2c34';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx, cy - size / 4);
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + size / 5, cy + 2);
    ctx.stroke();
    ctx.fillStyle = '#c9a227';
    ctx.fillRect(cx - 2, cy - size / 2 - 2, 4, 5);
  }
}

function drawInventory(ctx, world) {
  const { x, y, slot, gap, slots } = INVENTORY;
  const totalW = slots * slot + (slots - 1) * gap;
  const bx = x - 24;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, bx - 8, y - 12, totalW + 150, slot + 24, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(242, 201, 76, 0.5)';
  ctx.lineWidth = 1.5;
  rr(ctx, bx - 8, y - 12, totalW + 150, slot + 24, 10);
  ctx.stroke();
  text(ctx, 'TAS', bx + 2, y + slot / 2 + 5, 13, PALETTE.muted, FONT, 'left', '700');
  for (let i = 0; i < slots; i += 1) {
    const sx = x + i * (slot + gap);
    const id = world.inventory[i];
    ctx.fillStyle = 'rgba(255,255,255,0.07)';
    rr(ctx, sx, y, slot, slot, 8);
    ctx.fill();
    ctx.strokeStyle = world.selected === id ? PALETTE.gold : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = world.selected === id ? 3 : 1.5;
    rr(ctx, sx, y, slot, slot, 8);
    ctx.stroke();
    if (id) drawItemIcon(ctx, id, sx + slot / 2, y + slot / 2, 40);
  }
  const hint = world.selected
    ? `Memegang: ${itemInfo(world.selected).name} — klik sesuatu untuk menggunakannya`
    : world.inventory.length === 0
      ? 'Tasmu masih kosong — klik benda di warung untuk mengambilnya'
      : 'Klik benda di tas untuk memegangnya, lalu klik sesuatu di warung';
  text(ctx, hint, bx - 8, y + slot + 20, 12, PALETTE.muted, FONT, 'left');
  // Item name under the strip, when hovering a filled slot is not tracked — show the last taken.
  if (world.inventory.length > 0) {
    const names = world.inventory.map((id) => itemInfo(id).name).join(' • ');
    text(ctx, names, bx + totalW + 130, y + slot / 2 + 5, 12, PALETTE.text, FONT, 'right');
  }
}

function drawDialogue(ctx, world) {
  if (!world.dialogue) return;
  const { speaker, text: line } = world.dialogue;
  const x = 60;
  const y = 548;
  const w = 1160;
  const h = 92;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 12);
  ctx.stroke();
  // Speaker portrait: a small painted circle.
  ctx.fillStyle = speaker === 'Pak Darto' ? PALETTE.batik : speaker === 'Kucing Oren' ? PALETTE.cat : '#5a3b28';
  ctx.beginPath();
  ctx.arc(x + 46, y + h / 2, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x + 46, y + h / 2, 30, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, speaker === 'Pak Darto' ? '🧔' : speaker === 'Kucing Oren' ? '🐱' : '💬', x + 46, y + h / 2 + 8, 26, '#fff', FONT, 'center');
  text(ctx, speaker, x + 92, y + 30, 15, PALETTE.gold, FONT, 'left', '700');
  wrapText(ctx, line, x + 92, y + 58, w - 190, 22, 17, PALETTE.text);
  text(ctx, '▼ klik untuk lanjut', x + w - 16, y + h - 12, 12, PALETTE.muted, FONT, 'right');
}

function drawTopBar(ctx, world) {
  ctx.fillStyle = 'rgba(28, 16, 40, 0.72)';
  ctx.fillRect(0, 0, FIELD.width, 34);
  text(ctx, `🎯 ${objective(world)}`, 16, 22, 14, PALETTE.text, FONT, 'left', '600');
  const mins = Math.floor(world.elapsed / 60);
  const secs = Math.floor(world.elapsed % 60);
  const clock = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  text(ctx, `⏱ ${clock}   👆 ${world.moves} langkah`, FIELD.width - 16, 22, 14, PALETTE.text, FONT, 'right');
}

function drawTitle(ctx, world) {
  ctx.fillStyle = 'rgba(20, 10, 36, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  text(ctx, 'WARUNG SENJA', FIELD.width / 2, 268, 76, PALETTE.gold, FONT_DISPLAY, 'center', '700');
  text(ctx, '— Misteri Jam Saku —', FIELD.width / 2, 312, 26, PALETTE.text, FONT_DISPLAY, 'center');
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(FIELD.width / 2 - 180, 332);
  ctx.lineTo(FIELD.width / 2 + 180, 332);
  ctx.stroke();
  text(
    ctx,
    'Senja turun di warung kopi Pak Darto — dan jam saku kesayangannya hilang.',
    FIELD.width / 2,
    366,
    18,
    PALETTE.text,
    FONT,
    'center',
  );
  text(
    ctx,
    'Klik benda-benda di warung, ajak bicara, dan temukan jam itu sebelum malam tiba.',
    FIELD.width / 2,
    394,
    18,
    PALETTE.text,
    FONT,
    'center',
  );
  const pulse = 0.6 + 0.4 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  text(ctx, '▶  KLIK UNTUK MULAI', FIELD.width / 2, 452, 24, PALETTE.gold, FONT, 'center', '700');
  ctx.globalAlpha = 1;
  text(ctx, 'Mouse + keyboard • 1-6 memilih benda di tas • Esc membatalkan', FIELD.width / 2, 486, 13, PALETTE.muted, FONT, 'center');
  if (world.best !== null) {
    text(ctx, `Waktu terbaikmu: ${world.best} detik`, FIELD.width / 2, 516, 14, PALETTE.text, FONT, 'center');
  }
}

function drawWin(ctx, world) {
  ctx.fillStyle = 'rgba(20, 10, 36, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  const w = 640;
  const h = 300;
  const x = (FIELD.width - w) / 2;
  const y = 170;
  ctx.fillStyle = PALETTE.panel;
  rr(ctx, x, y, w, h, 16);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  rr(ctx, x, y, w, h, 16);
  ctx.stroke();
  text(ctx, '★ ★ ★', FIELD.width / 2, y + 52, 26, PALETTE.gold, FONT, 'center');
  text(ctx, 'JAM KETEMU!', FIELD.width / 2, y + 104, 44, PALETTE.gold, FONT_DISPLAY, 'center', '700');
  text(ctx, '“Terima kasih, Nak. Jam ini… detaknya sama seperti dulu.”', FIELD.width / 2, y + 148, 17, PALETTE.text, FONT, 'center');
  const s = world.winStats ?? { seconds: 0, moves: 0 };
  text(ctx, `Selesai dalam ${s.seconds} detik • ${s.moves} langkah`, FIELD.width / 2, y + 190, 17, PALETTE.text, FONT, 'center');
  if (world.best !== null) text(ctx, `Waktu terbaik: ${world.best} detik`, FIELD.width / 2, y + 218, 14, PALETTE.muted, FONT, 'center');
  const pulse = 0.6 + 0.4 * Math.sin(world.time * 3);
  ctx.globalAlpha = pulse;
  text(ctx, '▶  KLIK UNTUK MAIN LAGI', FIELD.width / 2, y + 262, 18, PALETTE.gold, FONT, 'center', '700');
  ctx.globalAlpha = 1;
}

/** Paint one frame. `screen` is the world screen to draw over the scene. */
export function render(ctx, world) {
  ctx.save();
  drawSky(ctx, world);
  drawGround(ctx);
  drawDoor(ctx, world);
  drawEtalase(ctx, world);
  drawShelves(ctx, world);
  drawCounter(ctx, world);
  drawRadio(ctx, world);
  drawDarto(ctx, world);
  drawCat(ctx, world);
  drawRoofAndLamp(ctx, world);
  if (world.screen === SCREEN_PLAY) {
    drawTopBar(ctx, world);
    drawHotspots(ctx, world);
    drawInventory(ctx, world);
    drawDialogue(ctx, world);
  } else if (world.screen === SCREEN_TITLE) {
    drawTitle(ctx, world);
  } else if (world.screen === SCREEN_WIN) {
    drawTopBar(ctx, world);
    drawInventory(ctx, world);
    drawWin(ctx, world);
  }
  ctx.restore();
}
