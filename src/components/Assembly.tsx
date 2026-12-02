import type { ReactNode } from 'react';
import AssetImage from './AssetImage';
import { useAsset, type LoadedAsset } from '@/game/assets';
import type { ResolvedTool } from '@/game/types';
import { STAGE2_ART } from '@/game/toolData';

/**
 * Corners knocked off the stone with each tap at Station 1. Used until a
 * `_shaped` stone image exists; after that the shaped art is shown instead.
 */
export const CHIP_CLIPS = [
  'none',
  'polygon(20% 0, 100% 0, 100% 100%, 0 100%, 0 24%)',
  'polygon(20% 0, 100% 0, 100% 76%, 78% 100%, 0 100%, 0 24%)',
  'polygon(20% 0, 82% 0, 100% 22%, 100% 76%, 78% 100%, 18% 100%, 0 80%, 0 24%)',
];
export const CHIPPED = CHIP_CLIPS[CHIP_CLIPS.length - 1];

/** Default attach point when a handle doesn't define one. */
const DEFAULT_ATTACH = { x: 0.85, y: 0.2 };
/** Box used for the handle while it has no art yet. */
const PLACEHOLDER_HANDLE = 260;

export interface AssemblyLayout {
  ready: boolean;
  /** handle size in stage px */
  w: number;
  h: number;
  /** bit (head) box relative to the handle's top-left */
  bit: { x: number; y: number; w: number; h: number };
  /** attach point relative to the handle's top-left */
  attach: { x: number; y: number };
  handleKeys: string[];
  bitKeys: string[];
  /** clip applied to the stone when only its raw art exists */
  bitClip?: string;
  /** the images actually used (null = placeholder) */
  handleAsset: LoadedAsset | null;
  bitAsset: LoadedAsset | null;
  /** the put-together "stage 2" picture, when it's being used */
  composite: LoadedAsset | null;
}

/**
 * Works out how big the stacked tool is drawn and where the bit sits on the
 * handle. Both pieces use the same scale, so the size difference you painted
 * between the handle and the bit is kept.
 */
export function useAssemblyLayout(
  tool: ResolvedTool,
  maxW: number,
  maxH: number,
  /** true once the stone is on the handle: use the stage 2 picture if there is one */
  combined = false,
): AssemblyLayout {
  const [m1, m2] = tool.materials;
  const stage2 = STAGE2_ART[`${m1.rawAsset}+${m2.rawAsset}`];
  const comp = useAsset([combined && stage2 ? stage2.asset : null]);
  const handleKeys = m1.workshopAsset ? [m1.workshopAsset, m1.rawAsset] : [m1.rawAsset];
  const bitKeys = m2.shapedAsset ? [m2.shapedAsset, m2.rawAsset] : [m2.rawAsset];
  const handle = useAsset(handleKeys);
  const bitAsset = useAsset(bitKeys);
  const attach = m1.attach ?? DEFAULT_ATTACH;

  if (combined && stage2 && comp.asset) {
    // the put-together picture replaces the handle + stone stack
    const c = comp.asset;
    const scale = Math.min(maxW / c.w, maxH / c.h);
    const w = c.w * scale;
    const h = c.h * scale;
    return {
      ready: true,
      w,
      h,
      bit: { x: 0, y: 0, w: 0, h: 0 },
      attach: { x: stage2.joint.x * w, y: stage2.joint.y * h },
      handleKeys,
      bitKeys,
      handleAsset: handle.asset,
      bitAsset: bitAsset.asset,
      composite: c,
    };
  }
  const layout = layoutFor(handle.asset, bitAsset.asset, attach, maxW, maxH, handle.ready && bitAsset.ready && comp.ready, handleKeys, bitKeys);
  if (bitAsset.asset && m2.shapedAsset && bitAsset.asset.key !== m2.shapedAsset) layout.bitClip = CHIPPED;
  return layout;
}

function layoutFor(
  handle: LoadedAsset | null,
  bit: LoadedAsset | null,
  attach: { x: number; y: number },
  maxW: number,
  maxH: number,
  ready: boolean,
  handleKeys: string[],
  bitKeys: string[],
): AssemblyLayout {
  let w = Math.min(PLACEHOLDER_HANDLE, maxW, maxH);
  let h = w;
  let scale = 1;
  if (handle) {
    scale = Math.min(maxW / handle.w, maxH / handle.h);
    w = handle.w * scale;
    h = handle.h * scale;
  }
  const bw = handle && bit ? bit.w * scale : w * 0.38;
  const bh = handle && bit ? bit.h * scale : (bit ? (bit.h / bit.w) * bw : bw);
  const ax = attach.x * w;
  const ay = attach.y * h;
  return {
    composite: null,
    handleAsset: handle,
    bitAsset: bit,
    ready,
    w,
    h,
    bit: { x: ax - bw / 2, y: ay - bh / 2, w: bw, h: bh },
    attach: { x: ax, y: ay },
    handleKeys,
    bitKeys,
  };
}

/** Fraction of the handle size the paint/overlay area extends past each edge. */
export const OVERLAY_PAD = 0.6;

interface AssemblyProps {
  layout: AssemblyLayout;
  showBit: boolean;
  /** drawn over the tool in an area OVERLAY_PAD larger on every side (paint layer) */
  overlay?: ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

/** The handle with the bit stacked on top at its attach point. */
export default function Assembly({ layout, showBit, overlay, className = '', style }: AssemblyProps) {
  const { w, h, bit } = layout;
  return (
    <div className={`relative ${className}`} style={{ width: w, height: h, ...style }}>
      {layout.composite ? (
        <img
          key={layout.composite.key}
          src={layout.composite.path}
          alt=""
          className="absolute inset-0 w-full h-full anim-snap-in"
          draggable={false}
        />
      ) : (
      <>
      <AssetImage
        assetKey={layout.handleKeys[0]}
        fallbackKey={layout.handleKeys.slice(1)}
        className="absolute inset-0 w-full h-full"
        showLabel
      />
      {showBit && (
        <AssetImage
          assetKey={layout.bitKeys[0]}
          fallbackKey={layout.bitKeys.slice(1)}
          className="absolute anim-snap-in"
          style={{ left: bit.x, top: bit.y, width: bit.w, height: bit.h, clipPath: layout.bitClip }}
          showLabel={false}
        />
      )}
      </>
      )}
      {overlay && (
        <div
          className="absolute"
          style={{
            left: `${-OVERLAY_PAD * 100}%`,
            top: `${-OVERLAY_PAD * 100}%`,
            width: `${(1 + OVERLAY_PAD * 2) * 100}%`,
            height: `${(1 + OVERLAY_PAD * 2) * 100}%`,
          }}
        >
          {overlay}
        </div>
      )}
    </div>
  );
}
