# Asset guide

Drop transparent PNGs into `public/assets/` using the exact file names below.
The game swaps out each colour-coded placeholder as soon as its file exists — no code changes needed.

- **Have** = the file is already in the project.
- Stones/bits have a `_raw` file (as found in the forest) and an optional `_shaped` file (after kids chip it at Station 1). Until the `_shaped` file exists, the raw stone is shown with its corners chipped off.
- **Historical photos** (left screen of the museum): `public/assets/history/<tool>_history_1..3.jpg`, ideally 4:3 (e.g. 1120×840). Write each caption + photo credit in `HISTORY_PHOTOS` in `src/game/toolData.ts`. Only use photos that are public domain or that you have permission to show.
- **Title screen**: built from separate layers in `public/assets/menu/` (background, waves, clocks, Lori, quote, Play button). Positions and how much each piece bobs are in `src/game/menuLayout.ts`. Full-size originals are in `art-source/main-menu/`.
- **Music**: put a looping track at `public/assets/audio/music.mp3` and it plays instead of the built-in tune. Volume is `MUSIC_VOLUME` in `src/game/sound.ts`.
- `<tool>_final.png` is optional. Until it exists, the museum pedestal shows the kid's own build (handle + bit + their painted binding).
- `portal.png`: draw it as a flat, front-facing circle — the game spins it and squashes it into an ellipse so it looks like a hole seen from slightly above.
- Positions of items in the forest scene are set by `forageBox` in `src/game/toolData.ts`; where a bit attaches on each handle is set by `attach` (0–1 fractions of the handle image).

## Preview keys

- **Space**: switch between all 3 screens and one screen at a time (fills a normal monitor)
- **← / →** or **1 / 2 / 3**: move between screens in one-screen view
- **D**: show/hide the screen divider lines
- **M**: mute / unmute the music

## Lori mascot

| Have | File | What it is |
|---|---|---|
|  | `public/assets/characters/lori_wave.png` | Lori waving |
| ✅ | `public/assets/characters/lori_talk.png` | Lori talking |
|  | `public/assets/characters/lori_celebrate.png` | Lori celebrating |
|  | `public/assets/characters/lori_drop.png` | Lori dropping in |
| ✅ | `public/assets/characters/lori_head_talk.png` | Lori talking, head only (used when she is small and not flying) |

## Loading screen

| Have | File | What it is |
|---|---|---|

## Backgrounds

| Have | File | What it is |
|---|---|---|
| ✅ | `public/assets/menu/menu_background.jpg` | Background behind the greeting & tool select (same as the menu background) |
| ✅ | `public/assets/backgrounds/bg_forest.jpg` | Forest / riverbed landscape (material selection) |
| ✅ | `public/assets/backgrounds/bg_forest_arrow.jpg` | Forest for the arrow (material selection; falls back to bg_forest) |
|  | `public/assets/backgrounds/bg_conveyor.png` | Conveyor belt workshop |
|  | `public/assets/backgrounds/bg_museum.png` | Museum display room |
|  | `public/assets/backgrounds/bg_goodbye.png` | Goodbye screen background |

## Main menu (title screen)

| Have | File | What it is |
|---|---|---|
| ✅ | `public/assets/menu/menu_background.jpg` | Title screen background |
| ✅ | `public/assets/menu/menu_wave_1.png` | Wave 1 |
| ✅ | `public/assets/menu/menu_wave_2.png` | Wave 2 |
| ✅ | `public/assets/menu/menu_wave_3.png` | Wave 3 |
| ✅ | `public/assets/menu/menu_clock_1.png` | Floating clock 1 |
| ✅ | `public/assets/menu/menu_clock_2.png` | Floating clock 2 |
| ✅ | `public/assets/menu/menu_clock_3.png` | Floating clock 3 |
| ✅ | `public/assets/menu/menu_clock_4.png` | Floating clock 4 |
| ✅ | `public/assets/menu/menu_clock_5.png` | Floating clock 5 |
| ✅ | `public/assets/menu/menu_clock_6.png` | Floating clock 6 |
| ✅ | `public/assets/menu/menu_clock_7.png` | Floating clock 7 |
| ✅ | `public/assets/menu/menu_clock_8.png` | Floating clock 8 |
| ✅ | `public/assets/menu/menu_clock_9.png` | Floating clock 9 |
| ✅ | `public/assets/menu/menu_lori.png` | Lori (title screen) |
| ✅ | `public/assets/menu/menu_quote.png` | Quote |
| ✅ | `public/assets/menu/menu_play.png` | Play button |

