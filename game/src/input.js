// Pointer and keyboard: the player's hands. Clicks map from the window onto the fixed
// 1280x720 scene, hover names the hotspot under the cursor, and keys 1-6 pick up items.
import { FIELD, INVENTORY } from './config.js';
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, clickHotspot, hotspotAt, startGame } from './world.js';

function toLogical(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * FIELD.width,
    y: ((clientY - rect.top) / rect.height) * FIELD.height,
  };
}

function inventorySlotAt(x, y, world) {
  const { x: ix, y: iy, slot, gap, slots } = INVENTORY;
  if (y < iy || y > iy + slot) return -1;
  for (let i = 0; i < slots; i += 1) {
    const sx = ix + i * (slot + gap);
    if (x >= sx && x <= sx + slot) return i;
  }
  return -1;
}

export function attachInput(canvas, world, announce) {
  canvas.addEventListener('pointermove', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    if (world.screen !== SCREEN_PLAY) {
      world.hover = null;
      return;
    }
    const hotspot = hotspotAt(world, p.x, p.y);
    world.hover = hotspot ? hotspot.id : null;
    canvas.style.cursor = hotspot || inventorySlotAt(p.x, p.y, world) >= 0 ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    const p = toLogical(canvas, event.clientX, event.clientY);
    if (world.screen === SCREEN_TITLE) {
      startGame(world);
      announce('Permainan dimulai. Sapa Pak Darto di balik meja.');
      return;
    }
    if (world.screen === SCREEN_WIN) {
      startGame(world);
      announce('Permainan dimulai lagi.');
      return;
    }
    // A dialogue line is showing: the click just turns the page.
    if (world.dialogue) {
      world.dialogue = null;
      return;
    }
    const slot = inventorySlotAt(p.x, p.y, world);
    if (slot >= 0) {
      const id = world.inventory[slot];
      if (id) {
        world.selected = world.selected === id ? null : id;
        announce(world.selected ? `Memegang ${id}.` : 'Benda dilepas.');
      }
      return;
    }
    const hotspot = hotspotAt(world, p.x, p.y);
    if (hotspot) {
      clickHotspot(world, hotspot);
      if (world.dialogue) announce(`${world.dialogue.speaker}: ${world.dialogue.text}`);
    }
  });

  window.addEventListener('keydown', (event) => {
    if (world.screen === SCREEN_TITLE && (event.key === 'Enter' || event.key === ' ')) {
      startGame(world);
      event.preventDefault();
      return;
    }
    if (world.screen === SCREEN_WIN && (event.key === 'Enter' || event.key === 'r' || event.key === 'R')) {
      startGame(world);
      return;
    }
    if (world.screen !== SCREEN_PLAY) return;
    if (event.key === 'Escape') {
      world.selected = null;
      world.dialogue = null;
      return;
    }
    if (event.key === 'Enter' || event.key === ' ') {
      if (world.dialogue) world.dialogue = null;
      event.preventDefault();
      return;
    }
    const num = Number.parseInt(event.key, 10);
    if (num >= 1 && num <= 6) {
      const id = world.inventory[num - 1];
      if (id) world.selected = world.selected === id ? null : id;
    }
  });
}
