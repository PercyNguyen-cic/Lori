import { useEffect, useRef, useState } from 'react';
import AssetImage from './AssetImage';
import { Sound } from '@/game/sound';

interface LoriProps {
  pose: 'drop' | 'wave' | 'talk' | 'celebrate';
  message?: string;
  /** stage coordinates of Lori's box (top-left) */
  x?: number;
  y?: number;
  /** sprite size in stage px (default 540 ≈ half the screen height) */
  size?: number;
  /** where the speech bubble sits relative to Lori */
  bubble?: 'above' | 'right' | 'left';
  /** trigger a prompt chime when message changes */
  chimeOnChange?: boolean;
  /** use the bigger flying animation */
  bigFly?: boolean;
}

/** How long Lori takes to fly between spots (ms). */
export const LORI_FLIGHT_MS = 1300;

/**
 * Lori, the time-traveling beetle mascot. She hovers in a gentle figure-8
 * and, when her x/y change, flies across to the new spot (leaning into the
 * direction of travel) so she can follow the action between screens.
 */
export default function Lori({
  pose,
  message,
  x = 80,
  y = 400,
  size = 540,
  bubble = 'above',
  chimeOnChange = true,
  bigFly = false,
}: LoriProps) {
  const [shownMessage, setShownMessage] = useState(message);
  const [lean, setLean] = useState(0);
  const prevX = useRef(x);

  useEffect(() => {
    if (message !== shownMessage) {
      setShownMessage(message);
      if (chimeOnChange && message) Sound.prompt();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [message]);

  // Lean into the flight, then straighten up on arrival.
  useEffect(() => {
    const dx = x - prevX.current;
    prevX.current = x;
    if (Math.abs(dx) < 40) return;
    setLean(dx > 0 ? 10 : -10);
    if (Math.abs(dx) > 600) Sound.whoosh();
    const t = setTimeout(() => setLean(0), LORI_FLIGHT_MS * 0.8);
    return () => clearTimeout(t);
  }, [x]);

  const assetKey =
    pose === 'drop'
      ? 'lori_drop'
      : pose === 'wave'
        ? 'lori_wave'
        : pose === 'celebrate'
          ? 'lori_celebrate'
          : 'lori_talk';

  const flyAnim = pose === 'drop' ? 'anim-drop-in' : bigFly ? 'anim-lori-fly-big' : 'anim-lori-fly';
  const compact = size < 400;
  const flex = bubble === 'above' ? 'flex-col items-start' : 'flex-row items-center';

  return (
    <div
      className={`absolute z-40 flex ${flex} pointer-events-none select-none`}
      style={{
        left: x,
        top: y,
        transition: `left ${LORI_FLIGHT_MS}ms cubic-bezier(0.45, 0, 0.25, 1), top ${LORI_FLIGHT_MS}ms cubic-bezier(0.45, 0, 0.25, 1)`,
      }}
    >
      {/* Speech bubble — stays steady so kids can read it */}
      {shownMessage && (
        <div
          key={shownMessage}
          className={`anim-speech-pop relative rounded-3xl bg-yellow-50 border-4 border-yellow-300 shadow-2xl ${
            compact ? 'px-5 py-3' : 'px-6 py-4'
          } ${bubble === 'above' ? 'mb-3 ml-12' : bubble === 'right' ? 'ml-2' : 'mr-2'}`}
          style={{ width: 520, minHeight: compact ? 0 : 80 }}
        >
          <p className={`${compact ? 'text-[1.7rem]' : 'text-2xl'} font-bold text-slate-800 leading-snug`}>
            {shownMessage}
          </p>
          <div
            className="absolute w-0 h-0"
            style={
              bubble === 'above'
                ? { bottom: -20, left: 32, borderLeft: '16px solid transparent', borderTop: '20px solid #fde047' }
                : bubble === 'right'
                  ? { left: -22, top: '50%', marginTop: -14, borderTop: '14px solid transparent', borderBottom: '14px solid transparent', borderRight: '20px solid #fde047' }
                  : { right: -22, top: '50%', marginTop: -14, borderTop: '14px solid transparent', borderBottom: '14px solid transparent', borderLeft: '20px solid #fde047' }
            }
          />
        </div>
      )}

      {/* Lori sprite — floating, leaning while she flies */}
      <div
        className="shrink-0"
        style={{
          width: size,
          height: size,
          transform: `rotate(${lean}deg)`,
          transition: 'transform 0.4s ease',
          order: bubble === 'right' ? -1 : undefined,
        }}
      >
        <div className={`${flyAnim} w-full h-full`}>
          <AssetImage
            assetKey={assetKey}
            fallbackKey="lori_talk"
            className="w-full h-full object-contain"
            showLabel={false}
          />
        </div>
      </div>
    </div>
  );
}
