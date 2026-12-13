// Dawnwater Angler — game state, input and the full fishing loop:
// aim -> charge -> cast -> wait -> bite timing -> reel fight -> catch card
// -> shop / log -> end-of-day score. Keyboard + mouse, fully offline.

import { DAY_CASTS, SHOP_TRACKS, makeRng, pickSpecies } from './config.js';
import { draw, rodTip, WATER_Y, W, H } from './render.js';
import { sfx, setMuted, isMuted } from './audio.js';
import { applyShot } from './shots.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || 1);
const rng = makeRng(seed * 7919 + 13);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export const state = {
  mode: 'title', t: 0, coins: 25, caught: [], dayValue: 0,
  castsLeft: DAY_CASTS, upgrades: { rod: 0, line: 0, bait: 0 },
  questsClaimed: new Set(), aimX: 820, power: 0, powerDir: 1,
  bobber: null, castAnim: null, shadows: [], hooked: null,
  tension: 0, stamina: 1, distance: 0, distanceMax: 20,
  fishPos: { x: 850, y: 500, angle: 0 }, surge: 0, surgeTimer: 3,
  strain: 0, slack: 0, biteTimer: 0, biteWindow: 0.95, waitTimer: 0,
  lastCatch: null, perfect: false, panel: null, help: false,
  paused: false, message: '', messageColor: '#fff', messageTimer: 0,
  particles: [], ripples: [], shake: 0, score: 0, holding: false,
  safeZone: [34, 76], streak: 0,
};

for (let i = 0; i < 5; i++) {
  state.shadows.push({
    x: 480 + rng() * 720, y: WATER_Y + 60 + rng() * 130,
    dir: rng() > 0.5 ? 1 : -1, speed: 14 + rng() * 22,
  });
}

function say(msg, color = '#ffffff', secs = 2.4) {
  state.message = msg; state.messageColor = color; state.messageTimer = secs;
}

function splash(x, y, n = 22, color = '#dff2ff') {
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (rng() - 0.5) * 1.7;
    const sp = 90 + rng() * 230;
    state.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
      r: 2 + rng() * 3.4, life: 0.75 + rng() * 0.4, color,
    });
  }
  state.ripples.push({ x, y: y + 6, r: 12, life: 1 });
}

function resetDay() {
  state.coins = 25; state.caught = []; state.dayValue = 0;
  state.castsLeft = DAY_CASTS;
  state.upgrades = { rod: 0, line: 0, bait: 0 };
  state.questsClaimed = new Set();
  state.bobber = null; state.hooked = null; state.panel = null;
  state.mode = 'aim'; state.score = 0;
  say('A new dawn — 12 casts. Make them count!', '#ffd98a', 3);
}

function startCast() {
  state.mode = 'power'; state.power = 0; state.powerDir = 1;
}

function releaseCast() {
  const reach = 0.45 + state.power * 0.55 + state.upgrades.rod * 0.035;
  const targetX = Math.min(1210, 470 + reach * 700 + (state.aimX - 820) * 0.25);
  const targetY = WATER_Y + 42 + reach * 96;
  const tip = rodTip(state);
  state.castAnim = {
    x0: tip.x, y0: tip.y, x1: targetX, y1: targetY, p: 0, reach,
  };
  state.bobber = { x: tip.x, y: tip.y };
  state.mode = 'cast';
  state.castsLeft -= 1;
  sfx.cast();
}

function landBobber() {
  const { reach } = state.castAnim;
  state.castAnim = null;
  state.mode = 'wait';
  state.reach = reach;
  // Better bait = faster bite; deep water takes a little longer to settle.
  state.waitTimer = Math.max(0.9, 2.6 - state.upgrades.bait * 0.38 + rng() * 2.2);
  splash(state.bobber.x, state.bobber.y, 26);
  sfx.splash();
  if (reach > 0.85) say('Deep water — rare fish cruise here', '#9fd8ff', 1.8);
  else if (reach < 0.55) say('Shallow cast — small fish, quick bites', '#b8c7d9', 1.8);
  // send the nearest shadow cruising toward the bobber
  const s = state.shadows[0];
  s.targetX = state.bobber.x;
}

