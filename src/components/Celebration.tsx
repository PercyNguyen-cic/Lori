import { useEffect, useMemo, useRef } from 'react';
import { STAGE_HEIGHT, SCREEN_WIDTH } from '@/game/toolData';

/**
 * The museum reveal party: confetti cannons fire up from the bottom corners of
 * all three screens (timed to the "DAAA!" of Sound.celebrate), the pieces arc
 * up, slow down and flutter back down, then a second, smaller volley pops out
 * of the pedestal on the right screen.
 */

const COLORS = ['#48b79e', '#a7f3d0', '#fde047', '#f59e0b', '#ef4444', '#ec4899', '#3b82f6', '#ffffff', '#8b5cf6'];
type Shape = 'rect' | 'circle' | 'streamer' | 'star';
const SHAPES: Shape[] = ['rect', 'rect', 'circle', 'streamer', 'star'];

/** when the first volley fires (ms after mount) — matches the fanfare's big chord */
const VOLLEY_1_MS = 1450;
const VOLLEY_2_MS = 2700;
const PER_CANNON = 34;
const GRAVITY = 2300;
/** px/s the pieces drift down at once they've slowed (like paper) */
const TERMINAL = 260;
const DRAG = 1.7;

interface Piece {
  shape: Shape;
  color: string;
  w: number;
  h: number;
  delay: number;
  keyframes: Keyframe[];
  duration: number;
}

function rand(a: number, b: number) {
  return a + Math.random() * (b - a);
}

/** Simulate one piece and turn its path into keyframes. */
function launch(x0: number, y0: number, angleDeg: number, spread: number, speed: [number, number], delay: number): Piece {
  const shape = SHAPES[Math.floor(Math.random() * SHAPES.length)];
  const size = rand(16, 30);
  const w = shape === 'streamer' ? size * 0.35 : size;
  const h = shape === 'streamer' ? size * 2.6 : shape === 'rect' ? size * 0.6 : size;
  const a = ((angleDeg + rand(-spread, spread)) * Math.PI) / 180;
  const v = rand(speed[0], speed[1]);
  let vx = Math.cos(a) * v;
  let vy = -Math.sin(a) * v;
  let x = x0;
  let y = y0;
  const spin = rand(-900, 900);
  const flip = rand(500, 1100);
  const sway = rand(30, 70);
  const swaySpeed = rand(3, 6);
  const total = rand(3.4, 4.6);
  const dt = 1 / 60;
  const frames: Keyframe[] = [];
  const steps = Math.round(total / dt);
  const every = Math.round(steps / 24);
  for (let i = 0; i <= steps; i++) {
    const t = i * dt;
    if (i % every === 0 || i === steps) {
      // once falling slowly, pieces sway side to side like paper
      const falling = vy > TERMINAL * 0.6;
      const sx = falling ? Math.sin(t * swaySpeed) * sway : 0;
      frames.push({
        offset: i / steps,
        transform: `translate(${x + sx}px, ${y}px) rotate(${spin * t}deg) rotateX(${flip * t}deg)`,
        opacity: t > total - 0.6 ? Math.max(0, (total - t) / 0.6) : 1,
      });
    }
    vx *= Math.exp(-DRAG * dt);
    vy += GRAVITY * dt;
    if (vy < 0) vy *= Math.exp(-DRAG * 0.6 * dt);
    else vy = Math.min(vy, TERMINAL + (vy - TERMINAL) * Math.exp(-6 * dt));
    x += vx * dt;
    y += vy * dt;
  }
  return { shape, color: COLORS[Math.floor(Math.random() * COLORS.length)], w, h, delay, keyframes: frames, duration: total * 1000 };
}

export default function Celebration({ pedestal }: { pedestal: { x: number; y: number } }) {
  const pieces = useMemo(() => {
    const out: Piece[] = [];
    for (let sc = 0; sc < 3; sc++) {
      const left = sc * SCREEN_WIDTH + 60;
      const right = (sc + 1) * SCREEN_WIDTH - 60;
      for (let i = 0; i < PER_CANNON; i++) {
        out.push(launch(left, STAGE_HEIGHT + 20, 68, 10, [1700, 2500], VOLLEY_1_MS + rand(0, 120)));
        out.push(launch(right, STAGE_HEIGHT + 20, 112, 10, [1700, 2500], VOLLEY_1_MS + rand(0, 120)));
      }
    }
    // second pop, out of the top of the pedestal
    for (let i = 0; i < 46; i++) out.push(launch(pedestal.x, pedestal.y, 90, 38, [1100, 1800], VOLLEY_2_MS + rand(0, 150)));
    return out;
  }, [pedestal.x, pedestal.y]);

  const refs = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    const anims = pieces.map((p, i) =>
      refs.current[i]?.animate(p.keyframes, { duration: p.duration, delay: p.delay, fill: 'both', easing: 'linear' }),
    );
    return () => anims.forEach((a) => a?.cancel());
  }, [pieces]);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 30, perspective: 800 }}>
      {pieces.map((p, i) => (
        <div
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="absolute"
          style={{
            left: -p.w / 2,
            top: -p.h / 2,
            width: p.w,
            height: p.h,
            background: p.color,
            opacity: 0,
            borderRadius: p.shape === 'circle' ? '50%' : p.shape === 'streamer' ? 4 : 2,
            clipPath:
              p.shape === 'star' ? 'polygon(50% 0, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%)' : undefined,
            willChange: 'transform',
          }}
        />
      ))}
    </div>
  );
}

/** Slowly turning rays of light behind the finished tool. */
export function Sunburst({ x, y, size = 1500 }: { x: number; y: number; size?: number }) {
  return (
    <div
      className="absolute pointer-events-none anim-fade-in"
      style={{
        left: x - size / 2,
        top: y - size / 2,
        width: size,
        height: size,
        zIndex: 4,
        WebkitMaskImage: 'radial-gradient(circle, black 0%, black 25%, transparent 68%)',
        maskImage: 'radial-gradient(circle, black 0%, black 25%, transparent 68%)',
      }}
    >
      <div
        className="w-full h-full anim-ring-spin"
        style={{
          animationDuration: '40s',
          background:
            'repeating-conic-gradient(from 0deg, rgba(253,230,138,0.38) 0deg 9deg, rgba(253,230,138,0) 9deg 22.5deg)',
        }}
      />
    </div>
  );
}
