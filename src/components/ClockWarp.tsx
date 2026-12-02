import { useEffect, useRef, useState } from 'react';
import { SCREEN_WIDTH, STAGE_WIDTH, STAGE_HEIGHT } from '@/game/toolData';
import { Sound } from '@/game/sound';

interface ClockWarpProps {
  /** text under the big clock */
  label: string;
  /** play speeding-up ticks (only after the first tap — browsers block sound before) */
  ticking?: boolean;
}

const INK = '#3b2a1e';

/**
 * Time-travel loading screen: a big clock with its hands whirling and the
 * face flashing, inside a spinning time tunnel, with smaller clocks on the
 * side screens. Used while the game loads and as the jump after Play.
 */
export default function ClockWarp({ label, ticking = false }: ClockWarpProps) {
  const [dots, setDots] = useState(0);
  const start = useRef(performance.now());

  useEffect(() => {
    const t = setInterval(() => setDots((d) => (d + 1) % 4), 300);
    return () => clearInterval(t);
  }, []);

  // Ticks that speed up and rise in pitch
  useEffect(() => {
    if (!ticking) return;
    let alive = true;
    let timer = 0;
    const loop = () => {
      if (!alive) return;
      const t = Math.min(1, (performance.now() - start.current) / 2000);
      Sound.tick(t);
      timer = window.setTimeout(loop, 140 - t * 100);
    };
    loop();
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [ticking]);

  return (
    <div className="absolute inset-0 overflow-hidden" style={{ background: '#140f2e' }}>
      {/* time tunnel, one per screen */}
      {[0, 1, 2].map((sc) => (
        <div
          key={sc}
          className="absolute overflow-hidden"
          style={{ left: SCREEN_WIDTH * sc, top: 0, width: SCREEN_WIDTH, height: STAGE_HEIGHT }}
        >
          <div
            className="absolute anim-warp-tunnel"
            style={{
              left: SCREEN_WIDTH / 2 - 1300,
              top: STAGE_HEIGHT / 2 - 1300,
              width: 2600,
              height: 2600,
              background:
                'repeating-conic-gradient(from 0deg, rgba(124,58,237,0.55) 0deg 9deg, rgba(56,189,248,0.25) 9deg 18deg, rgba(20,15,46,0) 18deg 30deg)',
              animationDirection: sc === 1 ? 'normal' : 'reverse',
            }}
          />
        </div>
      ))}
      <div
        className="absolute inset-0"
        style={{ background: 'radial-gradient(ellipse at center, rgba(20,15,46,0) 20%, rgba(20,15,46,0.85) 75%)' }}
      />

      {/* streaks flying past */}
      {Array.from({ length: 36 }, (_, i) => (
        <div
          key={i}
          className="absolute anim-warp-streak rounded-full"
          style={{
            left: (i * 997) % STAGE_WIDTH,
            top: (i * 613) % STAGE_HEIGHT,
            width: 220 + ((i * 37) % 260),
            height: 6,
            background: 'linear-gradient(90deg, transparent, rgba(254,240,138,0.9), transparent)',
            animationDelay: `${(i % 9) * 0.11}s`,
            animationDuration: `${0.5 + (i % 5) * 0.12}s`,
          }}
        />
      ))}

      {/* small clocks on the side screens */}
      <Clock cx={SCREEN_WIDTH / 2} cy={STAGE_HEIGHT / 2 - 40} size={360} speed={0.7} reverse />
      <Clock cx={SCREEN_WIDTH * 2.5} cy={STAGE_HEIGHT / 2 - 40} size={360} speed={0.7} reverse />

      {/* the big clock */}
      <Clock cx={SCREEN_WIDTH * 1.5} cy={STAGE_HEIGHT / 2 - 60} size={620} speed={1} />

      <p
        className="absolute text-center font-extrabold text-white"
        style={{
          left: SCREEN_WIDTH,
          width: SCREEN_WIDTH,
          top: STAGE_HEIGHT - 190,
          fontSize: '4rem',
          textShadow: `0 6px 0 ${INK}, 0 0 30px rgba(167,139,250,0.9)`,
        }}
      >
        {label}
        <span style={{ display: 'inline-block', width: '1.5em', textAlign: 'left' }}>{'.'.repeat(dots)}</span>
      </p>
    </div>
  );
}

function Clock({ cx, cy, size, speed, reverse = false }: { cx: number; cy: number; size: number; speed: number; reverse?: boolean }) {
  const r = size / 2;
  return (
    <div className="absolute anim-clock-flash" style={{ left: cx - r, top: cy - r, width: size, height: size }}>
      {/* glow ring */}
      <div
        className="absolute rounded-full anim-clock-glow"
        style={{ inset: -40, background: 'radial-gradient(circle, rgba(254,240,138,0.55), rgba(167,139,250,0.25) 55%, transparent 70%)' }}
      />
      <svg viewBox="-100 -100 200 200" className="absolute inset-0 w-full h-full anim-clock-wobble">
        <circle r="94" fill="#fff7e0" stroke={INK} strokeWidth="8" />
        <circle r="84" fill="none" stroke="#f59e0b" strokeWidth="3" strokeDasharray="2 6" />
        {Array.from({ length: 12 }, (_, i) => {
          const a = (i / 12) * Math.PI * 2;
          const big = i % 3 === 0;
          return (
            <line
              key={i}
              x1={Math.sin(a) * (big ? 66 : 72)}
              y1={-Math.cos(a) * (big ? 66 : 72)}
              x2={Math.sin(a) * 82}
              y2={-Math.cos(a) * 82}
              stroke={INK}
              strokeWidth={big ? 7 : 4}
              strokeLinecap="round"
            />
          );
        })}
        {[
          { t: 'XII', a: 0 },
          { t: 'III', a: 90 },
          { t: 'VI', a: 180 },
          { t: 'IX', a: 270 },
        ].map(({ t, a }) => (
          <text
            key={t}
            x={Math.sin((a * Math.PI) / 180) * 50}
            y={-Math.cos((a * Math.PI) / 180) * 50 + 7}
            textAnchor="middle"
            fontSize="20"
            fontWeight="800"
            fill={INK}
            fontFamily="'Baloo 2', system-ui"
          >
            {t}
          </text>
        ))}
        {/* hour hand */}
        <g>
          <line x1="0" y1="10" x2="0" y2="-42" stroke={INK} strokeWidth="10" strokeLinecap="round" />
          <animateTransform attributeName="transform" type="rotate" from={reverse ? '360' : '0'} to={reverse ? '0' : '360'} dur={`${1.6 / speed}s`} repeatCount="indefinite" />
        </g>
        {/* minute hand — whirling */}
        <g>
          <line x1="0" y1="14" x2="0" y2="-70" stroke="#16a34a" strokeWidth="6" strokeLinecap="round" />
          <animateTransform attributeName="transform" type="rotate" from={reverse ? '360' : '0'} to={reverse ? '0' : '360'} dur={`${0.22 / speed}s`} repeatCount="indefinite" />
        </g>
        <circle r="9" fill="#f59e0b" stroke={INK} strokeWidth="4" />
      </svg>
    </div>
  );
}
