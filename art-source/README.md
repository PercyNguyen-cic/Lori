# Art source files

Original full-size layers, kept for re-exporting. **Nothing in this folder is used by the game or deployed** — the game uses the trimmed copies in `public/assets/`.

## main-menu/
Each title-screen layer at full 5760×1080, so you can re-export in place.
The game uses trimmed versions in `public/assets/menu/` placed with the
x/y numbers in `src/game/menuLayout.ts`.

| File | What it is |
|---|---|
| `menu_wave_1..3_fullcanvas.png` | Waves (drift slowly) |
| `menu_clock_1..9_fullcanvas.png` | Floating clocks (bob as if carried by the waves) |
| `menu_lori_fullcanvas.png` | Lori (floats around) |
| `menu_quote_fullcanvas.png` | "Carry forward tradition through art." (floats + metal shine) |
| `menu_play_fullcanvas.png` | Play button (pulses) |

If you change a layer's position, re-trim it and update its numbers in `menuLayout.ts` (or ask Claude to re-cut the layers).

## forest/
Where each adze material sits in the forest (material selection) scene, at full 5760×1080.
Their positions are copied into `forageBox` in `src/game/toolData.ts`.

## old/
Earlier versions kept for reference (`title_screen_v1.png` = the first title screen, one flat image).
