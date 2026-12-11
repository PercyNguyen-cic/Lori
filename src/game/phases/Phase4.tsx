import { useState, useEffect, useRef } from 'react';
import Lori from '@/components/Lori';
import { cameraFocus } from '@/game/camera';
import AssetImage from '@/components/AssetImage';
import Celebration, { Sunburst } from '@/components/Celebration';
import Assembly, { useAssemblyLayout, CHIPPED } from '@/components/Assembly';
import { Sound } from '@/game/sound';
import { useAsset } from '@/game/assets';
import { REVEAL_IDLE_SECONDS, GOODBYE_COUNTDOWN, SCREEN_WIDTH, HISTORY_PHOTOS } from '@/game/toolData';
import type { ResolvedTool, ResolvedMaterial } from '@/game/types';

interface RevealProps {
  tool: ResolvedTool;
  /** the child's painted binding from the workshop */
  paintPng: string | null;
  onMakeAnother: () => void;
  onAllDone: () => void;
}

const MID = SCREEN_WIDTH; // left edge of the middle screen
const RIGHT = SCREEN_WIDTH * 2; // left edge of the right screen

/**
 * Phase 4: the museum.
 *   Left screen   — historical photos of the tool being used
 *   Middle screen — what the tool is + the 3 materials the child picked
 *   Right screen  — the child's finished tool on a pedestal, Lori cheering in front
 */
