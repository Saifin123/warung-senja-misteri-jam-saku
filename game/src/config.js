// Every tuning number and colour in one place. The scene is a fixed 1280x720 logical area;
// the renderer scales it to the window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720, groundY: 600 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** Dusk palette for the warung scene. */
export const PALETTE = {
  skyTop: '#241640',
  skyMid: '#7a2d5e',
  skyLow: '#ff7e3d',
  sun: '#ffd97a',
  roof: '#8a3b2e',
  roofEdge: '#6e2c22',
  woodDark: '#4a2f1d',
  wood: '#6b4423',
  woodLight: '#8a5a30',
  plank: '#a4713f',
  counter: '#7a4a26',
  glass: 'rgba(180, 220, 235, 0.28)',
  lampGlow: 'rgba(255, 205, 110, 0.55)',
  gold: '#f2c94c',
  text: '#fdf6e3',
  muted: '#cbb89a',
  panel: 'rgba(28, 16, 40, 0.92)',
  panelEdge: '#f2c94c',
  cat: '#e08a3c',
  batik: '#2e6f5e',
  skin: '#c98d5f',
  peci: '#1c1c22',
};

/** Where the best (fastest) finish is kept between visits (this browser only). */
export const BEST_KEY = 'warung-senja.best-seconds';

/** The three things the player can carry. */
export const ITEMS = {
  koin: { id: 'koin', name: 'Koin Seribu', blurb: 'Koin seribu rupiah, masih berkilau.' },
  kopi: { id: 'kopi', name: 'Kopi Tubruk', blurb: 'Kopi tubruk hangat pemberian Pak Darto.' },
  kunci: { id: 'kunci', name: 'Kunci Kuningan', blurb: 'Kunci kecil berkarat — pas untuk gembok etalase.' },
  jam: { id: 'jam', name: 'Jam Saku', blurb: 'Jam saku perak peninggalan bapak Pak Darto.' },
};

/**
 * Clickable places in the scene, in draw order (later ones sit on top).
 * `when` gates when the hotspot is active at all; `needs` names a flag the world must have.
 */
export const HOTSPOTS = [
  { id: 'pintu', label: 'Pintu Bambu', x: 52, y: 205, w: 118, h: 335 },
  { id: 'darto', label: 'Pak Darto', x: 520, y: 235, w: 175, h: 305 },
  { id: 'radio', label: 'Radio Tua', x: 148, y: 398, w: 122, h: 82 },
  { id: 'toples', label: 'Toples Gula', x: 1004, y: 296, w: 92, h: 112 },
  { id: 'etalase', label: 'Etalase Kaca', x: 1082, y: 168, w: 162, h: 252 },
  { id: 'kucing', label: 'Kucing Oren', x: 296, y: 560, w: 156, h: 78 },
  { id: 'koin', label: 'Koin Berkilau', x: 332, y: 598, w: 64, h: 42, when: 'catMoved' },
  { id: 'jam', label: 'Jam Saku', x: 1136, y: 296, w: 68, h: 58, when: 'chestOpen' },
];

/** Inventory strip: six slots along the bottom of the screen. */
export const INVENTORY = { x: 340, y: 652, slot: 62, gap: 10, slots: 6 };

export const FONT = 'system-ui, -apple-system, "Segoe UI", sans-serif';
export const FONT_DISPLAY = 'Georgia, "Times New Roman", serif';
