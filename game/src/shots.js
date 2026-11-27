// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered by
// a simple autopilot (look ahead in each lane, keep clear of knives and ovens,
// chase the nearest corn when it is safe), so every frame is what a short game
// really looks like and the same seed always gives the same frame.
import { LANES, RUN, VIEW } from './config.js';
import { EVENT_OVER, EVENT_WIN, KIND_CORN, KIND_GOLDEN_CORN, KIND_KNIFE, KIND_OVEN } from './world.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';

const PLAY_SECONDS = 24;
const KITCHEN_START_METRES = 560;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;
/** How far ahead, in seconds, the autopilot checks each lane it could use. */
const HORIZON_PLAY = 0.8;
const HORIZON_END = 0.2;
/** Extra room, each side, it keeps between the turkey and a hazard. */
const MARGIN = 12;

/** Would the turkey be hit within `horizon` seconds if it ran in `lane`? */
function dangerInLane(state, lane, horizon) {
  const turkey = state.turkey;
  const box = { x: 170 - 32, y: LANES[lane] - 58, width: 64, height: 58 };
  for (let t = SAMPLE; t <= horizon; t += SAMPLE) {
    for (const item of state.items) {
      if (!item.active || item.kind === KIND_CORN || item.kind === KIND_GOLDEN_CORN) continue;
      const x = item.x - state.speed * t;
      if (x + item.width < box.x || x > box.x + box.width) continue;
      if (item.kind === KIND_KNIFE) {
        // A knife that has warned this lane will land in it: stay away.
        if (!item.falling && item.lane === lane) return t;
        if (item.falling) {
          const y = Math.min(LANES[item.lane] - 66, item.y + 980 * t);
          if (item.lane === lane && y < box.y + box.height && y + 66 > box.y) return t;
        }
        continue;
      }
      if (item.lane === lane) return t;
    }
  }
  return Infinity;
}

/** The safest lane (preferring the one with the nearest corn), or the current lane. */
export function autopilot(state, horizon) {
  const turkey = state.turkey;
  let bestLane = turkey.lane;
  let bestTime = dangerInLane(state, turkey.lane, horizon);
  // Chase the nearest cob — a golden one first, if one is on screen.
  let cornLane = -1;
  let cornX = Infinity;
  let goldenLane = -1;
  let goldenX = Infinity;
  for (const item of state.items) {
    if (!item.active) continue;
    if (item.kind === KIND_GOLDEN_CORN && item.x < goldenX) {
      goldenX = item.x;
      goldenLane = item.lane;
    } else if (item.kind === KIND_CORN && item.x < cornX) {
      cornX = item.x;
      cornLane = item.lane;
    }
  }
  if (goldenLane !== -1) { cornLane = goldenLane; cornX = goldenX; }
  const order = [turkey.lane, (turkey.lane + 1) % 3, (turkey.lane + 2) % 3];
  if (cornLane !== -1 && cornLane !== turkey.lane) order.unshift(cornLane);
  for (const lane of order) {
    const time = dangerInLane(state, lane, horizon);
    if (time > bestTime) {
      bestTime = time;
      bestLane = lane;
    }
    if (time === Infinity && lane === cornLane) break;
  }
  return bestLane;
}

function runFor(world, seconds, horizon, jumpy) {
  const state = world.state;
  for (let i = 0; i < seconds / SAMPLE; i += 1) {
    const want = autopilot(state, horizon);
    if (want < state.turkey.lane) world.requestLane(-1);
    else if (want > state.turkey.lane) world.requestLane(1);
    // Jump when a low hazard is right in front of the turkey's lane.
    if (jumpy) {
      for (const item of state.items) {
        if (!item.active || item.kind === KIND_CORN || item.kind === KIND_KNIFE) continue;
        if (item.lane === state.turkey.lane && item.x > 170 && item.x < 320) world.requestJump();
      }
    }
    const events = world.step(SAMPLE);
    if (events & (EVENT_OVER | EVENT_WIN)) break;
  }
}

/**
 * Set `world` to the named scene and return the screen to draw over it and
 * the best score to show. Names: start, play, kitchen, end; anything else
 * is the title screen.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    // The title screen over a fresh farmyard: no scrolling, so the barn sits
    // clear of the chase along the bottom. A little idle time animates the
    // turkey's legs and the blinking "press enter" line (time 2.0 is on).
    world.state.time = 2.0;
    world.state.distanceMetres = -2;
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'kitchen') {
    world.state.distanceMetres = KITCHEN_START_METRES;
    world.state.score = KITCHEN_START_METRES * RUN.metreScore;
    world.state.stage = 2;
    runFor(world, 9, HORIZON_PLAY, true);
    // Bring the farmer into frame for the shot: the chase must read.
    world.state.farmerGap = 120;
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'end') {
    // A dozy player who never moves: the farm catches up on its own.
    world.state.farmerGap = 110;
    world.state.feathers = 2;
    for (let i = 0; i < END_LIMIT_SECONDS / SAMPLE; i += 1) {
      const events = world.step(SAMPLE);
      if (events & (EVENT_OVER | EVENT_WIN)) break;
    }
    return { screen: world.state.won ? SCREEN_WIN : SCREEN_OVER, best: world.state.score };
  }
  runFor(world, PLAY_SECONDS, HORIZON_PLAY, true);
  // Bring the farmer into frame for the shot: the chase must read.
  world.state.farmerGap = 120;
  return { screen: world.state.over ? SCREEN_OVER : world.state.won ? SCREEN_WIN : SCREEN_PLAY, best: world.state.score };
}

export { VIEW };
