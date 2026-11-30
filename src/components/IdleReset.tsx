import { useEffect, useState } from 'react';
import { IDLE_WARN_SECONDS, IDLE_COUNTDOWN_SECONDS, SCREEN_WIDTH } from '@/game/toolData';
import { Sound } from '@/game/sound';

/**
 * Walk-away reset. After IDLE_WARN_SECONDS with no touches, shows a
 * "Still there?" countdown; any touch cancels it, otherwise the game goes
 * back to the title screen for the next visitor.
 */
export default function IdleReset({ onReset }: { onReset: () => void }) {
  const [lastTouch, setLastTouch] = useState(() => Date.now());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const touch = () => setLastTouch(Date.now());
    window.addEventListener('pointerdown', touch, true);
    window.addEventListener('keydown', touch, true);
    const tick = setInterval(() => setNow(Date.now()), 250);
    return () => {
      window.removeEventListener('pointerdown', touch, true);
      window.removeEventListener('keydown', touch, true);
      clearInterval(tick);
    };
  }, []);

  const idle = (now - lastTouch) / 1000;
  const warning = idle >= IDLE_WARN_SECONDS;
  const left = Math.max(0, Math.ceil(IDLE_WARN_SECONDS + IDLE_COUNTDOWN_SECONDS - idle));

  useEffect(() => {
    if (warning) Sound.prompt();
  }, [warning]);

  useEffect(() => {
    if (warning && left === 0) onReset();
  }, [warning, left, onReset]);

  if (!warning) return null;

  return (
    <div className="absolute inset-0 anim-fade-in" style={{ zIndex: 60 }}>
      <div className="absolute inset-0 bg-slate-950/60" />
      {[0, 1, 2].map((s) => (
        <div
          key={s}
          className="absolute flex flex-col items-center justify-center text-center"
          style={{ left: SCREEN_WIDTH * s, top: 0, width: SCREEN_WIDTH, height: '100%' }}
        >
          <p className="text-7xl font-extrabold text-white drop-shadow-2xl">Still there?</p>
          <p className="text-4xl font-bold text-amber-200 mt-6">Tap anywhere to keep playing!</p>
          <div className="mt-10 w-40 h-40 rounded-full border-8 border-amber-400 flex items-center justify-center">
            <span className="text-7xl font-black text-white">{left}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
