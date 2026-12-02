import { useEffect, useMemo, useRef } from 'react';

interface StoneFlakesProps {
  /** where the flakes break off, in stage px */
  x: number;
  y: number;
  /** direction they fly (radians, 0 = right, -π/2 = up) */
  angle: number;
  /** stone colour the flakes are tinted from */
  color: string;
  count?: number;
}

function shade(color: string, amt: number): string {
  const m = color.match(/\d+/g);
  if (!m) return color;
  const [r, g, b] = m.map(Number).map((v) => Math.max(0, Math.min(255, Math.round(v + amt))));
  return `rgb(${r}, ${g}, ${b})`;
}

/** a jagged 4–6 sided shard shape */
function rgba(color: string, alpha: number): string {
  const m = color.match(/\d+/g);
  if (!m) return color;
  const [r, g, b] = m.map(Number);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function shardPolygon(): string {
  const n = 4 + Math.floor(Math.random() * 3);
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + Math.random() * 0.6;
    const r = 35 + Math.random() * 15;
    pts.push(`${(50 + Math.cos(a) * r).toFixed(0)}% ${(50 + Math.sin(a) * r).toFixed(0)}%`);
  }
  return `polygon(${pts.join(', ')})`;
}

/**
 * Stone chips bursting off when the child taps the stone: jagged shards in
 * the stone's colours fly out, spin, arc and fall, plus a little puff of dust.
 */
export default function StoneFlakes({ x, y, angle, color, count = 20 }: StoneFlakesProps) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);
  const dustRef = useRef<HTMLDivElement>(null);

  const flakes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const spread = (Math.random() - 0.5) * 1.6;
        const speed = 260 + Math.random() * 380;
        const size = 14 + Math.random() * 26;
        const tones = [shade(color, 40), shade(color, 10), shade(color, -25), shade(color, -60)];
        return {
          a: angle + spread,
          speed,
          size,
          h: size * (0.55 + Math.random() * 0.5),
          spin: (Math.random() - 0.5) * 900,
          color: i % 5 === 0 ? '#2b211a' : tones[i % tones.length],
          clip: shardPolygon(),
          ms: 650 + Math.random() * 450,
        };
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useEffect(() => {
    const G = 1500; // gravity, px/s²
    flakes.forEach((f, i) => {
      const el = refs.current[i];
      if (!el) return;
      const vx = Math.cos(f.a) * f.speed;
      const vy = Math.sin(f.a) * f.speed - 180; // a little upward kick
      const T = f.ms / 1000;
      const frames: Keyframe[] = [];
      for (let k = 0; k <= 8; k++) {
        const t = (k / 8) * T;
        frames.push({
          transform: `translate(${(vx * t).toFixed(1)}px, ${(vy * t + 0.5 * G * t * t).toFixed(1)}px) rotate(${(f.spin * t).toFixed(0)}deg)`,
          opacity: k < 6 ? 1 : 1 - (k - 5) / 3,
        });
      }
      el.animate(frames, { duration: f.ms, easing: 'linear', fill: 'forwards' });
    });
    dustRef.current?.animate(
      [
        { transform: 'translate(-50%, -50%) scale(0.3)', opacity: 0.7 },
        { transform: 'translate(-50%, -50%) scale(1.6)', opacity: 0 },
      ],
      { duration: 600, easing: 'ease-out', fill: 'forwards' },
    );
  }, [flakes]);

  return (
    <div className="absolute pointer-events-none" style={{ left: x, top: y, zIndex: 34 }}>
      <div
        ref={dustRef}
        className="absolute rounded-full"
        style={{
          left: 0,
          top: 0,
          width: 120,
          height: 120,
          background: `radial-gradient(circle, ${rgba(shade(color, 60), 0.8)}, transparent 70%)`,
        }}
      />
      {flakes.map((f, i) => (
        <div
          key={i}
          ref={(el) => (refs.current[i] = el)}
          className="absolute"
          style={{
            left: -f.size / 2,
            top: -f.h / 2,
            width: f.size,
            height: f.h,
            background: f.color,
            clipPath: f.clip,
            boxShadow: 'inset -2px -2px 0 rgba(0,0,0,0.25)',
          }}
        />
      ))}
    </div>
  );
}