## Effects

| Have | File | What it is |
|---|---|---|
| ✅ | `public/assets/effects/portal.png` | Time portal, hand drawn, seen from slightly above (swirls) |
| ✅ | `public/assets/effects/forage_portal_left.png` | Portal border around the forest — left arc |
| ✅ | `public/assets/effects/forage_portal_right.png` | Portal border around the forest — right arc |

## Historical photos (museum screen, left)

| Have | File | What it is |
|---|---|---|
| ✅ | `public/assets/history/arrow_history_1.jpg` | Arrow in use — historical photo 1 |
| ✅ | `public/assets/history/arrow_history_2.jpg` | Arrow in use — historical photo 2 |
| ✅ | `public/assets/history/arrow_history_3.jpg` | Arrow in use — historical photo 3 |
| ✅ | `public/assets/history/adze_history_1.jpg` | Adze in use — historical photo 1 |
| ✅ | `public/assets/history/adze_history_2.jpg` | Adze in use — historical photo 2 |
| ✅ | `public/assets/history/adze_history_3.jpg` | Adze in use — historical photo 3 |
|  | `public/assets/history/spear_history_1.jpg` | Fishing spear in use — historical photo 1 |
|  | `public/assets/history/spear_history_2.jpg` | Fishing spear in use — historical photo 2 |
|  | `public/assets/history/spear_history_3.jpg` | Fishing spear in use — historical photo 3 |

## Conveyor

| Have | File | What it is |
|---|---|---|
|  | `public/assets/tools/conveyor_strip.png` | Conveyor belt strip |

## Arrow

| Have | File | What it is |
|---|---|---|
| ✅ | `public/assets/tools/arrow_card.png` | Arrow card (silhouette on the tool select screen) |
| ✅ | `public/assets/tools/arrow_branch_dogwood_raw.png` | Red osier dogwood branch |
| ✅ | `public/assets/tools/arrow_branch_dogwood_forage.png` | Red osier dogwood branch, lying in the forest |
| ✅ | `public/assets/tools/arrow_branch_dogwood_workshop.png` | Red osier dogwood shaft, tilted to match stage 2 (conveyor) |
| ✅ | `public/assets/tools/arrow_branch_ash_raw.png` | White ash branch |
| ✅ | `public/assets/tools/arrow_branch_ash_forage.png` | White ash branch, lying in the forest |
| ✅ | `public/assets/tools/arrow_branch_ash_workshop.png` | White ash shaft, tilted to match stage 2 (conveyor) |
| ✅ | `public/assets/tools/arrow_stone_onondaga_raw.png` | Onondaga chert — untouched (stage 1) |
| ✅ | `public/assets/tools/arrow_stone_onondaga_forage.png` | Onondaga chert, lying in the forest |
| ✅ | `public/assets/tools/arrow_stone_onondaga_chip1.png` | Onondaga chert — chip stage 2 |
| ✅ | `public/assets/tools/arrow_stone_onondaga_chip2.png` | Onondaga chert — chip stage 3 |
| ✅ | `public/assets/tools/arrow_stone_onondaga_chip3.png` | Onondaga chert — chip stage 4 |
| ✅ | `public/assets/tools/arrow_stone_onondaga_shaped.png` | FINAL polished — Onondaga chert point (stage 5) |
| ✅ | `public/assets/tools/arrow_stone_kniferiver_raw.png` | Knife River flint — untouched (stage 1) |
| ✅ | `public/assets/tools/arrow_stone_kniferiver_forage.png` | Knife River flint, lying in the forest |
| ✅ | `public/assets/tools/arrow_stone_kniferiver_chip1.png` | Knife River flint — chip stage 2 |
| ✅ | `public/assets/tools/arrow_stone_kniferiver_chip2.png` | Knife River flint — chip stage 3 |
| ✅ | `public/assets/tools/arrow_stone_kniferiver_chip3.png` | Knife River flint — chip stage 4 |
| ✅ | `public/assets/tools/arrow_stone_kniferiver_shaped.png` | FINAL polished — Knife River flint point (stage 5) |
| ✅ | `public/assets/tools/arrow_stage2_ash_onondaga.png` | Stage 2: white ash shaft + Onondaga chert point |
| ✅ | `public/assets/tools/arrow_stage2_ash_kniferiver.png` | Stage 2: white ash shaft + Knife River flint point |
| ✅ | `public/assets/tools/arrow_stage2_dogwood_onondaga.png` | Stage 2: red osier dogwood shaft + Onondaga chert point |
| ✅ | `public/assets/tools/arrow_stage2_dogwood_kniferiver.png` | Stage 2: red osier dogwood shaft + Knife River flint point |
|  | `public/assets/tools/arrow_final.png` | Completed arrow |

