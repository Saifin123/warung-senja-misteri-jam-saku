// Boot and the game loop. The scene is a fixed 1280x720 logical area scaled to the
// window; the simulation steps at a fixed 60Hz whatever the display's rate. With
// ?shot=start|play|end the game stages a screenshot scene and freezes its clock, so a
// screenshot taken at any moment shows the same frame.
import { BEST_KEY, FIELD, STEP } from './config.js';
import { attachInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { createWorld, stepWorld } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const status = document.getElementById('status');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const params = new URLSearchParams(location.search);
const seed = Number.parseInt(params.get('seed') ?? '1', 10) || 1;
const shot = params.get('shot');
const world = createWorld(seed);
try {
  const saved = localStorage.getItem(BEST_KEY);
  if (saved !== null) world.best = Number.parseInt(saved, 10);
} catch {
  // No storage available: the best time just lives for this visit.
}

let announced = '';
function announce(line) {
  if (line === announced) return;
  announced = line;
  status.textContent = line;
}

attachInput(canvas, world, announce);

if (shot) {
  // Staged mode: one frozen frame, rendered every animation frame.
  stageShot(shot, world);
  const draw = () => {
    render(ctx, world);
    requestAnimationFrame(draw);
  };
  draw();
} else {
  let last = performance.now();
  let accumulator = 0;
  const frame = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += dt;
    while (accumulator >= STEP) {
      stepWorld(world, STEP);
      accumulator -= STEP;
    }
    render(ctx, world);
    if (world.dialogue) announce(`${world.dialogue.speaker}: ${world.dialogue.text}`);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
