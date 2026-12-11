import type { MaterialSpec, ToolSpec } from './types';

export const STAGE_WIDTH = 5760;
export const STAGE_HEIGHT = 1080;
export const SCREEN_WIDTH = 1920; // 5760 / 3

/** taps to chip a stone into shape when it has no chip-stage art (otherwise one per stage + the final) */
export const TAPS_TO_SHAPE = 3;

/** Seconds without a touch before Lori asks "Still there?" */
export const IDLE_WARN_SECONDS = 60;
/** Seconds the "Still there?" countdown runs before resetting to the title screen */
export const IDLE_COUNTDOWN_SECONDS = 15;
/** Seconds of no touches on the museum screen before it moves to goodbye by itself (long enough to read it all) */
export const REVEAL_IDLE_SECONDS = 120;
/** The goodbye screen counts down from this, then returns to the title screen */
export const GOODBYE_COUNTDOWN = 5;

/**
 * The binding (station 3) is the same string for every tool: wet rawhide or
 * spruce root, sitting in the same spots on the forest's right screen.
 */
function bindingMaterial(toolId: string): MaterialSpec {
  return {
    id: `${toolId}_lashing`,
    label: 'Lashing',
    noun: 'binding',
    category: 'cordage',
    variants: [
      {
        id: `${toolId}_lashing_rawhide`,
        label: 'Wet Rawhide',
        loriSays: 'Wet rawhide shrinks as it dries, squeezing the stone on super tight!',
        rawAsset: 'adze_lashing_rawhide',
        finalAsset: 'adze_lashing_rawhide',
        forageX: 5182,
        forageY: 597,
        forageBox: { x: 5112, y: 317, w: 141, h: 560 },
      },
      {
        id: `${toolId}_lashing_spruce`,
        label: 'Spruce Root',
        loriSays: 'Spruce roots are long and bendy. People split them into strong cords for tying and weaving!',
        rawAsset: 'adze_lashing_spruce',
        finalAsset: 'adze_lashing_spruce',
        forageX: 5432,
        forageY: 757,
        forageBox: { x: 5274, y: 579, w: 317, h: 357 },
      },
    ],
    forageX: 4720,
    forageY: 620,
    station: 3,
  };
}

/**
 * Tools left off the Pick a Tool screen until their art is drawn (their screen
 * stays empty). Take an id out of this list to show that tool again.
 */
export const HIDDEN_TOOLS: string[] = ['spear'];