function beginBite() {
  state.mode = 'bite';
  state.biteWindow = 0.95;
  state.biteTimer = state.biteWindow;
  state.bobber.y += 14;
  splash(state.bobber.x, state.bobber.y - 8, 14);
  sfx.plip();
}

function hookFish(perfect) {
  const fish = pickSpecies(rng, state.upgrades.bait, state.reach || 0.6);
  state.hooked = fish;
  state.perfect = perfect;
  state.mode = 'reel';
  state.tension = 42;
  state.stamina = perfect ? 0.78 : 1;
  state.distanceMax = 14 + (state.reach || 0.6) * 18;
  state.distance = state.distanceMax;
  state.strain = 0; state.slack = 0;
  state.surge = 0; state.surgeTimer = 2.2 + rng() * 2;
  state.safeZone = [34 - state.upgrades.line * 2, 76 + state.upgrades.line * 3];
  splash(state.bobber.x, state.bobber.y, 34);
  state.shake = 5;
  if (perfect) { sfx.perfect(); say('PERFECT HOOK!', '#ffd54f', 1.6); }
  else { sfx.hook(); say(`${fish.rarity} on the line!`, '#ffffff', 1.6); }
}

function loseFish(reason) {
  state.hooked = null; state.bobber = null; state.streak = 0;
  if (reason === 'snap') { sfx.snap(); say('The line SNAPPED!', '#ff9d8a', 2.6); state.shake = 8; }
  else if (reason === 'slack') { sfx.escape(); say('Too much slack — it slipped away', '#ffb08a', 2.6); }
  else { sfx.escape(); say('It got away…', '#ffb08a', 2.2); }
  nextCastOrEnd();
}

function landFish() {
  const fish = state.hooked;
  state.streak += 1;
  // Hot streak: consecutive landings pay a growing bonus, lost on any miss.
  const streakBonus = state.streak >= 3 ? (state.streak - 2) * 8 : 0;
  const bonus = (state.perfect ? 15 : 0) + streakBonus;
  fish.value += bonus;
  if (streakBonus > 0) {
    setTimeout(() => say(`Hot streak x${state.streak}! +${streakBonus} bonus`, '#ffd54f', 2.6), 500);
  }
  state.caught.push(fish);
  state.dayValue += fish.value;
  state.coins += fish.value;
  state.lastCatch = fish;
  state.hooked = null; state.bobber = null;
  state.mode = 'catch';
  splash(430, WATER_Y + 60, 40, '#ffe9b0');
  sfx.jingle(fish.rarity); sfx.coin();
  claimQuests();
}

function claimQuests() {
  const checks = {
    five: state.caught.length >= 5,
    rare: state.caught.some((f) => f.rarity !== 'Common'),
    heavy: state.caught.some((f) => f.kg > 4),
  };
  const rewards = { five: 40, rare: 60, heavy: 80 };
  for (const [id, done] of Object.entries(checks)) {
    if (done && !state.questsClaimed.has(id)) {
      state.questsClaimed.add(id);
      state.coins += rewards[id];
      setTimeout(() => say(`Quest complete! +${rewards[id]} coins`, '#8fe3a8', 2.8), 900);
    }
  }
}

function nextCastOrEnd() {
  if (state.castsLeft <= 0) {
    state.mode = 'dayend';
    state.score = state.dayValue + state.caught.length * 25
      + state.questsClaimed.size * 60 + state.coins;
  } else {
    state.mode = 'aim';
  }
}

function buy(trackId) {
  const track = SHOP_TRACKS.find((t) => t.id === trackId);
  const lvl = state.upgrades[trackId];
  if (lvl >= 4) { say('Already max level', '#ffb08a'); return; }
  const price = track.prices[lvl];
  if (state.coins < price) { say(`Need ${price} coins for that`, '#ffb08a'); return; }
  state.coins -= price;
  state.upgrades[trackId] += 1;
  sfx.buy();
  say(`${track.levels[lvl + 1]} equipped!`, '#8fe3a8');
}

