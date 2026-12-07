// The world: one warung at dusk, one lost pocket watch, and the chain of small
// discoveries that finds it. Pure rules — no drawing here. The renderer reads this
// state; input calls these actions.
import { HOTSPOTS, ITEMS } from './config.js';
import { createRandom } from './random.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_WIN = 'win';

/** Every line anyone says, keyed so the dialogue box can show who is speaking. */
const LINES = {
  intro: {
    speaker: 'Pak Darto',
    text: 'Selamat senja, Nak. Jam saku peninggalan bapak hilang… terakhir kulihat di etalase itu. Tolong carikan, ya?',
  },
  hintCat: {
    speaker: 'Pak Darto',
    text: 'Si Oren itu suka menyembunyikan barang di bawah tikar. Coba usap kepalanya dulu.',
  },
  hintRadio: {
    speaker: 'Pak Darto',
    text: 'Radio itu sudah lama bisu. Dulu, sekali koin masuk, lagunya langsung mengalun…',
  },
  hintKey: {
    speaker: 'Pak Darto',
    text: 'Ah, lagu kesukaanku! Dulu kuncinya kusimpan di toples gula, biar aman dari tikus.',
  },
  hintChest: {
    speaker: 'Pak Darto',
    text: 'Kuncinya ketemu! Sekarang buka etalase itu, Nak — jamnya pasti di dalam.',
  },
  hintWatch: {
    speaker: 'Pak Darto',
    text: 'Jamnya sudah di tanganmu? Sini, Nak… biar kulihat.',
  },
  cat: {
    speaker: 'Kucing Oren',
    text: 'Meong! Si oren menggeser tikar dengan cakarnya… ada yang berkilau di bawahnya!',
  },
  coin: { speaker: 'Kamu', text: 'Koin seribu! Masih berkilau. Siapa tahu berguna.' },
  radioSilent: {
    speaker: 'Kamu',
    text: 'Radio tua. Tombolnya macet… mungkin butuh koin supaya mau menyala.',
  },
  radioPlays: {
    speaker: 'Radio Tua',
    text: 'Krek… krek… ♪ lagu keroncong mengalun pelan dari pengeras suara yang berdebu ♪',
  },
  kopiGift: {
    speaker: 'Pak Darto',
    text: 'Lagu itu… terima kasih, Nak. Nih, kopi tubruk hangat buatmu — diminum dulu biar semangat.',
  },
  jarEmpty: { speaker: 'Kamu', text: 'Toples gula. Manis sekali… tapi tidak ada apa-apa di sini.' },
  jarKey: {
    speaker: 'Kamu',
    text: 'Di balik gula… Kunci Kuningan! Kecil, berkarat — pasti pas untuk gembok etalase.',
  },
  chestLocked: {
    speaker: 'Kamu',
    text: 'Etalase terkunci. Gembok kuningan — butuh kuncinya.',
  },
  chestOpen: {
    speaker: 'Kamu',
    text: 'Klik! Gembok terbuka… dan di dalam, di antara cangkir-cangkir tua — Jam Saku itu!',
  },
  watch: { speaker: 'Kamu', text: 'Jam saku perak! Masih berdetak… ini pasti milik Pak Darto.' },
  door: {
    speaker: 'Kamu',
    text: 'Pulang? Belum — jam Pak Darto belum ketemu. Warung ini belum boleh ditinggal.',
  },
  wrongItem: { speaker: 'Kamu', text: 'Benda itu tidak cocok di sini.' },
};

/** A fresh world: title screen, nothing found yet, fireflies seeded for the scene. */
export function createWorld(seed = 1) {
  const random = createRandom(seed);
  const fireflies = [];
  for (let i = 0; i < 26; i += 1) {
    fireflies.push({
      x: 40 + random() * 1200,
      y: 90 + random() * 380,
      r: 1.5 + random() * 2,
      phase: random() * Math.PI * 2,
      speed: 0.4 + random() * 0.9,
    });
  }
  return {
    seed,
    random,
    fireflies,
    screen: SCREEN_TITLE,
    time: 0,
    moves: 0,
    startedAt: 0,
    elapsed: 0,
    best: null,
    flags: { talked: false, catMoved: false, radioOn: false, chestOpen: false },
    inventory: [],
    selected: null,
    dialogue: null,
    hover: null,
    winStats: null,
  };
}

/** Back to the title screen, keeping the saved best time. */
export function resetWorld(world) {
  const best = world.best;
  const fresh = createWorld(world.seed);
  fresh.best = best;
  Object.assign(world, fresh);
}

export function hasItem(world, id) {
  return world.inventory.includes(id);
}

export function takeItem(world, id) {
  if (!hasItem(world, id)) world.inventory.push(id);
}

function say(world, key) {
  world.dialogue = { ...LINES[key] };
}

function hotspotById(id) {
  return HOTSPOTS.find((h) => h.id === id) ?? null;
}

/** Is this hotspot clickable right now? Gated ones appear only when their moment comes. */
export function isHotspotActive(world, hotspot) {
  if (hotspot.when === 'catMoved') return world.flags.catMoved && !hasItem(world, 'koin');
  if (hotspot.when === 'chestOpen') return world.flags.chestOpen && !hasItem(world, 'jam');
  return true;
}

