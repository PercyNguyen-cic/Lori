import { useAsset } from '@/game/assets';

interface PortalProps {
  /** centre in stage px */
  x: number;
  y: number;
  /** width in stage px; the portal is drawn as a flattened ellipse */
  w?: number;
  open: boolean;
  zIndex?: number;
}

/**
 * Lori's time portal. Uses public/assets/effects/portal.png (spun and
 * squashed into an ellipse) once it exists; until then a temporary swirl.
 * Opens/closes by scaling, so it can stay mounted.
 */
export default function Portal({ x, y, w = 320, open, zIndex = 8 }: PortalProps) {
  const art = useAsset(['portal']);
  const h = w * 0.36;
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
        style={{ inset: '-30%', background: 'radial-gradient(closest-side, rgba(167,139,250,0.7), rgba(56,189,248,0.25), transparent)' }}
      />
      {/* squash a spinning disc into an ellipse */}
      <div className="absolute inset-0" style={{ transform: `scaleY(0.36)`, transformOrigin: 'center' }}>
        <div className="absolute anim-portal-spin" style={{ left: 0, top: (h - w) / 2, width: w, height: w }}>
          {art.asset ? (
            <img src={art.asset.path} alt="" className="w-full h-full object-contain" draggable={false} />
          ) : (
            <div
              className="w-full h-full rounded-full"
              style={{
                background:
                  'radial-gradient(circle, #0b1026 0 18%, transparent 19%), conic-gradient(from 0deg, #7c3aed, #38bdf8, #a78bfa, #22d3ee, #6366f1, #f0abfc, #7c3aed)',
                boxShadow: '0 0 40px 10px rgba(167,139,250,0.8), inset 0 0 50px 20px rgba(11,16,38,0.9)',
                border: '6px solid rgba(255,255,255,0.7)',
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
}
