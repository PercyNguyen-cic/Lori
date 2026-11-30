# Asset guide

Drop transparent PNGs into `public/assets/` using the exact file names below.
The game swaps out each colour-coded placeholder as soon as its file exists — no code changes needed.

- **Have** = the file is already in the project.
- Handles and stones have a `_raw` file (as found in the forest) and an optional `_shaped` file (after tapping at Station 1). If there's no `_shaped` file, the raw art is used.
- `<tool>_final.png` is optional. Until it exists, the museum pedestal shows the kid's own build (handle + bit + their painted binding).
- Positions of items in the forest scene are set by `forageBox` in `src/game/toolData.ts`; where a bit attaches on each handle is set by `attach` (0–1 fractions of the handle image).

## Lori mascot

| Have | File | What it is |
|---|---|---|
|  | `public/assets/characters/lori_wave.png` | Lori waving |
| ✅ | `public/assets/characters/lori_talk.png` | Lori talking |
|  | `public/assets/characters/lori_celebrate.png` | Lori celebrating |
|  | `public/assets/characters/lori_drop.png` | Lori dropping in |

## Loading screen

| Have | File | What it is |
|---|---|---|
|  | `public/assets/backgrounds/loading_bg.png` | Loading screen background |

## Backgrounds

| Have | File | What it is |
|---|---|---|
| ✅ | `public/assets/backgrounds/bg_attract.png` | Attract screen background |
| ✅ | `public/assets/backgrounds/bg_forest.jpg` | Forest / riverbed landscape (material selection) |
|  | `public/assets/backgrounds/bg_conveyor.png` | Conveyor belt workshop |
|  | `public/assets/backgrounds/bg_museum.png` | Museum display room |
|  | `public/assets/backgrounds/bg_goodbye.png` | Goodbye screen background |

## Conveyor

| Have | File | What it is |
|---|---|---|
|  | `public/assets/tools/conveyor_strip.png` | Conveyor belt strip |

## Bow & Arrow

| Have | File | What it is |
|---|---|---|
|  | `public/assets/tools/bow_card.png` | Bow & Arrow card |
|  | `public/assets/tools/bow_branch_dogwood_raw.png` | Raw dogwood branch |
|  | `public/assets/tools/bow_branch_dogwood_shaped.png` | Shaped dogwood shaft |
|  | `public/assets/tools/bow_branch_ash_raw.png` | Raw ash branch |
|  | `public/assets/tools/bow_branch_ash_shaped.png` | Shaped ash shaft |
|  | `public/assets/tools/bow_stone_chert_raw.png` | Raw chert chunk |
|  | `public/assets/tools/bow_stone_chert_shaped.png` | Chipped chert point |
|  | `public/assets/tools/bow_stone_flint_raw.png` | Raw flint chunk |
|  | `public/assets/tools/bow_stone_flint_shaped.png` | Chipped flint point |
|  | `public/assets/tools/bow_feather_sinew.png` | Turkey feather + sinew |
|  | `public/assets/tools/bow_feather_cord.png` | Turkey feather + plant cordage |
|  | `public/assets/tools/bow_final.png` | Completed bow & arrow |
|  | `public/assets/tools/bow_silhouette.png` | Bow & arrow in use |

## Adze

| Have | File | What it is |
|---|---|---|
|  | `public/assets/tools/adze_card.png` | Adze card |
| ✅ | `public/assets/tools/adze_handle_maple_raw.png` | Raw maple handle |
|  | `public/assets/tools/adze_handle_maple_shaped.png` | Shaped maple handle |
| ✅ | `public/assets/tools/adze_handle_antler_raw.png` | Raw elk antler handle |
|  | `public/assets/tools/adze_handle_antler_shaped.png` | Shaped elk antler handle |
| ✅ | `public/assets/tools/adze_stone_basalt_raw.png` | Raw basalt chunk |
|  | `public/assets/tools/adze_stone_basalt_shaped.png` | Ground basalt bit |
| ✅ | `public/assets/tools/adze_stone_greenstone_raw.png` | Raw greenstone chunk |
|  | `public/assets/tools/adze_stone_greenstone_shaped.png` | Ground greenstone bit |
| ✅ | `public/assets/tools/adze_lashing_rawhide.png` | Wet rawhide lashing |
| ✅ | `public/assets/tools/adze_lashing_spruce.png` | Spruce root lashing |
|  | `public/assets/tools/adze_final.png` | Completed adze |
|  | `public/assets/tools/adze_silhouette.png` | Adze in use |

## Fishing Spear

| Have | File | What it is |
|---|---|---|
|  | `public/assets/tools/spear_card.png` | Fishing Spear card |
|  | `public/assets/tools/spear_pole_cedar_raw.png` | Raw cedar pole |
|  | `public/assets/tools/spear_pole_cedar_shaped.png` | Shaped cedar shaft |
|  | `public/assets/tools/spear_pole_pine_raw.png` | Raw pine pole |
|  | `public/assets/tools/spear_pole_pine_shaped.png` | Shaped pine shaft |
|  | `public/assets/tools/spear_prong_bone_raw.png` | Raw bone prongs |
|  | `public/assets/tools/spear_prong_bone_shaped.png` | Carved bone prongs |
|  | `public/assets/tools/spear_prong_antler_raw.png` | Raw antler prongs |
|  | `public/assets/tools/spear_prong_antler_shaped.png` | Carved antler prongs |
|  | `public/assets/tools/spear_cordage_milkweed.png` | Milkweed cordage + resin |
|  | `public/assets/tools/spear_cordage_nettle.png` | Nettle cordage + resin |
|  | `public/assets/tools/spear_final.png` | Completed fishing spear |
|  | `public/assets/tools/spear_silhouette.png` | Spear in use |