export function Reveal({ tool, paintPng, onMakeAnother, onAllDone }: RevealProps) {
  const [showGoodbye, setShowGoodbye] = useState(false);
  const [showButtons, setShowButtons] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setShowButtons(true), 1500);
    Sound.celebrate();
    // "follow the action" view: start on the finished tool, then go with the photos to screen 1
    const look = setTimeout(() => cameraFocus(0), PHOTO_LOOK_MS);
    return () => {
      clearTimeout(t);
      clearTimeout(look);
      cameraFocus(null);
    };
  }, []);

  // Nobody touching the museum screen for a while → say goodbye by itself.
  useEffect(() => {
    if (showGoodbye) return;
    let timer = window.setTimeout(() => setShowGoodbye(true), REVEAL_IDLE_SECONDS * 1000);
    const touch = () => {
      clearTimeout(timer);
      timer = window.setTimeout(() => setShowGoodbye(true), REVEAL_IDLE_SECONDS * 1000);
    };
    window.addEventListener('pointerdown', touch, true);
    return () => {
      clearTimeout(timer);
      window.removeEventListener('pointerdown', touch, true);
    };
  }, [showGoodbye]);

  const photos = HISTORY_PHOTOS[tool.id] ?? [];

  return (
    <div className="absolute inset-0 anim-fade-in">
      {/* the swirly time-portal background from the title screen */}
      <AssetImage
        assetKey="menu_background"
        className="absolute inset-0 w-full h-full object-cover"
        showLabel={false}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/25 to-slate-900/55" />

      {/* ── Left screen: history ── */}
      <div
        className="absolute text-center anim-fade-in"
        style={{ left: 0, top: 70, width: SCREEN_WIDTH, animationDelay: `${PHOTO_ARRIVE_MS / 1000}s`, animationFillMode: 'both' }}
      >
        <p className="text-4xl font-bold text-amber-200">Long ago…</p>
        <h2 className="text-6xl font-extrabold text-white drop-shadow-lg mt-2">How people used the {tool.shortName}</h2>
      </div>
      {photos.map((ph, i) => (
        <HistoryPhoto key={ph.asset} assetKey={ph.asset} caption={ph.caption} index={i} />
      ))}

      {/* ── Middle screen: about the tool + materials ── */}
      <div
        className="absolute anim-rise-up rounded-[2.5rem] bg-white/95 border-8 border-amber-400 shadow-2xl flex flex-col items-center px-14 pt-10 pb-8"
        style={{ left: MID + 330, top: 50, width: SCREEN_WIDTH - 660, height: 980, zIndex: 20 }}
      >
        <h2 className="text-6xl font-extrabold text-slate-800 text-center leading-tight">{tool.name}</h2>
        <p className="text-3xl text-amber-600 font-bold mt-2">{tool.originRegion}</p>
        <p className="text-[2.1rem] text-slate-700 leading-snug text-center mt-4">{tool.summary}</p>

        <p className="text-[1.9rem] font-extrabold text-slate-500 uppercase tracking-widest mt-6">Your materials</p>
        <div className="flex justify-center gap-6 mt-3">
          {tool.materials.map((m, i) => (
            <MaterialCard key={m.id} mat={m} isStone={i === 1} />
          ))}
        </div>

        <div className="rounded-2xl bg-amber-50 border-4 border-amber-200 px-6 py-3 mt-5 w-full">
          <p className="text-[1.9rem] text-slate-700 leading-snug text-center italic">{tool.originFact}</p>
        </div>

        <div className="flex-1" />
        {showButtons && !showGoodbye && (
          <div className="flex items-center gap-12 anim-fade-in">
            <button
              onClick={() => {
                Sound.pop();
                onMakeAnother();
              }}
              className="anim-ad-pulse rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-14 py-8 text-5xl font-extrabold text-white shadow-2xl ring-8 ring-amber-200/60"
            >
              Make Another Tool!
            </button>
            <button
              onClick={() => {
                Sound.pop();
                setShowGoodbye(true);
              }}
              className="anim-ad-pulse rounded-full bg-gradient-to-r from-sky-400 to-blue-500 px-14 py-8 text-5xl font-extrabold text-white shadow-2xl ring-8 ring-sky-200/60"
              style={{ animationDelay: '0.75s' }}
            >
              All Done!
            </button>
          </div>
        )}
      </div>

      {/* ── Right screen: the finished tool ── */}
      <Sunburst x={RIGHT + 1020} y={490} />
      <Spotlights />
      <div className="absolute text-center" style={{ left: RIGHT, top: 70, width: SCREEN_WIDTH }}>
        <p className="text-4xl font-bold text-amber-200">You made it!</p>
        <h2 className="text-6xl font-extrabold text-white drop-shadow-lg mt-2">Your {tool.shortName}</h2>
      </div>
      <div
        className="absolute flex flex-col items-center"
        style={{ left: RIGHT + SCREEN_WIDTH / 2 + 60 - 300, top: 260, width: 600, zIndex: 20 }}
      >
        <div className="anim-rise-up flex items-end justify-center" style={{ width: 600, height: 460 }}>
          <Artifact tool={tool} paintPng={paintPng} />
        </div>
        <div
          className="rounded-t-3xl bg-gradient-to-b from-stone-300 to-stone-500 shadow-2xl border-4 border-stone-200 text-center pt-5"
          style={{ width: 480, height: 300 }}
        >
          <p className="text-4xl font-extrabold text-stone-700">{tool.shortName}</p>
          <p className="text-[1.9rem] font-semibold text-stone-700 mt-1">{tool.originRegion}</p>
        </div>
      </div>

      <Celebration pedestal={{ x: RIGHT + 1020, y: 720 }} />

      {/* Lori in front, cheering */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 45, pointerEvents: 'none' }}>
        <Lori
          pose="celebrate"
          message={[
            `Amazing work, time-traveler! You built your very own ${tool.shortName}!`,
            ...(photos.length ? ['Look! Old photos are flying to the first screen. See how people used it long ago!'] : []),
          ]}
          x={RIGHT + 40}
          y={330}
          size={440}
          bubble="above"
          bigFly
        />
      </div>

      {showGoodbye && <GoodbyeScreen onReset={onAllDone} onStay={() => setShowGoodbye(false)} />}
    </div>
  );
}

/** A polaroid-style frame for a historical photo (left screen). */
/** where each photo lands on the "table" on the right screen before flying left (stage px, centre) */
const TABLE_SPOTS = [
  { x: 5330, y: 600, rot: -12 },
  { x: 5510, y: 830, rot: 9 },
  { x: 5200, y: 900, rot: -4 },
];
/** when the photos have finished flying to the left screen (ms) */
const PHOTO_ARRIVE_MS = 5600;
/** when the photos lift off the table (the follow view pans left with them) */
const PHOTO_LOOK_MS = 2700;