export function activeHotspots(world) {
  return HOTSPOTS.filter((h) => isHotspotActive(world, h));
}

/** The topmost active hotspot under a point in logical coordinates, or null. */
export function hotspotAt(world, x, y) {
  const list = activeHotspots(world);
  for (let i = list.length - 1; i >= 0; i -= 1) {
    const h = list[i];
    if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) return h;
  }
  return null;
}

/** Advance the clock; the title screen idles, play counts up to the win. */
export function stepWorld(world, dt) {
  world.time += dt;
  if (world.screen === SCREEN_PLAY) world.elapsed += dt;
}

function useSelectedOn(world, hotspot) {
  const selected = world.selected;
  if (!selected) return false;
  world.selected = null;
  world.moves += 1;
  if (selected === 'koin' && hotspot.id === 'radio' && !world.flags.radioOn) {
    world.inventory = world.inventory.filter((id) => id !== 'koin');
    world.flags.radioOn = true;
    takeItem(world, 'kopi');
    say(world, 'kopiGift');
    return true;
  }
  if (selected === 'kunci' && hotspot.id === 'etalase' && !world.flags.chestOpen) {
    world.inventory = world.inventory.filter((id) => id !== 'kunci');
    world.flags.chestOpen = true;
    say(world, 'chestOpen');
    return true;
  }
  if (selected === 'jam' && hotspot.id === 'darto') {
    finishGame(world);
    return true;
  }
  say(world, 'wrongItem');
  return true;
}

/** What happens when the player clicks a hotspot. One move per click. */
export function clickHotspot(world, hotspot) {
  if (!hotspot) return;
  if (world.selected) {
    useSelectedOn(world, hotspot);
    return;
  }
  world.moves += 1;
  switch (hotspot.id) {
    case 'darto': {
      if (hasItem(world, 'jam')) {
        finishGame(world);
        return;
      }
      if (!world.flags.talked) {
        world.flags.talked = true;
        say(world, 'intro');
        return;
      }
      if (world.flags.chestOpen) say(world, 'hintWatch');
      else if (world.flags.radioOn) say(world, 'hintKey');
      else if (world.flags.catMoved) say(world, 'hintRadio');
      else say(world, 'hintCat');
      return;
    }
    case 'kucing': {
      if (!world.flags.catMoved) {
        world.flags.catMoved = true;
        say(world, 'cat');
      } else {
        say(world, 'hintRadio');
      }
      return;
    }
    case 'koin': {
      takeItem(world, 'koin');
      say(world, 'coin');
      return;
    }
    case 'radio': {
      if (world.flags.radioOn) say(world, 'hintKey');
      else say(world, 'radioSilent');
      return;
    }
    case 'toples': {
      if (world.flags.radioOn && !hasItem(world, 'kunci')) {
        takeItem(world, 'kunci');
        say(world, 'jarKey');
      } else if (hasItem(world, 'kunci') || world.flags.chestOpen) {
        say(world, 'hintChest');
      } else {
        say(world, 'jarEmpty');
      }
      return;
    }
    case 'etalase': {
      if (world.flags.chestOpen) {
        say(world, 'hintWatch');
        return;
      }
      if (hasItem(world, 'kunci')) {
        world.inventory = world.inventory.filter((id) => id !== 'kunci');
        world.flags.chestOpen = true;
        say(world, 'chestOpen');
        return;
      }
      say(world, 'chestLocked');
      return;
    }
    case 'jam': {
      takeItem(world, 'jam');
      say(world, 'watch');
      return;
    }
    case 'pintu': {
      say(world, 'door');
      return;
    }
    default:
      return;
  }
}

function finishGame(world) {
  world.screen = SCREEN_WIN;
  world.dialogue = null;
  world.selected = null;
  world.winStats = { seconds: Math.round(world.elapsed), moves: world.moves };
  if (world.best === null || world.winStats.seconds < world.best) {
    world.best = world.winStats.seconds;
    try {
      localStorage.setItem('warung-senja.best-seconds', String(world.best));
    } catch {
      // Private mode or no storage: the best time just lives for this visit.
    }
  }
}

/** Start a fresh playthrough from the title screen. */
export function startGame(world) {
  const best = world.best;
  const fresh = createWorld(world.seed);
  fresh.best = best;
  fresh.screen = SCREEN_PLAY;
  Object.assign(world, fresh);
}

/** The current objective line for the top bar. */
export function objective(world) {
  if (world.screen === SCREEN_WIN) return 'Jam ketemu — terima kasih, Nak!';
  if (hasItem(world, 'jam')) return 'Serahkan jam saku itu ke Pak Darto.';
  if (world.flags.chestOpen) return 'Ambil jam saku dari etalase.';
  if (hasItem(world, 'kunci')) return 'Buka etalase dengan Kunci Kuningan.';
  if (world.flags.radioOn) return 'Cari kunci di toples gula.';
  if (world.flags.catMoved) return 'Nyalakan radio tua itu.';
  if (world.flags.talked) return 'Cari tahu di mana jam saku itu.';
  return 'Sapa Pak Darto di balik meja.';
}

/** Item metadata for the inventory strip. */
export function itemInfo(id) {
  return ITEMS[id] ?? { id, name: id, blurb: '' };
}

export { hotspotById };
