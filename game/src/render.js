// Gobbler's Great Escape — everything the player sees, drawn on one canvas:
// the autumn farm, the turkey, the chasing farmer, the oven and the knives,
// the HUD, and the title / caught / escaped screens. No images, no fonts
// loaded in: every pixel is drawn here.
import { GROUND_Y, LANES, STAGES, TURKEY, TURKEY_X, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_WIN = 'win';

const TITLE_FONT = 'bold 64px Georgia, "Times New Roman", serif';
const BIG_FONT = 'bold 54px Georgia, "Times New Roman", serif';
const HUD_FONT = 'bold 20px system-ui, sans-serif';
const BODY_FONT = '20px system-ui, sans-serif';
const SMALL_FONT = '16px system-ui, sans-serif';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSky(ctx, stage, distance) {
  const [top, bottom] = STAGES[stage].sky;
  const grad = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  grad.addColorStop(0, top);
  grad.addColorStop(0.72, bottom);
  grad.addColorStop(1, '#5a3a28');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);

  // Low autumn sun.
  ctx.fillStyle = '#fff3c4';
  ctx.beginPath();
  ctx.arc(820, 92, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 243, 196, 0.35)';
  ctx.beginPath();
  ctx.arc(820, 92, 62, 0, Math.PI * 2);
  ctx.fill();

  // Drifting clouds, parallaxed by distance.
  ctx.fillStyle = 'rgba(255, 248, 235, 0.85)';
  for (let i = 0; i < 4; i += 1) {
    const cx = ((i * 290 - distance * 0.12) % (VIEW.width + 320) + VIEW.width + 320) % (VIEW.width + 320) - 160;
    const cy = 52 + i * 34;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 62, 18, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 34, cy + 6, 44, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawScenery(ctx, stage, distance) {
  const ground = STAGES[stage].ground;
  ctx.fillStyle = ground;
  ctx.fillRect(0, GROUND_Y, VIEW.width, VIEW.height - GROUND_Y);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.18)';
  ctx.fillRect(0, GROUND_Y, VIEW.width, 6);

  // Rolling hills and the farm's silhouettes, parallaxed.
  ctx.fillStyle = 'rgba(90, 58, 40, 0.5)';
  for (let i = 0; i < 3; i += 1) {
    const hx = ((i * 420 - distance * 0.25) % (VIEW.width + 420) + VIEW.width + 420) % (VIEW.width + 420) - 210;
    ctx.beginPath();
    ctx.ellipse(hx, GROUND_Y + 4, 230, 46, 0, Math.PI, 0);
    ctx.fill();
  }

  if (stage === 0) {
    // Farmyard: a red barn and a fence line.
    const bx = ((VIEW.width + 200 - distance * 0.5) % (VIEW.width + 400)) - 200;
    ctx.fillStyle = '#a63a2a';
    ctx.fillRect(bx, GROUND_Y - 120, 150, 120);
    ctx.fillStyle = '#7e2a1e';
    ctx.beginPath();
    ctx.moveTo(bx - 12, GROUND_Y - 120);
    ctx.lineTo(bx + 75, GROUND_Y - 178);
    ctx.lineTo(bx + 162, GROUND_Y - 120);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f4e8d0';
    ctx.fillRect(bx + 58, GROUND_Y - 78, 34, 78);
    ctx.strokeStyle = '#f4e8d0';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(bx + 58, GROUND_Y - 78);
    ctx.lineTo(bx + 92, GROUND_Y - 44);
    ctx.moveTo(bx + 92, GROUND_Y - 78);
    ctx.lineTo(bx + 58, GROUND_Y - 44);
    ctx.stroke();
  } else if (stage === 1) {
    // Barn interior: beams and hanging lanterns.
    ctx.fillStyle = 'rgba(60, 35, 18, 0.55)';
    ctx.fillRect(0, 0, VIEW.width, 34);
    for (let i = 0; i < 5; i += 1) {
      const lx = 90 + i * 190;
      ctx.fillStyle = '#3c2312';
      ctx.fillRect(lx, 34, 10, 26);
      ctx.fillStyle = '#ffd27a';
      ctx.beginPath();
      ctx.arc(lx + 5, 76, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (stage === 2) {
    // Kitchen: copper pans hanging from a rail under the HUD.
    ctx.fillStyle = '#5d3a1e';
    ctx.fillRect(0, 66, VIEW.width, 5);
    for (let i = 0; i < 8; i += 1) {
      const px = 70 + i * 118;
      ctx.strokeStyle = '#3a2412';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, 71);
      ctx.lineTo(px, 88);
      ctx.stroke();
      ctx.fillStyle = '#b87333';
      ctx.beginPath();
      ctx.arc(px, 106, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#8a5a22';
      ctx.beginPath();
      ctx.arc(px - 5, 101, 8, 0, Math.PI * 2);
      ctx.fill();
    }
  } else {
    // Forest edge: pine trees marching past.
    for (let i = 0; i < 7; i += 1) {
      const tx = ((i * 170 - distance * 0.7) % (VIEW.width + 340) + VIEW.width + 340) % (VIEW.width + 340) - 170;
      ctx.fillStyle = '#2f5d33';
      ctx.beginPath();
      ctx.moveTo(tx, GROUND_Y - 150);
      ctx.lineTo(tx - 42, GROUND_Y - 40);
      ctx.lineTo(tx + 42, GROUND_Y - 40);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a3220';
      ctx.fillRect(tx - 7, GROUND_Y - 44, 14, 44);
    }
  }

  // Lane guides so the three lanes read at a glance.
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
  ctx.lineWidth = 2;
  ctx.setLineDash([14, 14]);
  for (const y of LANES) {
    ctx.beginPath();
    ctx.moveTo(0, y + 8);
    ctx.lineTo(VIEW.width, y + 8);
    ctx.stroke();
  }
  ctx.setLineDash([]);
}

function drawTurkey(ctx, x, y, phase, dashing, blink) {
  // While invulnerable the turkey flickers — translucent, never gone, so
  // the player can still see where he is.
  const legSwing = Math.sin(phase) * 9;
  const bob = Math.abs(Math.sin(phase)) * 3;
  ctx.save();
  if (blink && Math.floor(phase * 6) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.translate(x, y - bob);

  // Tail fan.
  ctx.fillStyle = '#7a4a21';
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.beginPath();
    ctx.ellipse(-26, -34, 9, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.fillStyle = '#c98a3d';
  for (let i = -1; i <= 1; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.36);
    ctx.beginPath();
    ctx.ellipse(-24, -30, 6, 20, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Legs, on the lane line.
  ctx.strokeStyle = '#e8a13c';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-6 + legSwing, 8);
  ctx.moveTo(8, 0);
  ctx.lineTo(8 - legSwing, 8);
  ctx.stroke();

  // Body.
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.ellipse(0, -26, 30, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a9743f';
  ctx.beginPath();
  ctx.ellipse(0, -20, 22, 17, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wing.
  ctx.fillStyle = '#6e4423';
  ctx.beginPath();
  ctx.ellipse(-6, -26, 16, 11, -0.4, 0, Math.PI * 2);
  ctx.fill();

  // Head, beak, wattle, eye.
  ctx.fillStyle = '#8a5a2e';
  ctx.beginPath();
  ctx.arc(26, -52, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2b705';
  ctx.beginPath();
  ctx.moveTo(38, -54);
  ctx.lineTo(52, -49);
  ctx.lineTo(38, -45);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d9382b';
  ctx.beginPath();
  ctx.ellipse(34, -42, 4, 8, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(30, -56, 4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1a1a1a';
  ctx.beginPath();
  ctx.arc(31, -56, 2, 0, Math.PI * 2);
  ctx.fill();

  if (dashing) {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.7)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      ctx.beginPath();
      ctx.moveTo(-44 - i * 12, -44 + i * 14);
      ctx.lineTo(-64 - i * 12, -44 + i * 14);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawFarmer(ctx, x, y, phase, gap) {
  const legSwing = Math.sin(phase) * 10;
  ctx.save();
  ctx.translate(x, y);
  // Straw hat.
  ctx.fillStyle = '#e8c96a';
  ctx.beginPath();
  ctx.ellipse(0, -78, 30, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -96, 32, 20);
  // Head and beard.
  ctx.fillStyle = '#f0c08a';
  ctx.beginPath();
  ctx.arc(0, -66, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0d0';
  ctx.beginPath();
  ctx.ellipse(0, -56, 11, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  // Overalls.
  ctx.fillStyle = '#3a5a8c';
  ctx.fillRect(-14, -52, 28, 34);
  ctx.fillStyle = '#c94f2e';
  ctx.fillRect(-14, -52, 28, 12);
  // Legs, mid-stride.
  ctx.strokeStyle = '#2e466e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-6, -20);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -20);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Pitchfork, raised.
  ctx.strokeStyle = '#7a5a34';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(16, -52);
  ctx.lineTo(30, -96);
  ctx.stroke();
  ctx.strokeStyle = '#cfd6dd';
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(30 + i * 6, -96);
    ctx.lineTo(30 + i * 8, -110);
    ctx.stroke();
  }
  ctx.restore();

  if (gap < 110) {
    ctx.fillStyle = '#d9382b';
    ctx.font = 'bold 26px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x, y - 122);
  }
}

function drawGoldenCorn(ctx, item, time) {
  const bob = Math.sin(time * 4 + item.x * 0.05) * 3;
  const cx = item.x + 17;
  const cy = item.y + 17 + bob;
  // A pulsing glow, then a bigger cob with a star.
  const glow = 0.5 + Math.sin(time * 6) * 0.2;
  ctx.fillStyle = `rgba(255, 215, 0, ${glow * 0.45})`;
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd700';
  ctx.beginPath();
  ctx.ellipse(cx, cy, 12, 17, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff3a0';
  ctx.beginPath();
  ctx.arc(cx - 3, cy - 6, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#5d8a3a';
  ctx.beginPath();
  ctx.moveTo(cx - 10, cy + 10);
  ctx.lineTo(cx - 17, cy + 22);
  ctx.lineTo(cx - 2, cy + 17);
  ctx.closePath();
  ctx.fill();
}

function drawCorn(ctx, item, time) {
  const bob = Math.sin(time * 4 + item.x * 0.05) * 3;
  ctx.save();
  ctx.translate(item.x + 15, item.y + 15 + bob);
  ctx.fillStyle = '#f2c230';
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 14, 0.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a41f';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.arc(i * 5, -4 + Math.abs(i) * 5, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = '#5d8a3a';
  ctx.beginPath();
  ctx.moveTo(-8, 8);
  ctx.lineTo(-14, 18);
  ctx.lineTo(-2, 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawFence(ctx, item) {
  ctx.fillStyle = '#8a5a2e';
  ctx.fillRect(item.x, item.y, item.width, 8);
  ctx.fillRect(item.x, item.y + 16, item.width, 8);
  ctx.fillStyle = '#6e4423';
  ctx.fillRect(item.x + 4, item.y - 4, 8, item.height + 4);
  ctx.fillRect(item.x + item.width - 12, item.y - 4, 8, item.height + 4);
}

function drawOven(ctx, item, time) {
  // A squat red-hot kitchen oven, door glowing, flames licking the top.
  ctx.fillStyle = '#3d3d3d';
  roundRect(ctx, item.x - 4, item.y - 6, item.width + 8, item.height + 6, 8);
  ctx.fill();
  ctx.fillStyle = '#b03024';
  roundRect(ctx, item.x, item.y, item.width, item.height, 6);
  ctx.fill();
  const glow = 0.55 + Math.sin(time * 9) * 0.25;
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + glow * 90)}, 40, ${0.75 + glow * 0.25})`;
  roundRect(ctx, item.x + 16, item.y + 16, item.width - 32, 28, 6);
  ctx.fill();
  ctx.strokeStyle = '#2a2a2a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(item.x + 16, item.y + 30);
  ctx.lineTo(item.x + item.width - 16, item.y + 30);
  ctx.stroke();
  ctx.fillStyle = '#2a2a2a';
  ctx.fillRect(item.x + 34, item.y + 6, 10, 5);
  ctx.fillRect(item.x + 52, item.y + 6, 10, 5);
  // Flames on top.
  ctx.fillStyle = '#ff8c1a';
  for (let i = 0; i < 3; i += 1) {
    const fx = item.x + 18 + i * 28;
    const fh = 14 + Math.sin(time * 11 + i * 2) * 5;
    ctx.beginPath();
    ctx.moveTo(fx - 8, item.y - 4);
    ctx.quadraticCurveTo(fx, item.y - 4 - fh, fx + 8, item.y - 4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('OVEN', item.x + item.width / 2, item.y + item.height - 8);
}

function drawKnife(ctx, item, time) {
  if (!item.falling) {
    // The warning glint: the blade hangs just under the HUD, tracking the
    // lane it is about to drop into, with a flashing mark on the lane itself.
    const blink = Math.floor(time * 8) % 2 === 0;
    ctx.fillStyle = blink ? 'rgba(217, 56, 43, 0.85)' : 'rgba(217, 56, 43, 0.4)';
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', item.x + 13, LANES[item.lane] - 78);
    ctx.strokeStyle = blink ? '#d9382b' : 'rgba(217, 56, 43, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(item.x + 13, LANES[item.lane] - 4, 26, 10, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#cfd6dd';
    ctx.save();
    ctx.translate(item.x + 13, 92);
    ctx.fillRect(-4, -26, 8, 52);
    ctx.beginPath();
    ctx.moveTo(-6, 26);
    ctx.lineTo(6, 26);
    ctx.lineTo(0, 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.fillStyle = '#5a3a28';
    ctx.fillRect(item.x + 9, 62, 8, 8);
    return;
  }
  // Falling / stuck blade.
  ctx.save();
  ctx.translate(item.x + 13, item.y + item.height / 2);
  ctx.fillStyle = '#e8edf2';
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(6, -34);
  ctx.lineTo(0, 22);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#5a3a28';
  ctx.fillRect(-6, -46, 12, 14);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
  ctx.fillRect(-3, -30, 2, 44);
  ctx.restore();
}

function drawFeatherIcon(ctx, x, y, lost) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.5);
  ctx.fillStyle = lost ? 'rgba(120, 120, 120, 0.4)' : '#f4e8d0';
  ctx.beginPath();
  ctx.ellipse(0, 0, 6, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lost ? 'rgba(120,120,120,0.4)' : '#c98a3d';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 12);
  ctx.stroke();
  ctx.restore();
}

function drawHud(ctx, state) {
  const { score, distanceMetres, feathers, stage, farmerGap } = state;
  ctx.fillStyle = 'rgba(20, 12, 8, 0.55)';
  roundRect(ctx, 12, 10, VIEW.width - 24, 52, 12);
  ctx.fill();

  ctx.fillStyle = '#ffe9b0';
  ctx.font = HUD_FONT;
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(score)}`, 28, 34);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(distanceMetres)} m to the forest`, 28, 52);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd27a';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText(STAGES[stage].name, VIEW.width / 2, 34);
  ctx.fillStyle = '#fff';
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillText(`${Math.floor(distanceMetres)} / 1000 m`, VIEW.width / 2, 52);

  // Feathers (lives) top right.
  for (let i = 0; i < 3; i += 1) {
    drawFeatherIcon(ctx, VIEW.width - 190 + i * 26, 30, i >= feathers);
  }
  // Farmer proximity: how close the chase is.
  const closeness = 1 - Math.min(1, Math.max(0, (farmerGap - 34) / (320 - 34)));
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  roundRect(ctx, VIEW.width - 118, 20, 100, 12, 6);
  ctx.fill();
  ctx.fillStyle = closeness > 0.66 ? '#d9382b' : closeness > 0.33 ? '#f2a007' : '#7fae5a';
  roundRect(ctx, VIEW.width - 118, 20, Math.max(6, 100 * closeness), 12, 6);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FARMER', VIEW.width - 118, 46);
}

function drawPanel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20, 12, 8, 0.62)';
  roundRect(ctx, 130, 84, VIEW.width - 260, 372, 18);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.lineWidth = 3;
  roundRect(ctx, 130, 84, VIEW.width - 260, 372, 18);
  ctx.stroke();
  ctx.fillStyle = accent;
  ctx.font = TITLE_FONT;
  ctx.textAlign = 'center';
  ctx.fillText(title, VIEW.width / 2, 168);
  ctx.fillStyle = '#fff';
  ctx.font = BODY_FONT;
  let y = 214;
  for (const line of lines) {
    ctx.fillText(line, VIEW.width / 2, y);
    y += 34;
  }
}

export function render(ctx, state, screen, best) {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  drawSky(ctx, state.stage, state.distanceMetres * 42);
  drawScenery(ctx, state.stage, state.distanceMetres * 42);

  if (screen === SCREEN_TITLE) {
    drawPanel(ctx, "GOBBLER'S", ['THE GREAT ESCAPE'], '#ffd27a');
    ctx.fillStyle = '#ffe9b0';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('Thanksgiving is coming — RUN!', VIEW.width / 2, 250);
    ctx.fillStyle = '#fff';
    ctx.font = BODY_FONT;
    ctx.fillText('The farmer is behind you. Dodge the oven,', VIEW.width / 2, 300);
    ctx.fillText('duck the carving knives, grab the corn.', VIEW.width / 2, 332);
    ctx.fillText('Golden corn is worth 500 — jump clean over a hazard for +50.', VIEW.width / 2, 364);
    ctx.font = SMALL_FONT;
    ctx.fillStyle = '#ffd27a';
    ctx.fillText('↑ ↓ / W S — switch lane      SPACE — jump      SHIFT / CLICK — dash', VIEW.width / 2, 408);
    ctx.fillText('P — pause      M — mute', VIEW.width / 2, 432);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px system-ui, sans-serif';
    const blink = Math.floor(state.time * 2) % 2 === 0;
    if (blink) ctx.fillText('Press ENTER or CLICK to run', VIEW.width / 2, 486);
    if (best > 0) {
      ctx.font = SMALL_FONT;
      ctx.fillStyle = '#ffd27a';
      ctx.fillText(`Best score: ${Math.floor(best)}`, VIEW.width / 2, 516);
    }
    // The chase, running along the bottom strip beneath the panel, on the
    // right where it clears the "press enter" line.
    drawFarmer(ctx, 700, 505, state.time * 6, 200);
    drawTurkey(ctx, 850, 505, state.time * 6, false, false);
    return;
  }

  // Items, farmer, turkey, particles, popups.
  for (const item of state.items) {
    if (!item.active) continue;
    if (item.kind === 'corn') drawCorn(ctx, item, state.time);
    else if (item.kind === 'goldenCorn') drawGoldenCorn(ctx, item, state.time);
    else if (item.kind === 'fence') drawFence(ctx, item);
    else if (item.kind === 'oven') drawOven(ctx, item, state.time);
    else if (item.kind === 'knife') drawKnife(ctx, item, state.time);
  }

  const farmerX = TURKEY_X - state.farmerGap;
  drawFarmer(ctx, farmerX, LANES[state.turkey.lane] + 52, state.turkey.runPhase, state.farmerGap);

  const lift = state.turkey.jumpT >= 0
    ? 132 * Math.sin(Math.PI * Math.min(1, state.turkey.jumpT))
    : 0;
  drawTurkey(
    ctx,
    TURKEY_X,
    state.turkey.y - lift,
    state.turkey.runPhase,
    state.turkey.dashT > 0,
    state.turkey.invulnerableT > 0,
  );

  for (const p of state.particles) {
    ctx.fillStyle = `rgba(244, 232, 208, ${Math.max(0, p.life)})`;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.size, p.size * 0.6, p.vx * 0.01, 0, Math.PI * 2);
    ctx.fill();
  }

  for (const p of state.popups) {
    ctx.fillStyle = `rgba(255, 233, 176, ${Math.max(0, Math.min(1, p.life))})`;
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(p.text, p.x, p.y);
  }

  drawHud(ctx, state);

  if (screen === SCREEN_OVER) {
    drawPanel(ctx, 'CAUGHT!', [
      state.caughtBy === 'oven' ? 'The oven got you. Dinner is served.' :
      state.caughtBy === 'knife' ? 'The carving knife found its mark.' :
      state.caughtBy === 'fence' ? 'Tripped — and the farmer was right there.' :
      'The farmer caught up with you.',
      `Score ${Math.floor(state.score)}   •   ${Math.floor(state.distanceMetres)} m of 1000 m`,
      `Best score: ${Math.floor(best)}`,
      '',
      'Press ENTER or CLICK to run again',
    ], '#d9382b');
    // The moment itself, along the strip under the panel: the farmer has him.
    drawFarmer(ctx, 330, 505, state.time * 6, 60);
    drawTurkey(ctx, 480, 505, state.time * 6, false, false);
    return;
  }

  if (screen === SCREEN_WIN) {
    drawPanel(ctx, 'ESCAPED!', [
      '1000 m — you made it to the forest!',
      'No Thanksgiving dinner today, Gobbler.',
      `Score ${Math.floor(state.score)}`,
      `Best score: ${Math.floor(best)}`,
      '',
      'Press ENTER or CLICK to run again',
    ], '#7fae5a');
    drawTurkey(ctx, 480, 505, state.time * 6, false, false);
  }
}
