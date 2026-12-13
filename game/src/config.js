// Dawnwater Angler — species table, shop tracks and day rules.

export const RARITY = {
  Common:    { color: '#b8c7d9', glow: 'rgba(184,199,217,.25)', weight: 62 },
  Rare:      { color: '#4fc3f7', glow: 'rgba(79,195,247,.35)',  weight: 24 },
  Epic:      { color: '#c792ff', glow: 'rgba(199,146,255,.40)', weight: 10 },
  Legendary: { color: '#ffd54f', glow: 'rgba(255,213,79,.45)',  weight: 4 },
};

// name, rarity, minKg, maxKg, baseCoins, bodyColor, finColor, fight (0..1)
export const SPECIES = [
  { name: 'Pebble Minnow',     rarity: 'Common',    minKg: 0.1, maxKg: 0.6,  coins: 6,   body: '#9db8c4', fin: '#6e8b99', fight: 0.10 },
  { name: 'Reed Perch',        rarity: 'Common',    minKg: 0.3, maxKg: 1.2,  coins: 11,  body: '#7fae7a', fin: '#4e7a4a', fight: 0.18 },
  { name: 'Mudwhisker Cat',    rarity: 'Common',    minKg: 0.8, maxKg: 3.4,  coins: 17,  body: '#8a7a63', fin: '#5d5040', fight: 0.30 },
  { name: 'Sunscale Bream',    rarity: 'Common',    minKg: 0.4, maxKg: 1.8,  coins: 15,  body: '#d9b96a', fin: '#a8893c', fight: 0.24 },
  { name: 'Copper Dace',       rarity: 'Common',    minKg: 0.2, maxKg: 0.9,  coins: 13,  body: '#c98a5a', fin: '#96603a', fight: 0.20 },
  { name: 'Mist Trout',        rarity: 'Rare',      minKg: 0.6, maxKg: 2.8,  coins: 34,  body: '#7fb6c9', fin: '#e58aa5', fight: 0.42 },
  { name: 'Lantern Pike',      rarity: 'Rare',      minKg: 1.5, maxKg: 5.5,  coins: 48,  body: '#5f9e8f', fin: '#ffd54f', fight: 0.55 },
  { name: 'Velvet Koi',        rarity: 'Rare',      minKg: 0.9, maxKg: 3.2,  coins: 55,  body: '#e8e3d5', fin: '#d9534f', fight: 0.38 },
  { name: 'Storm Eel',         rarity: 'Epic',      minKg: 1.2, maxKg: 4.6,  coins: 95,  body: '#4a5a8a', fin: '#8fd0ff', fight: 0.68 },
  { name: 'Aurora Salmon',     rarity: 'Epic',      minKg: 2.0, maxKg: 7.0,  coins: 130, body: '#d98a7a', fin: '#7be0c3', fight: 0.72 },
  { name: 'Glasswing Sturgeon',rarity: 'Epic',      minKg: 4.0, maxKg: 11.0, coins: 175, body: '#a8c8d8', fin: '#e8f6ff', fight: 0.80 },
  { name: 'Dawnmother Carp',   rarity: 'Legendary', minKg: 6.0, maxKg: 16.0, coins: 320, body: '#f2c14e', fin: '#fff3c4', fight: 0.92 },
  { name: 'Moonfin Leviathan', rarity: 'Legendary', minKg: 9.0, maxKg: 22.0, coins: 450, body: '#6a7fd7', fin: '#cfd8ff', fight: 1.00 },
];

export const SHOP_TRACKS = [
  {
    id: 'rod', name: 'Rod', icon: 'rod',
    blurb: 'Longer casts, faster reeling',
    levels: ['Bamboo Rod', 'Cedar Rod', 'Carbon Rod', 'Titanium Rod', 'Dawnforged Rod'],
    prices: [40, 90, 180, 340],
  },
  {
    id: 'line', name: 'Line', icon: 'line',
    blurb: 'Wider safe tension, harder to snap',
    levels: ['Twine Line', 'Braided Line', 'Fluoro Line', 'Steel-Core Line', 'Moonthread Line'],
    prices: [35, 80, 160, 300],
  },
  {
    id: 'bait', name: 'Bait', icon: 'bait',
    blurb: 'Faster bites, rarer fish drawn in',
    levels: ['Bread Crumb', 'Garden Worm', 'Glow Grub', 'Spiced Roe', 'Aurora Lure'],
    prices: [30, 75, 150, 280],
  },
];

export const DAY_CASTS = 12;
export const QUESTS = [
  { id: 'five',  text: 'Catch 5 fish today',        target: 5, reward: 40,  kind: 'count' },
  { id: 'rare',  text: 'Catch 1 Rare or better',    target: 1, reward: 60,  kind: 'rare' },
  { id: 'heavy', text: 'Land a fish over 4 kg',     target: 1, reward: 80,  kind: 'heavy' },
];

// Deterministic RNG so ?seed= poses and replays are stable.
export function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function pickSpecies(rng, baitLevel, castDistance) {
  // Deeper casts and better bait shift the rarity table toward the top.
  const boost = baitLevel * 2.2 + Math.max(0, castDistance - 0.55) * 14;
  const table = Object.entries(RARITY).map(([name, r]) => {
    const w = name === 'Common' ? Math.max(18, r.weight - boost)
      : name === 'Rare' ? r.weight + boost * 0.45
      : name === 'Epic' ? r.weight + boost * 0.35
      : r.weight + boost * 0.20;
    return [name, w];
  });
  const total = table.reduce((a, [, w]) => a + w, 0);
  let roll = rng() * total, rarity = 'Common';
  for (const [name, w] of table) { if ((roll -= w) <= 0) { rarity = name; break; } }
  const pool = SPECIES.filter((s) => s.rarity === rarity);
  const sp = pool[Math.floor(rng() * pool.length)];
  const kg = sp.minKg + Math.pow(rng(), 1.6) * (sp.maxKg - sp.minKg);
  const value = Math.round(sp.coins * (0.55 + (kg / sp.maxKg) * 0.9));
  return { ...sp, kg: Math.round(kg * 10) / 10, value };
}
