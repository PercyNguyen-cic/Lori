/** boot = first load (clock screen), loading = title screen, warp = clock transition after Play */
export type Phase = 'boot' | 'loading' | 'warp' | 'greeting' | 'select' | 'forage' | 'assemble' | 'reveal';

export type MaterialCategory = 'wood' | 'stone' | 'bone' | 'cordage';

export interface MaterialVariant {
  id: string;
  label: string;
  rawAsset: string;
  shapedAsset?: string;
  finalAsset: string;
  forageX?: number;
  forageY?: number;
  /**
   * Where the item sits in the forage scene, in stage pixels (top-left + size).
   * When set, the sprite is drawn at exactly this spot so it lines up with the
   * background painting. Without it the item shows as a placeholder card
   * centred on forageX/forageY.
   */
  forageBox?: { x: number; y: number; w: number; h: number };
  /** Picture drawn in the forest if it differs from rawAsset (e.g. lying at an angle). */
  forageAsset?: string;
  /** Handles only: picture used on the conveyor if different from rawAsset (e.g. stood upright). */
  workshopAsset?: string;
  /**
   * Handles only: where the head/bit attaches, as a fraction of the handle
   * sprite (0,0 = top-left, 1,1 = bottom-right).
   */
  attach?: { x: number; y: number };
  /** Lashings only: overrides the paint colour sampled from the sprite. */
  paintColor?: string;
  /** What Lori tells the child about this material when they pick it. */
  loriSays?: string;
  /**
   * Stones only: the in-between chipped pictures, one per tap before the
   * final `shapedAsset` (e.g. [chip1, chip2]).
   */
  chipStages?: string[];
  /** Stones only: where each tap knocks a flake off (0-1 of the stone picture), one per tap. */
  chipFrom?: { x: number; y: number }[];
}

export interface MaterialSpec {
  id: string;
  label: string;
  category: MaterialCategory;
  variants: [MaterialVariant, MaterialVariant];
  /** x position in stage coords (0-5760) where the forage target appears */
  forageX: number;
  /** y position in stage coords (0-1080) where the forage target appears */
  forageY: number;
  /** station 1 = raw/shaping, station 2 = head/tip attachment, station 3 = binding */
  station: 1 | 2 | 3;
  /** short name used in "Pick ONE ___" prompts, e.g. "handle" */
  noun: string;
}

export interface ToolSpec {
  id: string;
  name: string;
  shortName: string;
  originRegion: string;
  cardAsset: string;
  finalAsset: string;
  silhouetteAsset: string;
  materials: [MaterialSpec, MaterialSpec, MaterialSpec];
  originFact: string;
  summary: string;
}

/** A tool with specific variants chosen for each material. */
export interface ResolvedMaterial {
  id: string;
  label: string;
  variantLabel: string;
  category: MaterialCategory;
  rawAsset: string;
  shapedAsset?: string;
  finalAsset: string;
  forageX: number;
  forageY: number;
  station: 1 | 2 | 3;
  attach?: { x: number; y: number };
  workshopAsset?: string;
  paintColor?: string;
  loriSays?: string;
  chipStages?: string[];
  chipFrom?: { x: number; y: number }[];
}

export interface ResolvedTool {
  id: string;
  name: string;
  shortName: string;
  originRegion: string;
  cardAsset: string;
  finalAsset: string;
  silhouetteAsset: string;
  materials: [ResolvedMaterial, ResolvedMaterial, ResolvedMaterial];
  originFact: string;
  summary: string;
}

export type PhaseStep = 'shape' | 'attach' | 'bind' | 'done';
