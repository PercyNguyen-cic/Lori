import { useState, useEffect, useCallback } from 'react';
import Lori from '@/components/Lori';
import Portal from '@/components/Portal';
import AssetImage from '@/components/AssetImage';
import Float from '@/components/Float';
import { useAsset } from '@/game/assets';
import { TOOLS, HIDDEN_TOOLS, SCREEN_WIDTH } from '@/game/toolData';
import { Sound } from '@/game/sound';
import type { ToolSpec } from '@/game/types';

const GREETING =
  'Bzzzt! Hi there, time-traveler! I am Lori, your beetle buddy! Let us zoom back in time to discover how Indigenous peoples made amazing tools using just the earth around them!';

/* ─── Greeting ─── */

interface GreetingProps {
  onComplete: () => void;
}

/** How long the greeting stays up if nobody taps (ms). */
const GREETING_MS = 30000;

/**
 * Lori flies in and delivers the welcome message. Tapping anywhere turns
 * her pages; once she's said everything, "Tap to continue!" appears and the
 * next tap moves on. It also moves on by itself after GREETING_MS.
 */
export function Greeting({ onComplete }: GreetingProps) {
  const [ready, setReady] = useState(false);
  const [canSkip, setCanSkip] = useState(false);
  const [nextSignal, setNextSignal] = useState(0);

  useEffect(() => {
    const show = setTimeout(() => setReady(true), 300);
    const advance = setTimeout(onComplete, GREETING_MS);
    return () => {
      clearTimeout(show);
      clearTimeout(advance);
    };
  }, [onComplete]);

  // "Tap to continue!" only once Lori has finished talking
  const handleLastPage = useCallback(() => {
    setTimeout(() => setCanSkip(true), 700);
  }, []);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center anim-fade-in"
      onPointerDown={() => {
        if (!canSkip) {
          setNextSignal((n) => n + 1);
          return;
        }
        Sound.pop();
        onComplete();
      }}
    >
      <AssetImage
        assetKey="bg_attract"
        className="absolute inset-0 w-full h-full object-cover"
        showLabel={false}
      />
      <div className="absolute inset-0 bg-black/30" />

      {ready && (
        <Lori
          pose="talk"
          message={GREETING}
          x={SCREEN_WIDTH + SCREEN_WIDTH / 2 - 350}
          y={180}
          chimeOnChange={false}
          bigFly
          onLastPage={handleLastPage}
          nextSignal={nextSignal}
        />
      )}

      {canSkip && (
        <div className="absolute anim-bubble-bounce pointer-events-none" style={{ left: SCREEN_WIDTH * 2 - 700, bottom: 80 }}>
          <div className="anim-ad-pulse rounded-full bg-gradient-to-r from-amber-400 to-orange-500 border-[6px] border-amber-100 px-16 py-7 shadow-2xl">
            <span className="text-6xl font-extrabold text-white">Tap to continue! ▶</span>
          </div>
        </div>
      )}
    </div>
  );
}

/* ─── Select ─── */

interface SelectProps {
  onSelect: (tool: ToolSpec) => void;
}

const INK = '#3b2a1e';

/**
 * Pick a tool: one tool per screen, its silhouette floating inside a slowly
 * turning time-portal glow, with its name underneath. Tap anywhere on a
 * tool's screen to choose it.
 */
export function Select({ onSelect }: SelectProps) {
  const [chosen, setChosen] = useState<string | null>(null);
  // ignore taps for a moment so a double-tap from the last screen doesn't pick a tool
  const [armed, setArmed] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setArmed(true), 600);
    return () => clearTimeout(t);
  }, []);

  function choose(tool: ToolSpec) {
    if (chosen || !armed) return;
    Sound.chime();
    setChosen(tool.id);
    setTimeout(() => onSelect(tool), 650);
  }

  return (
    <div className="absolute inset-0 anim-fade-in">
      <AssetImage assetKey="bg_attract" className="absolute inset-0 w-full h-full object-cover" showLabel={false} />
      <div className="absolute inset-0" style={{ background: 'linear-gradient(180deg, rgba(23,50,79,0.35), rgba(23,50,79,0.65))' }} />

      <h1
        className="absolute text-center font-extrabold text-white"
        style={{
          left: SCREEN_WIDTH,
          width: SCREEN_WIDTH,
          top: 36,
          fontSize: '5rem',
          textShadow: `0 6px 0 ${INK}, 0 0 30px rgba(72,183,158,0.8)`,
          zIndex: 5,
        }}
      >
        Pick a Tool to Build!
      </h1>

      {/* each tool keeps its own screen; hidden ones just leave theirs empty */}
      {TOOLS.map((tool, i) => !HIDDEN_TOOLS.includes(tool.id) && (
        <ToolChoice
          key={tool.id}
          tool={tool}
          cx={SCREEN_WIDTH * i + SCREEN_WIDTH / 2}
          index={i}
          state={chosen === null ? 'idle' : chosen === tool.id ? 'chosen' : 'other'}
          onChoose={() => choose(tool)}
        />
      ))}

      <Lori pose="wave" message="Tap a tool to start building!" x={30} y={40} size={230} bubble="right" />
    </div>
  );
}

