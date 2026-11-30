import { useEffect, useState, useRef, type ReactNode } from 'react';
import { STAGE_WIDTH, STAGE_HEIGHT, SCREEN_WIDTH } from '@/game/toolData';
import { Music } from '@/game/sound';

interface StageProps {
  children: ReactNode;
  className?: string;
}

type View = 'all' | 'single';

/**
 * Scales the fixed 5760x1080 stage to fit the window.
 *
 * Keys (for previewing on one monitor):
 *   Space       toggle between all 3 screens and one screen at a time
 *   ← / →       move between screens in one-screen view (also 1 / 2 / 3)
 *   D           toggle the temporary screen-divider lines
 *   M           mute / unmute the music
 *
 * On the real 3-screen setup leave it on "all 3" — the window is exactly
 * 5760x1080 so there's no empty space.
 */
export default function Stage({ children, className = '' }: StageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: STAGE_WIDTH, h: STAGE_HEIGHT });
  const [dividers, setDividers] = useState(true);
  const [view, setView] = useState<View>('all');
  const [screen, setScreen] = useState(1);
  const [toast, setToast] = useState<{ text: string; id: number } | null>(null);

  useEffect(() => {
    function update() {
      const el = wrapRef.current;
      if (el) setSize({ w: el.clientWidth, h: el.clientHeight });
    }
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.code === 'Space') {
        // stop Space from also "clicking" whichever button has focus
        e.preventDefault();
        if (e.repeat) return;
        setView((v) => {
          const next = v === 'all' ? 'single' : 'all';
          setToast({
            text: next === 'single' ? 'One screen · ← → to switch · Space for all 3' : 'All 3 screens',
            id: Date.now(),
          });
          return next;
        });
      } else if (e.key === 'ArrowRight') {
        setScreen((s) => Math.min(2, s + 1));
      } else if (e.key === 'ArrowLeft') {
        setScreen((s) => Math.max(0, s - 1));
      } else if (e.key === '1' || e.key === '2' || e.key === '3') {
        setScreen(Number(e.key) - 1);
      } else if (e.key === 'd' || e.key === 'D') {
        setDividers((prev) => !prev);
      } else if (e.key === 'm' || e.key === 'M') {
        const muted = Music.toggleMute();
        setToast({ text: muted ? 'Music off' : 'Music on', id: Date.now() });
      }
    }
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(t);
  }, [toast]);

  const single = view === 'single';
  const viewW = single ? SCREEN_WIDTH : STAGE_WIDTH;
  const scale = Math.min(size.w / viewW, size.h / STAGE_HEIGHT);
  // In one-screen view, slide the stage so the chosen screen is centred.
  const shift = single ? (STAGE_WIDTH / 2 - (SCREEN_WIDTH * screen + SCREEN_WIDTH / 2)) * scale : 0;

  return (
    <div ref={wrapRef} className="fixed inset-0 flex items-center justify-center overflow-hidden">
      <div
        className="relative origin-center shrink-0"
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `translateX(${shift}px) scale(${scale})`,
          transition: 'transform 0.45s cubic-bezier(0.45, 0, 0.25, 1)',
        }}
      >
        <div className={`absolute inset-0 ${className}`}>{children}</div>

        {/* Temporary screen dividers - black lines at 1920px and 3840px */}
        {dividers && !single && (
          <>
            {[SCREEN_WIDTH, SCREEN_WIDTH * 2].map((x) => (
              <div
                key={x}
                className="absolute top-0 bottom-0 pointer-events-none"
                style={{ left: x - 2, width: 4, backgroundColor: '#000', zIndex: 90 }}
              />
            ))}
          </>
        )}
      </div>

      {single && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 flex gap-2 pointer-events-none" style={{ zIndex: 100 }}>
          {[0, 1, 2].map((i) => (
            <div
              key={i}
              className={`h-2 w-10 rounded-full ${i === screen ? 'bg-amber-400' : 'bg-white/30'}`}
            />
          ))}
        </div>
      )}

      {toast && (
        <div
          key={toast.id}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 anim-fade-in rounded-full bg-slate-900/85 px-5 py-2 text-white text-sm font-bold pointer-events-none"
          style={{ zIndex: 100 }}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
