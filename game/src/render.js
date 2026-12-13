// Dawnwater Angler — all canvas drawing: dawn lake scene, angler, fish,
// HUD, catch card, shop and log panels. Pure function of game state.

import { RARITY, SHOP_TRACKS, QUESTS } from './config.js';

export const W = 1280, H = 720;
export const WATER_Y = 438;
export const DOCK = { x: 0, deckY: 486, endX: 318 };
export const ANGLER = { x: 252, y: DOCK.deckY };

const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

export function rodTip(state) {
  const bend = state.mode === 'reel' ? state.tension / 100 * 46
    : state.mode === 'power' ? state.power * 26 : 8;
  const lift = state.mode === 'power' ? -state.power * 30 : 0;
  return { x: ANGLER.x + 168 - bend * 0.55, y: ANGLER.y - 196 + bend + lift };
}

function rr(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

function panel(c, x, y, w, h, alpha = 0.88) {
  c.save();
  c.shadowColor = 'rgba(0,0,0,.45)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
  rr(c, x, y, w, h, 16);
  c.fillStyle = `rgba(16,32,48,${alpha})`; c.fill();
  c.shadowColor = 'transparent';
  c.strokeStyle = 'rgba(255,213,140,.55)'; c.lineWidth = 2; c.stroke();
  c.restore();
}

function text(c, s, x, y, size, color = '#fff', align = 'left', bold = true) {
  c.font = `${bold ? '700' : '400'} ${size}px ${FONT}`;
  c.textAlign = align; c.textBaseline = 'middle';
  c.fillStyle = color; c.fillText(s, x, y);
}

function pine(c, x, baseY, h, color) {
  c.fillStyle = color;
  c.fillRect(x - 3, baseY - h * 0.18, 6, h * 0.18);
  for (let i = 0; i < 3; i++) {
    const w = h * (0.42 - i * 0.10), y = baseY - h * (0.14 + i * 0.27);
    c.beginPath();
    c.moveTo(x - w / 2, y); c.lineTo(x + w / 2, y); c.lineTo(x, y - h * 0.42);
    c.closePath(); c.fill();
  }
}

function drawSkyAndLake(c, state) {
  const t = state.t;
  const sky = c.createLinearGradient(0, 0, 0, WATER_Y);
  sky.addColorStop(0, '#2b4a7a'); sky.addColorStop(0.45, '#7a6a9e');
  sky.addColorStop(0.78, '#e8907a'); sky.addColorStop(1, '#ffd9a0');
  c.fillStyle = sky; c.fillRect(0, 0, W, WATER_Y);

  // sun + halo, low over the water on the right
  const sunX = 940, sunY = WATER_Y - 58;
  const halo = c.createRadialGradient(sunX, sunY, 10, sunX, sunY, 240);
  halo.addColorStop(0, 'rgba(255,224,150,.85)'); halo.addColorStop(1, 'rgba(255,224,150,0)');
  c.fillStyle = halo; c.fillRect(sunX - 260, sunY - 260, 520, 520);
  c.fillStyle = '#fff2c8';
  c.beginPath(); c.arc(sunX, sunY, 44, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#ffd98a';
  c.beginPath(); c.arc(sunX, sunY, 36, 0, Math.PI * 2); c.fill();

  // drifting dawn clouds
  c.fillStyle = 'rgba(255,214,190,.5)';
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 263 + t * (4 + i)) % (W + 320)) - 160;
    const cy = 52 + i * 34, s = 46 + (i % 3) * 22;
    c.beginPath();
    c.ellipse(cx, cy, s * 1.7, s * 0.34, 0, 0, Math.PI * 2);
    c.ellipse(cx + s * 0.7, cy + 6, s * 1.1, s * 0.26, 0, 0, Math.PI * 2);
    c.fill();
  }

  // mountain layers
  const ridge = (base, amp, color, seed) => {
    c.fillStyle = color; c.beginPath(); c.moveTo(0, WATER_Y);
    for (let x = 0; x <= W; x += 32) {
      const y = base - Math.abs(Math.sin(x * 0.004 + seed)) * amp
        - Math.sin(x * 0.013 + seed * 2) * amp * 0.25;
      c.lineTo(x, y);
    }
    c.lineTo(W, WATER_Y); c.closePath(); c.fill();
  };
  ridge(360, 150, 'rgba(74,84,130,.75)', 1.7);
  ridge(408, 105, 'rgba(52,72,96,.9)', 4.2);

  // pine shoreline
  c.fillStyle = '#223d33'; c.fillRect(0, WATER_Y - 26, W, 28);
  for (let i = 0; i < 46; i++) {
    const x = (i * 97) % W + ((i * 31) % 23);
    if (x > 300 && x < 360) continue;
    pine(c, x, WATER_Y - 12, 44 + ((i * 53) % 58), i % 2 ? '#1d362c' : '#274a3a');
  }
  // mist band
  const mist = c.createLinearGradient(0, WATER_Y - 46, 0, WATER_Y + 26);
  mist.addColorStop(0, 'rgba(255,235,215,0)');
  mist.addColorStop(0.55, 'rgba(255,235,215,.34)');
  mist.addColorStop(1, 'rgba(255,235,215,0)');
  c.fillStyle = mist; c.fillRect(0, WATER_Y - 46, W, 74);

  // water
  const water = c.createLinearGradient(0, WATER_Y, 0, H);
  water.addColorStop(0, '#e8a37c'); water.addColorStop(0.18, '#7d7fa8');
  water.addColorStop(0.5, '#2e5a7d'); water.addColorStop(1, '#173d5c');
  c.fillStyle = water; c.fillRect(0, WATER_Y, W, H - WATER_Y);

  // sun glitter path
  for (let i = 0; i < 90; i++) {
    const yy = WATER_Y + 8 + ((i * 37) % 250);
    const spread = 26 + (yy - WATER_Y) * 0.55;
    const xx = sunX + Math.sin(i * 12.9898) * spread + Math.sin(t * 1.6 + i) * 7;
    const len = 12 + ((i * 29) % 40) * (0.5 + (yy - WATER_Y) / 260);
    c.strokeStyle = `rgba(255,220,150,${0.16 + 0.3 * Math.abs(Math.sin(t * 2 + i * 1.7))})`;
    c.lineWidth = 2.4;
    c.beginPath(); c.moveTo(xx - len / 2, yy); c.lineTo(xx + len / 2, yy); c.stroke();
  }
  // gentle ripple lines
  c.lineWidth = 1.6;
  for (let i = 0; i < 42; i++) {
    const yy = WATER_Y + 16 + ((i * 61) % 252);
    const xx = ((i * 173 + t * 14 * (i % 3 + 1)) % (W + 160)) - 80;
    c.strokeStyle = 'rgba(200,230,255,.20)';
    c.beginPath();
    c.moveTo(xx, yy);
    c.quadraticCurveTo(xx + 26, yy - 3, xx + 52, yy);
    c.stroke();
  }
  // lily pads + reeds near the dock
  for (let i = 0; i < 7; i++) {
    const x = 380 + i * 128 + Math.sin(i * 7) * 24, y = 640 + (i % 3) * 24;
    c.fillStyle = 'rgba(46,110,74,.85)';
    c.beginPath(); c.ellipse(x, y, 30, 9, 0, 0.25, Math.PI * 2 - 0.25); c.fill();
    if (i % 3 === 0) {
      c.fillStyle = '#f6b8d0';
      c.beginPath(); c.arc(x + 8, y - 6, 6, 0, Math.PI * 2); c.fill();
    }
  }
  // birds
  c.strokeStyle = 'rgba(30,40,70,.8)'; c.lineWidth = 2.4;
  for (let i = 0; i < 5; i++) {
    const bx = ((i * 311 + t * 22) % (W + 120)) - 60;
    const by = 92 + i * 26 + Math.sin(t * 2 + i * 2) * 6;
    const flap = Math.sin(t * 7 + i * 1.9) * 6;
    c.beginPath();
    c.moveTo(bx - 13, by + flap); c.quadraticCurveTo(bx - 4, by - 5, bx, by);
    c.quadraticCurveTo(bx + 4, by - 5, bx + 13, by + flap);
    c.stroke();
  }
}

