import type { ToolSpec } from './types';

export const STAGE_WIDTH = 5760;
export const STAGE_HEIGHT = 1080;
export const SCREEN_WIDTH = 1920; // 5760 / 3

export const TAPS_TO_SHAPE = 4;

/** Seconds without a touch before Lori asks "Still there?" */
export const IDLE_WARN_SECONDS = 60;
/** Seconds the "Still there?" countdown runs before resetting to the title screen */
export const IDLE_COUNTDOWN_SECONDS = 15;
/** Seconds of no touches on the museum screen before it moves to goodbye by itself (long enough to read it all) */
export const REVEAL_IDLE_SECONDS = 120;
/** The goodbye screen counts down from this, then returns to the title screen */
export const GOODBYE_COUNTDOWN = 5;

export const TOOLS: ToolSpec[] = [
  {
    id: 'bow',
    name: 'Woodland Self-Bow & Arrow',
    shortName: 'Bow & Arrow',
    originRegion: 'Eastern Woodlands / Plains',
    cardAsset: 'bow_card',
    finalAsset: 'bow_final',
    silhouetteAsset: 'bow_silhouette',
    materials: [
      {
        id: 'bow_branch',
        label: 'Hardwood Branch',
        noun: 'arrow shaft',
        category: 'wood',
        variants: [
          {
            id: 'bow_branch_dogwood',
            label: 'Dogwood Branch',
            loriSays: 'Dogwood grows long, straight shoots. They make perfect arrows!',
            rawAsset: 'bow_branch_dogwood_raw',
            finalAsset: 'bow_branch_dogwood_raw',
            forageX: 880,
            forageY: 480,
          },
          {
            id: 'bow_branch_ash',
            label: 'Ash Branch',
            loriSays: 'Ash wood is strong and bendy, so it can flex without snapping!',
            rawAsset: 'bow_branch_ash_raw',
            finalAsset: 'bow_branch_ash_raw',
            forageX: 1450,
            forageY: 700,
          },
        ],
        forageX: 1165,
        forageY: 590,
        station: 1,
      },
      {
        id: 'bow_stone',
        label: 'Chipped Stone Point',
        noun: 'stone point',
        category: 'stone',
        variants: [
          {
            id: 'bow_stone_chert',
            label: 'Chert Point',
            loriSays: 'Chert breaks into super sharp edges when you chip it!',
            rawAsset: 'bow_stone_chert_raw',
            shapedAsset: 'bow_stone_chert_shaped',
            finalAsset: 'bow_stone_chert_shaped',
            forageX: 2400,
            forageY: 660,
          },
          {
            id: 'bow_stone_flint',
            label: 'Flint Point',
            loriSays: 'Flint is glassy and sharp, and it can make sparks for a fire too!',
            rawAsset: 'bow_stone_flint_raw',
            shapedAsset: 'bow_stone_flint_shaped',
            finalAsset: 'bow_stone_flint_shaped',
            forageX: 3300,
            forageY: 520,
          },
        ],
        forageX: 2850,
        forageY: 590,
        station: 2,
      },
      {
        id: 'bow_feather',
        label: 'Turkey Feather + Sinew',
        noun: 'binding',
        category: 'cordage',
        variants: [
          {
            id: 'bow_feather_sinew',
            label: 'Sinew Twine',
            loriSays: 'Sinew comes from animal tendons. It shrinks tight as it dries!',
            rawAsset: 'bow_feather_sinew',
            finalAsset: 'bow_feather_sinew',
            forageX: 4350,
            forageY: 520,
          },
          {
            id: 'bow_feather_cord',
            label: 'Plant Cordage',
            loriSays: 'People twisted plant fibres into strong string. No animal needed!',
            rawAsset: 'bow_feather_cord',
            finalAsset: 'bow_feather_cord',
            forageX: 5150,
            forageY: 700,
          },
        ],
        forageX: 4750,
        forageY: 610,
        station: 3,
      },
    ],
    originFact:
      'Straight-grained hardwoods and flaked stone created high projectile velocity for hunting small game and defense.',
    summary:
      'A bendy wooden bow paired with a stone-tipped arrow. Eastern Woodlands and Plains peoples crafted these for hunting and protection.',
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
            attach: { x: 0.93, y: 0.3 },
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
            attach: { x: 0.9, y: 0.22 },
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
            label: 'Greenstone Bit',
            loriSays: 'Greenstone is extra tough and keeps a sharp edge a long time. It was so special that people traded it far away!',
            rawAsset: 'adze_stone_greenstone_raw',
            shapedAsset: 'adze_stone_greenstone_shaped',
            finalAsset: 'adze_stone_greenstone_shaped',
            forageX: 3774,
            forageY: 777,
            forageBox: { x: 3699, y: 724, w: 151, h: 106 },
          },
        ],
        forageX: 2850,
        forageY: 600,
        station: 2,
      },
      {
        id: 'adze_lashing',
        label: 'Wet Rawhide Lashing',
        noun: 'binding',
        category: 'cordage',
        variants: [
          {
            id: 'adze_lashing_rawhide',
            label: 'Wet Rawhide',
            loriSays: 'Wet rawhide shrinks as it dries, squeezing the blade on super tight!',
            rawAsset: 'adze_lashing_rawhide',
            finalAsset: 'adze_lashing_rawhide',
            forageX: 5182,
            forageY: 597,
            forageBox: { x: 5112, y: 317, w: 141, h: 560 },
          },
          {
            id: 'adze_lashing_spruce',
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
      },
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
      {
        id: 'spear_cordage',
        label: 'Milkweed Cordage + Resin',
        noun: 'cordage',
        category: 'cordage',
        variants: [
          {
            id: 'spear_cordage_milkweed',
            label: 'Milkweed Cordage',
            loriSays: 'Milkweed stems have silky fibres that twist into soft, strong string!',
            rawAsset: 'spear_cordage_milkweed',
            finalAsset: 'spear_cordage_milkweed',
            forageX: 4300,
            forageY: 530,
          },
          {
            id: 'spear_cordage_nettle',
            label: 'Nettle Cordage',
            loriSays: 'Stinging nettle makes super strong string. Once it\'s dried, it doesn\'t sting!',
            rawAsset: 'spear_cordage_nettle',
            finalAsset: 'spear_cordage_nettle',
            forageX: 5180,
            forageY: 710,
          },
        ],
        forageX: 4740,
        forageY: 620,
        station: 3,
      },
    ],
    originFact:
      'Spring-loaded flexible wooden prongs trapped fish securely in shallow rivers during seasonal runs.',
    summary:
      'A three-pronged spear with barbed bone tips and cordage binding. Great Lakes and Pacific Northwest peoples used it to catch fish in shallow rivers.',
  },
];

/**
 * Historical photos shown on the left screen of the museum reveal.
 * Put the images in public/assets/history/ (see ASSET_GUIDE.md) and fill
 * in each caption — include who/where/when and the photo credit.
 */
export const HISTORY_PHOTOS: Record<string, { asset: string; caption: string }[]> = {
  bow: [
    { asset: 'bow_history_1', caption: '' },
    { asset: 'bow_history_2', caption: '' },
    { asset: 'bow_history_3', caption: '' },
  ],
  adze: [
    { asset: 'adze_history_1', caption: '' },
    { asset: 'adze_history_2', caption: '' },
    { asset: 'adze_history_3', caption: '' },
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
