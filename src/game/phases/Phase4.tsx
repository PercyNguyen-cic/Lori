import { useState, useEffect } from 'react';
import Lori from '@/components/Lori';
import AssetImage from '@/components/AssetImage';
import Confetti from '@/components/Confetti';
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
    return () => clearTimeout(t);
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
      <AssetImage
        assetKey="bg_museum"
        className="absolute inset-0 w-full h-full object-cover"
        showLabel={false}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-slate-900/40 to-slate-900/70" />

      {/* ── Left screen: history ── */}
      <div className="absolute text-center" style={{ left: 0, top: 70, width: SCREEN_WIDTH }}>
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
        <p className="text-[1.9rem] text-slate-700 leading-snug text-center mt-5">{tool.summary}</p>

        <p className="text-2xl font-extrabold text-slate-500 uppercase tracking-widest mt-7">Your materials</p>
        <div className="flex justify-center gap-6 mt-3">
          {tool.materials.map((m, i) => (
            <MaterialCard key={m.id} mat={m} isStone={i === 1} />
          ))}
        </div>

        <div className="rounded-2xl bg-amber-50 border-4 border-amber-200 px-6 py-4 mt-6 w-full">
          <p className="text-2xl text-slate-700 leading-snug text-center italic">{tool.originFact}</p>
        </div>

        <div className="flex-1" />
        {showButtons && !showGoodbye && (
          <div className="flex items-center gap-10 anim-fade-in">
            <button
              onClick={() => {
                Sound.pop();
                onMakeAnother();
              }}
              className="rounded-full bg-gradient-to-r from-amber-400 to-orange-500 px-12 py-6 text-4xl font-extrabold text-white shadow-2xl ring-8 ring-amber-200/60 transition-transform active:scale-95"
            >
              Make Another Tool!
            </button>
            <button
              onClick={() => {
                Sound.pop();
                setShowGoodbye(true);
              }}
              className="rounded-full bg-gradient-to-r from-sky-400 to-blue-500 px-12 py-6 text-4xl font-extrabold text-white shadow-2xl ring-8 ring-sky-200/60 transition-transform active:scale-95"
            >
              All Done!
            </button>
          </div>
        )}
      </div>

      {/* ── Right screen: the finished tool ── */}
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
          <p className="text-2xl text-stone-600 mt-1">{tool.originRegion}</p>
        </div>
      </div>

      <Confetti count={150} />

      {/* Lori in front, cheering */}
      <div style={{ position: 'absolute', inset: 0, zIndex: 45, pointerEvents: 'none' }}>
        <Lori
          pose="celebrate"
          message={`Amazing work, time-traveler! You built your very own ${tool.shortName}!`}
          x={RIGHT + 40}
          y={330}
          size={440}
          bubble="above"
          bigFly
        />
      </div>

      {showGoodbye && <GoodbyeScreen onReset={onAllDone} />}
    </div>
  );
}

/** A polaroid-style frame for a historical photo (left screen). */
function HistoryPhoto({ assetKey, caption, index }: { assetKey: string; caption: string; index: number }) {
  const photo = useAsset([assetKey]);
  const W = 560;
  const left = 30 + index * (W + 50);
  const tilt = [-3, 2, -1.5][index % 3];
  return (
    <div
      className="absolute anim-rise-up bg-[#f7f1e3] shadow-2xl p-5 pb-4"
      style={{
        left,
        top: index === 1 ? 300 : 350,
        width: W + 40,
        transform: `rotate(${tilt}deg)`,
        animationDelay: `${0.15 * index}s`,
        zIndex: 10,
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
      <p className={`mt-3 text-xl leading-snug text-center ${caption ? 'text-stone-700' : 'text-stone-400 italic'}`} style={{ minHeight: 64 }}>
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
      <div style={{ width: 260, height: 240 }} className="flex items-center justify-center">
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
      <span className="text-xl font-bold text-slate-500 text-center leading-tight mt-1">{mat.label}</span>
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

function GoodbyeScreen({ onReset }: { onReset: () => void }) {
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
          style={{ left: SCREEN_WIDTH * sc + (sc === 1 ? 1180 : 660), top: sc === 1 ? 560 : 340, width: 600 }}
        >
          <p className="text-4xl font-bold text-amber-200 text-center">Back to the start in</p>
          <div
            key={left}
            className="anim-speech-pop mt-4 w-52 h-52 rounded-full border-[10px] border-amber-400 bg-slate-900/60 flex items-center justify-center shadow-2xl"
          >
            <span className="text-[9rem] leading-none font-black text-white">{Math.max(left, 1)}</span>
          </div>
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
