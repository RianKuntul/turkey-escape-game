// Gobbler's Great Escape — the simulation: the turkey, the farmer closing in
// behind him, the hazards the farm throws out, and the road to the forest.
// Pure logic, no drawing and no DOM: shots.js replays it headlessly.
import { BONUS, FARMER, GROUND_Y, LANES, RUN, SPAWN, STAGES, TURKEY, TURKEY_X, VIEW } from './config.js';
import { intBetween, makeRng, pickWeighted } from './random.js';

export const KIND_KNIFE = 'knife';
export const KIND_OVEN = 'oven';
export const KIND_FENCE = 'fence';
export const KIND_CORN = 'corn';
export const KIND_GOLDEN_CORN = 'goldenCorn';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_OVER = 4;
export const EVENT_WIN = 8;
export const EVENT_STAGE = 16;

const KNIFE_WARN_SECONDS = 0.55;
const KNIFE_FALL_SPEED = 980;

export function stageFor(metres) {
  let stage = 0;
  for (let i = 0; i < STAGES.length; i += 1) {
    if (metres >= STAGES[i].from) stage = i;
  }
  return stage;
}

export function createWorld(seed) {
  const rng = makeRng(seed);
  const state = freshState();

  function freshState() {
    return {
      time: 0,
      distanceMetres: 0,
      score: 0,
      feathers: RUN.startFeathers,
      farmerGap: FARMER.startGap,
      stage: 0,
      speed: RUN.startSpeed,
      spawnIn: 1.2,
      items: [],
      particles: [],
      popups: [], // floating score callouts: "+100", "+50 CLOSE!"
      turkey: {
        lane: 1,
        y: LANES[1],
        jumpT: -1, // -1 = on the ground, else 0..1 through the jump arc
        dashT: 0,
        dashCooldown: 0,
        invulnerableT: 0,
        runPhase: 0,
      },
      over: false,
      won: false,
      caughtBy: '',
    };
  }

  function reset() {
    const keep = state;
    Object.assign(keep, freshState());
    keep.items.length = 0;
    keep.particles.length = 0;
    keep.popups.length = 0;
  }

  function jumpHeight() {
    const t = state.turkey.jumpT;
    if (t < 0) return 0;
    return TURKEY.jumpHeight * Math.sin(Math.PI * Math.min(1, t));
  }

  function turkeyBox() {
    const turkey = state.turkey;
    const lift = jumpHeight();
    return {
      x: TURKEY_X - TURKEY.width / 2,
      y: turkey.y - TURKEY.height - lift,
      width: TURKEY.width,
      height: TURKEY.height,
    };
  }

  function overlaps(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function spawnPattern() {
    const kind = pickWeighted(rng, [
      [SPAWN.knifeWeight, KIND_KNIFE],
      [SPAWN.ovenWeight, KIND_OVEN],
      [SPAWN.fenceWeight, KIND_FENCE],
      [SPAWN.cornWeight, KIND_CORN],
      [SPAWN.goldenCornWeight, KIND_GOLDEN_CORN],
    ]);
    const lane = intBetween(rng, 0, 2);
    const x = VIEW.width + 80;
    if (kind === KIND_GOLDEN_CORN) {
      // One rare golden cob, alone in its lane: worth a sprint for it.
      state.items.push({ kind: KIND_GOLDEN_CORN, lane, x, y: LANES[lane] - 34, width: 34, height: 34, active: true });
      return;
    }
    if (kind === KIND_CORN) {
      // A little trail of corn to chase, sometimes two lanes at once.
      const count = intBetween(rng, 3, 4);
      for (let i = 0; i < count; i += 1) {
        state.items.push({ kind: KIND_CORN, lane, x: x + i * 54, y: LANES[lane] - 30, width: 30, height: 30, active: true });
      }
      if (rng() < 0.4) {
        const lane2 = (lane + 1 + intBetween(rng, 0, 1)) % 3;
        for (let i = 0; i < 3; i += 1) {
          state.items.push({ kind: KIND_CORN, lane: lane2, x: x + 40 + i * 54, y: LANES[lane2] - 30, width: 30, height: 30, active: true });
        }
      }
      return;
    }
    if (kind === KIND_KNIFE) {
      // A knife drops from the sky after a glint warns the lane.
      state.items.push({ kind: KIND_KNIFE, lane, x, y: -90, width: 26, height: 66, warnT: KNIFE_WARN_SECONDS, falling: false, active: true, hitDone: false });
      // Sometimes a fence in another lane at the same time: pick a way through.
      if (rng() < 0.45) {
        const other = (lane + 1 + intBetween(rng, 0, 1)) % 3;
        state.items.push({ kind: KIND_FENCE, lane: other, x: x + 130, y: LANES[other] - 34, width: 52, height: 34, active: true, hitDone: false });
      }
      return;
    }
    if (kind === KIND_OVEN) {
      state.items.push({ kind: KIND_OVEN, lane, x, y: LANES[lane] - 64, width: 96, height: 64, active: true, hitDone: false });
      return;
    }
    state.items.push({ kind: KIND_FENCE, lane, x, y: LANES[lane] - 34, width: 52, height: 34, active: true, hitDone: false });
  }

  function addPopup(x, y, text) {
    state.popups.push({ x, y, text, life: 1.1 });
  }

  function burstFeathers(x, y) {
    for (let i = 0; i < 14; i += 1) {
      state.particles.push({
        x, y,
        vx: (rng() - 0.5) * 260,
        vy: -rng() * 220 - 40,
        life: 0.7 + rng() * 0.5,
        size: 4 + rng() * 5,
      });
    }
  }

  function takeHit(cause) {
    const turkey = state.turkey;
    if (turkey.invulnerableT > 0 || state.over || state.won) return EVENT_NONE;
    state.feathers -= 1;
    state.farmerGap -= FARMER.gainPerHit;
    turkey.invulnerableT = TURKEY.invulnerableSeconds;
    const box = turkeyBox();
    burstFeathers(box.x + box.width / 2, box.y + 20);
    if (state.feathers <= 0 || state.farmerGap <= FARMER.catchGap) {
      state.over = true;
      state.caughtBy = cause;
      return EVENT_HIT | EVENT_OVER;
    }
    return EVENT_HIT;
  }

  return {
    state,
    reset,

    requestLane(direction) {
      const turkey = state.turkey;
      const next = Math.min(2, Math.max(0, turkey.lane + direction));
      if (next !== turkey.lane) turkey.lane = next;
    },

    requestJump() {
      const turkey = state.turkey;
      if (turkey.jumpT < 0) turkey.jumpT = 0;
    },

    requestDash() {
      const turkey = state.turkey;
      if (turkey.dashCooldown <= 0 && turkey.dashT <= 0) {
        turkey.dashT = TURKEY.dashSeconds;
        turkey.dashCooldown = TURKEY.dashCooldownSeconds;
        state.farmerGap = Math.min(320, state.farmerGap + FARMER.pushPerDash);
      }
    },

    /** Advance the run by dt seconds. Returns an event bitmask. */
    step(dt) {
      if (state.over || state.won) return EVENT_NONE;
      let events = EVENT_NONE;
      const turkey = state.turkey;
      state.time += dt;

      // The run: distance, speed and stage.
      const dashBoost = turkey.dashT > 0 ? 190 : 0;
      state.speed = Math.min(RUN.maxSpeed, RUN.startSpeed + state.distanceMetres * RUN.speedPerMetre) + dashBoost;
      const travelled = state.speed * dt;
      state.distanceMetres += travelled * RUN.metresPerPixel;
      state.score += travelled * RUN.metresPerPixel * RUN.metreScore;
      const stage = stageFor(state.distanceMetres);
      if (stage !== state.stage) {
        state.stage = stage;
        state.farmerGap = Math.min(320, state.farmerGap + FARMER.pushPerStage);
        state.score += RUN.stageBonus;
        events |= EVENT_STAGE;
      }
      if (state.distanceMetres >= RUN.escapeMetres) {
        state.won = true;
        state.score += 2000;
        return events | EVENT_WIN;
      }

      // The farmer never stops closing in.
      state.farmerGap -= FARMER.gainPerSecond * dt;
      if (state.farmerGap <= FARMER.catchGap) {
        state.over = true;
        state.caughtBy = 'farmer';
        return events | EVENT_OVER;
      }

      // Turkey animation state.
      turkey.runPhase += dt * (turkey.dashT > 0 ? 26 : 14);
      const targetY = LANES[turkey.lane];
      turkey.y += (targetY - turkey.y) * Math.min(1, dt / TURKEY.laneSwitchSeconds);
      if (turkey.jumpT >= 0) {
        turkey.jumpT += dt / TURKEY.jumpSeconds;
        if (turkey.jumpT >= 1) turkey.jumpT = -1;
      }
      if (turkey.dashT > 0) turkey.dashT -= dt;
      if (turkey.dashCooldown > 0) turkey.dashCooldown -= dt;
      if (turkey.invulnerableT > 0) turkey.invulnerableT -= dt;

      // Spawning.
      state.spawnIn -= dt;
      if (state.spawnIn <= 0) {
        spawnPattern();
        const spacing = STAGES[state.stage].spawnEvery;
        state.spawnIn = spacing * (0.85 + rng() * 0.4);
      }

      // Items scroll, fall and collide.
      const box = turkeyBox();
      for (const item of state.items) {
        if (!item.active) continue;
        item.x -= travelled;
        if (item.kind === KIND_KNIFE) {
          if (!item.falling) {
            item.warnT -= dt;
            if (item.warnT <= 0) item.falling = true;
          } else {
            item.y += KNIFE_FALL_SPEED * dt;
            // The blade sticks in the ground of its own lane, handle up.
            if (item.y > LANES[item.lane] - 66) item.y = LANES[item.lane] - 66;
          }
        }
        if (item.x + item.width < -120) { item.active = false; continue; }
        if (item.kind === KIND_CORN || item.kind === KIND_GOLDEN_CORN) {
          // Corn is only picked up from the turkey's own lane.
          if (item.lane === turkey.lane && overlaps(box, item)) {
            item.active = false;
            if (item.kind === KIND_GOLDEN_CORN) {
              state.score += BONUS.goldenCornScore;
              state.farmerGap = Math.min(320, state.farmerGap + BONUS.goldenCornPush);
              addPopup(item.x + 17, item.y - 6, `+${BONUS.goldenCornScore} GOLDEN!`);
            } else {
              state.score += RUN.cornScore;
              state.farmerGap = Math.min(320, state.farmerGap + FARMER.pushPerCorn);
              addPopup(item.x + 15, item.y - 6, `+${RUN.cornScore}`);
            }
            events |= EVENT_CORN;
          }
          continue;
        }
        // Hazards only bite in the turkey's own lane: lanes are depth rows,
        // so a knife stuck in the lane above must never catch him.
        if (item.hitDone || turkey.invulnerableT > 0 || item.lane !== turkey.lane) continue;
        // A jump clean over a hazard that was about to hit is a near miss:
        // remember it, and pay the bonus once it has passed behind him.
        const lift = jumpHeight();
        if (lift > 0 && item.x < box.x + box.width && item.x + item.width > box.x) {
          item.jumpedOver = true;
        }
        if (item.jumpedOver && !item.nearMissed && item.x + item.width < box.x) {
          item.nearMissed = true;
          state.score += BONUS.nearMissScore;
          addPopup(box.x + box.width / 2, box.y - 10, `+${BONUS.nearMissScore} CLOSE!`);
        }
        const clears = item.kind === KIND_FENCE ? lift > 40 : lift > item.height - 6;
        if (!clears && overlaps(box, item)) {
          item.hitDone = true;
          events |= takeHit(item.kind);
        }
      }
      state.items = state.items.filter((item) => item.active);

      // Feather particles drift and fade; score popups rise and fade.
      for (const p of state.particles) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 500 * dt;
        p.life -= dt;
      }
      state.particles = state.particles.filter((p) => p.life > 0);
      for (const p of state.popups) {
        p.y -= 34 * dt;
        p.life -= dt;
      }
      state.popups = state.popups.filter((p) => p.life > 0);

      return events;
    },
  };
}

export { GROUND_Y };
