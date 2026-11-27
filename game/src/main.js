// Gobbler's Great Escape — the frame loop and the screens.
// Title -> run -> caught / escaped, with restart. With ?shot=start|play|
// kitchen|end in the URL it stages that scene once and draws it, for the
// screenshots; with no query it is the playable game.
import { SHOT, VIEW } from './config.js';
import { createInput } from './input.js';
import { createSound } from './audio.js';
import { createWorld, EVENT_CORN, EVENT_HIT, EVENT_OVER, EVENT_STAGE, EVENT_WIN } from './world.js';
import { render, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seed = Number(params.get('seed') ?? SHOT.seed) || SHOT.seed;

const world = createWorld(seed);
const input = createInput(canvas);
const sound = createSound();

let screen = SCREEN_TITLE;
let best = 0;
try {
  best = Number(window.localStorage.getItem('gobbler-best') ?? 0) || 0;
} catch {
  best = 0; // storage may be unavailable; the game plays on regardless
}
let paused = false;
let lastTime = 0;

function fitCanvas() {
  const scale = Math.min(window.innerWidth / VIEW.width, window.innerHeight / VIEW.height);
  canvas.width = Math.floor(VIEW.width * scale);
  canvas.height = Math.floor(VIEW.height * scale);
  canvas.style.width = `${canvas.width}px`;
  canvas.style.height = `${canvas.height}px`;
}

function draw() {
  ctx.setTransform(canvas.width / VIEW.width, 0, 0, canvas.height / VIEW.height, 0, 0);
  render(ctx, world.state, screen, best);
}

function announce(text) {
  if (status) status.textContent = text;
}

function startRun() {
  world.reset();
  screen = SCREEN_PLAY;
  paused = false;
  sound.unlock();
  sound.gobble();
  sound.startMusic();
  announce('Run! Dodge the oven and the knives, grab the corn, reach the forest.');
}

function endRun(won) {
  screen = won ? SCREEN_WIN : SCREEN_OVER;
  sound.stopMusic();
  if (won) sound.escaped();
  else sound.caught();
  const score = Math.floor(world.state.score);
  if (score > best) {
    best = score;
    try { window.localStorage.setItem('gobbler-best', String(best)); } catch { /* ignore */ }
  }
  announce(won
    ? `Escaped! Score ${score}. Press Enter to run again.`
    : `Caught after ${Math.floor(world.state.distanceMetres)} metres. Score ${score}. Press Enter to run again.`);
}

function handleEvents(events) {
  if (events & EVENT_CORN) sound.pickup();
  if (events & EVENT_HIT) sound.thud();
  if (events & EVENT_STAGE) sound.stage();
  if (events & EVENT_WIN) endRun(true);
  else if (events & EVENT_OVER) endRun(false);
}

function frame(time) {
  const dt = Math.min(0.05, (time - lastTime) / 1000 || 0.016);
  lastTime = time;
  const keys = input.poll();

  if (keys.mute) {
    const muted = sound.toggleMute();
    announce(muted ? 'Sound off.' : 'Sound on.');
  }

  if (screen === SCREEN_TITLE) {
    world.state.time += dt; // the title scene idles: sun, clouds, the chase
    if (keys.confirm || keys.clickDash) startRun();
  } else if (screen === SCREEN_PLAY) {
    if (keys.pause) {
      paused = !paused;
      announce(paused ? 'Paused. Press P to keep running.' : 'Running!');
    }
    if (!paused) {
      if (keys.up) world.requestLane(-1);
      if (keys.down) world.requestLane(1);
      if (keys.clickLane !== 0) world.requestLane(keys.clickLane);
      if (keys.jump) { world.requestJump(); sound.jump(); }
      if (keys.dash) { world.requestDash(); sound.dash(); }
      handleEvents(world.step(dt));
    }
  } else if (keys.confirm || keys.clickDash) {
    startRun();
  }

  draw();
  window.requestAnimationFrame(frame);
}

if (shotName) {
  // Screenshot mode: stage the scene from the real rules and draw one frame.
  const staged = stageShot(shotName, world);
  screen = staged.screen;
  best = staged.best;
  fitCanvas();
  draw();
  document.title = `Gobbler's Great Escape — ${shotName}`;
} else {
  fitCanvas();
  window.addEventListener('resize', fitCanvas);
  draw();
  window.requestAnimationFrame(frame);
}
