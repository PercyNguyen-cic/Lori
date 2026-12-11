import { useEffect, useMemo, useRef, useState } from 'react';
import AssetImage from './AssetImage';
import Float from './Float';
import { Sound } from '@/game/sound';
import { cameraFollowLori } from '@/game/camera';

interface LoriProps {
  pose: 'drop' | 'wave' | 'talk' | 'celebrate';
  /**
   * What Lori says. Long text is split into short pages that take turns;
   * pass an array to choose the pages yourself (each is still split if long).
   */
  message?: string | string[];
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
  /** bump this number to make her twinkle (a ring of stars, no movement) */
  sparkleSignal?: number;
  /** called once the last page of the message is showing */
  onLastPage?: () => void;
  /** bump this number to turn to the next page (e.g. when the screen is tapped) */
  nextSignal?: number;
}

/** How long Lori takes to fly between spots (ms). */
export const LORI_FLIGHT_MS = 1700;
/** the twinkle-and-loop before she flies off (ms) */
/** pause between being sent somewhere and setting off (lets the bubble duck away first) */
const TAKEOFF_MS = 250;
/** gentle ease in and out, no sudden starts or stops */
const FLIGHT_EASE = 'cubic-bezier(0.37, 0, 0.63, 1)';
/** Longest page before it's split in two (characters). */
const PAGE_CHARS = 80;

