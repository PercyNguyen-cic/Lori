import { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import Lori from '@/components/Lori';
import AssetImage from '@/components/AssetImage';
import Sparkles from '@/components/Sparkles';
import Portal from '@/components/Portal';
import ForagePortalFrame from '@/components/ForagePortalFrame';
import FlyingItem, { type Flight } from '@/components/FlyingItem';
import { Sound } from '@/game/sound';
import { SCREEN_WIDTH, STAGE_HEIGHT } from '@/game/toolData';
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
  matIndex: number;
  category: MaterialCategory;
  variant: MaterialVariant;
  /** where the sprite sits in the scene, stage px */
  box: { x: number; y: number; w: number; h: number };
  hasArt: boolean;
}

type Box = { x: number; y: number; w: number; h: number };

/** Smallest tap area around an item, so tiny pebbles are still easy to hit. */
const MIN_HIT = 240;
const LORI_SIZE = 260;
const PLACEHOLDER = 150;

/**
 * Whether the binding (station 3) is picked in the forest, on the right screen.
 * If false, that screen stays empty and the workshop uses the first binding
 * (wet rawhide).
 */
const SHOW_BINDING_IN_FOREST = true;
const forageMaterials = (tool: ToolSpec) => tool.materials.filter((m) => SHOW_BINDING_IN_FOREST || m.station !== 3);
const BAG_SLOTS = SHOW_BINDING_IN_FOREST ? 3 : 2;

/* The bag: one slot per piece, bottom centre of the middle screen. */
const SLOT_W = 230;
const SLOT_H = 170;
const SLOT_GAP = 36;
const BAG_PAD_X = 40;
const BAG_PAD_Y = 16;
const BAG_W = SLOT_W * BAG_SLOTS + SLOT_GAP * (BAG_SLOTS - 1) + BAG_PAD_X * 2;
const BAG_H = SLOT_H + BAG_PAD_Y * 2;
const BAG_X = SCREEN_WIDTH * 1.5 - BAG_W / 2;
const BAG_Y = STAGE_HEIGHT - 24 - BAG_H;
const slotCenter = (i: number) => ({
  x: BAG_X + BAG_PAD_X + SLOT_W / 2 + i * (SLOT_W + SLOT_GAP),
  y: BAG_Y + BAG_PAD_Y + SLOT_H / 2 - 10,
});

/**
 * Lori sits on the screen the child should be looking at: top-left if that's
 * clear, otherwise the first spot that doesn't cover any of the items there.
 */
const LORI_SPOTS = [
  { x: 30, y: 150 },
  { x: 1010, y: 210 },
  { x: 30, y: 560 },
  { x: 1010, y: 560 },
];
/** room Lori + her bubble take up */
const LORI_AREA = { w: 880, h: 300 };
function loriSpot(screen: number, boxes: Box[]) {
  const ox = SCREEN_WIDTH * screen;
  const clear = LORI_SPOTS.find((sp) =>
    boxes.every(
      (b) =>
        b.x + b.w < ox + sp.x - 20 || b.x > ox + sp.x + LORI_AREA.w + 20 || b.y + b.h < sp.y - 20 || b.y > sp.y + LORI_AREA.h + 20,
    ),
  );
  const sp = clear ?? LORI_SPOTS[0];
  return { x: ox + sp.x, y: sp.y };
}
/* "Let's build!": the screens dim, the portal opens in a pool of light and
   pulls everything in; each piece jumps up out of the bag first. */
const SUCK = { x: SCREEN_WIDTH * 1.5, y: 520, w: 900 };
const SUCK_FIRST_MS = 700;
const SUCK_GAP_MS = 380;
const SUCK_ITEM_MS = 1500;
const SUCK_DONE_MS = SUCK_FIRST_MS + SUCK_GAP_MS * (BAG_SLOTS - 1) + SUCK_ITEM_MS;
/** off to the workshop this long after the last piece goes in */
const SUCK_AFTER_MS = 900;

/** how long Lori's last sentence about a picked piece stays up before she moves on */
const HOLD_AFTER_LAST_MS = 4000;
const screenOf = (x: number) => Math.min(2, Math.max(0, Math.floor(x / SCREEN_WIDTH)));

/** Fit a sprite box inside the bag slot's picture area, keeping its shape. */
function slotBox(i: number, from: Box): Box {
  const c = slotCenter(i);
  const s = Math.min(130 / from.w, 95 / from.h);
  return { x: c.x - (from.w * s) / 2, y: c.y - (from.h * s) / 2, w: from.w * s, h: from.h * s };
}

