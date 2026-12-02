/**
 * Title-screen layers, cut from the full 5760x1080 layers in
 * art-source/main-menu/. x/y/w/h are where each sits on the stage.
 *
 * `drift` = how each piece bobs as if carried by the waves:
 *   dx / dy  how far it sways sideways / up and down (px)
 *   rot      how far it tilts (degrees)
 *   secs     how long one full sway takes (bigger = slower)
 *   delay    start offset so pieces don't move in sync (negative = already mid-sway)
 */
export interface MenuLayer {
  key: string;
  x: number;
  y: number;
  w: number;
  h: number;
  drift: { dx: number; dy: number; rot: number; secs: number; delay: number };
}

/** All layers (the title screen draws the clocks first, then the waves on top). */
export const MENU_LAYERS: MenuLayer[] = [
  { key: 'menu_wave_1', x: 0, y: 556, w: 1649, h: 397, drift: { dx: 45, dy: 10, rot: 0.6, secs: 13, delay: -2 } },
  { key: 'menu_wave_2', x: 2695, y: 0, w: 1251, h: 809, drift: { dx: 35, dy: 14, rot: -0.8, secs: 15, delay: -6 } },
  { key: 'menu_wave_3', x: 0, y: 944, w: 953, h: 136, drift: { dx: 40, dy: 6, rot: 0.4, secs: 11, delay: -4 } },
  { key: 'menu_clock_1', x: 320, y: 256, w: 570, h: 440, drift: { dx: 16, dy: 22, rot: 3, secs: 8.5, delay: -1 } },
  { key: 'menu_clock_2', x: 3098, y: 432, w: 348, h: 422, drift: { dx: 12, dy: 26, rot: -4, secs: 7.2, delay: -3.5 } },
  { key: 'menu_clock_3', x: 989, y: 910, w: 366, h: 123, drift: { dx: 18, dy: 14, rot: 2.5, secs: 6.8, delay: -2 } },
  { key: 'menu_clock_4', x: 3764, y: 21, w: 641, h: 984, drift: { dx: 10, dy: 20, rot: 1.5, secs: 10, delay: -5 } },
  { key: 'menu_clock_5', x: 1410, y: 8, w: 264, h: 117, drift: { dx: 14, dy: 12, rot: -3, secs: 7.6, delay: -0.5 } },
  { key: 'menu_clock_6', x: 5216, y: 850, w: 489, h: 230, drift: { dx: 16, dy: 16, rot: 2, secs: 9.2, delay: -4.2 } },
  { key: 'menu_clock_7', x: 0, y: 0, w: 252, h: 116, drift: { dx: 12, dy: 10, rot: -2.5, secs: 8, delay: -6 } },
  { key: 'menu_clock_8', x: 5145, y: 0, w: 615, h: 467, drift: { dx: 14, dy: 22, rot: 2, secs: 9.6, delay: -2.8 } },
  { key: 'menu_clock_9', x: 0, y: 38, w: 395, h: 435, drift: { dx: 16, dy: 24, rot: -3, secs: 8.8, delay: -1.6 } },
];

export const MENU_LORI = { x: 2091, y: 27, w: 1112, h: 1023 };
export const MENU_QUOTE = { x: 4544, y: 451, w: 617, h: 137 };
export const MENU_PLAY = { x: 3207, y: 547, w: 490, h: 475 };
