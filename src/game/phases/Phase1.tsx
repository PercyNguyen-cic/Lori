import { useState, useEffect } from 'react';
import Lori from '@/components/Lori';
import AssetImage from '@/components/AssetImage';
import { TOOLS, SCREEN_WIDTH } from '@/game/toolData';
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
 * Lori flies in and delivers the welcome message. Tap anywhere to move on,
 * or it continues by itself after GREETING_MS.
 */
export function Greeting({ onComplete }: GreetingProps) {
  const [ready, setReady] = useState(false);
  const [canSkip, setCanSkip] = useState(false);

  useEffect(() => {
    const show = setTimeout(() => setReady(true), 300);
    const skip = setTimeout(() => setCanSkip(true), 1500);
    const advance = setTimeout(onComplete, GREETING_MS);
    return () => {
      clearTimeout(show);
      clearTimeout(skip);
      clearTimeout(advance);
    };
  }, [onComplete]);

  return (
    <div
      className="absolute inset-0 flex items-center justify-center anim-fade-in"
      onPointerDown={() => {
        if (!canSkip) return;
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
        />
      )}

      {canSkip && (
        <div
          className="absolute anim-fade-in rounded-full bg-amber-500/90 border-4 border-amber-200 px-10 py-4 shadow-2xl pointer-events-none"
          style={{ left: SCREEN_WIDTH * 2 - 520, bottom: 70 }}
        >
          <span className="text-4xl font-extrabold text-white anim-bounce-soft inline-block">Tap to continue!</span>
        </div>
      )}
    </div>
  );
}

/* ─── Select ─── */

interface SelectProps {
  onSelect: (tool: ToolSpec) => void;
}

export function Select({ onSelect }: SelectProps) {
  // 3 cards evenly spread across 5760px, one centered on each screen
  const cardW = 1100;
  const positions = TOOLS.map(
    (_, i) => SCREEN_WIDTH * i + SCREEN_WIDTH / 2 - cardW / 2,
  );

  return (
    <div className="absolute inset-0 anim-fade-in">
      <AssetImage
        assetKey="bg_attract"
        className="absolute inset-0 w-full h-full object-cover"
        showLabel={false}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/60 to-slate-900/80" />

      {/* Title */}
      <div className="absolute top-16 left-1/2 -translate-x-1/2 text-center z-10">
        <h1 className="text-7xl font-extrabold text-white drop-shadow-lg">
          Pick a Tool to Build!
        </h1>
      </div>

      {/* 3 tool cards - one per screen */}
      {TOOLS.map((tool, i) => (
        <button
          key={tool.id}
          onClick={() => {
            Sound.pop();
            onSelect(tool);
          }}
          className="absolute flex flex-col items-center rounded-[2.5rem] bg-white/10 backdrop-blur-md border-4 border-white/30 p-8 transition-all hover:scale-105 hover:border-amber-400 active:scale-95"
          style={{
            left: positions[i],
            top: 260,
            width: cardW,
            minHeight: 600,
            animation: `bounce-soft 1.6s ease-in-out infinite ${i * 0.2}s`,
          }}
        >
          <div className="w-full h-80 flex items-center justify-center">
            <AssetImage
              assetKey={tool.cardAsset}
              className="max-w-full max-h-full object-contain"
              style={{
                height: '100%',
                // light rim so a dark silhouette shows against the background
                filter: 'drop-shadow(0 0 2px rgba(255,255,255,0.95)) drop-shadow(0 0 14px rgba(72,183,158,0.9))',
              }}
            />
          </div>
          <h2 className="text-4xl font-extrabold text-white mt-6 text-center leading-tight">
            {tool.shortName}
          </h2>
          <p className="text-xl text-amber-200 mt-2 text-center">{tool.originRegion}</p>
        </button>
      ))}

      <Lori
        pose="wave"
        message="Tap a tool card to start building!"
        x={30}
        y={14}
        size={230}
        bubble="right"
      />
    </div>
  );
}