/**
 * Phase 2: the child runs across all 3 screens to find one of each material.
 *
 * - Tap an item → it flies into the bag.
 * - Tap it in the bag, or tap its empty spot → it flies back.
 * - Tap the other choice of a material you already have → they swap.
 * - With all 3 in the bag, Lori asks "Let's build?" or "Swap a piece".
 * - "Let's build!" sucks the bag into a portal on the way to the workshop.
 */
export function Forage({ tool: fullTool, onComplete }: ForageProps) {
  // only the pieces picked here (see SHOW_BINDING_IN_FOREST)
  const tool = useMemo(() => ({ ...fullTool, materials: forageMaterials(fullTool) }), [fullTool]);
  const [chosen, setChosen] = useState<Record<string, MaterialVariant>>({});
  const [landed, setLanded] = useState<Record<string, boolean>>({});
  const [returning, setReturning] = useState<Record<string, boolean>>({});
  const [flights, setFlights] = useState<(Flight & { land: () => void })[]>([]);
  const [loriScreen, setLoriScreen] = useState(1);
  const [burst, setBurst] = useState<{ x: number; y: number; id: number } | null>(null);
  const [confirm, setConfirm] = useState<'ask' | 'swapping'>('ask');
  const [leaving, setLeaving] = useState(false);
  const [lastAction, setLastAction] = useState<'pick' | 'return'>('pick');
  /** the piece just picked, so Lori can talk about it */
  const [lastPick, setLastPick] = useState<MaterialVariant | null>(null);
  /** which of Lori's messages she has finished saying (glow / buttons wait for it) */
  const [doneTalking, setDoneTalking] = useState('');
  const [nextSignal, setNextSignal] = useState(0);
  /**
   * After a pick, Lori stays on that screen and finishes telling the child
   * about the piece before the screen goes dark and she flies to the next one.
   */
  const [holdScreen, setHoldScreen] = useState<number | null>(null);
  /** bumped when a piece is picked: Lori twinkles */
  const [sparkle, setSparkle] = useState(0);
  /** bumped when the last piece goes into the portal (flash of light) */
  const [suckFlash, setSuckFlash] = useState(0);
  const timers = useRef<number[]>([]);
  const flightId = useRef(0);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const options = useMemo<ForageOption[]>(
    () =>
      tool.materials.flatMap((mat, matIndex) =>
        mat.variants.map((v) => {
          const box = v.forageBox ?? {
            x: (v.forageX ?? mat.forageX) - PLACEHOLDER / 2,
            y: (v.forageY ?? mat.forageY) - PLACEHOLDER / 2,
            w: PLACEHOLDER,
            h: PLACEHOLDER,
          };
          return { materialId: mat.id, matIndex, category: mat.category, variant: v, box, hasArt: Boolean(v.forageBox) };
        }),
      ),
    [tool],
  );
  const optionFor = useCallback(
    (variantId: string) => options.find((o) => o.variant.id === variantId)!,
    [options],
  );

  const fly = useCallback((f: Omit<Flight, 'id'>, land: () => void) => {
    const id = ++flightId.current;
    setFlights((fs) => [...fs, { ...f, id, land }]);
  }, []);
  const flightsRef = useRef(flights);
  flightsRef.current = flights;
  const flightDone = useCallback((id: number) => {
    flightsRef.current.find((f) => f.id === id)?.land();
    setFlights((fs) => fs.filter((f) => f.id !== id));
  }, []);

  /** Send a chosen item back from the bag to its spot in the forest. */
  const putBack = useCallback(
    (opt: ForageOption) => {
      const vid = opt.variant.id;
      setChosen((c) => {
        const n = { ...c };
        delete n[opt.materialId];
        return n;
      });
      setLanded((l) => ({ ...l, [opt.materialId]: false }));
      setReturning((r) => ({ ...r, [vid]: true }));
      fly(
        { assetKey: opt.variant.forageAsset ?? opt.variant.rawAsset, category: opt.category, from: slotBox(opt.matIndex, opt.box), to: opt.box },
        () => setReturning((r) => ({ ...r, [vid]: false })),
      );
    },
    [fly],
  );

  /** Fly an item from the forest into its bag slot. */
  const takeIntoBag = useCallback(
    (opt: ForageOption) => {
      setChosen((c) => ({ ...c, [opt.materialId]: opt.variant }));
      setLanded((l) => ({ ...l, [opt.materialId]: false }));
      fly(
        { assetKey: opt.variant.forageAsset ?? opt.variant.rawAsset, category: opt.category, from: opt.box, to: slotBox(opt.matIndex, opt.box) },
        () => {
          setLanded((l) => ({ ...l, [opt.materialId]: true }));
          Sound.pop();
        },
      );
    },
    [fly],
  );

  function tapItem(opt: ForageOption) {
    if (leaving) return;
    const current = chosen[opt.materialId];
    if (current?.id === opt.variant.id) return;
    // can't swap while the current piece is still flying
    if (current && !landed[opt.materialId]) return;
    Sound.chime();
    if (current) putBack(optionFor(current.id)); // swap
    takeIntoBag(opt);
    setBurst({ x: opt.box.x + opt.box.w / 2, y: opt.box.y + opt.box.h / 2, id: Date.now() });
    setLoriScreen(screenOf(opt.box.x + opt.box.w / 2));
    setLastAction('pick');
    setLastPick(opt.variant);
    setSparkle((n) => n + 1);
    const bagFull = tool.materials.every((m) => m.id === opt.materialId || chosen[m.id]);
    setHoldScreen(bagFull ? null : screenOf(opt.box.x + opt.box.w / 2));
  }

  function tapReturn(materialId: string) {
    const v = chosen[materialId];
    if (!v || leaving || !landed[materialId]) return;
    Sound.whoosh();
    const opt = optionFor(v.id);
    putBack(opt);
    setLoriScreen(screenOf(opt.box.x + opt.box.w / 2));
    setLastAction('return');
    setLastPick(null);
    setHoldScreen(null);
  }

  const count = Object.keys(chosen).length;
  const full = count === tool.materials.length && tool.materials.every((m) => landed[m.id]);

  // Every time the bag fills up again, Lori asks again.
  useEffect(() => {
    if (full) setConfirm('ask');
  }, [full]);

  function letsBuild() {
    if (!full || leaving) return;
    setLeaving(true);
    Sound.portalOpen();
    tool.materials.forEach((_, i) => {
      const start = SUCK_FIRST_MS + i * SUCK_GAP_MS;
      timers.current.push(window.setTimeout(() => Sound.boing(), start));
      timers.current.push(window.setTimeout(() => Sound.slurp(), start + SUCK_ITEM_MS * 0.6));
    });
    timers.current.push(
      window.setTimeout(() => {
        Sound.sparkle();
        setSuckFlash(Date.now());
      }, SUCK_DONE_MS),
    );
    timers.current.push(
      window.setTimeout(() => {
        Sound.fanfare();
        onComplete(resolveTool(fullTool, chosen));
      }, SUCK_DONE_MS + SUCK_AFTER_MS),
    );
  }

  // each piece jumps up out of the bag, hangs over the portal, then spirals in
  const slotArt = useRef<(HTMLDivElement | null)[]>([]);
  useEffect(() => {
    if (!leaving) return;
    const anims = slotArt.current.map((el, i) => {
      if (!el) return null;
      const c = slotCenter(i);
      const dx = SUCK.x - c.x;
      const dy = SUCK.y - c.y;
      const side = i - (BAG_SLOTS - 1) / 2;
      return el.animate(
        [
          { offset: 0, transform: 'translate(0, 0) scale(1) rotate(0deg)' },
          { offset: 0.1, transform: 'translate(0, 14px) scale(1.2, 0.75) rotate(0deg)', easing: 'cubic-bezier(0.2, 0.8, 0.3, 1)' },
          { offset: 0.36, transform: `translate(${dx * 0.35 + side * 120}px, ${dy - 330}px) scale(1.7) rotate(${-14 * Math.sign(side || 1)}deg)`, easing: 'ease-in-out' },
          { offset: 0.52, transform: `translate(${dx * 0.8 + side * 60}px, ${dy - 300}px) scale(1.6) rotate(${12 * Math.sign(side || 1)}deg)`, easing: 'ease-in' },
          { offset: 0.72, transform: `translate(${dx + 130}px, ${dy - 110}px) scale(1.0) rotate(220deg)` },
          { offset: 0.86, transform: `translate(${dx - 70}px, ${dy - 30}px) scale(0.5) rotate(440deg)` },
          { offset: 1, transform: `translate(${dx}px, ${dy}px) scale(0) rotate(660deg)`, opacity: 0 },
        ],
        { duration: SUCK_ITEM_MS, delay: SUCK_FIRST_MS + i * SUCK_GAP_MS, fill: 'both', easing: 'linear' },
      );
    });
    return () => anims.forEach((a) => a?.cancel());
  }, [leaving]);

  /* Which screen to look at: the next material still to pick, one at a time. */
  const activeIdx = tool.materials.findIndex((m) => !chosen[m.id]);
  const matScreen = tool.materials.map((m) =>
    screenOf(options.filter((o) => o.materialId === m.id).reduce((a, o) => a + o.box.x + o.box.w / 2, 0) / 2),
  );
  const holding = holdScreen !== null && !full && !leaving;
  const focusAll = !holding && (full || activeIdx < 0 || leaving);
  const lit = (screen: number) => (holding ? screen === holdScreen : focusAll || matScreen[activeIdx] === screen);
  const activeMat = activeIdx >= 0 ? tool.materials[activeIdx] : null;
  const pickPrompt = activeMat ? `Now pick ONE ${activeMat.noun}. Choose one of the two!` : '';

  const loriMessage: string[] = leaving
    ? ['Into my time portal! Off to the workshop!']
    : holding && lastPick
      ? [`${lastPick.label}! ${lastPick.loriSays ?? 'Great choice!'}`]
      : [
        // (other picks were already explained while she held on their screen)
        ...(lastPick && full ? [`${lastPick.label}! ${lastPick.loriSays ?? 'Great choice!'}`] : []),
        ...(full
          ? [
              confirm === 'ask'
                ? 'Do you like your pieces? Swap one, or let’s build!'
                : 'Tap a piece in your bag, or the other choice, to swap it!',
            ]
          : count === 0 && lastAction === 'pick'
            ? [
                `Let’s build a ${tool.shortName}! We need ${tool.materials.length === 2 ? 'two' : 'three'} pieces.`,
                `First, pick ONE ${activeMat?.noun}. Choose one of the two!`,
              ]
            : lastAction === 'return'
              ? ['Put back!', pickPrompt]
              : activeMat
                ? [pickPrompt]
                : []),
      ];
  const loriScreenNow = holding ? (holdScreen ?? 0) : focusAll ? loriScreen : matScreen[activeIdx];
  const loriSig = loriMessage.join('|');
  const loriDone = doneTalking === loriSig;

  // Lori's on her last sentence about the piece: give the child time to read
  // it, then move on (a tap moves on straight away).
  useEffect(() => {
    if (!holding || !loriDone) return;
    const t = window.setTimeout(() => setHoldScreen(null), HOLD_AFTER_LAST_MS);
    return () => clearTimeout(t);
  }, [holding, loriDone]);
  const spot = loriSpot(
    loriScreenNow,
    options.map((o) => o.box),
  );

  return (
    <div
      className="absolute inset-0 anim-wipe-in select-none"
      onPointerDown={(e) => {
        // tapping empty forest turns Lori's pages (or, on her last one, moves on)
        if ((e.target as HTMLElement).closest('button')) return;
        if (holding && loriDone) setHoldScreen(null);
        else setNextSignal((n) => n + 1);
      }}
    >
      <AssetImage
        assetKey={`bg_forest_${tool.id}`}
        fallbackKey="bg_forest"
        className="absolute inset-0 w-full h-full object-cover"
        showLabel={false}
      />
      <ForagePortalFrame />

      {options.map((opt) => {
        const pick = chosen[opt.materialId];
        const isThis = pick?.id === opt.variant.id;
        const hidden = isThis || returning[opt.variant.id];
        const swapTarget = Boolean(pick) && !isThis;
        return (
          <SceneItem
            key={opt.variant.id}
            opt={opt}
            hidden={Boolean(hidden)}
            ghost={isThis && Boolean(landed[opt.materialId])}
            swapTarget={swapTarget}
            glow={loriDone}
            disabled={leaving || !lit(screenOf(opt.box.x + opt.box.w / 2)) || (!full && !isThis && opt.matIndex !== activeIdx)}
            onTap={() => (isThis ? tapReturn(opt.materialId) : tapItem(opt))}
          />
        );
      })}

      {/* Dim the screens the child doesn't need right now */}
      {[0, 1, 2].map((sc) => (
        <div
          key={sc}
          className="absolute pointer-events-none"
          style={{
            left: SCREEN_WIDTH * sc,
            top: 0,
            width: SCREEN_WIDTH,
            height: STAGE_HEIGHT,
            zIndex: 15,
            background: 'rgba(10, 8, 20, 0.62)',
            opacity: lit(sc) ? 0 : 1,
            transition: 'opacity 0.7s ease',
          }}
        />
      ))}

      {/* What to do on this screen */}
      {activeMat && !full && !leaving && !holding && (
        <div
          key={activeMat.id}
          className="absolute anim-bubble-bounce flex flex-col items-center text-center rounded-[2rem] px-10 py-3"
          style={{
            left: SCREEN_WIDTH * matScreen[activeIdx] + SCREEN_WIDTH / 2 - 330,
            top: 18,
            width: 660,
            zIndex: 30,
            background: 'rgba(22, 101, 52, 0.92)',
            border: '5px solid #3b2a1e',
            boxShadow: '6px 8px 0 rgba(59,42,30,0.35)',
          }}
        >
          <span className="text-[2rem] font-extrabold tracking-widest text-green-200">
            STEP {activeIdx + 1} OF {tool.materials.length}
          </span>
          <span className="text-5xl font-extrabold text-white leading-tight">Pick ONE {activeMat.noun}</span>
          <span className="text-[2rem] font-bold text-amber-200">Choose 1 of these 2</span>
        </div>
      )}

      {burst && <Sparkles key={burst.id} x={burst.x} y={burst.y} count={16} />}

      {/* "Let's build!": everything dims except a pool of light round the portal */}
      {leaving && <PortalSpotlight />}
      <Portal x={SUCK.x} y={SUCK.y} w={SUCK.w} open={leaving} zIndex={19} />
      {leaving && <SuckStreaks />}
      {suckFlash > 0 && (
        <>
          <div
            key={suckFlash}
            className="absolute rounded-[50%] pointer-events-none anim-suck-flash"
            style={{ left: SUCK.x - 450, top: SUCK.y - 300, width: 900, height: 600, zIndex: 24 }}
          />
          <Sparkles key={`s${suckFlash}`} x={SUCK.x} y={SUCK.y - 40} count={30} />
        </>
      )}

      {/* Bag (fades once everything has gone into the portal) */}
      <div
        className="absolute rounded-[2rem] bg-slate-900/75 backdrop-blur-md border-4 border-white/20 shadow-2xl"
        style={{
          left: BAG_X - 4,
          top: BAG_Y - 4,
          width: BAG_W + 8,
          height: BAG_H + 8,
          zIndex: 20,
          opacity: suckFlash ? 0 : 1,
          transition: 'opacity 0.5s',
        }}
      />
      {tool.materials.map((mat, i) => {
        const pick = chosen[mat.id];
        const shown = pick && landed[mat.id];
        const c = slotCenter(i);
        return (
          <button
            key={mat.id}
            onPointerDown={() => tapReturn(mat.id)}
            disabled={!shown || leaving}
            className="absolute flex flex-col items-center justify-center rounded-2xl border-4 transition-[colors,opacity] duration-500"
            style={{
              left: c.x - SLOT_W / 2,
              top: BAG_Y + BAG_PAD_Y,
              width: SLOT_W,
              height: SLOT_H,
              // above the portal streaks while the pieces jump in
              zIndex: leaving ? 23 : 21,
              opacity: suckFlash ? 0 : 1,
              borderColor: shown ? '#4ade80' : 'rgba(255,255,255,0.3)',
              backgroundColor: shown ? 'rgba(74,222,128,0.2)' : 'rgba(0,0,0,0.35)',
            }}
          >
            {shown ? (
              <div className="flex flex-col items-center">
                <div
                  ref={(el) => {
                    slotArt.current[i] = el;
                  }}
                  className="w-[130px] h-[95px] flex items-center justify-center"
                  style={{ position: 'relative', zIndex: 25 }}
                >
                  <AssetImage
                    assetKey={pick.rawAsset}
                    category={mat.category}
                    className="max-w-full max-h-full object-contain"
                    showLabel={false}
                  />
                </div>
                <span
                  className="text-[1.6rem] leading-tight font-extrabold text-green-200 mt-1 truncate max-w-[215px]"
                  style={{ opacity: leaving ? 0 : 1, transition: 'opacity 0.3s' }}
                >
                  {pick.label}
                </span>
                {!leaving && (
                  <div className="absolute -top-4 -right-4 w-14 h-14 rounded-full bg-sky-500 border-4 border-white flex items-center justify-center text-white text-3xl font-extrabold shadow-lg">
                    ↩
                  </div>
                )}
              </div>
            ) : (
              <>
                <span className="text-white/50 text-6xl font-bold">?</span>
                <span className="text-xl font-extrabold text-amber-200/90 mt-1 uppercase tracking-wide">
                  {i + 1}: {mat.noun}
                </span>
              </>
            )}
          </button>
        );
      })}

      {flights.map((f) => (
        <FlyingItem key={f.id} flight={f} onDone={flightDone} />
      ))}

      <Lori
        pose={full ? 'wave' : 'talk'}
        message={loriMessage}
        x={spot.x}
        y={spot.y}
        size={LORI_SIZE}
        bubble="right"
        onLastPage={() => setDoneTalking(loriSig)}
        nextSignal={nextSignal}
        sparkleSignal={sparkle}
      />

      {/* Lori's question, under her so it's on the screen the kid is at.
          The confirm button is on the right, the other choice on the left. */}
      {full && !leaving && loriDone && (
        <div
          className="absolute flex items-center gap-6 anim-bubble-bounce"
          style={{
            left: spot.x + 30,
            top: spot.y + 300,
            zIndex: 41,
            transition: 'left 1.7s cubic-bezier(0.37, 0, 0.63, 1), top 1.7s cubic-bezier(0.37, 0, 0.63, 1)',
          }}
        >
          <button
            onPointerDown={() => {
              if (confirm !== 'ask') return;
              Sound.pop();
              setConfirm('swapping');
            }}
            className="rounded-full bg-gradient-to-r from-sky-400 to-blue-500 px-8 py-5 text-3xl font-extrabold text-white shadow-2xl border-4 border-white/70"
            style={{ visibility: confirm === 'ask' ? 'visible' : 'hidden' }}
          >
            Swap a piece
          </button>
          <button
            onPointerDown={letsBuild}
            className="anim-play-pulse rounded-full bg-gradient-to-r from-green-400 to-emerald-500 px-10 py-5 text-4xl font-extrabold text-white shadow-2xl border-4 border-white/70"
          >
            Let’s build! ➜
          </button>
        </div>
      )}
    </div>
  );
}