function ToolChoice({
  tool,
  cx,
  index,
  state,
  onChoose,
}: {
  tool: ToolSpec;
  cx: number;
  index: number;
  state: 'idle' | 'chosen' | 'other';
  onChoose: () => void;
}) {
  const art = useAsset([tool.cardAsset]);
  const CY = 480; // centre of the portal glow
  return (
    <button
      onPointerDown={onChoose}
      aria-label={tool.shortName}
      className="absolute"
      style={{
        left: cx - 720,
        top: 160,
        width: 1440,
        height: 900,
        transition: 'opacity 0.5s, transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1)',
        opacity: state === 'other' ? 0.25 : 1,
        transform: state === 'chosen' ? 'scale(1.08)' : 'scale(1)',
        zIndex: 2,
      }}
    >
      {/* portal glow + slowly turning rings */}
      <div
        className="absolute rounded-full pointer-events-none"
        style={{
          left: 720 - 400,
          top: CY - 160 - 400,
          width: 800,
          height: 800,
          background: 'radial-gradient(circle, rgba(72,183,158,0.55) 0%, rgba(25,94,121,0.35) 45%, rgba(23,50,79,0) 70%)',
        }}
      />
      <svg
        className="absolute pointer-events-none"
        style={{ left: 720 - 330, top: CY - 160 - 330, width: 660, height: 660 }}
        viewBox="0 0 660 660"
      >
        <g className="anim-ring-spin" style={{ transformOrigin: '330px 330px', animationDuration: `${26 + index * 4}s` }}>
          <circle cx="330" cy="330" r="300" fill="none" stroke="#48b79e" strokeOpacity="0.55" strokeWidth="6" strokeDasharray="4 22" strokeLinecap="round" />
        </g>
        <g className="anim-ring-spin" style={{ transformOrigin: '330px 330px', animationDuration: `${40 + index * 5}s`, animationDirection: 'reverse' }}>
          <circle cx="330" cy="330" r="250" fill="none" stroke="#a7f3d0" strokeOpacity="0.3" strokeWidth="3" strokeDasharray="60 30" />
        </g>
      </svg>

      {/* the tool floats over a swirling portal */}
      <Portal x={720} y={660} w={560} open zIndex={0} />

      {/* the tool */}
      <Float
        className="absolute pointer-events-none"
        style={{ left: 720 - 300, top: CY - 160 - 280, width: 600, height: 560 }}
        y={[-18, 14]}
        rot={2}
        ySecs={2.8 + index * 0.3}
        rotSecs={4.6 + index * 0.4}
        offset={index * 0.37}
      >
        {art.asset ? (
          <img
            src={art.asset.path}
            alt={tool.shortName}
            className="w-full h-full object-contain"
            draggable={false}
            style={{ filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.95)) drop-shadow(0 0 18px rgba(72,183,158,0.95))' }}
          />
        ) : art.ready ? (
          // no art yet: a mystery mark
          <div className="w-full h-full flex items-center justify-center">
            <span
              className="font-black text-white/90"
              style={{ fontSize: '22rem', lineHeight: 1, textShadow: `0 0 30px rgba(72,183,158,0.9), 0 10px 0 ${INK}` }}
            >
              ?
            </span>
          </div>
        ) : null}
      </Float>

      {/* name */}
      <div className="absolute left-0 right-0 text-center pointer-events-none" style={{ top: 700 }}>
        <p className="font-extrabold text-white leading-none" style={{ fontSize: '5.5rem', textShadow: `0 6px 0 ${INK}` }}>
          {tool.shortName}
        </p>
        <p className="text-3xl font-bold mt-3" style={{ color: '#a7f3d0', textShadow: `0 3px 0 ${INK}` }}>
          {tool.originRegion}
        </p>
      </div>
    </button>
  );
}