export const TOOLS: ToolSpec[] = [
  {
    id: 'arrow',
    name: 'Stone-Tipped Arrow',
    shortName: 'Arrow',
    originRegion: 'Eastern Woodlands / Plains',
    cardAsset: 'arrow_card',
    finalAsset: 'arrow_final',
    silhouetteAsset: 'arrow_silhouette',
    materials: [
      {
        id: 'arrow_branch',
        label: 'Arrow Shaft',
        noun: 'arrow shaft',
        category: 'wood',
        variants: [
          {
            id: 'arrow_branch_dogwood',
            label: 'Red Osier Dogwood',
            loriSays: 'Red osier dogwood grows long, straight red shoots. They make perfect arrow shafts!',
            rawAsset: 'arrow_branch_dogwood_raw',
            finalAsset: 'arrow_branch_dogwood_raw',
            forageAsset: 'arrow_branch_dogwood_forage',
            forageBox: { x: 847, y: 616, w: 361, h: 359 },
            // on the conveyor it's tilted to match the stage 2 art; the point goes on the top-right end
            workshopAsset: 'arrow_branch_dogwood_workshop',
            attach: { x: 0.96, y: 0.06 },
          },
          {
            id: 'arrow_branch_ash',
            label: 'White Ash',
            loriSays: 'White ash wood is strong, springy and straight-grained, so your arrow flies true!',
            rawAsset: 'arrow_branch_ash_raw',
            finalAsset: 'arrow_branch_ash_raw',
            forageAsset: 'arrow_branch_ash_forage',
            forageBox: { x: 202, y: 277, w: 462, h: 365 },
            workshopAsset: 'arrow_branch_ash_workshop',
            attach: { x: 0.95, y: 0.08 },
          },
        ],
        forageX: 700,
        forageY: 600,
        station: 1,
      },
      {
        id: 'arrow_stone',
        label: 'Chipped Stone Point',
        noun: 'stone point',
        category: 'stone',
        variants: [
          {
            id: 'arrow_stone_onondaga',
            label: 'Onondaga Chert',
            loriSays: 'Onondaga chert is found in southern Ontario. When you chip it, it breaks into super sharp edges!',
            rawAsset: 'arrow_stone_onondaga_raw',
            chipStages: ['arrow_stone_onondaga_chip1', 'arrow_stone_onondaga_chip2', 'arrow_stone_onondaga_chip3'],
            // where each tap knocks a flake off, as drawn in the stage art
            chipFrom: [{ x: 0.17, y: 0.25 }, { x: 0.8, y: 0.26 }, { x: 0.81, y: 0.8 }, { x: 0.22, y: 0.84 }],
            shapedAsset: 'arrow_stone_onondaga_shaped',
            finalAsset: 'arrow_stone_onondaga_shaped',
            forageAsset: 'arrow_stone_onondaga_forage',
            forageBox: { x: 2123, y: 782, w: 91, h: 93 },
          },
          {
            id: 'arrow_stone_kniferiver',
            label: 'Knife River Flint',
            loriSays:
              'Knife River Flint isn\'t from Canada! It comes from far away in North Dakota. Indigenous people traded it and carried it over long distances for thousands of years!',
            rawAsset: 'arrow_stone_kniferiver_raw',
            chipStages: ['arrow_stone_kniferiver_chip1', 'arrow_stone_kniferiver_chip2', 'arrow_stone_kniferiver_chip3'],
            chipFrom: [{ x: 0.79, y: 0.8 }, { x: 0.18, y: 0.77 }, { x: 0.28, y: 0.25 }, { x: 0.76, y: 0.25 }],
            shapedAsset: 'arrow_stone_kniferiver_shaped',
            finalAsset: 'arrow_stone_kniferiver_shaped',
            forageAsset: 'arrow_stone_kniferiver_forage',
            forageBox: { x: 3366, y: 848, w: 121, h: 108 },
          },
        ],
        forageX: 2850,
        forageY: 600,
        station: 2,
      },
      bindingMaterial('arrow'),
    ],
    originFact:
      'A straight shaft and a sharp flaked-stone point let an arrow fly fast and true, for hunting small game.',
    summary:
      'A straight wooden shaft with a sharp stone point bound to its tip. Eastern Woodlands and Plains peoples made arrows like these for hunting.',
  },
  {
    id: 'adze',
    name: 'Stone-Bit Woodworking Adze',
    shortName: 'Stone Adze',
    originRegion: 'Northwest Coast / Eastern Woodlands',
    cardAsset: 'adze_card',
    finalAsset: 'adze_final',
    silhouetteAsset: 'adze_silhouette',
    materials: [
      {
        id: 'adze_handle',
        label: 'L-Shaped Hardwood Handle',
        noun: 'handle',
        category: 'wood',
        variants: [
          {
            id: 'adze_handle_maple',
            label: 'Maple Handle',
            loriSays: 'Maple wood is hard and heavy, so it won\'t crack when you swing it!',
            rawAsset: 'adze_handle_maple_raw',
            finalAsset: 'adze_handle_maple_raw',
            forageX: 1275,
            forageY: 688,
            forageBox: { x: 1154, y: 484, w: 243, h: 409 },
            // on the conveyor it's mirrored to match the stage 2 art; the stone goes on the top-left arm
            workshopAsset: 'adze_handle_maple_workshop',
            attach: { x: 0.08, y: 0.3 },
          },
          {
            id: 'adze_handle_antler',
            label: 'Elk Antler Handle',
            loriSays: 'Elk drop their antlers every year, so people could find them on the ground! Antler is super tough.',
            rawAsset: 'adze_handle_antler_raw',
            finalAsset: 'adze_handle_antler_raw',
            forageX: 764,
            forageY: 595,
            forageBox: { x: 583, y: 512, w: 363, h: 167 },
            // on the conveyor it stands upright (turned 90° left) to match the stage 2 art
            workshopAsset: 'adze_handle_antler_upright',
            attach: { x: 0.28, y: 0.09 },
          },
        ],
        forageX: 1160,
        forageY: 600,
        station: 1,
      },
      {
        id: 'adze_stone',
        label: 'Ground Stone Bit',
        noun: 'stone bit',
        category: 'stone',
        variants: [
          {
            id: 'adze_stone_basalt',
            chipStages: ['adze_stone_basalt_chip1', 'adze_stone_basalt_chip2'],
            // where each tap chips a flake off: 1st top, 2nd/3rd as drawn in the stage art
            chipFrom: [{ x: 0.5, y: 0.05 }, { x: 0.9, y: 0.9 }, { x: 0.1, y: 0.1 }],
            label: 'Basalt Bit',
            loriSays: 'Basalt is a hard volcanic rock found in lots of rivers. Easy to find and great for chopping!',
            rawAsset: 'adze_stone_basalt_raw',
            shapedAsset: 'adze_stone_basalt_shaped',
            finalAsset: 'adze_stone_basalt_shaped',
            forageX: 2257,
            forageY: 752,
            forageBox: { x: 2212, y: 713, w: 90, h: 78 },
          },
          {
            id: 'adze_stone_greenstone',
            chipStages: ['adze_stone_greenstone_chip1', 'adze_stone_greenstone_chip2'],
            // where each tap chips a flake off: 1st top, 2nd/3rd as drawn in the stage art
            chipFrom: [{ x: 0.5, y: 0.05 }, { x: 0.5, y: 0.95 }, { x: 0.6, y: 0.95 }],
            label: 'Greenstone Bit',
            loriSays: 'Greenstone is extra tough and keeps a sharp edge a long time. It was so special that people traded it far away!',
            rawAsset: 'adze_stone_greenstone_raw',
            shapedAsset: 'adze_stone_greenstone_shaped',
            finalAsset: 'adze_stone_greenstone_shaped',
            forageX: 3545,
            forageY: 863,
            forageBox: { x: 3470, y: 810, w: 151, h: 106 },
          },
        ],
        forageX: 2850,
        forageY: 600,
        station: 2,
      },
      bindingMaterial('adze'),
    ],
    originFact:
      'Used for hollowing out dugout canoes, shaping heavy timber, and constructing plank houses.',
    summary:
      'A stone blade lashed to an L-shaped handle. Northwest Coast and Eastern Woodlands peoples used it to carve canoes and plank houses.',
  },
  {
    id: 'spear',
    name: 'Leister Three-Pronged Fishing Spear',
    shortName: 'Fishing Spear',
    originRegion: 'Great Lakes / Pacific Northwest',
    cardAsset: 'spear_card',
    finalAsset: 'spear_final',
    silhouetteAsset: 'spear_silhouette',
    materials: [
      {
        id: 'spear_pole',
        label: 'Long Cedar Pole',
        noun: 'pole',
        category: 'wood',
        variants: [
          {
            id: 'spear_pole_cedar',
            label: 'Cedar Pole',
            loriSays: 'Cedar is light and straight, so it\'s easy to carry and throw!',
            rawAsset: 'spear_pole_cedar_raw',
            finalAsset: 'spear_pole_cedar_raw',
            forageX: 860,
            forageY: 480,
          },
          {
            id: 'spear_pole_pine',
            label: 'Pine Pole',
            loriSays: 'Pine trees grow tall and straight, and there are lots of them!',
            rawAsset: 'spear_pole_pine_raw',
            finalAsset: 'spear_pole_pine_raw',
            forageX: 1460,
            forageY: 720,
          },
        ],
        forageX: 1160,
        forageY: 600,
        station: 1,
      },
      {
        id: 'spear_prong',
        label: 'Barbed Bone Prongs',
        noun: 'set of prongs',
        category: 'bone',
        variants: [
          {
            id: 'spear_prong_bone',
            label: 'Bone Prongs',
            loriSays: 'Bone can be ground into sharp barbs that hook a fish so it can\'t slip away!',
            rawAsset: 'spear_prong_bone_raw',
            shapedAsset: 'spear_prong_bone_shaped',
            finalAsset: 'spear_prong_bone_shaped',
            forageX: 2450,
            forageY: 650,
          },
          {
            id: 'spear_prong_antler',
            label: 'Antler Prongs',
            loriSays: 'Antler is tougher than bone, so the prongs are less likely to snap!',
            rawAsset: 'spear_prong_antler_raw',
            shapedAsset: 'spear_prong_antler_shaped',
            finalAsset: 'spear_prong_antler_shaped',
            forageX: 3320,
            forageY: 510,
          },
        ],
        forageX: 2885,
        forageY: 580,
        station: 2,
      },
      bindingMaterial('spear'),
    ],
    originFact:
      'Spring-loaded flexible wooden prongs trapped fish securely in shallow rivers during seasonal runs.',
    summary:
      'A three-pronged spear with barbed bone tips and cordage binding. Great Lakes and Pacific Northwest peoples used it to catch fish in shallow rivers.',
  },
];