/** Split text into short pages at sentence breaks (or commas / spaces if needed). */
export function splitMessage(text: string, max = PAGE_CHARS): string[] {
  const sentences = text.match(/[^.!?]+[.!?]+["”’)]*\s*|[^.!?]+$/g)?.map((t) => t.trim()) ?? [text];
  const pieces: string[] = [];
  for (const s of sentences) {
    if (s.length <= max * 1.25) {
      pieces.push(s);
      continue;
    }
    // too long: break at the comma or space nearest the middle
    const mid = s.length / 2;
    let cut = -1;
    for (const sep of [', ', ' — ', ' ']) {
      let best = -1;
      let i = s.indexOf(sep);
      while (i !== -1) {
        if (best === -1 || Math.abs(i - mid) < Math.abs(best - mid)) best = i;
        i = s.indexOf(sep, i + 1);
      }
      if (best !== -1 && Math.abs(best - mid) < s.length * 0.3) {
        cut = best + sep.length - (sep === ' ' ? 1 : 0);
        break;
      }
    }
    if (cut === -1) pieces.push(s);
    else {
      const first = s.slice(0, cut).trim();
      pieces.push(first.endsWith(',') ? first : `${first}…`, s.slice(cut).trim());
    }
  }
  // join neighbouring short pieces
  const pages: string[] = [];
  for (const p of pieces) {
    const last = pages[pages.length - 1];
    if (last && last.length + p.length + 1 <= max) pages[pages.length - 1] = `${last} ${p}`;
    else pages.push(p);
  }
  return pages;
}


const INK = '#3b2a1e';
/** Lori's full size (the introduction) */
const FULL_SIZE = 540;
/** moves shorter than this (stage px) just slide, with no takeoff */
const MIN_MOVE = 40;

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
  size = FULL_SIZE,
  bubble = 'above',
  chimeOnChange = true,
  bigFly = false,
  sparkleSignal = 0,
  onLastPage,
  nextSignal = 0,
}: LoriProps) {
  /* Where she is / whether she's flying (declared first: the bubble depends on it). */
  const [pos, setPos] = useState({ x, y });
  /** true from takeoff until she lands */
  const [flying, setFlying] = useState(false);
  /** she's been sent somewhere new but hasn't taken off yet (this very render) */
  const aboutToFly = Math.abs(x - pos.x) >= MIN_MOVE || Math.abs(y - pos.y) >= MIN_MOVE;
  const away = flying || aboutToFly;
  /* Whatever she's told to say while she's on her way waits until she lands,
     so the new words never show up on the old screen or mid-flight. */
  const settledMessage = useRef(message);
  if (!away) settledMessage.current = message;
  const said = settledMessage.current;
  const sig = Array.isArray(said) ? said.join('\u0000') : (said ?? '');
  const pages = useMemo(
    () => (Array.isArray(said) ? said : said ? [said] : []).flatMap((m) => splitMessage(m)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [sig],
  );
  const [page, setPage] = useState(0);
  const [bounceId, setBounceId] = useState(0);
  const [hopId, setHopId] = useState(0);
  const [lean, setLean] = useState(0);
  const shownText = useRef<string | undefined>(undefined);
  const firstSig = useRef(sig);

  /* New message. If the page on screen still says the same thing (e.g. a
     line was only added after it), keep it as is: no restart, no hop. */
  useEffect(() => {
    const isFirst = firstSig.current === sig && shownText.current === undefined;
    const same = shownText.current !== undefined && pages[page] === shownText.current;
    if (!same) {
      const keepAt = shownText.current !== undefined ? pages.indexOf(shownText.current) : -1;
      setPage(keepAt >= 0 ? keepAt : 0);
      if (keepAt < 0) {
        setBounceId((b) => b + 1);
        setHopId((h) => h + 1);
        if (chimeOnChange && sig && !isFirst) Sound.prompt();
      }
    }
    firstSig.current = '';
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  const text = pages[Math.min(page, pages.length - 1)];
  useEffect(() => {
    shownText.current = text;
  }, [text]);

  // Several pages: tap the bubble to go to the next one.
  const hasMore = page < pages.length - 1;

  // tell the screen when the last page is up
  const lastPageRef = useRef(onLastPage);
  lastPageRef.current = onLastPage;
  useEffect(() => {
    if (pages.length && page === pages.length - 1) lastPageRef.current?.();
  }, [page, pages]);

  // the screen asked for the next page
  const firstSignal = useRef(nextSignal);
  useEffect(() => {
    if (nextSignal === firstSignal.current) return;
    firstSignal.current = nextSignal;
    if (page >= pages.length - 1) return;
    Sound.pop();
    setPage(page + 1);
    setBounceId((b) => b + 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [nextSignal]);
  function nextPage(e: React.PointerEvent) {
    if (!hasMore) return; // last page: let the tap reach the screen underneath
    e.stopPropagation();
    Sound.pop();
    setPage((p) => p + 1);
    setBounceId((b) => b + 1);
  }

  /* Twinkle: a ring of stars round her when sparkleSignal is bumped (e.g. a piece was picked). */
  const [takeoffId, setTakeoffId] = useState(0);
  const firstSparkle = useRef(true);
  useEffect(() => {
    if (firstSparkle.current) {
      firstSparkle.current = false;
      return;
    }
    setTakeoffId((t) => t + 1);
    Sound.sparkle();
  }, [sparkleSignal]);
  /* Moving: she just flies over (leaning into the turn). */
  // the "follow the action" view goes where she's going
  useEffect(() => cameraFollowLori(x), [x]);
  useEffect(() => {
    const dx = x - pos.x;
    const dy = y - pos.y;
    if (Math.abs(dx) < MIN_MOVE && Math.abs(dy) < MIN_MOVE) {
      setPos({ x, y });
      return;
    }
    setFlying(true);
    const go = setTimeout(() => {
      setPos({ x, y });
      setLean(dx > 0 ? 8 : dx < 0 ? -8 : 0);
      if (Math.abs(dx) > 600) Sound.whoosh();
    }, TAKEOFF_MS);
    const settle = setTimeout(() => setLean(0), TAKEOFF_MS + LORI_FLIGHT_MS * 0.6);
    const land = setTimeout(() => {
      setFlying(false);
      // the bubble pops back up once she's there
      setBounceId((b) => b + 1);
    }, TAKEOFF_MS + LORI_FLIGHT_MS);
    return () => {
      clearTimeout(go);
      clearTimeout(settle);
      clearTimeout(land);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [x, y]);

  const assetKey =
    pose === 'drop'
      ? 'lori_drop'
      : pose === 'wave'
        ? 'lori_wave'
        : pose === 'celebrate'
          ? 'lori_celebrate'
          : 'lori_talk';

  const compact = size < 400;
  // (the head-only talking sprite, 'lori_head_talk', is kept in the manifest but not used for now)
  const spriteKey = assetKey;
  const flex = bubble === 'above' ? 'flex-col items-start' : 'flex-row items-center';
  const width = compact ? 600 : 660;
  const fontSize = compact ? '2.3rem' : '2.8rem';

  return (
    <div
      className={`absolute z-40 flex ${flex} pointer-events-none select-none`}
      style={{
        left: 0,
        top: 0,
        transform: `translate(${pos.x}px, ${pos.y}px)`,
        transition: `transform ${LORI_FLIGHT_MS}ms ${FLIGHT_EASE}`,
        willChange: 'transform',
      }}
    >
      {text && (
        // while she flies the bubble ducks away, then pops back up when she lands
        <div
          className="shrink-0"
          style={{
            transform: away ? 'scale(0)' : 'none',
            opacity: away ? 0 : 1,
            transition: away ? 'transform 0.22s ease-in, opacity 0.22s ease-in' : 'none',
            transformOrigin: bubble === 'right' ? 'left center' : bubble === 'left' ? 'right center' : 'bottom left',
            pointerEvents: away ? 'none' : undefined,
          }}
        >
        <div
          key={bounceId}
          onPointerDown={nextPage}
          className={`anim-bubble-bounce relative ${bubble === 'above' ? 'mb-6 ml-10' : bubble === 'right' ? 'ml-4' : 'mr-4'}`}
          style={{ width, pointerEvents: hasMore ? 'auto' : 'none', cursor: hasMore ? 'pointer' : undefined, transformOrigin: bubble === 'right' ? 'left center' : bubble === 'left' ? 'right center' : 'bottom left' }}
        >
          {/* name tag */}
          <div
            className="absolute -top-8 left-6 rounded-full px-6 py-1 text-[2.1rem] leading-tight font-extrabold text-white z-10"
            style={{ background: '#16a34a', border: `4px solid ${INK}` }}
          >
            Lori
          </div>
          <div
            className="relative px-8 pt-6 pb-5"
            style={{
              background: '#fffaf0',
              border: `5px solid ${INK}`,
              borderRadius: '30px 38px 32px 26px / 34px 28px 36px 30px',
              boxShadow: `7px 9px 0 rgba(59, 42, 30, 0.35)`,
            }}
          >
            {/* every page sits in the same spot, so the bubble is always as tall
                as the longest page and Lori doesn't shift between pages */}
            <div className="grid">
              {pages.map((pg, i) => (
                <p
                  key={i}
                  className="font-bold leading-snug"
                  style={{ gridArea: '1 / 1', color: INK, fontSize, visibility: i === page ? 'visible' : 'hidden' }}
                >
                  {pg}
                </p>
              ))}
            </div>
            {pages.length > 1 && (
              <div className="flex items-center gap-2 justify-end mt-2" style={{ minHeight: 56 }}>
                {pages.map((_, i) => (
                  <span
                    key={i}
                    className="rounded-full transition-all"
                    style={{
                      width: i === page ? 28 : 12,
                      height: 12,
                      background: i === page ? '#16a34a' : 'rgba(59,42,30,0.25)',
                    }}
                  />
                ))}
                {hasMore && (
                  <span
                    className="anim-ad-pulse ml-4 flex items-center gap-2 rounded-full px-6 py-2 font-extrabold text-white"
                    style={{ background: '#f59e0b', border: `5px solid ${INK}`, fontSize: '2.5rem' }}
                  >
                    Tap ▶
                  </span>
                )}
              </div>
            )}
          </div>
          <BubbleTail side={bubble} />
        </div>
        </div>
      )}

      {/* Lori sprite — floating, hopping when she speaks, twirling before she flies */}
      <div
        className="shrink-0 relative"
        style={{
          width: size,
          height: size,
          transform: `rotate(${lean}deg)`,
          transition: `transform ${LORI_FLIGHT_MS * 0.45}ms ${FLIGHT_EASE}`,
          order: bubble === 'right' ? -1 : undefined,
        }}
      >
        {takeoffId > 0 && <TakeoffStars key={takeoffId} size={size} />}
        <div className="w-full h-full">
          <div key={hopId} className="anim-lori-hop w-full h-full">
            {pose === 'drop' ? (
              <div className="anim-drop-in w-full h-full">
                <AssetImage assetKey={assetKey} fallbackKey="lori_talk" className="w-full h-full object-contain" showLabel={false} />
              </div>
            ) : (
              <Float
                className="w-full h-full"
                x={bigFly ? 26 : 12}
                y={bigFly ? [-26, 22] : [-14, 12]}
                rot={bigFly ? 3 : 2}
                xSecs={bigFly ? 4.6 : 3.9}
                ySecs={bigFly ? 3.1 : 2.6}
                rotSecs={bigFly ? 5.3 : 4.4}
              >
                <AssetImage assetKey={spriteKey} fallbackKey="lori_talk" className="w-full h-full object-contain" showLabel={false} />
              </Float>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

/** A ring of twinkling stars bursting out around Lori as she takes off. */
function TakeoffStars({ size }: { size: number }) {
  const stars = useMemo(
    () =>
      Array.from({ length: 10 }, (_, i) => {
        const a = (i / 10) * Math.PI * 2 + Math.random() * 0.4;
        const d = size * (0.45 + Math.random() * 0.25);
        return { dx: Math.cos(a) * d, dy: Math.sin(a) * d, s: 22 + Math.random() * 26, delay: Math.random() * 0.15, color: i % 3 === 0 ? '#fde68a' : i % 3 === 1 ? '#a7f3d0' : '#ffffff' };
      }),
    [size],
  );
  return (
    <div className="absolute pointer-events-none" style={{ left: '50%', top: '50%', zIndex: 2 }}>
      {stars.map((st, i) => (
        <span
          key={i}
          className="absolute anim-star-burst"
          style={
            {
              left: -st.s / 2,
              top: -st.s / 2,
              width: st.s,
              height: st.s,
              '--sx': `${st.dx}px`,
              '--sy': `${st.dy}px`,
              animationDelay: `${st.delay}s`,
              background: st.color,
              clipPath: 'polygon(50% 0, 61% 39%, 100% 50%, 61% 61%, 50% 100%, 39% 61%, 0 50%, 39% 39%)',
              filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.9))',
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

/** Inked tail pointing back at Lori. */
function BubbleTail({ side }: { side: 'above' | 'right' | 'left' }) {
  const fill = '#fffaf0';
  if (side === 'above') {
    return (
      <svg width="60" height="44" viewBox="0 0 60 44" className="absolute" style={{ left: 40, bottom: -36 }}>
        <path d="M4 0 L18 40 L44 0" fill={fill} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <rect x="0" y="0" width="60" height="6" fill={fill} />
      </svg>
    );
  }
  const flip = side === 'left';
  return (
    <svg
      width="44"
      height="60"
      viewBox="0 0 44 60"
      className="absolute"
      style={{ top: '50%', marginTop: -30, [flip ? 'right' : 'left']: -36, transform: flip ? 'scaleX(-1)' : undefined }}
    >
      <path d="M44 6 L4 26 L44 46" fill={fill} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <rect x="38" y="0" width="6" height="60" fill={fill} />
    </svg>
  );
}
