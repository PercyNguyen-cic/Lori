export interface AssetEntry {
  path: string;
  label: string;
}

/**
 * Centralized asset manifest.
 * Drop your transparent PNGs into public/assets/<subfolder>/<filename> and they will
 * automatically replace the color-coded placeholder boxes rendered by <AssetImage>.
 */
export const ASSET_MANIFEST: Record<string, AssetEntry> = {
  // ---- Lori mascot ----
  lori_wave: { path: '/assets/characters/lori_wave.png', label: 'Lori waving' },
  lori_talk: { path: '/assets/characters/lori_talk.png', label: 'Lori talking' },
  lori_celebrate: { path: '/assets/characters/lori_celebrate.png', label: 'Lori celebrating' },
  lori_drop: { path: '/assets/characters/lori_drop.png', label: 'Lori dropping in' },
  lori_head_talk: { path: '/assets/characters/lori_head_talk.png', label: 'Lori talking, head only (used when she is small and not flying)' },

  // ---- Loading screen ----

  // ---- Backgrounds ----
  bg_attract: { path: '/assets/menu/menu_background.jpg', label: 'Background behind the greeting & tool select (same as the menu background)' },
  bg_forest: { path: '/assets/backgrounds/bg_forest.jpg', label: 'Forest / riverbed landscape (material selection)' },
  bg_forest_arrow: { path: '/assets/backgrounds/bg_forest_arrow.jpg', label: 'Forest for the arrow (material selection; falls back to bg_forest)' },
  bg_conveyor: { path: '/assets/backgrounds/bg_conveyor.png', label: 'Conveyor belt workshop' },
  bg_museum: { path: '/assets/backgrounds/bg_museum.png', label: 'Museum display room' },
  bg_goodbye: { path: '/assets/backgrounds/bg_goodbye.png', label: 'Goodbye screen background' },

  // ---- Main menu (title screen) ----
  menu_background: { path: '/assets/menu/menu_background.jpg', label: 'Title screen background' },
  menu_wave_1: { path: '/assets/menu/menu_wave_1.png', label: 'Wave 1' },
  menu_wave_2: { path: '/assets/menu/menu_wave_2.png', label: 'Wave 2' },
  menu_wave_3: { path: '/assets/menu/menu_wave_3.png', label: 'Wave 3' },
  menu_clock_1: { path: '/assets/menu/menu_clock_1.png', label: 'Floating clock 1' },
  menu_clock_2: { path: '/assets/menu/menu_clock_2.png', label: 'Floating clock 2' },
  menu_clock_3: { path: '/assets/menu/menu_clock_3.png', label: 'Floating clock 3' },
  menu_clock_4: { path: '/assets/menu/menu_clock_4.png', label: 'Floating clock 4' },
  menu_clock_5: { path: '/assets/menu/menu_clock_5.png', label: 'Floating clock 5' },
  menu_clock_6: { path: '/assets/menu/menu_clock_6.png', label: 'Floating clock 6' },
  menu_clock_7: { path: '/assets/menu/menu_clock_7.png', label: 'Floating clock 7' },
  menu_clock_8: { path: '/assets/menu/menu_clock_8.png', label: 'Floating clock 8' },
  menu_clock_9: { path: '/assets/menu/menu_clock_9.png', label: 'Floating clock 9' },
  menu_lori: { path: '/assets/menu/menu_lori.png', label: 'Lori (title screen)' },
  menu_quote: { path: '/assets/menu/menu_quote.png', label: 'Quote' },
  menu_play: { path: '/assets/menu/menu_play.png', label: 'Play button' },

  // ---- Effects ----
  portal: { path: '/assets/effects/portal.png', label: 'Time portal, hand drawn, seen from slightly above (swirls)' },
  forage_portal_left: { path: '/assets/effects/forage_portal_left.png', label: 'Portal border around the forest — left arc' },
  forage_portal_right: { path: '/assets/effects/forage_portal_right.png', label: 'Portal border around the forest — right arc' },

  // ---- Historical photos (museum screen, left) ----
  arrow_history_1: { path: '/assets/history/arrow_history_1.jpg', label: 'Arrow in use — historical photo 1' },
  arrow_history_2: { path: '/assets/history/arrow_history_2.jpg', label: 'Arrow in use — historical photo 2' },
  arrow_history_3: { path: '/assets/history/arrow_history_3.jpg', label: 'Arrow in use — historical photo 3' },
  adze_history_1: { path: '/assets/history/adze_history_1.jpg', label: 'Adze in use — historical photo 1' },
  adze_history_2: { path: '/assets/history/adze_history_2.jpg', label: 'Adze in use — historical photo 2' },
  adze_history_3: { path: '/assets/history/adze_history_3.jpg', label: 'Adze in use — historical photo 3' },
  spear_history_1: { path: '/assets/history/spear_history_1.jpg', label: 'Fishing spear in use — historical photo 1' },
  spear_history_2: { path: '/assets/history/spear_history_2.jpg', label: 'Fishing spear in use — historical photo 2' },
  spear_history_3: { path: '/assets/history/spear_history_3.jpg', label: 'Fishing spear in use — historical photo 3' },

  // ---- Conveyor ----
  conveyor_strip: { path: '/assets/tools/conveyor_strip.png', label: 'Conveyor belt strip' },

  // ---- Arrow ----
  arrow_card: { path: '/assets/tools/arrow_card.png', label: 'Arrow card (silhouette on the tool select screen)' },
  arrow_branch_dogwood_raw: { path: '/assets/tools/arrow_branch_dogwood_raw.png', label: 'Red osier dogwood branch' },
  arrow_branch_dogwood_forage: { path: '/assets/tools/arrow_branch_dogwood_forage.png', label: 'Red osier dogwood branch, lying in the forest' },
  arrow_branch_dogwood_workshop: { path: '/assets/tools/arrow_branch_dogwood_workshop.png', label: 'Red osier dogwood shaft, tilted to match stage 2 (conveyor)' },
  arrow_branch_ash_raw: { path: '/assets/tools/arrow_branch_ash_raw.png', label: 'White ash branch' },
  arrow_branch_ash_forage: { path: '/assets/tools/arrow_branch_ash_forage.png', label: 'White ash branch, lying in the forest' },
  arrow_branch_ash_workshop: { path: '/assets/tools/arrow_branch_ash_workshop.png', label: 'White ash shaft, tilted to match stage 2 (conveyor)' },
  arrow_stone_onondaga_raw: { path: '/assets/tools/arrow_stone_onondaga_raw.png', label: 'Onondaga chert — untouched (stage 1)' },
  arrow_stone_onondaga_forage: { path: '/assets/tools/arrow_stone_onondaga_forage.png', label: 'Onondaga chert, lying in the forest' },
  arrow_stone_onondaga_chip1: { path: '/assets/tools/arrow_stone_onondaga_chip1.png', label: 'Onondaga chert — chip stage 2' },
  arrow_stone_onondaga_chip2: { path: '/assets/tools/arrow_stone_onondaga_chip2.png', label: 'Onondaga chert — chip stage 3' },
  arrow_stone_onondaga_chip3: { path: '/assets/tools/arrow_stone_onondaga_chip3.png', label: 'Onondaga chert — chip stage 4' },
  arrow_stone_onondaga_shaped: { path: '/assets/tools/arrow_stone_onondaga_shaped.png', label: 'FINAL polished — Onondaga chert point (stage 5)' },
  arrow_stone_kniferiver_raw: { path: '/assets/tools/arrow_stone_kniferiver_raw.png', label: 'Knife River flint — untouched (stage 1)' },
  arrow_stone_kniferiver_forage: { path: '/assets/tools/arrow_stone_kniferiver_forage.png', label: 'Knife River flint, lying in the forest' },
  arrow_stone_kniferiver_chip1: { path: '/assets/tools/arrow_stone_kniferiver_chip1.png', label: 'Knife River flint — chip stage 2' },
  arrow_stone_kniferiver_chip2: { path: '/assets/tools/arrow_stone_kniferiver_chip2.png', label: 'Knife River flint — chip stage 3' },
  arrow_stone_kniferiver_chip3: { path: '/assets/tools/arrow_stone_kniferiver_chip3.png', label: 'Knife River flint — chip stage 4' },
  arrow_stone_kniferiver_shaped: { path: '/assets/tools/arrow_stone_kniferiver_shaped.png', label: 'FINAL polished — Knife River flint point (stage 5)' },
  arrow_stage2_ash_onondaga: { path: '/assets/tools/arrow_stage2_ash_onondaga.png', label: 'Stage 2: white ash shaft + Onondaga chert point' },
  arrow_stage2_ash_kniferiver: { path: '/assets/tools/arrow_stage2_ash_kniferiver.png', label: 'Stage 2: white ash shaft + Knife River flint point' },
  arrow_stage2_dogwood_onondaga: { path: '/assets/tools/arrow_stage2_dogwood_onondaga.png', label: 'Stage 2: red osier dogwood shaft + Onondaga chert point' },
  arrow_stage2_dogwood_kniferiver: { path: '/assets/tools/arrow_stage2_dogwood_kniferiver.png', label: 'Stage 2: red osier dogwood shaft + Knife River flint point' },
  arrow_final: { path: '/assets/tools/arrow_final.png', label: 'Completed arrow' },

  // ---- Adze ----
  adze_card: { path: '/assets/tools/adze_card.png', label: 'Adze card (silhouette on the tool select screen)' },
  adze_handle_maple_raw: { path: '/assets/tools/adze_handle_maple_raw.png', label: 'Raw maple handle' },
  adze_handle_maple_workshop: { path: '/assets/tools/adze_handle_maple_workshop.png', label: 'Maple handle, mirrored to match stage 2 (conveyor)' },
  adze_handle_antler_raw: { path: '/assets/tools/adze_handle_antler_raw.png', label: 'Raw elk antler handle' },
  adze_handle_antler_upright: { path: '/assets/tools/adze_handle_antler_upright.png', label: 'Elk antler handle, standing upright (conveyor)' },
  adze_stone_basalt_raw: { path: '/assets/tools/adze_stone_basalt_raw.png', label: 'Raw basalt chunk' },
  adze_stone_basalt_chip1: { path: '/assets/tools/adze_stone_basalt_chip1.png', label: 'Basalt bit — chip stage 1' },
  adze_stone_basalt_chip2: { path: '/assets/tools/adze_stone_basalt_chip2.png', label: 'Basalt bit — chip stage 2' },
  adze_stone_basalt_shaped: { path: '/assets/tools/adze_stone_basalt_shaped.png', label: 'FINAL chipped/polished — Ground basalt bit' },
  adze_stone_greenstone_raw: { path: '/assets/tools/adze_stone_greenstone_raw.png', label: 'Raw greenstone chunk' },
  adze_stone_greenstone_chip1: { path: '/assets/tools/adze_stone_greenstone_chip1.png', label: 'Greenstone bit — chip stage 1' },
  adze_stone_greenstone_chip2: { path: '/assets/tools/adze_stone_greenstone_chip2.png', label: 'Greenstone bit — chip stage 2' },
  adze_stone_greenstone_shaped: { path: '/assets/tools/adze_stone_greenstone_shaped.png', label: 'FINAL chipped/polished — Ground greenstone bit' },
  adze_lashing_rawhide: { path: '/assets/tools/adze_lashing_rawhide.png', label: 'Wet rawhide lashing (binding for every tool)' },
  adze_lashing_spruce: { path: '/assets/tools/adze_lashing_spruce.png', label: 'Spruce root lashing (binding for every tool)' },
  adze_stage2_antler_basalt: { path: '/assets/tools/adze_stage2_antler_basalt.png', label: 'Stage 2: antler handle + basalt bit, put together' },
  adze_stage2_antler_greenstone: { path: '/assets/tools/adze_stage2_antler_greenstone.png', label: 'Stage 2: antler handle + greenstone bit, put together' },
  adze_stage2_maple_basalt: { path: '/assets/tools/adze_stage2_maple_basalt.png', label: 'Stage 2: maple handle + basalt bit, put together' },
  adze_stage2_maple_greenstone: { path: '/assets/tools/adze_stage2_maple_greenstone.png', label: 'Stage 2: maple handle + greenstone bit, put together' },
  adze_final: { path: '/assets/tools/adze_final.png', label: 'Completed adze' },

  // ---- Fishing Spear ----
  spear_card: { path: '/assets/tools/spear_card.png', label: 'Fishing Spear card' },
  spear_pole_cedar_raw: { path: '/assets/tools/spear_pole_cedar_raw.png', label: 'Raw cedar pole' },
  spear_pole_pine_raw: { path: '/assets/tools/spear_pole_pine_raw.png', label: 'Raw pine pole' },
  spear_prong_bone_raw: { path: '/assets/tools/spear_prong_bone_raw.png', label: 'Raw bone prongs' },
  spear_prong_bone_shaped: { path: '/assets/tools/spear_prong_bone_shaped.png', label: 'Carved bone prongs' },
  spear_prong_antler_raw: { path: '/assets/tools/spear_prong_antler_raw.png', label: 'Raw antler prongs' },
  spear_prong_antler_shaped: { path: '/assets/tools/spear_prong_antler_shaped.png', label: 'Carved antler prongs' },
  spear_final: { path: '/assets/tools/spear_final.png', label: 'Completed fishing spear' },
};

export function assetLabel(key: string): string {
  return ASSET_MANIFEST[key]?.label ?? key;
}

export function assetPath(key: string): string {
  return ASSET_MANIFEST[key]?.path ?? '';
}