function drawDockAndAngler(c, state) {
  const t = state.t;
  // posts + deck planks
  c.fillStyle = '#4a3524';
  for (const px of [36, 150, 262]) c.fillRect(px, DOCK.deckY, 16, 150);
  c.fillStyle = 'rgba(20,50,80,.35)';
  for (const px of [36, 150, 262]) c.fillRect(px - 6, DOCK.deckY + 74, 28, 8);
  for (let i = 0; i < 9; i++) {
    c.fillStyle = i % 2 ? '#7a5a3c' : '#86664a';
    c.fillRect(i * 38 - 6, DOCK.deckY, 36, 15);
  }
  c.fillStyle = '#5d4430'; c.fillRect(0, DOCK.deckY + 15, DOCK.endX + 24, 9);
  // lantern on a post
  c.fillStyle = '#3c2c1e'; c.fillRect(306, DOCK.deckY - 92, 8, 92);
  const glow = c.createRadialGradient(310, DOCK.deckY - 104, 4, 310, DOCK.deckY - 104, 62);
  glow.addColorStop(0, 'rgba(255,205,110,.8)'); glow.addColorStop(1, 'rgba(255,205,110,0)');
  c.fillStyle = glow; c.fillRect(240, DOCK.deckY - 172, 140, 140);
  c.fillStyle = '#2c2118'; rr(c, 297, DOCK.deckY - 122, 26, 34, 5); c.fill();
  c.fillStyle = '#ffd98a'; rr(c, 302, DOCK.deckY - 116, 16, 22, 4); c.fill();
  // tackle box + bucket of catch
  c.fillStyle = '#b5503c'; rr(c, 96, DOCK.deckY - 30, 62, 30, 5); c.fill();
  c.fillStyle = '#8f3d2c'; rr(c, 96, DOCK.deckY - 36, 62, 10, 5); c.fill();
  c.fillStyle = '#cfd8de';
  c.beginPath();
  c.moveTo(178, DOCK.deckY - 34); c.lineTo(216, DOCK.deckY - 34);
  c.lineTo(210, DOCK.deckY); c.lineTo(184, DOCK.deckY); c.closePath(); c.fill();
  if (state.caught.length) {
    drawFishShape(c, 197, DOCK.deckY - 38, 30, state.caught[state.caught.length - 1], -0.5, t);
  }

  // angler silhouette with hat + vest
  const bob = Math.sin(t * 1.8) * 1.6;
  const ax = ANGLER.x, ay = ANGLER.y + bob;
  c.strokeStyle = '#26313f'; c.lineCap = 'round';
  c.lineWidth = 13; // legs
  c.beginPath(); c.moveTo(ax - 4, ay - 62); c.lineTo(ax - 14, ay - 4); c.stroke();
  c.beginPath(); c.moveTo(ax + 6, ay - 62); c.lineTo(ax + 20, ay - 4); c.stroke();
  c.lineWidth = 26; // torso
  c.strokeStyle = '#37506b';
  c.beginPath(); c.moveTo(ax, ay - 62); c.lineTo(ax + 8, ay - 116); c.stroke();
  c.strokeStyle = '#c96f3f'; c.lineWidth = 27; // vest band
  c.beginPath(); c.moveTo(ax + 2, ay - 84); c.lineTo(ax + 6, ay - 104); c.stroke();
  // head + hat
  c.fillStyle = '#e8b48c';
  c.beginPath(); c.arc(ax + 12, ay - 132, 15, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#8a6a3c';
  c.beginPath(); c.ellipse(ax + 12, ay - 142, 26, 7, -0.06, 0, Math.PI * 2); c.fill();
  rr(c, ax - 2, ay - 162, 28, 20, 8); c.fill();
  // arms to rod grip
  const tip = rodTip(state);
  const grip = { x: ax + 46, y: ay - 104 };
  c.strokeStyle = '#37506b'; c.lineWidth = 11;
  c.beginPath(); c.moveTo(ax + 8, ay - 110); c.quadraticCurveTo(ax + 34, ay - 96, grip.x, grip.y); c.stroke();
  c.beginPath(); c.moveTo(ax + 6, ay - 104); c.quadraticCurveTo(ax + 26, ay - 84, grip.x - 8, grip.y + 12); c.stroke();
  // rod, bending under load
  const mid = {
    x: (grip.x + tip.x) / 2,
    y: (grip.y + tip.y) / 2 - 16 + (state.mode === 'reel' ? state.tension * 0.16 : 0),
  };
  c.strokeStyle = '#5a3d26'; c.lineWidth = 6;
  c.beginPath(); c.moveTo(grip.x - 20, grip.y + 16);
  c.quadraticCurveTo(mid.x, mid.y, tip.x, tip.y); c.stroke();
  c.strokeStyle = 'rgba(255,230,190,.75)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(grip.x - 20, grip.y + 14);
  c.quadraticCurveTo(mid.x, mid.y - 2, tip.x, tip.y - 1); c.stroke();
  // reel spool
  c.fillStyle = '#222'; c.beginPath(); c.arc(grip.x - 4, grip.y + 14, 9, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#c9a24e'; c.beginPath(); c.arc(grip.x - 4, grip.y + 14, 4, 0, Math.PI * 2); c.fill();
  return tip;
}

export function drawFishShape(c, x, y, len, sp, angle = 0, t = 0) {
  c.save(); c.translate(x, y); c.rotate(angle);
  const wig = Math.sin(t * 9 + x * 0.02) * len * 0.06;
  // tail
  c.fillStyle = sp.fin;
  c.beginPath();
  c.moveTo(-len * 0.42, 0);
  c.lineTo(-len * 0.72, -len * 0.26 + wig);
  c.lineTo(-len * 0.66, wig * 0.4);
  c.lineTo(-len * 0.72, len * 0.26 + wig);
  c.closePath(); c.fill();
  // body
  const g = c.createLinearGradient(0, -len * 0.24, 0, len * 0.24);
  g.addColorStop(0, sp.body); g.addColorStop(1, sp.fin);
  c.fillStyle = g;
  c.beginPath();
  c.moveTo(-len * 0.46, 0);
  c.quadraticCurveTo(-len * 0.1, -len * 0.30, len * 0.30, -len * 0.16);
  c.quadraticCurveTo(len * 0.52, -len * 0.04, len * 0.52, 0);
  c.quadraticCurveTo(len * 0.52, len * 0.06, len * 0.30, len * 0.17);
  c.quadraticCurveTo(-len * 0.1, len * 0.30, -len * 0.46, 0);
  c.fill();
  // dorsal + side fin
  c.fillStyle = sp.fin;
  c.beginPath();
  c.moveTo(-len * 0.12, -len * 0.20);
  c.quadraticCurveTo(len * 0.05, -len * 0.38, len * 0.22, -len * 0.17);
  c.closePath(); c.fill();
  c.beginPath();
  c.ellipse(len * 0.08, len * 0.10, len * 0.14, len * 0.07, 0.7, 0, Math.PI * 2);
  c.fill();
  // scales arcs
  c.strokeStyle = 'rgba(255,255,255,.35)'; c.lineWidth = Math.max(1.4, len * 0.016);
  for (let i = 0; i < 3; i++) {
    c.beginPath();
    c.arc(len * (0.02 - i * 0.16), 0, len * 0.17, -1.1, 1.1);
    c.stroke();
  }
  // gill + eye + mouth
  c.strokeStyle = 'rgba(0,0,0,.30)';
  c.beginPath(); c.arc(len * 0.30, 0, len * 0.15, -1.2, 1.2); c.stroke();
  c.fillStyle = '#fff';
  c.beginPath(); c.arc(len * 0.38, -len * 0.06, len * 0.055, 0, Math.PI * 2); c.fill();
  c.fillStyle = '#16222e';
  c.beginPath(); c.arc(len * 0.40, -len * 0.06, len * 0.030, 0, Math.PI * 2); c.fill();
  c.strokeStyle = 'rgba(0,0,0,.45)'; c.lineWidth = Math.max(1.4, len * 0.018);
  c.beginPath(); c.arc(len * 0.50, len * 0.03, len * 0.05, 0.4, 2.2); c.stroke();
  c.restore();
}

function drawLineAndBobber(c, state, tip) {
  const b = state.bobber;
  if (!b) return;
  const sag = state.mode === 'reel' ? 6 : 42;
  c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 2.2;
  c.beginPath(); c.moveTo(tip.x, tip.y);
  c.quadraticCurveTo((tip.x + b.x) / 2, Math.max(tip.y, b.y) + sag, b.x, b.y);
  c.stroke();
  if (state.mode === 'wait' || state.mode === 'bite' || state.mode === 'cast') {
    // red-white bobber
    c.save(); c.translate(b.x, b.y);
    c.fillStyle = '#f4f6f8'; c.beginPath(); c.arc(0, 2, 10, 0, Math.PI); c.fill();
    c.fillStyle = '#e0473a'; c.beginPath(); c.arc(0, 2, 10, Math.PI, Math.PI * 2); c.fill();
    c.fillRect(-2, -18, 4, 10);
    c.fillStyle = '#ffd54f'; c.beginPath(); c.arc(0, -19, 4, 0, Math.PI * 2); c.fill();
    c.restore();
    // ripple rings around bobber
    for (let i = 0; i < 3; i++) {
      const r = 16 + ((state.t * 26 + i * 18) % 54);
      c.strokeStyle = `rgba(220,240,255,${0.5 - r / 130})`; c.lineWidth = 2;
      c.beginPath(); c.ellipse(b.x, b.y + 8, r, r * 0.28, 0, 0, Math.PI * 2); c.stroke();
    }
  }
}

function drawUnderwater(c, state) {
  // fish shadows cruising under the surface
  for (const s of state.shadows) {
    c.save();
    c.globalAlpha = 0.34;
    c.translate(s.x, s.y); c.scale(s.dir, 0.55);
    c.fillStyle = '#0d2c44';
    c.beginPath();
    c.moveTo(-34, 0); c.quadraticCurveTo(0, -17, 36, -4);
    c.quadraticCurveTo(42, 0, 36, 5); c.quadraticCurveTo(0, 17, -34, 0);
    c.fill();
    c.beginPath();
    c.moveTo(-32, 0); c.lineTo(-50, -13); c.lineTo(-46, 0); c.lineTo(-50, 13);
    c.closePath(); c.fill();
    c.restore();
  }
}

function bar(c, x, y, w, h, frac, fill, bg = 'rgba(255,255,255,.16)') {
  rr(c, x, y, w, h, h / 2); c.fillStyle = bg; c.fill();
  if (frac > 0) {
    rr(c, x, y, Math.max(h, w * Math.min(1, frac)), h, h / 2);
    c.fillStyle = fill; c.fill();
  }
}

export function questProgress(state) {
  return QUESTS.map((q) => {
    let n = 0;
    if (q.kind === 'count') n = state.caught.length;
    if (q.kind === 'rare') n = state.caught.filter((f) => f.rarity !== 'Common').length;
    if (q.kind === 'heavy') n = state.caught.filter((f) => f.kg > 4).length;
    return { ...q, n: Math.min(n, q.target), done: n >= q.target, claimed: state.questsClaimed.has(q.id) };
  });
}

function drawHud(c, state) {
  panel(c, 18, 16, 700, 64, 0.82);
  // coin
  c.fillStyle = '#ffd54f'; c.beginPath(); c.arc(50, 48, 17, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#c9922e'; c.lineWidth = 3; c.stroke();
  text(c, 'c', 50, 49, 20, '#8a5d10', 'center');
  text(c, `${state.coins}`, 76, 48, 30, '#ffd98a');
  text(c, 'COINS', 76, 68, 11, '#9fb8cc');
  // catch counter — always visible
  drawFishShape(c, 218, 46, 52, { body: '#7fb6c9', fin: '#e58aa5' }, 0, state.t);
  text(c, `CAUGHT  ${state.caught.length}`, 252, 48, 28, '#ffffff');
  text(c, `${state.dayValue} coins of fish today`, 254, 69, 13, '#9fd8b4', 'left', false);
  // casts left as bobber pips
  text(c, 'CASTS', 520, 34, 12, '#9fb8cc');
  for (let i = 0; i < 12; i++) {
    c.fillStyle = i < state.castsLeft ? '#e0473a' : 'rgba(255,255,255,.18)';
    c.beginPath(); c.arc(522 + i * 15, 56, 5.5, 0, Math.PI * 2); c.fill();
  }
  // quest chip (top right)
  const qs = questProgress(state);
  panel(c, 884, 16, 378, 64, 0.82);
  text(c, 'DAY QUESTS', 902, 33, 12, '#ffd98a');
  qs.forEach((q, i) => {
    const y = 52 + i * 0; // compact single row of three
    const x = 902 + i * 122;
    text(c, q.done ? 'DONE' : `${q.n}/${q.target}`, x, 58, 17, q.done ? '#8fe3a8' : '#fff');
    text(c, ['5 fish', '1 Rare+', 'over 4kg'][i], x, 72, 11, '#9fb8cc', 'left', false);
    void y;
  });
  // controls footer
  panel(c, 18, H - 44, 700, 32, 0.66);
  text(c, 'Hold CLICK / SPACE: cast & reel   ·   B: shop   L: log   P: pause   M: mute   H: help',
    34, H - 28, 15, '#d7e6f2', 'left', false);
  if (state.message) {
    c.save();
    c.font = `700 30px ${FONT}`;
    const w = c.measureText(state.message).width + 56;
    panel(c, (W - w) / 2, 96, w, 52, 0.88);
    text(c, state.message, W / 2, 123, 30, state.messageColor || '#fff', 'center');
    c.restore();
  }
}

function drawPowerMeter(c, state) {
  const x = 470, y = 600, w = 420, h = 30;
  panel(c, x - 18, y - 52, w + 36, 104, 0.9);
  text(c, 'CAST POWER — release to throw!', W / 2, y - 30, 21, '#ffd98a', 'center');
  const grad = c.createLinearGradient(x, 0, x + w, 0);
  grad.addColorStop(0, '#57c785'); grad.addColorStop(0.6, '#ffd54f'); grad.addColorStop(1, '#e0473a');
  bar(c, x, y, w, h, state.power, grad);
  // sweet-spot marker: deep water where rare fish cruise
  const sx = x + w * 0.78;
  c.strokeStyle = '#fff'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(sx, y - 8); c.lineTo(sx, y + h + 8); c.stroke();
  text(c, 'DEEP = RARER', sx, y + h + 22, 13, '#9fd8ff', 'center');
  text(c, 'shallow', x + 34, y + h + 22, 13, '#b8c7d9', 'center', false);
}

function drawTension(c, state) {
  const x = 390, y = 596, w = 500, h = 34;
  panel(c, x - 20, y - 88, w + 40, 150, 0.92);
  text(c, state.surge > 0 ? 'IT SURGES — EASE OFF!' : 'HOLD to reel · keep tension in the GREEN',
    W / 2, y - 62, 22, state.surge > 0 ? '#ff9d8a' : '#ffd98a', 'center');
  // track with safe zone
  rr(c, x, y, w, h, 10); c.fillStyle = 'rgba(255,255,255,.14)'; c.fill();
  const safe = state.safeZone; // [lo, hi] in 0..100
  c.fillStyle = 'rgba(87,199,133,.75)';
  c.fillRect(x + w * safe[0] / 100, y, w * (safe[1] - safe[0]) / 100, h);
  c.fillStyle = 'rgba(224,71,58,.8)';
  c.fillRect(x + w * 0.88, y, w * 0.12, h);
  const tx = x + w * state.tension / 100;
  c.fillStyle = '#fff';
  c.beginPath();
  c.moveTo(tx, y - 10); c.lineTo(tx - 10, y - 26); c.lineTo(tx + 10, y - 26);
  c.closePath(); c.fill();
  c.fillRect(tx - 3, y - 4, 6, h + 8);
  text(c, 'SLACK', x + 30, y + h + 18, 13, '#b8c7d9', 'center');
  text(c, 'SAFE', x + w * (safe[0] + safe[1]) / 200, y + h + 18, 13, '#8fe3a8', 'center');
  text(c, 'SNAP!', x + w * 0.94, y + h + 18, 13, '#ff9d8a', 'center');
  // distance + stamina
  text(c, `Fish ${Math.max(0, state.distance).toFixed(1)} m away`, x, y - 32, 17, '#d7e6f2');
  bar(c, x + 196, y - 40, 150, 14, 1 - state.distance / state.distanceMax, '#4fc3f7');
  text(c, 'STAMINA', x + 362, y - 32, 13, '#9fb8cc');
  bar(c, x + 432, y - 40, 68, 14, state.stamina, state.stamina > 0.3 ? '#ffd54f' : '#e0473a');
}

function drawBiteRing(c, state) {
  const b = state.bobber; if (!b) return;
  const frac = Math.max(0, state.biteTimer / state.biteWindow);
  const r = 26 + frac * 74;
  c.strokeStyle = frac < 0.35 ? '#ffd54f' : '#ffffff'; c.lineWidth = 6;
  c.beginPath(); c.arc(b.x, b.y - 6, r, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = '#ffd54f'; c.lineWidth = 4;
  c.beginPath(); c.arc(b.x, b.y - 6, 30, 0, Math.PI * 2); c.stroke();
  text(c, '!', b.x, b.y - 64, 54, '#ffd54f', 'center');
  text(c, 'CLICK NOW!', b.x, b.y - 112, 26, '#ffffff', 'center');
}

function drawCatchCard(c, state) {
  const f = state.lastCatch; if (!f) return;
  const r = RARITY[f.rarity];
  const x = 330, y = 128, w = 620, h = 330;
  c.save();
  c.shadowColor = r.glow; c.shadowBlur = 44;
  panel(c, x, y, w, h, 0.94);
  c.restore();
  rr(c, x, y, w, h, 16); c.strokeStyle = r.color; c.lineWidth = 4; c.stroke();
  text(c, state.perfect ? 'PERFECT HOOK!  +15 bonus' : 'CAUGHT!', W / 2, y + 42, 34,
    state.perfect ? '#ffd54f' : '#ffffff', 'center');
  // big fish portrait with rarity halo
  const halo = c.createRadialGradient(W / 2, y + 150, 10, W / 2, y + 150, 190);
  halo.addColorStop(0, r.glow); halo.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = halo; c.fillRect(W / 2 - 210, y + 40, 420, 230);
  const len = 240 + Math.min(120, f.kg * 9);
  drawFishShape(c, W / 2, y + 152, len, f, Math.sin(state.t * 3) * 0.05, state.t);
  text(c, f.name, W / 2, y + 238, 40, '#ffffff', 'center');
  // rarity pill
  c.font = `700 19px ${FONT}`;
  const pw = c.measureText(f.rarity.toUpperCase()).width + 36;
  rr(c, W / 2 - pw / 2, y + 258, pw, 32, 16);
  c.fillStyle = r.color; c.fill();
  text(c, f.rarity.toUpperCase(), W / 2, y + 275, 19, '#14202e', 'center');
  text(c, `${f.kg.toFixed(1)} kg`, x + 92, y + 275, 27, '#d7e6f2', 'center');
  text(c, `+${f.value} coins`, x + w - 100, y + 275, 27, '#ffd98a', 'center');
  text(c, `Catch #${state.caught.length} today — click to keep fishing`,
    W / 2, y + h - 22, 17, '#9fb8cc', 'center', false);
  // mini day-log strip so the running total is visible with the card
  panel(c, 330, y + h + 18, 620, 96, 0.9);
  drawLogList(c, state, 362, y + h + 42, 556, 2);
}

function drawLogList(c, state, x, y, w, maxRows) {
  text(c, 'DAY LOG', x, y, 19, '#ffd98a');
  text(c, `${state.caught.length} caught · ${state.dayValue} coins`, x + w, y, 16, '#9fd8b4', 'right');
  const rows = state.caught.slice(-maxRows).reverse();
  if (!rows.length) text(c, 'No fish yet — make your first cast!', x, y + 30, 15, '#9fb8cc', 'left', false);
  rows.forEach((f, i) => {
    const ry = y + 30 + i * 27;
    c.fillStyle = RARITY[f.rarity].color;
    c.beginPath(); c.arc(x + 7, ry, 6, 0, Math.PI * 2); c.fill();
    text(c, f.name, x + 22, ry, 16, '#fff', 'left', false);
    text(c, `${f.kg.toFixed(1)}kg`, x + w - 86, ry, 15, '#b8c7d9', 'right', false);
    text(c, `${f.value}c`, x + w, ry, 15, '#ffd98a', 'right');
  });
}

function drawShop(c, state) {
  panel(c, 120, 104, 1040, 512, 0.95);
  text(c, 'TACKLE SHOP', 164, 146, 36, '#ffd98a');
  text(c, `${state.coins} coins`, 1116, 146, 30, '#ffd54f', 'right');
  text(c, 'Upgrades are permanent for the day and change how the fight feels.',
    164, 180, 16, '#9fb8cc', 'left', false);
  SHOP_TRACKS.forEach((track, i) => {
    const x = 164 + i * 336, y = 208, w = 312, h = 252;
    const lvl = state.upgrades[track.id];
    rr(c, x, y, w, h, 14);
    c.fillStyle = 'rgba(255,255,255,.07)'; c.fill();
    c.strokeStyle = 'rgba(255,213,140,.4)'; c.lineWidth = 2; c.stroke();
    text(c, track.name.toUpperCase(), x + 22, y + 34, 24, '#fff');
    // level pips
    for (let p = 0; p < 5; p++) {
      c.fillStyle = p <= lvl ? '#ffd54f' : 'rgba(255,255,255,.18)';
      rr(c, x + 22 + p * 34, y + 56, 28, 12, 6); c.fill();
    }
    text(c, track.levels[lvl], x + 22, y + 96, 20, '#9fd8ff');
    text(c, track.blurb, x + 22, y + 126, 15, '#b8c7d9', 'left', false);
    if (lvl >= 4) {
      text(c, 'MAX LEVEL', x + w / 2, y + h - 42, 22, '#8fe3a8', 'center');
    } else {
      const price = track.prices[lvl];
      const afford = state.coins >= price;
      rr(c, x + 22, y + h - 74, w - 44, 52, 12);
      c.fillStyle = afford ? '#2e8b57' : 'rgba(255,255,255,.12)'; c.fill();
      text(c, `BUY ${track.levels[lvl + 1]} — ${price}c`, x + w / 2, y + h - 48, 18,
        afford ? '#ffffff' : '#8fa5b8', 'center');
      text(c, `press ${i + 1}`, x + w / 2, y + h - 14, 12, '#7d94a8', 'center', false);
    }
  });
  drawLogList(c, state, 164, 488, 952, 3);
  text(c, 'B / click outside to close', 1116, 600, 14, '#7d94a8', 'right', false);
}

function drawLogPanel(c, state) {
  panel(c, 330, 104, 620, 512, 0.95);
  text(c, 'FISHING LOG BOOK', W / 2, 148, 34, '#ffd98a', 'center');
  const best = state.caught.reduce((a, f) => (!a || f.kg > a.kg ? f : a), null);
  text(c, best ? `Heaviest today: ${best.name} — ${best.kg.toFixed(1)} kg` : 'The lake is waiting.',
    W / 2, 186, 17, '#9fd8ff', 'center', false);
  drawLogList(c, state, 386, 228, 508, 10);
  const qs = questProgress(state);
  let y = 228 + 30 + Math.min(10, Math.max(1, state.caught.length)) * 27 + 26;
  text(c, 'QUESTS', 386, y, 18, '#ffd98a'); y += 28;
  qs.forEach((q) => {
    text(c, `${q.done ? '[done]' : `[${q.n}/${q.target}]`} ${q.text}`, 386, y, 16,
      q.done ? '#8fe3a8' : '#d7e6f2', 'left', false);
    text(c, `+${q.reward}c`, 894, y, 16, '#ffd98a', 'right');
    y += 26;
  });
  text(c, 'L to close', W / 2, 592, 14, '#7d94a8', 'center', false);
}

function drawTitle(c, state) {
  panel(c, 286, 100, 708, 404, 0.90);
  text(c, 'DAWNWATER', W / 2, 164, 76, '#fff3d6', 'center');
  text(c, 'A N G L E R', W / 2, 224, 44, '#ffd54f', 'center');
  text(c, 'One dawn. Twelve casts. A lake full of legends.',
    W / 2, 270, 21, '#d7e6f2', 'center', false);
  const lines = [
    'Hold & release to cast deep — rarer fish cruise far out',
    'Click the instant the bobber dives for a PERFECT hook',
    'Reel in the green tension zone; surges can snap your line',
    'Sell the day, upgrade rod / line / bait, chase the Dawnmother',
  ];
  lines.forEach((s, i) => text(c, s, W / 2, 308 + i * 30, 18, '#bcd4e6', 'center', false));
  const pulse = 0.75 + Math.sin(state.t * 4) * 0.25;
  c.save(); c.globalAlpha = pulse;
  text(c, 'CLICK or press SPACE to start fishing', W / 2, 462, 26, '#8fe3a8', 'center');
  c.restore();
  // compact day summary strip under the title
  panel(c, 286, 528, 708, 92, 0.88);
  drawLogList(c, state, 322, 554, 636, 2);
}

function drawDayEnd(c, state) {
  panel(c, 300, 96, 680, 528, 0.96);
  text(c, 'DAY COMPLETE', W / 2, 150, 46, '#fff3d6', 'center');
  const stars = state.score >= 900 ? 3 : state.score >= 500 ? 2 : state.score >= 220 ? 1 : 0;
  for (let i = 0; i < 3; i++) {
    const x = W / 2 - 74 + i * 74, y = 208;
    c.fillStyle = i < stars ? '#ffd54f' : 'rgba(255,255,255,.16)';
    c.beginPath();
    for (let p = 0; p < 10; p++) {
      const ang = -Math.PI / 2 + p * Math.PI / 5;
      const rad = p % 2 ? 15 : 34;
      const px = x + Math.cos(ang) * rad, py = y + Math.sin(ang) * rad;
      if (p === 0) c.moveTo(px, py); else c.lineTo(px, py);
    }
    c.closePath(); c.fill();
  }
  text(c, `SCORE  ${state.score}`, W / 2, 268, 38, '#ffd98a', 'center');
  const best = state.caught.reduce((a, f) => (!a || f.value > a.value ? f : a), null);
  const rows = [
    ['Fish caught', `${state.caught.length}`],
    ['Value of the day', `${state.dayValue} coins`],
    ['Coins in pocket', `${state.coins}`],
    ['Best catch', best ? `${best.name} (${best.rarity}, ${best.kg.toFixed(1)} kg)` : '—'],
    ['Quests done', `${questProgress(state).filter((q) => q.done).length} / 3`],
  ];
  rows.forEach(([k, v], i) => {
    text(c, k, 392, 322 + i * 36, 20, '#9fb8cc', 'left', false);
    text(c, v, 888, 322 + i * 36, 20, '#fff', 'right');
  });
  text(c, 'Press R or click for a new dawn', W / 2, 566, 24, '#8fe3a8', 'center');
}

function drawHelp(c) {
  panel(c, 340, 120, 600, 470, 0.96);
  text(c, 'HOW TO FISH', W / 2, 166, 34, '#ffd98a', 'center');
  const lines = [
    ['Aim', 'Move the mouse — the ring marks your landing spot'],
    ['Cast', 'Hold CLICK / SPACE, release at the power you want'],
    ['Hook', 'Click the moment the bobber dives; centre = PERFECT'],
    ['Reel', 'Hold to reel, release to cool tension; stay in green'],
    ['Surge', 'When the fish lunges, ease off or the line snaps'],
    ['Shop', 'B — rod, line and bait upgrades, 5 levels each'],
    ['Log', 'L — every fish, its weight and what the day is worth'],
    ['Keys', 'P pause · M mute · H help · R new day'],
  ];
  lines.forEach(([k, v], i) => {
    text(c, k, 392, 222 + i * 42, 19, '#ffd98a');
    text(c, v, 486, 222 + i * 42, 17, '#d7e6f2', 'left', false);
  });
  text(c, 'H to close', W / 2, 562, 14, '#7d94a8', 'center', false);
}

export function draw(c, state) {
  c.save();
  if (state.shake > 0) {
    c.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }
  drawSkyAndLake(c, state);
  drawUnderwater(c, state);
  const tip = drawDockAndAngler(c, state);

  // aim ring while deciding a cast
  if (state.mode === 'aim' || state.mode === 'power') {
    const ax = state.aimX, ay = WATER_Y + 46 + (state.aimX - 460) * 0.10;
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3;
    c.beginPath(); c.ellipse(ax, ay, 44, 13, 0, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = 'rgba(255,213,79,.9)';
    c.beginPath(); c.ellipse(ax, ay, 20, 6, 0, 0, Math.PI * 2); c.stroke();
    c.setLineDash([4, 8]);
    c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(tip.x, tip.y);
    c.quadraticCurveTo((tip.x + ax) / 2, tip.y - 90, ax, ay - 6); c.stroke();
    c.setLineDash([]);
  }

  // hooked fish: leaping at the end of the line during the fight
  if (state.mode === 'reel' && state.hooked) {
    const f = state.fishPos;
    drawLineAndBobber(c, state, tip);
    const len = 130 + Math.min(130, state.hooked.kg * 11);
    drawFishShape(c, f.x, f.y, len, state.hooked, f.angle, state.t);
    text(c, `${state.hooked.name} · ${state.hooked.kg.toFixed(1)} kg`,
      f.x, f.y - len * 0.42 - 18, 21, RARITY[state.hooked.rarity].color, 'center');
  } else {
    drawLineAndBobber(c, state, tip);
  }

  // particles + splash rings
  for (const p of state.particles) {
    c.globalAlpha = Math.max(0, p.life);
    c.fillStyle = p.color;
    c.beginPath(); c.arc(p.x, p.y, p.r, 0, Math.PI * 2); c.fill();
  }
  c.globalAlpha = 1;
  for (const r of state.ripples) {
    c.strokeStyle = `rgba(220,240,255,${Math.max(0, r.life) * 0.7})`; c.lineWidth = 3;
    c.beginPath(); c.ellipse(r.x, r.y, r.r, r.r * 0.30, 0, 0, Math.PI * 2); c.stroke();
  }

  drawHud(c, state);
  if (state.mode === 'power') drawPowerMeter(c, state);
  if (state.mode === 'reel') drawTension(c, state);
  if (state.mode === 'bite') drawBiteRing(c, state);
  if (state.mode === 'aim' && !state.panel) {
    panel(c, 420, 596, 440, 56, 0.88);
    text(c, 'Hold CLICK / SPACE to charge your cast', W / 2, 624, 21, '#fff', 'center');
  }
  if (state.mode === 'wait' && !state.panel) {
    panel(c, 470, 596, 340, 56, 0.82);
    text(c, 'Waiting for a bite…', W / 2, 624, 21, '#d7e6f2', 'center', false);
  }
  if (state.mode === 'catch') drawCatchCard(c, state);
  if (state.mode === 'title') drawTitle(c, state);
  if (state.mode === 'dayend') drawDayEnd(c, state);
  if (state.panel === 'shop') drawShop(c, state);
  if (state.panel === 'log') drawLogPanel(c, state);
  if (state.help) drawHelp(c);
  if (state.paused) {
    c.fillStyle = 'rgba(8,18,30,.55)'; c.fillRect(0, 0, W, H);
    text(c, 'PAUSED', W / 2, H / 2 - 20, 54, '#fff', 'center');
    text(c, 'Press P to keep fishing', W / 2, H / 2 + 34, 22, '#d7e6f2', 'center', false);
  }
  c.restore();
}
