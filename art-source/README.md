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
Where each material sits in the forest (material selection) scene, at full 5760×1080 (adze and arrow).
Their positions are copied into `forageBox` in `src/game/toolData.ts`; the arrow ones are also cut out as
`public/assets/tools/arrow_*_forage.png` because they lie at a different angle than the plain pictures.
The binding (wet rawhide / spruce root) is shared by every tool.

## effects/
`forage_portal_border_fullcanvas.png` — the portal border around the forest, 6200×1550, centred over the
5760×1080 stage (it hangs 220 px off the sides and 235 px off the top/bottom). The game uses it cut into a
left and a right arc (`public/assets/effects/forage_portal_left/right.png`).

## characters/
`lori_head_talk_fullsize.png` — Lori's talking head at full size (the game uses a 640 px copy).

## history/
The arrow history photos at their original size. Add the photo credits to the captions in `toolData.ts`.

## old/
Earlier versions kept for reference (`title_screen_v1.png` = the first title screen, one flat image).