// ---------- simulation ----------
function update(dt) {
  state.t += dt;
  if (state.messageTimer > 0) {
    state.messageTimer -= dt;
    if (state.messageTimer <= 0) state.message = '';
  }
  state.shake = Math.max(0, state.shake - dt * 22);
  for (const p of state.particles) {
    p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
    p.vy = (p.vy || 0) + 620 * dt; p.life -= dt * 1.15;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const r of state.ripples) { r.r += dt * 74; r.life -= dt * 0.8; }
  state.ripples = state.ripples.filter((r) => r.life > 0);
  for (const s of state.shadows) {
    if (s.targetX !== undefined && state.mode === 'wait') {
      const dx = s.targetX - s.x;
      s.dir = dx >= 0 ? 1 : -1;
      s.x += Math.sign(dx) * Math.min(Math.abs(dx), s.speed * 2.4 * dt);
      s.y += ((state.bobber.y + 34) - s.y) * dt * 1.4;
    } else {
      s.x += s.dir * s.speed * dt;
      if (s.x > W - 60) s.dir = -1;
      if (s.x < 400) s.dir = 1;
    }
  }

  if (state.panel || state.help || state.paused) return;

  if (state.mode === 'power') {
    state.power += state.powerDir * dt * 1.15;
    if (state.power >= 1) { state.power = 1; state.powerDir = -1; }
    if (state.power <= 0) { state.power = 0; state.powerDir = 1; }
  } else if (state.mode === 'cast' && state.castAnim) {
    const a = state.castAnim;
    a.p += dt * 1.7;
    const p = Math.min(1, a.p);
    state.bobber.x = a.x0 + (a.x1 - a.x0) * p;
    state.bobber.y = a.y0 + (a.y1 - a.y0) * p - Math.sin(p * Math.PI) * 150;
    if (a.p >= 1) landBobber();
  } else if (state.mode === 'wait') {
    state.bobber.y += Math.sin(state.t * 3.2) * 9 * dt;
    state.waitTimer -= dt;
    if (state.waitTimer <= 0) beginBite();
  } else if (state.mode === 'bite') {
    state.biteTimer -= dt;
    state.bobber.y += 26 * dt;
    if (state.biteTimer <= 0) {
      state.bobber = null; state.streak = 0;
      say('Too slow — the fish stole the bait', '#ffb08a', 2.4);
      sfx.escape();
      nextCastOrEnd();
    }
  } else if (state.mode === 'reel' && state.hooked) {
    updateReel(dt);
  }
}

let reelClickTimer = 0;
function updateReel(dt) {
  const fish = state.hooked;
  const fight = fish.fight;
  // surge events: the fish lunges and tension spikes
  state.surgeTimer -= dt;
  if (state.surgeTimer <= 0 && state.surge <= 0) {
    state.surge = 0.9 + fight * 0.7;
    state.surgeTimer = 2.6 + rng() * 2.6 - fight;
    sfx.surge(); state.shake = Math.max(state.shake, 4);
    splash(state.fishPos.x, WATER_Y + 52, 18);
  }
  state.surge = Math.max(0, state.surge - dt);

  const reelPower = 1 + state.upgrades.rod * 0.16;
  if (state.holding) {
    state.tension += (30 + fight * 26 + (state.surge > 0 ? 34 : 0)) * dt;
    reelClickTimer -= dt;
    if (reelClickTimer <= 0) { sfx.reel(); reelClickTimer = 0.09; }
  } else {
    state.tension -= 46 * dt;
  }
  state.tension += (state.surge > 0 ? 16 : -4) * dt + Math.sin(state.t * 5.1) * 7 * dt;
  state.tension = Math.max(0, Math.min(112, state.tension));

  const [lo, hi] = state.safeZone;
  const inSafe = state.tension >= lo && state.tension <= hi;
  if (state.holding && inSafe) {
    state.distance -= (2.6 + reelPower) * (1.15 - fight * 0.45) * dt;
    state.stamina -= dt * (0.055 + reelPower * 0.02);
  } else if (state.holding) {
    state.distance -= 1.1 * dt;
    state.stamina -= dt * 0.02;
  } else {
    state.distance += (0.55 + fight * 0.9 + (state.surge > 0 ? 1.5 : 0)) * dt;
    state.stamina += dt * 0.012;
  }
  state.stamina = Math.max(0, Math.min(1, state.stamina));
  if (state.stamina <= 0) state.distance -= 4.5 * dt; // spent fish comes in easy

  // danger bookkeeping
  if (state.tension > 92) {
    state.strain += dt * (1 - state.upgrades.line * 0.14);
    if (state.strain > 0.85) { loseFish('snap'); return; }
  } else state.strain = Math.max(0, state.strain - dt * 1.6);
  if (state.tension < 9) {
    state.slack += dt;
    if (state.slack > 2.4) { loseFish('slack'); return; }
  } else state.slack = Math.max(0, state.slack - dt * 2);

  // fish position: distance maps to x, leaps when surging or near surface
  const frac = Math.max(0, state.distance / state.distanceMax);
  const fx = 452 + frac * 640;
  const leap = state.surge > 0 ? Math.sin(Math.min(1, state.surge) * Math.PI) * 74
    : Math.max(0, Math.sin(state.t * 2.3)) * 26;
  state.fishPos = {
    x: fx, y: WATER_Y + 64 - leap,
    angle: state.surge > 0 ? -0.45 + (1 - state.surge) * 0.8 : Math.sin(state.t * 3) * 0.18 - 0.1,
  };
  state.bobber = { x: fx - 46, y: state.fishPos.y + 26 };
  if (rng() < dt * 3) splash(fx, WATER_Y + 56, 7);

  if (state.distance <= 0) landFish();
}