interface ItemProps {
  opt: ForageOption;
  /** picked (in the bag) or flying back */
  hidden: boolean;
  /** show a faint "put back" ghost where the picked item was */
  ghost: boolean;
  /** the other choice of a material already in the bag */
  swapTarget: boolean;
  /** glow only once Lori has finished explaining */
  glow: boolean;
  disabled: boolean;
  onTap: () => void;
}

/** An item in the forest scene (your art, or a placeholder card), with a generous tap area. */
function SceneItem({ opt, hidden, ghost, swapTarget, glow, disabled, onTap }: ItemProps) {
  const { box } = opt;
  const hitW = Math.max(box.w + 80, MIN_HIT);
  const hitH = Math.max(box.h + 80, MIN_HIT);
  const left = box.x + box.w / 2 - hitW / 2;
  const top = box.y + box.h / 2 - hitH / 2;
  const tappable = !disabled && (!hidden || ghost);

  // keep the name tag on the item's own screen, never across a screen edge
  const labelText = ghost ? '↩ Put back' : swapTarget ? `⇄ Swap: ${opt.variant.label}` : opt.variant.label;
  const halfLabel = labelText.length * 6.5 + 24;
  const cx = box.x + box.w / 2;
  const sc = screenOf(cx);
  const labelCenter = Math.min(Math.max(cx, SCREEN_WIDTH * sc + halfLabel + 12), SCREEN_WIDTH * (sc + 1) - halfLabel - 12);

  return (
    <button
      onPointerDown={tappable ? onTap : undefined}
      aria-label={opt.variant.label}
      className="absolute"
      style={{ left, top, width: hitW, height: hitH, zIndex: 10, pointerEvents: tappable ? 'auto' : 'none' }}
    >
      <div
        className={hidden ? (ghost ? 'anim-ghost-pulse' : '') : swapTarget || disabled || !glow ? '' : 'anim-item-glow'}
        style={{
          position: 'absolute',
          left: box.x - left,
          top: box.y - top,
          width: box.w,
          height: box.h,
          opacity: hidden ? (ghost ? undefined : 0) : swapTarget ? 0.55 : 1,
          filter: hidden && ghost ? 'grayscale(1) brightness(1.8)' : swapTarget ? 'grayscale(0.7)' : undefined,
          transition: 'opacity 0.3s, filter 0.3s',
        }}
      >
        {opt.hasArt ? (
          <AssetImage assetKey={opt.variant.forageAsset ?? opt.variant.rawAsset} category={opt.category} className="w-full h-full" showLabel={false} />
        ) : (
          <div className="w-full h-full rounded-3xl bg-black/30 border-4 border-amber-300/60 p-3 flex items-center justify-center">
            <AssetImage
              assetKey={opt.variant.rawAsset}
              category={opt.category}
              className="max-w-full max-h-full object-contain"
              style={{ width: '100%', height: '100%' }}
              showLabel={false}
            />
          </div>
        )}
      </div>
      {(!hidden || ghost) && (
        <span
          className={`absolute -translate-x-1/2 whitespace-nowrap rounded-full px-6 py-2 text-[2.1rem] leading-tight font-extrabold shadow-lg ${
            ghost ? 'bg-sky-600/90 text-white' : swapTarget ? 'bg-slate-800/70 text-white/80' : 'bg-slate-900/70 text-amber-100'
          }`}
          style={{ top: Math.min(hitH - 8, box.y - top + box.h + 12), left: labelCenter - left }}
        >
          {labelText}
        </span>
      )}
    </button>
  );
}

