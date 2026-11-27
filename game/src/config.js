// Gobbler's Great Escape — tuning knobs in one place.
// The turkey runs right through the farm toward the forest; the farmer chases
// from behind, the kitchen's oven and carving knives block the way.
export const VIEW = { width: 960, height: 540 };

export const LANES = [296, 378, 460]; // y of each running lane (ground is below)
export const TURKEY_X = 170; // the turkey stays here; the world scrolls past
export const GROUND_Y = 512;

export const TURKEY = {
  width: 64,
  height: 58,
  laneSwitchSeconds: 0.14,
  jumpSeconds: 0.55,
  jumpHeight: 132,
  dashSeconds: 0.32,
  dashCooldownSeconds: 1.6,
  invulnerableSeconds: 1.4,
};

export const FARMER = {
  startGap: 210, // pixels of daylight between farmer and turkey
  catchGap: 34, // gap at or below this means the farmer has him
  gainPerHit: 78, // how much ground the farmer gains on a hit
  gainPerSecond: 2.2, // the farmer never stops closing in
  pushPerCorn: 14, // corn buys a little breathing room
  pushPerDash: 26, // a good dash buys more
  pushPerStage: 60, // reaching a new stage shakes him off a bit
};

export const RUN = {
  startSpeed: 250, // world scroll, px per second
  maxSpeed: 430,
  speedPerMetre: 0.16, // the run gets faster as distance grows
  metresPerPixel: 1 / 42,
  escapeMetres: 1000, // reach the forest gate and the turkey is free
  startFeathers: 3, // lives
  cornScore: 100,
  metreScore: 10,
  stageBonus: 500,
};

// Stages of the escape, by distance. Each stage changes the scenery, the
// palette and what the farm throws at the turkey.
export const STAGES = [
  { name: 'FARMYARD', from: 0, sky: ['#ffd9a0', '#ff9d5c'], ground: '#b5773a', spawnEvery: 1.05 },
  { name: 'BARN', from: 250, sky: ['#ffc98a', '#e2703a'], ground: '#8a5a2e', spawnEvery: 0.92 },
  { name: 'KITCHEN', from: 500, sky: ['#ffb37a', '#c94f2e'], ground: '#6e3f22', spawnEvery: 0.8 },
  { name: 'FOREST EDGE', from: 800, sky: ['#ffe3ae', '#7fae5a'], ground: '#5d7a3a', spawnEvery: 0.72 },
];

export const SPAWN = {
  knifeWeight: 34,
  ovenWeight: 26,
  fenceWeight: 22,
  cornWeight: 16,
  goldenCornWeight: 4,
  minGapPx: 170, // minimum spacing between spawned hazards
};

export const BONUS = {
  goldenCornScore: 500,
  goldenCornPush: 40, // a golden cob buys a lot of breathing room
  nearMissScore: 50, // jumping clean over a hazard that was about to hit
};

export const SHOT = { seed: 20261127 };