// ---------- input ----------
function press() {
  if (state.help) { state.help = false; return; }
  if (state.panel) return;
  if (state.paused) return;
  state.holding = true;
  if (state.mode === 'title') { resetDay(); }
  else if (state.mode === 'aim') startCast();
  else if (state.mode === 'bite') {
    const frac = state.biteTimer / state.biteWindow;
    hookFish(frac < 0.38);
  } else if (state.mode === 'catch') nextCastOrEnd();
  else if (state.mode === 'dayend') resetDay();
}

function release() {
  const was = state.holding;
  state.holding = false;
  if (was && state.mode === 'power' && !state.panel && !state.paused) releaseCast();
}

function canvasPos(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (W / r.width),
    y: (e.clientY - r.top) * (H / r.height),
  };
}

canvas.addEventListener('pointermove', (e) => {
  const p = canvasPos(e);
  state.aimX = Math.max(470, Math.min(1210, p.x));
});
canvas.addEventListener('pointerdown', (e) => {
  const p = canvasPos(e);
  if (state.panel === 'shop') {
    // click a buy button (geometry mirrors render.js drawShop)
    SHOP_TRACKS.forEach((track, i) => {
      const x = 164 + i * 336, y = 208;
      if (p.x > x + 22 && p.x < x + 290 && p.y > y + 178 && p.y < y + 230) buy(track.id);
    });
    if (p.x < 120 || p.x > 1160 || p.y < 104 || p.y > 616) state.panel = null;
    return;
  }
  if (state.panel === 'log') { state.panel = null; return; }
  press();
});
window.addEventListener('pointerup', release);

window.addEventListener('keydown', (e) => {
  if (e.repeat) return;
  const k = e.key.toLowerCase();
  if (k === ' ' || k === 'enter') { e.preventDefault(); press(); }
  else if (k === 'b') state.panel = state.panel === 'shop' ? null : 'shop';
  else if (k === 'l') state.panel = state.panel === 'log' ? null : 'log';
  else if (k === 'h') state.help = !state.help;
  else if (k === 'p') state.paused = !state.paused;
  else if (k === 'm') { setMuted(!isMuted()); say(isMuted() ? 'Sound off' : 'Sound on', '#d7e6f2', 1.2); }
  else if (k === 'r' && state.mode !== 'reel') resetDay();
  else if (state.panel === 'shop' && ['1', '2', '3'].includes(k)) {
    buy(SHOP_TRACKS[Number(k) - 1].id);
  } else if (k === 'arrowleft') state.aimX = Math.max(470, state.aimX - 36);
  else if (k === 'arrowright') state.aimX = Math.min(1210, state.aimX + 36);
  else if (k === 'escape') { state.panel = null; state.help = false; }
});
window.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') release();
});

if (shot) applyShot(state, shot);

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt);
  else state.t += dt * 0.25; // poses stay composed, water still breathes
  draw(ctx, state);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
