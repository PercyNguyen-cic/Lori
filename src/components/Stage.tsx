import { useEffect, useState, useRef, type ReactNode } from 'react';
import { STAGE_WIDTH, STAGE_HEIGHT, SCREEN_WIDTH } from '@/game/toolData';
import { Music } from '@/game/sound';
import { cameraTarget, subscribeCamera } from '@/game/camera';

interface StageProps {
  children: ReactNode;
  className?: string;
}

type View = 'all' | 'follow' | 'single';
const VIEWS: View[] = ['all', 'follow', 'single'];
const VIEW_INFO: Record<View, { name: string; hint: string }> = {
  all: { name: 'All 3 screens', hint: 'For the 3-screen setup' },
  follow: { name: 'Follow the action · 2 screens', hint: 'Shows 2 screens and slides to wherever Lori is' },
  single: { name: 'One screen', hint: '← → or 1 2 3 to switch screens' },
};
const VIEW_KEY = 'lori-view-mode';

function savedView(): View {
  try {
    const v = localStorage.getItem(VIEW_KEY) as View | null;
    return v && VIEWS.includes(v) ? v : 'all';
  } catch {
    return 'all';
  }
}

/**
 * Scales the fixed 5760x1080 stage to fit the window.
 *
 * Keys:
 *   Space       cycle the view: all 3 screens → follow the action (2 screens) → one screen
 *   ← / →       move between screens in one-screen view (also 1 / 2 / 3)
 *   D           toggle the temporary screen-divider lines
 *   M           mute / unmute the music
 *
 * The view is remembered on this computer. On the real 3-screen setup use
 * "All 3 screens" (the window is exactly 5760x1080, so there's no empty space);
 * with only 2 screens use "Follow the action".
 */
export default function Stage({ children, className = '' }: StageProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ w: STAGE_WIDTH, h: STAGE_HEIGHT });
  const [dividers, setDividers] = useState(true);
  const [view, setView] = useState<View>(savedView);
  const [screen, setScreen] = useState(1);
  const [toast, setToast] = useState<{ view: View; text?: string; id: number } | null>(null);
  // follow view: which pair of screens is showing (0 = screens 1+2, 1 = screens 2+3, 0.5 = the middle)
  const [followStart, setFollowStart] = useState(0.5);

  useEffect(() => {
    const update = () => {
      const t = cameraTarget();
      setFollowStart((prev) => {
        if (t === 'center') return 0.5;
        if (t === 0) return 0;
        if (t === 2) return 1;
        // screen 2 is in both pairs: stay put unless we were in the middle
        return prev === 0.5 ? 0 : prev;
      });
    };
    update();
    return subscribeCamera(update);
  }, []);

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
          const next = VIEWS[(VIEWS.indexOf(v) + 1) % VIEWS.length];
          try {
            localStorage.setItem(VIEW_KEY, next);
          } catch {
            /* not remembered, that's fine */
          }
          setToast({ view: next, id: Date.now() });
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
        setToast((t) => ({ view: t?.view ?? 'all', text: muted ? 'Music off' : 'Music on', id: Date.now() }));
      }
    }
    window.addEventListener('keydown', handleKey, true);
    return () => window.removeEventListener('keydown', handleKey, true);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  const single = view === 'single';
  const follow = view === 'follow';
  const viewW = single ? SCREEN_WIDTH : follow ? SCREEN_WIDTH * 2 : STAGE_WIDTH;
  const scale = Math.min(size.w / viewW, size.h / STAGE_HEIGHT);
  // slide the stage so the part being shown is centred
  const viewCentre = single
    ? SCREEN_WIDTH * screen + SCREEN_WIDTH / 2
    : follow
      ? SCREEN_WIDTH * (followStart + 1)
      : STAGE_WIDTH / 2;
  const shift = (STAGE_WIDTH / 2 - viewCentre) * scale;
  // which screens are on show (for the little map in the pop-up)
  const visible = (i: number) =>
    single ? i === screen : follow ? (followStart === 0.5 ? i === 1 : i === followStart || i === followStart + 1) : true;

  return (
    <div ref={wrapRef} className="fixed inset-0 flex items-center justify-center overflow-hidden bg-black">
      <div
        className="relative origin-center shrink-0"
        style={{
          width: STAGE_WIDTH,
          height: STAGE_HEIGHT,
          transform: `translateX(${shift}px) scale(${scale})`,
          // the follow camera glides; switching views is quicker
          transition: follow ? 'transform 1.1s cubic-bezier(0.45, 0, 0.25, 1)' : 'transform 0.45s cubic-bezier(0.45, 0, 0.25, 1)',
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
        // sized to the window (vh) so it reads on a big wall as well as a laptop
        <div className="absolute inset-x-0 flex justify-center pointer-events-none" style={{ zIndex: 100, top: '4vh' }}>
        <div
          key={toast.id}
          className="anim-bubble-bounce flex items-center whitespace-nowrap rounded-[2vh] bg-slate-900/90 border-white/30 text-white shadow-2xl"
          style={{ gap: '2.5vh', padding: '2.2vh 3.5vh', borderWidth: '0.35vh' }}
        >
          {toast.text ? (
            <span className="font-extrabold" style={{ fontSize: 'min(4.5vh, 2.4vw)' }}>
              {toast.text}
            </span>
          ) : (
            <>
              {/* little map of the three screens, the ones on show lit up */}
              <div className="flex" style={{ gap: '0.8vh' }}>
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className={visible(i) ? 'bg-amber-400 border-amber-200' : 'bg-white/10 border-white/30'}
                    style={{ width: '8vh', height: '4.5vh', borderRadius: '0.8vh', borderWidth: '0.35vh' }}
                  />
                ))}
              </div>
              <div className="flex flex-col">
                <span className="font-extrabold leading-tight" style={{ fontSize: 'min(4.5vh, 2.4vw)' }}>
                  {VIEW_INFO[toast.view].name}
                </span>
                <span className="text-white/75" style={{ fontSize: 'min(2.6vh, 1.4vw)' }}>
                  {VIEW_INFO[toast.view].hint} · Space to change
                </span>
              </div>
            </>
          )}
        </div>
        </div>
      )}
    </div>
  );
}