function HistoryPhoto({ assetKey, caption, index }: { assetKey: string; caption: string; index: number }) {
  const photo = useAsset([assetKey]);
  const ref = useRef<HTMLDivElement>(null);
  const W = 560;
  const H = 520; // frame + caption, roughly
  const left = 30 + index * (W + 50);
  const top = index === 1 ? 300 : 350;
  const tilt = [-3, 2, -1.5][index % 3];

  // Drop onto the table on screen 3 (scattered), sit a moment, then fly to screen 1.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const spot = TABLE_SPOTS[index % TABLE_SPOTS.length];
    const dx = spot.x - (left + (W + 40) / 2);
    const dy = spot.y - (top + H / 2);
    const at = (x: number, y: number, r: number, sc: number) => `translate(${x}px, ${y}px) rotate(${r}deg) scale(${sc})`;
    const SMALL = 0.45;
    const anim = el.animate(
      [
        { offset: 0, transform: at(dx, dy - 900, spot.rot - 20, SMALL), opacity: 0 },
        { offset: 0.03, opacity: 1 },
        { offset: 0.16, transform: at(dx, dy, spot.rot, SMALL), easing: 'ease-out' },
        { offset: 0.2, transform: at(dx, dy - 24, spot.rot, SMALL * 1.03), easing: 'ease-in' },
        { offset: 0.24, transform: at(dx, dy, spot.rot, SMALL), opacity: 1 },
        { offset: 0.58, transform: at(dx, dy, spot.rot, SMALL), easing: 'cubic-bezier(0.45, 0, 0.25, 1)' },
        { offset: 0.8, transform: at(dx * 0.45, dy * 0.45 - 260, (spot.rot + tilt) / 2, 0.8) },
        { offset: 1, transform: at(0, 0, tilt, 1), opacity: 1 },
      ],
      { duration: PHOTO_ARRIVE_MS - 600, delay: index * 300, fill: 'both', easing: 'linear' },
    );
    return () => anim.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      className="absolute bg-[#f7f1e3] shadow-2xl p-5 pb-4"
      style={{
        left,
        top,
        width: W + 40,
        transform: `rotate(${tilt}deg)`,
        zIndex: 30 - index,
      }}
    >
      <div style={{ width: W, height: 420 }} className="relative overflow-hidden bg-stone-700">
        {photo.asset ? (
          <>
            {/* the same photo, blurred, fills the frame so the whole photo can show uncropped */}
            <img src={photo.asset.path} alt="" className="absolute inset-0 w-full h-full object-cover scale-110" style={{ filter: 'blur(18px) brightness(0.7)' }} draggable={false} />
            <img src={photo.asset.path} alt={caption} className="absolute inset-0 w-full h-full object-contain" draggable={false} />
          </>
        ) : (
          <AssetImage assetKey={assetKey} category="stone" className="w-full h-full" />
        )}
      </div>
      <p className={`mt-3 text-[1.75rem] font-semibold leading-snug text-center ${caption ? 'text-stone-800' : 'text-stone-400 italic'}`} style={{ minHeight: 100 }}>
        {caption || 'Caption + photo credit — add in HISTORY_PHOTOS (toolData.ts)'}
      </p>
    </div>
  );
}

/** One of the three materials the child picked. */
function MaterialCard({ mat, isStone }: { mat: ResolvedMaterial; isStone: boolean }) {
  const keys = isStone && mat.shapedAsset ? [mat.shapedAsset, mat.rawAsset] : [mat.rawAsset];
  const art = useAsset(keys);
  const chipped = isStone && art.asset && art.asset.key !== mat.shapedAsset;
  return (
    <div className="flex flex-col items-center rounded-3xl bg-slate-100 border-4 border-slate-200 p-4" style={{ width: 360 }}>
      <div style={{ width: 260, height: 170 }} className="flex items-center justify-center">
        <AssetImage
          assetKey={keys[0]}
          fallbackKey={keys.slice(1)}
          category={mat.category}
          className="max-w-full max-h-full object-contain"
          style={{ clipPath: chipped ? CHIPPED : undefined }}
          showLabel={false}
        />
      </div>
      <span className="text-[2rem] font-extrabold text-slate-800 mt-2 text-center leading-tight">{mat.variantLabel}</span>
      <span className="text-[1.6rem] font-bold text-slate-500 text-center leading-tight mt-1">{mat.label}</span>
    </div>
  );
}

