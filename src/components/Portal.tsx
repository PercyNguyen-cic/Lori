import { useAsset } from '@/game/assets';

interface PortalProps {
  /** centre in stage px */
  x: number;
  y: number;
  /** width in stage px */
  w?: number;
  open: boolean;
  zIndex?: number;
}

/** how squashed the portal is (height / width) when the art hasn't loaded */
const FALLBACK_RATIO = 0.31;

/**
 * Lori's time portal (public/assets/effects/portal.png, hand drawn, seen from
 * slightly above). The painting is un-squashed, spun flat and squashed again,
 * so it swirls like a whirlpool lying on the ground; a fainter copy spins the
 * other way on top for depth. Opens/closes by scaling, so it can stay mounted.
 */
export default function Portal({ x, y, w = 320, open, zIndex = 8 }: PortalProps) {
  const art = useAsset(['portal']);
  const ratio = art.asset ? art.asset.h / art.asset.w : FALLBACK_RATIO;
  const h = w * ratio;
  const flat = { ['--flat' as string]: ratio, ['--unflat' as string]: 1 / ratio } as React.CSSProperties;
  return (
    <div
      className="absolute pointer-events-none"
      style={{
        left: x - w / 2,
        top: y - h / 2,
        width: w,
        height: h,
        zIndex,
        transform: `scale(${open ? 1 : 0})`,
        opacity: open ? 1 : 0,
        transition: open
          ? 'transform 0.45s cubic-bezier(0.34, 1.56, 0.64, 1), opacity 0.2s'
          : 'transform 0.35s ease-in, opacity 0.35s ease-in',
      }}
    >
      {/* glow */}
      <div
        className="absolute rounded-[50%]"
        style={{ inset: '-35%', background: 'radial-gradient(closest-side, rgba(72,183,158,0.7), rgba(25,94,121,0.3), transparent)' }}
      />
      {art.asset ? (
        <>
          <img src={art.asset.path} alt="" draggable={false} className="absolute inset-0 w-full h-full anim-portal-flat-spin" style={flat} />
          <img
            src={art.asset.path}
            alt=""
            draggable={false}
            className="absolute inset-0 w-full h-full anim-portal-flat-spin-rev"
            style={{ ...flat, opacity: 0.45, mixBlendMode: 'screen' }}
          />
        </>
      ) : (
        <div className="absolute inset-0" style={{ transform: `scaleY(${ratio})`, transformOrigin: 'center' }}>
          <div className="absolute anim-portal-spin" style={{ left: 0, top: (h / ratio - w) / 2, width: w, height: w }}>
            <div
              className="w-full h-full rounded-full"
              style={{
                background:
                  'radial-gradient(circle, #0d1f33 0 18%, transparent 19%), conic-gradient(from 0deg, #195e79, #48b79e, #224d5d, #8fdcc8, #17324f, #48b79e, #195e79)',
                boxShadow: '0 0 40px 10px rgba(72,183,158,0.8), inset 0 0 50px 20px rgba(13,31,51,0.9)',
              }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