## Adze

| Have | File | What it is |
|---|---|---|
| ✅ | `public/assets/tools/adze_card.png` | Adze card (silhouette on the tool select screen) |
| ✅ | `public/assets/tools/adze_handle_maple_raw.png` | Raw maple handle |
| ✅ | `public/assets/tools/adze_handle_maple_workshop.png` | Maple handle, mirrored to match stage 2 (conveyor) |
| ✅ | `public/assets/tools/adze_handle_antler_raw.png` | Raw elk antler handle |
| ✅ | `public/assets/tools/adze_handle_antler_upright.png` | Elk antler handle, standing upright (conveyor) |
| ✅ | `public/assets/tools/adze_stone_basalt_raw.png` | Raw basalt chunk |
| ✅ | `public/assets/tools/adze_stone_basalt_chip1.png` | Basalt bit — chip stage 1 |
| ✅ | `public/assets/tools/adze_stone_basalt_chip2.png` | Basalt bit — chip stage 2 |
| ✅ | `public/assets/tools/adze_stone_basalt_shaped.png` | FINAL chipped/polished — Ground basalt bit |
| ✅ | `public/assets/tools/adze_stone_greenstone_raw.png` | Raw greenstone chunk |
| ✅ | `public/assets/tools/adze_stone_greenstone_chip1.png` | Greenstone bit — chip stage 1 |
| ✅ | `public/assets/tools/adze_stone_greenstone_chip2.png` | Greenstone bit — chip stage 2 |
| ✅ | `public/assets/tools/adze_stone_greenstone_shaped.png` | FINAL chipped/polished — Ground greenstone bit |
| ✅ | `public/assets/tools/adze_lashing_rawhide.png` | Wet rawhide lashing (binding for every tool) |
| ✅ | `public/assets/tools/adze_lashing_spruce.png` | Spruce root lashing (binding for every tool) |
| ✅ | `public/assets/tools/adze_stage2_antler_basalt.png` | Stage 2: antler handle + basalt bit, put together |
| ✅ | `public/assets/tools/adze_stage2_antler_greenstone.png` | Stage 2: antler handle + greenstone bit, put together |
| ✅ | `public/assets/tools/adze_stage2_maple_basalt.png` | Stage 2: maple handle + basalt bit, put together |
| ✅ | `public/assets/tools/adze_stage2_maple_greenstone.png` | Stage 2: maple handle + greenstone bit, put together |
|  | `public/assets/tools/adze_final.png` | Completed adze |

## Fishing Spear

| Have | File | What it is |
|---|---|---|
|  | `public/assets/tools/spear_card.png` | Fishing Spear card |
|  | `public/assets/tools/spear_pole_cedar_raw.png` | Raw cedar pole |
|  | `public/assets/tools/spear_pole_pine_raw.png` | Raw pine pole |
|  | `public/assets/tools/spear_prong_bone_raw.png` | Raw bone prongs |
|  | `public/assets/tools/spear_prong_bone_shaped.png` | Carved bone prongs |
|  | `public/assets/tools/spear_prong_antler_raw.png` | Raw antler prongs |
|  | `public/assets/tools/spear_prong_antler_shaped.png` | Carved antler prongs |
|  | `public/assets/tools/spear_final.png` | Completed fishing spear |