function Spotlights() {
  return (
    <>
      {[RIGHT + 720, RIGHT + 1300].map((x, i) => (
        <div
          key={i}
          className="absolute anim-spotlight pointer-events-none"
          style={{
            left: x - 150,
            top: -100,
            width: 300,
            height: 1200,
            background:
              'linear-gradient(180deg, rgba(255,255,200,0.35) 0%, rgba(255,255,200,0.05) 100%)',
            transformOrigin: 'top center',
            animationDelay: `${i * 0.4}s`,
            clipPath: 'polygon(40% 0%, 60% 0%, 100% 100%, 0% 100%)',
            zIndex: 5,
          }}
        />
      ))}
    </>
  );
}

function GoodbyeScreen({ onReset, onStay }: { onReset: () => void; onStay: () => void }) {
  const [left, setLeft] = useState(GOODBYE_COUNTDOWN);

  useEffect(() => {
    Sound.goodbye();
  }, []);

  useEffect(() => {
    if (left <= 0) {
      onReset();
      return;
    }
    const t = setTimeout(() => {
      setLeft((n) => n - 1);
      if (left > 1) Sound.prompt();
    }, 1000);
    return () => clearTimeout(t);
  }, [left, onReset]);

  return (
    <div className="absolute inset-0 z-50 anim-fade-in">
      <AssetImage
        assetKey="bg_goodbye"
        className="absolute inset-0 w-full h-full object-cover"
        showLabel={false}
      />
      <div className="absolute inset-0 bg-slate-900/90" />
      <Lori
        pose="wave"
        message="Bye bye, time-traveler! Come back and build another tool soon!"
        x={2460}
        y={120}
        chimeOnChange={false}
      />
      {/* countdown on every screen so the kid sees it wherever they are */}
      {[0, 1, 2].map((sc) => (
        <div
          key={sc}
          className="absolute flex flex-col items-center"
          style={{ left: SCREEN_WIDTH * sc + (sc === 1 ? 1180 : 660), top: sc === 1 ? 470 : 240, width: 600 }}
        >
          <p className="text-4xl font-bold text-amber-200 text-center">Back to the start in</p>
          <div
            key={left}
            className="anim-speech-pop mt-4 w-52 h-52 rounded-full border-[10px] border-amber-400 bg-slate-900/60 flex items-center justify-center shadow-2xl"
          >
            <span className="text-[9rem] leading-none font-black text-white">{Math.max(left, 1)}</span>
          </div>
          {/* cancel the countdown and go back to the museum screen */}
          <button
            onPointerDown={() => {
              Sound.pop();
              onStay();
            }}
            className="anim-ad-pulse mt-10 rounded-full bg-gradient-to-r from-green-400 to-emerald-500 px-12 py-6 text-5xl font-extrabold text-white shadow-2xl ring-8 ring-green-200/60"
          >
            ✋ Stay here!
          </button>
        </div>
      ))}
    </div>
  );
}

/**
 * The finished tool on the pedestal. Uses <tool>_final.png once it exists;
 * until then it shows the child's own build (handle + bit + painted binding).
 */
function Artifact({ tool, paintPng }: { tool: ResolvedTool; paintPng: string | null }) {
  const final = useAsset([tool.finalAsset]);
  const layout = useAssemblyLayout(tool, 560, 420, true);
  if (!final.ready) return null;
  if (final.asset) {
    return <img src={final.asset.path} alt={tool.name} className="w-full h-full object-contain" draggable={false} />;
  }
  return (
    <Assembly
      layout={layout}
      showBit
      style={{ marginBottom: 10 }}
      overlay={paintPng ? <img src={paintPng} alt="" className="w-full h-full" draggable={false} /> : undefined}
    />
  );
}
