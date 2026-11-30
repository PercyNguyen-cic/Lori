import { useState, useMemo, useRef, useEffect } from 'react';
import Lori from '@/components/Lori';
import AssetImage from '@/components/AssetImage';
import Sparkles from '@/components/Sparkles';
import { Sound } from '@/game/sound';
import { SCREEN_WIDTH } from '@/game/toolData';
import type {
  ToolSpec,
  ResolvedTool,
  ResolvedMaterial,
  MaterialVariant,
  MaterialCategory,
} from '@/game/types';

interface ForageProps {
  tool: ToolSpec;
  onComplete: (resolved: ResolvedTool) => void;
}

interface ForageOption {
  materialId: string;
  category: MaterialCategory;
  variant: MaterialVariant;
  /** centre of the item in stage px */
  cx: number;
  cy: number;
}

/** Smallest tap area around an item, so tiny pebbles are still easy to hit. */
const MIN_HIT = 240;
/** Lori's compact size in this scene. */
const LORI_SIZE = 260;

/** Lori hovers at the top of whichever screen the child last picked from. */
function loriSpot(screen: number) {
  return { x: SCREEN_WIDTH * screen + SCREEN_WIDTH / 2 - 400, y: 12 };
}

/**
 * Phase 2: the child runs across all 3 screens to find one of each material.
 * Each material has 2 choices hidden in the scene; picking one greys out the
 * other so kids can't take two handles.
 *
 * Items with a `forageBox` are drawn at exactly that spot on top of the
 * background painting. Items without art yet show as placeholder cards.
 */
export function Forage({ tool, onComplete }: ForageProps) {
  const [chosen, setChosen] = useState<Record<string, MaterialVariant>>({});
  const [loriScreen, setLoriScreen] = useState(1);
  const [burst, setBurst] = useState<{ x: number; y: number; id: number } | null>(null);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const options = useMemo<ForageOption[]>(
    () =>
      tool.materials.flatMap((mat) =>
        mat.variants.map((v) => ({
          materialId: mat.id,
          category: mat.category,
          variant: v,
          cx: v.forageBox ? v.forageBox.x + v.forageBox.w / 2 : (v.forageX ?? mat.forageX),
          cy: v.forageBox ? v.forageBox.y + v.forageBox.h / 2 : (v.forageY ?? mat.forageY),
        })),
      ),
    [tool],
  );

  function handleTap(opt: ForageOption) {
    if (chosen[opt.materialId]) return;
    Sound.chime();
    const next = { ...chosen, [opt.materialId]: opt.variant };
    setChosen(next);
    setBurst({ x: opt.cx, y: opt.cy, id: Date.now() });
    setLoriScreen(Math.min(2, Math.max(0, Math.floor(opt.cx / SCREEN_WIDTH))));

    if (Object.keys(next).length >= tool.materials.length) {
      timers.current.push(
        window.setTimeout(() => {
          Sound.fanfare();
          onComplete(resolveTool(tool, next));
        }, 1800),
      );
    }
  }

  const count = Object.keys(chosen).length;
  const loriMessage =
    count === 0
      ? `Find 3 materials for the ${tool.shortName}! Look across all 3 screens!`
      : count === 1
        ? 'Great pick! Find 2 more!'
        : count === 2
          ? 'Almost there! Just 1 more to find!'
          : 'You found them all! To the workshop!';
  const spot = loriSpot(loriScreen);

  return (
    <div className="absolute inset-0 anim-wipe-in select-none">
      <AssetImage
        assetKey="bg_forest"
        className="absolute inset-0 w-full h-full object-cover"
        showLabel={false}
      />

      {options.map((opt) => {
        const picked = chosen[opt.materialId];
        const isThis = picked?.id === opt.variant.id;
        const lockedOut = Boolean(picked) && !isThis;
        return opt.variant.forageBox ? (
          <SceneItem key={opt.variant.id} opt={opt} picked={isThis} lockedOut={lockedOut} onTap={() => handleTap(opt)} />
        ) : (
          <PlaceholderItem key={opt.variant.id} opt={opt} picked={isThis} lockedOut={lockedOut} onTap={() => handleTap(opt)} />
        );
      })}

      {burst && <Sparkles key={burst.id} x={burst.x} y={burst.y} count={18} />}

      {/* Bag — the 3 material slots, bottom centre of the middle screen */}
      <div
        className="absolute z-20 flex items-center gap-8 rounded-[2rem] bg-slate-900/75 backdrop-blur-md px-10 py-4 border-4 border-white/20 shadow-2xl pointer-events-none"
        style={{ left: '50%', bottom: 24, transform: 'translateX(-50%)' }}
      >
        {tool.materials.map((mat, i) => {
          const pick = chosen[mat.id];
          return (
            <div
              key={mat.id}
              className="relative flex flex-col items-center justify-center rounded-2xl border-4 transition-all"
              style={{
                width: 170,
                height: 140,
                borderColor: pick ? '#4ade80' : 'rgba(255,255,255,0.3)',
                backgroundColor: pick ? 'rgba(74,222,128,0.2)' : 'rgba(0,0,0,0.35)',
              }}
            >
              {pick ? (
                <div className="anim-speech-pop flex flex-col items-center">
                  <div className="w-24 h-20 flex items-center justify-center">
                    <AssetImage
                      assetKey={pick.rawAsset}
                      category={mat.category}
                      className="max-w-full max-h-full object-contain"
                      showLabel={false}
                    />
                  </div>
                  <span className="text-base font-bold text-green-200 mt-1 truncate max-w-[150px]">
                    {pick.label}
                  </span>
                  <div className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-green-500 flex items-center justify-center text-white text-xl font-extrabold shadow-lg">
                    ✓
                  </div>
                </div>
              ) : (
                <>
                  <span className="text-white/50 text-5xl font-bold">?</span>
                  <span className="text-sm font-bold text-amber-200/80 mt-1 uppercase tracking-wider">
                    {i + 1}: {mat.category}
                  </span>
                </>
              )}
            </div>
          );
        })}
      </div>

      <Lori pose="talk" message={loriMessage} x={spot.x} y={spot.y} size={LORI_SIZE} bubble="right" />
    </div>
  );
}

