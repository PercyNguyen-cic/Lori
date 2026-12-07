import { useAsset } from '@/game/assets';

/**
 * The hand-drawn portal border around the forest (material selection).
 * The art was painted on a 6200×1550 canvas centred over the 5760×1080 stage,
 * so it hangs off every edge a little. Each arc is cut into thin strips that
 * sway side to side a beat apart, which makes the strokes ripple like water,
 * and the whole ring slowly rocks around the middle so it swirls.
 */
const CANVAS_OFFSET = { x: -220, y: -235 };
const ARCS = [
  { key: 'forage_portal_left', x: 3, y: 67 },
  { key: 'forage_portal_right', x: 4792, y: 15 },
];
const STRIPS = 22;
/** px each strip sways */
const WAVE_AMP = 9;
const WAVE_SECS = 3.4;

export default function ForagePortalFrame({ zIndex = 5 }: { zIndex?: number }) {
  return (
    <div className="absolute inset-0 pointer-events-none anim-forage-swirl" style={{ zIndex }}>
      {ARCS.map((a, i) => (
        <Arc key={a.key} assetKey={a.key} x={CANVAS_OFFSET.x + a.x} y={CANVAS_OFFSET.y + a.y} phase={i * 0.5} />
      ))}
    </div>
  );
}

function Arc({ assetKey, x, y, phase }: { assetKey: string; x: number; y: number; phase: number }) {
  const { asset } = useAsset([assetKey]);
  if (!asset) return null;
  const stripH = Math.ceil(asset.h / STRIPS);
  return (
    <div className="absolute anim-forage-breathe" style={{ left: x, top: y, width: asset.w, height: asset.h, animationDelay: `${-phase * 4}s` }}>
      {Array.from({ length: STRIPS }, (_, i) => (
        <div
          key={i}
          className="absolute left-0 anim-forage-ripple"
          style={
            {
              top: i * stripH,
              width: asset.w,
              // 1px overlap hides hairline seams between strips
              height: stripH + 1,
              backgroundImage: `url(${asset.path})`,
              backgroundSize: `${asset.w}px ${asset.h}px`,
              backgroundPosition: `0 ${-i * stripH}px`,
              '--amp': `${WAVE_AMP}px`,
              animationDuration: `${WAVE_SECS}s`,
              animationDelay: `${-((i / STRIPS + phase) * WAVE_SECS)}s`,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}