/**
 * "Stage 2" art: the handle and stone already put together, one picture per
 * combination. Shown once the stone snaps onto the handle (and on the museum
 * pedestal). `joint` is where the stone meets the handle (0-1 of the picture),
 * which is where the binding gets painted.
 * Key: `<handle rawAsset>+<stone rawAsset>`.
 */
export const STAGE2_ART: Record<string, { asset: string; joint: { x: number; y: number } }> = {
  'adze_handle_antler_raw+adze_stone_basalt_raw': { asset: 'adze_stage2_antler_basalt', joint: { x: 0.55, y: 0.15 } },
  'adze_handle_antler_raw+adze_stone_greenstone_raw': { asset: 'adze_stage2_antler_greenstone', joint: { x: 0.6, y: 0.15 } },
  'adze_handle_maple_raw+adze_stone_basalt_raw': { asset: 'adze_stage2_maple_basalt', joint: { x: 0.42, y: 0.18 } },
  'adze_handle_maple_raw+adze_stone_greenstone_raw': { asset: 'adze_stage2_maple_greenstone', joint: { x: 0.45, y: 0.18 } },
  'arrow_branch_ash_raw+arrow_stone_onondaga_raw': { asset: 'arrow_stage2_ash_onondaga', joint: { x: 0.81, y: 0.18 } },
  'arrow_branch_ash_raw+arrow_stone_kniferiver_raw': { asset: 'arrow_stage2_ash_kniferiver', joint: { x: 0.81, y: 0.22 } },
  'arrow_branch_dogwood_raw+arrow_stone_onondaga_raw': { asset: 'arrow_stage2_dogwood_onondaga', joint: { x: 0.83, y: 0.22 } },
  'arrow_branch_dogwood_raw+arrow_stone_kniferiver_raw': { asset: 'arrow_stage2_dogwood_kniferiver', joint: { x: 0.83, y: 0.22 } },
};