interface ItemProps {
  opt: ForageOption;
  picked: boolean;
  lockedOut: boolean;
  onTap: () => void;
}

/** A painted item sitting in the background scene, with a generous tap area. */
function SceneItem({ opt, picked, lockedOut, onTap }: ItemProps) {
  const box = opt.variant.forageBox!;
  const hitW = Math.max(box.w + 80, MIN_HIT);
  const hitH = Math.max(box.h + 80, MIN_HIT);
  const left = opt.cx - hitW / 2;
  const top = opt.cy - hitH / 2;

  return (
    <button
      onPointerDown={onTap}
      disabled={picked || lockedOut}
      aria-label={opt.variant.label}
      className="absolute z-10"
      style={{ left, top, width: hitW, height: hitH, pointerEvents: picked || lockedOut ? 'none' : 'auto' }}
    >
      <div
        className={picked ? 'anim-collect' : lockedOut ? '' : 'anim-item-glow'}
        style={{
          position: 'absolute',
          left: box.x - left,
          top: box.y - top,
          width: box.w,
          height: box.h,
          opacity: lockedOut ? 0.35 : 1,
          filter: lockedOut ? 'grayscale(1)' : undefined,
          transition: 'opacity 0.4s, filter 0.4s',
        }}
      >
        <AssetImage assetKey={opt.variant.rawAsset} category={opt.category} className="w-full h-full" showLabel={false} />
      </div>
      {!picked && (
        <span
          className={`absolute left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full px-4 py-1 text-xl font-extrabold shadow-lg ${
            lockedOut ? 'bg-slate-800/50 text-white/50' : 'bg-slate-900/70 text-amber-100'
          }`}
          style={{ top: Math.min(hitH - 8, box.y - top + box.h + 12) }}
        >
          {opt.variant.label}
        </span>
      )}
    </button>
  );
}

/** Card used for items that don't have art in the scene yet. */
function PlaceholderItem({ opt, picked, lockedOut, onTap }: ItemProps) {
  return (
    <button
      onPointerDown={onTap}
      disabled={picked || lockedOut}
      className={`absolute z-10 flex flex-col items-center justify-center p-3 rounded-3xl transition-all duration-300 ${
        picked
          ? 'anim-collect'
          : lockedOut
            ? 'opacity-25 grayscale pointer-events-none scale-90'
            : 'anim-pulse-glow bg-black/30 border-4 border-amber-300/60 backdrop-blur-sm'
      }`}
      style={{ left: opt.cx - 110, top: opt.cy - 110, width: 220, height: 220 }}
    >
      <div className="w-full h-28 flex items-center justify-center pointer-events-none">
        <AssetImage
          assetKey={opt.variant.rawAsset}
          category={opt.category}
          className="max-w-full max-h-full object-contain drop-shadow-xl"
          showLabel={false}
        />
      </div>
      <span className="text-base font-extrabold text-white mt-2 text-center leading-tight drop-shadow-md px-2 pointer-events-none">
        {opt.variant.label}
      </span>
    </button>
  );
}

function resolveTool(tool: ToolSpec, picks: Record<string, MaterialVariant>): ResolvedTool {
  const materials = tool.materials.map((mat) => {
    const v = picks[mat.id];
    const m: ResolvedMaterial = {
      id: mat.id,
      label: mat.label,
      variantLabel: v.label,
      category: mat.category,
      rawAsset: v.rawAsset,
      shapedAsset: v.shapedAsset,
      finalAsset: v.finalAsset,
      forageX: v.forageX ?? mat.forageX,
      forageY: v.forageY ?? mat.forageY,
      station: mat.station,
      attach: v.attach,
      paintColor: v.paintColor,
    };
    return m;
  }) as [ResolvedMaterial, ResolvedMaterial, ResolvedMaterial];

  return {
    id: tool.id,
    name: tool.name,
    shortName: tool.shortName,
    originRegion: tool.originRegion,
    cardAsset: tool.cardAsset,
    finalAsset: tool.finalAsset,
    silhouetteAsset: tool.silhouetteAsset,
    materials,
    originFact: tool.originFact,
    summary: tool.summary,
  };
}
