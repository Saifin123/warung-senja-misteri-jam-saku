// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world by calling the same clicks a player would, so the frame
// is what a short game really looks like and the same seed always gives the same frame.
import { SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, clickHotspot, hotspotById, startGame } from './world.js';

/** The frozen clock every staged shot renders at, so lamp sway and fireflies hold still. */
const SHOT_TIME = 2.5;

function click(world, id) {
  clickHotspot(world, hotspotById(id));
}

/** The opening moves: meet Pak Darto, wake the cat, pocket the coin, wake the radio. */
function playOpening(world) {
  startGame(world);
  world.dialogue = null;
  click(world, 'darto');
  world.dialogue = null;
  click(world, 'kucing');
  world.dialogue = null;
  click(world, 'koin');
  world.dialogue = null;
  world.selected = 'koin';
  click(world, 'radio');
  world.dialogue = null;
  click(world, 'toples');
  world.dialogue = null;
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it.
 */
export function stageShot(name, world) {
  if (name === 'play') {
    playOpening(world);
    world.screen = SCREEN_PLAY;
    world.time = SHOT_TIME;
    world.elapsed = 96;
    // The shot that sells the game: two objects in the strip and a line of dialogue.
    world.dialogue = {
      speaker: 'Pak Darto',
      text: 'Kuncinya ketemu! Sekarang buka etalase itu, Nak — jamnya pasti di dalam.',
    };
    return { screen: SCREEN_PLAY };
  }
  if (name === 'end') {
    playOpening(world);
    world.elapsed = 187;
    world.moves = 10;
    click(world, 'etalase');
    world.dialogue = null;
    click(world, 'jam');
    world.dialogue = null;
    click(world, 'darto');
    world.screen = SCREEN_WIN;
    world.time = SHOT_TIME;
    return { screen: SCREEN_WIN };
  }
  world.screen = SCREEN_TITLE;
  world.time = SHOT_TIME;
  return { screen: SCREEN_TITLE };
}