/**
 * Historical photos shown on the left screen of the museum reveal.
 * Put the images in public/assets/history/ (see ASSET_GUIDE.md) and fill
 * in each caption — include who/where/when and the photo credit.
 */
export const HISTORY_PHOTOS: Record<string, { asset: string; caption: string }[]> = {
  arrow: [
    { asset: 'arrow_history_1', caption: 'A hunter in the Arctic drawing a bow and arrow. (The Canadian Encyclopedia)' },
    { asset: 'arrow_history_2', caption: 'Chipped stone arrowheads found in southern Ontario.' },
    {
      asset: 'arrow_history_3',
      caption: 'Late Taltheilei stone points from the Northwest Territories and northern Saskatchewan, shown actual size.',
    },
  ],
  adze: [
    {
      asset: 'adze_history_1',
      caption:
        'Tlingit carvers making totem poles with adzes, Sitka, Alaska, c. 1920. Photo: E. W. Merrill, Anchorage Museum, via Central Council of the Tlingit & Haida Indian Tribes of Alaska.',
    },
    {
      asset: 'adze_history_2',
      caption: 'An adze with its stone blade lashed to a wooden handle. Canadian Museum of History, IV-D-2787.',
    },
    {
      asset: 'adze_history_3',
      caption: 'A stone adze in a wooden handle, Northwest Coast. Fig. 232, W. K. Moorehead, The Stone Age in North America (1910).',
    },
  ],
  spear: [
    { asset: 'spear_history_1', caption: '' },
    { asset: 'spear_history_2', caption: '' },
    { asset: 'spear_history_3', caption: '' },
  ],
};

export function getTool(id: string): ToolSpec {
  return TOOLS.find((t) => t.id === id) ?? TOOLS[0];
}