function resolveTool(tool: ToolSpec, picks: Record<string, MaterialVariant>): ResolvedTool {
  const materials = tool.materials.map((mat) => {
    // pieces not picked in the forest (the binding, for now) use their first choice
    const v = picks[mat.id] ?? mat.variants[0];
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
      workshopAsset: v.workshopAsset,
      paintColor: v.paintColor,
      loriSays: v.loriSays,
      chipStages: v.chipStages,
      chipFrom: v.chipFrom,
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

/** Dims all three screens except a pool of light around the portal. */
function PortalSpotlight() {
  return (
    <>
      <div
        className="absolute inset-0 pointer-events-none anim-fade-in"
        style={{
          zIndex: 18,
          background: `radial-gradient(ellipse 760px 520px at ${SUCK.x}px ${SUCK.y}px, rgba(4,10,24,0) 0%, rgba(4,10,24,0.25) 45%, rgba(4,10,24,0.66) 100%)`,
        }}
      />
      {/* light rising out of the portal */}
      <div
        className="absolute pointer-events-none anim-portal-beam"
        style={{
          left: SUCK.x - 330,
          top: SUCK.y - 760,
          width: 660,
          height: 780,
          zIndex: 18,
          background: 'linear-gradient(to top, rgba(167,243,208,0.55), rgba(72,183,158,0.18) 55%, transparent)',
          clipPath: 'polygon(18% 100%, 82% 100%, 100% 0, 0 0)',
          mixBlendMode: 'screen',
        }}
      />
    </>
  );
}

/** Streaks of light being pulled into the portal from all around. */
const STREAKS = 36;
function SuckStreaks() {
  return (
    <div className="absolute pointer-events-none" style={{ left: SUCK.x, top: SUCK.y, zIndex: 22 }}>
      {Array.from({ length: STREAKS }, (_, i) => {
        const a = (i / STREAKS) * Math.PI * 2 + (i % 3) * 0.2;
        const r = 520 + (i % 4) * 90;
        const sx = Math.cos(a) * r;
        const sy = Math.sin(a) * r * 0.42;
        const rot = (Math.atan2(sy, sx) * 180) / Math.PI;
        return (
          <span
            key={i}
            className="absolute anim-suck-streak"
            style={
              {
                left: -40,
                top: -4,
                width: 80 + (i % 3) * 30,
                height: 8,
                borderRadius: 8,
                background: i % 2 ? 'linear-gradient(to right, #ffffff, rgba(167,243,208,0))' : 'linear-gradient(to right, #a7f3d0, rgba(72,183,158,0))',
                '--sx': `${sx}px`,
                '--sy': `${sy}px`,
                '--rot': `${rot}deg`,
                animationDelay: `${-(i * 0.137) % 1.1}s`,
              } as React.CSSProperties
            }
          />
        );
      })}
    </div>
  );
}
