// Deterministic screenshot poses: ?shot=start|reel|catch|shop&seed=1
// Each pose seeds a believable mid-day state so the render shows the full
// loop — water, line, fish on the end of it, counted catch, log and shop.

import { SPECIES } from './config.js';

function fish(name, kg, value) {
  const sp = SPECIES.find((s) => s.name === name);
  return { ...sp, kg, value };
}

const DAY_LOG = [
  fish('Reed Perch', 0.9, 12),
  fish('Sunscale Bream', 1.4, 17),
  fish('Mist Trout', 1.8, 38),
  fish('Mudwhisker Cat', 2.6, 20),
  fish('Velvet Koi', 2.1, 52),
  fish('Lantern Pike', 3.4, 57),
  fish('Copper Dace', 0.7, 14),
];

export function applyShot(state, shot) {
  state.caught = DAY_LOG.map((f) => ({ ...f }));
  state.dayValue = state.caught.reduce((a, f) => a + f.value, 0);
  state.coins = 186;
  state.castsLeft = 5;
  state.upgrades = { rod: 1, line: 1, bait: 2 };
  state.t = 7.35;
  state.message = '';

  if (shot === 'start') {
    state.mode = 'title';
    state.bobber = { x: 1072, y: 528 };
  } else if (shot === 'reel') {
    state.mode = 'reel';
    state.hooked = fish('Aurora Salmon', 5.2, 128);
    state.tension = 63;
    state.stamina = 0.46;
    state.distance = 8.4;
    state.distanceMax = 26;
    state.fishPos = { x: 918, y: 440, angle: -0.42 };
    state.bobber = { x: 862, y: 470 };
    state.message = 'EPIC on the line!';
    state.messageColor = '#c792ff';
    for (let i = 0; i < 26; i++) {
      state.particles.push({
        x: 800 + (i * 37) % 130, y: 500 - (i * 23) % 60,
        vx: 0, vy: 0, r: 2.5 + (i % 4), life: 0.9, color: '#dff2ff',
      });
    }
    state.ripples.push({ x: 856, y: 522, r: 66, life: 0.8 }, { x: 856, y: 522, r: 104, life: 0.55 });
  } else if (shot === 'catch') {
    state.mode = 'catch';
    state.perfect = true;
    state.lastCatch = fish('Aurora Salmon', 5.2, 128);
    state.caught.push({ ...state.lastCatch });
    state.dayValue += state.lastCatch.value;
    state.coins = 314;
    state.castsLeft = 4;
    state.bobber = null;
  } else if (shot === 'shop') {
    state.mode = 'aim';
    state.panel = 'shop';
    state.coins = 314;
    state.caught.push(fish('Aurora Salmon', 5.2, 128));
    state.dayValue += 128;
    state.castsLeft = 4;
    state.bobber = null;
  }
  return state;
}
