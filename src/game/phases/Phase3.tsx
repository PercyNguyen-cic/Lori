import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import Lori from '@/components/Lori';
import AssetImage, { CATEGORY_COLORS } from '@/components/AssetImage';
import Assembly, { useAssemblyLayout, OVERLAY_PAD, CHIP_CLIPS } from '@/components/Assembly';
import PaintLayer, { type MaskSprite } from '@/components/PaintLayer';
import Sparkles from '@/components/Sparkles';
import StoneFlakes from '@/components/StoneFlakes';
import Portal from '@/components/Portal';
import { Sound } from '@/game/sound';
import { useAsset, useSpriteColor } from '@/game/assets';
import { TAPS_TO_SHAPE, STAGE_WIDTH, STAGE_HEIGHT, SCREEN_WIDTH } from '@/game/toolData';
import type { ResolvedTool, PhaseStep } from '@/game/types';

interface AssembleProps {
  tool: ResolvedTool;
  /** receives a PNG of the child's binding strokes */
  onComplete: (paintPng: string | null) => void;
}

const STATION_X = [960, 2880, 4800]; // centre of each screen
/**
 * TRY-OUT: how the workshop looks.
 *   'conveyor' — the factory: workshop background + a conveyor belt.
 *   'portal'   — the title screen's swirly background; each piece rides on its own portal.
 */
const WORKSHOP_LOOK: 'conveyor' | 'portal' = 'portal';
const BELT_Y = 700;
const BELT_H = 120;
/** pieces rest with their bottom edge here */
const TOOL_BOTTOM = BELT_Y + 30;
const TOOL_MAX_W = 520;
const TOOL_MAX_H = 400;
/** the stone is drawn at least this big while it's being chipped / dragged */
const STONE_WORK = 210;
const BELT_MS = 1700;
const LORI_SIZE = 260;
/** how close (stage px) the stone must be dropped to its spot on the handle */
const SNAP_DIST = 220;
/** binding zone radius around the joint (stage px) */
const PAINT_RADIUS = 150;
/** how far the binding may stray from the tool (stage px) */
const PAINT_REACH = 34;
/** how much string (stage px of stroke) before the Done button shows */
const DONE_AFTER_PX = 250;
/** portal heights above each station */
const PORTAL_Y = [300, 260, 170];
const PORTAL_OPEN_MS = 450;
const PORTAL_CLOSE_MS = 1350;

/** where the chipped stone waits on the belt at Station 2 (left of the handle) */
const STONE_WAIT_X = STATION_X[1] - 560;
const STONE_FLAKES = ['#9ca3af', '#d1d5db', '#6b7280', '#e5e7eb', '#a8a29e'];

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

/**
 * Phase 3: Lori's workshop. Each piece drops out of a portal at its station.
 *   Station 1 — the stone drops in; tap it to chip it into shape.
 *   Station 2 — the belt carries the stone over, the handle drops in; drag
 *               the stone onto the glowing spot on the handle.
 *   Station 3 — the binding drops in; rub the joint to paint it on.
 */
export function Assemble({ tool, onComplete }: AssembleProps) {
  const [mat1, mat2, mat3] = tool.materials;
  const [step, setStep] = useState<PhaseStep>('shape');
  const [station, setStation] = useState(0);
  const [tapCount, setTapCount] = useState(0);
  const [shaped, setShaped] = useState(false);
  const [stoneReady, setStoneReady] = useState(false);
  const [attached, setAttached] = useState(false);
  const [bound, setBound] = useState(false);
  const [moving, setMoving] = useState(false);
  const [wobble, setWobble] = useState(0);
  const [stoneX, setStoneX] = useState(STATION_X[0]);
  const [toolX, setToolX] = useState(STATION_X[1]);
  const [beltOffset, setBeltOffset] = useState(0);
  const [drag, setDrag] = useState<{ id: number; x: number; y: number } | null>(null);
  const [burst, setBurst] = useState<{ x: number; y: number; id: number; flakes?: boolean } | null>(null);
  const [paintPng, setPaintPng] = useState<string | null>(null);
  const [drawnPx, setDrawnPx] = useState(0);
  const [finishSignal, setFinishSignal] = useState(0);
  const [chips, setChips] = useState<{ x: number; y: number; angle: number; id: number }[]>([]);
  const [portal, setPortal] = useState<{ x: number; y: number; open: boolean }>({ x: STATION_X[0], y: PORTAL_Y[0], open: false });
  /** which pieces have dropped out of a portal: stone, handle, binding */
  const [arrived, setArrived] = useState([false, false, false]);
  const toolXRef = useRef(STATION_X[1]);
  const beltRef = useRef(0);
  const rafRef = useRef(0);
  const timers = useRef<number[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);

  /** Open a portal, drop piece `idx` out of it, then close it. */
  const dropFrom = useCallback(
    (idx: number, x: number, onSettled: () => void) => {
      setPortal({ x, y: PORTAL_Y[idx], open: true });
      Sound.whoosh();
      later(() => {
        setArrived((a) => a.map((v, i) => (i === idx ? true : v)));
        Sound.pop();
      }, PORTAL_OPEN_MS);
      later(() => setPortal((p) => ({ ...p, open: false })), PORTAL_CLOSE_MS);
      later(onSettled, PORTAL_CLOSE_MS + 100);
    },
    [later],
  );

  // Arriving from the forest: the stone drops out of the portal at Station 1.
  useEffect(() => {
    const t = window.setTimeout(() => dropFrom(0, STATION_X[0], () => setStoneReady(true)), 500);
    return () => clearTimeout(t);
  }, [dropFrom]);

  useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  /* ── Sizes & positions ── */
  const layout = useAssemblyLayout(tool, TOOL_MAX_W, TOOL_MAX_H, attached);
  const toolLeft = toolX - layout.w / 2;
  const toolTop = TOOL_BOTTOM - layout.h;
  const target = { x: toolLeft + layout.attach.x, y: toolTop + layout.attach.y };

  /* The stone's pictures in order: raw → chip stages → final shaped.
     Each tap shows the next one (falling back to the raw stone with its
     corners clipped off if that picture doesn't exist yet). */
  const stoneStages = [mat2.rawAsset, ...(mat2.chipStages ?? [])];
  /** one tap per chip-stage picture, plus one for the final shape */
  const tapsToShape = mat2.chipStages?.length ? mat2.chipStages.length + 1 : TAPS_TO_SHAPE;
  const stageIdx = shaped ? -1 : Math.min(tapCount, stoneStages.length - 1);
  const stoneKeys = shaped
    ? [mat2.shapedAsset, ...stoneStages.slice().reverse()].filter((k): k is string => Boolean(k))
    : stoneStages.slice(0, stageIdx + 1).reverse();
  const stoneArt = useAsset(stoneKeys);
  const rawStone = useAsset([mat2.rawAsset]);
  // one scale for every stage (from the raw stone), so the stone visibly loses pieces
  const stoneScale = rawStone.asset ? STONE_WORK / Math.max(rawStone.asset.w, rawStone.asset.h) : 1;
  const stoneW = stoneArt.asset ? stoneArt.asset.w * stoneScale : 180;
  const stoneH = stoneArt.asset ? stoneArt.asset.h * stoneScale : 180;
  const onRawArt = !stoneArt.asset || stoneArt.asset.key === mat2.rawAsset;
  const stoneClip = onRawArt ? CHIP_CLIPS[Math.min(tapCount, CHIP_CLIPS.length - 1)] : 'none';
  const stoneColor = useSpriteColor([mat2.rawAsset], '#9ca3af');
  const stoneCenter = drag ? { x: drag.x, y: drag.y } : { x: stoneX, y: TOOL_BOTTOM - stoneH / 2 };

  const paintColor = useSpriteColor(
    [mat3.rawAsset],
    mat3.paintColor ?? CATEGORY_COLORS[mat3.category].bg,
  );

  /* Slide the belt from one x to another, moving whatever rides on it. */
  const runBelt = useCallback(
    (from: number, to: number, toStation: number, onFrame: (x: number) => void, onArrive: () => void) => {
      const t0 = performance.now();
      const off0 = beltRef.current;
      setMoving(true);
      setStation(toStation);
      const tick = (now: number) => {
        const t = Math.min(1, (now - t0) / BELT_MS);
        const x = from + (to - from) * easeInOut(t);
        onFrame(x);
        beltRef.current = off0 + (x - from);
        setBeltOffset(beltRef.current);
        if (t < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          setMoving(false);
          onArrive();
        }
      };
      rafRef.current = requestAnimationFrame(tick);
    },
    [],
  );

  /* Stage coords from a pointer event (the stage is scaled to fit the window). */
  const toStage = (e: React.PointerEvent) => {
    const rect = stageRef.current!.getBoundingClientRect();
    const scale = rect.width / STAGE_WIDTH;
    return { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale };
  };

  /* ── Station 1: tap the stone to chip it ── */
  function chipTap(e: React.PointerEvent) {
    if (shaped || moving || !stoneReady) return;
    Sound.chip();
    // flakes fly off the part of the stone this tap chips away
    const from = mat2.chipFrom?.[tapCount];
    const cx = stoneX;
    const cy = TOOL_BOTTOM - stoneH / 2;
    const fx = from ? cx + (from.x - 0.5) * stoneW : toStage(e).x;
    const fy = from ? cy + (from.y - 0.5) * stoneH : toStage(e).y;
    const ang = Math.hypot(fx - cx, fy - cy) > 8 ? Math.atan2(fy - cy, fx - cx) : -Math.PI / 2;
    setChips((c) => [...c.slice(-3), { x: fx, y: fy, angle: ang, id: Date.now() + Math.random() }]);
    setWobble((w) => (w > 0 ? -1 : 1));
    later(() => setWobble(0), 140);
    const next = tapCount + 1;
    setTapCount(next);
    if (next >= tapsToShape) {
      setShaped(true);
      Sound.snap();
      later(
        () =>
          runBelt(STATION_X[0], STONE_WAIT_X, 1, setStoneX, () =>
            dropFrom(1, STATION_X[1], () => setStep('attach')),
          ),
        900,
      );
    }
  }

  /* ── Station 2: drag the stone onto the handle ── */
  function stoneDown(e: React.PointerEvent) {
    if (step === 'shape') return chipTap(e);
    if (step !== 'attach' || attached || drag) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toStage(e);
    setDrag({ id: e.pointerId, x: p.x, y: p.y });
    Sound.pop();
  }
  function stoneMove(e: React.PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const p = toStage(e);
    setDrag({ id: e.pointerId, x: p.x, y: p.y });
  }
  function stoneUp(e: React.PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const dist = Math.hypot(drag.x - target.x, drag.y - target.y);
    setDrag(null);
    if (dist < SNAP_DIST) {
      Sound.snap();
      setAttached(true);
      setBurst({ x: target.x, y: target.y, id: Date.now() });
      setChips((c) => [...c.slice(-3), { x: target.x, y: target.y, angle: -Math.PI / 2, id: Date.now() + Math.random() }]);
      later(
        () =>
          runBelt(
            STATION_X[1],
            STATION_X[2],
            2,
            (x) => {
              toolXRef.current = x;
              setToolX(x);
            },
            // nothing drops out for the binding (it's drawn on), so no portal here
            () => {
              setArrived((arr) => arr.map((v, i) => (i === 2 ? true : v)));
              later(() => setStep('bind'), 300);
            },
          ),
        1000,
      );
    }
  }

  /* ── Station 3: paint the binding ── */
  const overlayW = Math.round(layout.w * (1 + OVERLAY_PAD * 2));
  const overlayH = Math.round(layout.h * (1 + OVERLAY_PAD * 2));
  const padX = layout.w * OVERLAY_PAD;
  const padY = layout.h * OVERLAY_PAD;
  const paintTarget = useMemo(
    () => ({ x: layout.attach.x + padX, y: layout.attach.y + padY, r: PAINT_RADIUS }),
    [layout.attach.x, layout.attach.y, padX, padY],
  );
  const paintSprites = useMemo<MaskSprite[]>(() => {
    const out: MaskSprite[] = [];
    if (layout.composite) return [{ src: layout.composite.path, x: padX, y: padY, w: layout.w, h: layout.h }];
    if (layout.handleAsset) out.push({ src: layout.handleAsset.path, x: padX, y: padY, w: layout.w, h: layout.h });
    if (layout.bitAsset)
      out.push({ src: layout.bitAsset.path, x: padX + layout.bit.x, y: padY + layout.bit.y, w: layout.bit.w, h: layout.bit.h });
    return out;
  }, [layout.composite, layout.handleAsset, layout.bitAsset, layout.w, layout.h, layout.bit.x, layout.bit.y, layout.bit.w, layout.bit.h, padX, padY]);
  const handlePaintDone = useCallback(
    (png: string) => {
      setPaintPng(png);
      setBound(true);
      Sound.sparkle();
      setBurst({ x: toolXRef.current, y: TOOL_BOTTOM - 200, id: Date.now() });
      // the museum screen plays the big fanfare
      later(() => onComplete(png), 2200);
    },
    [later, onComplete],
  );

  /* ── Lori ── */
  const loriMessage = !stoneReady
    ? `Welcome to my workshop! Here comes your ${mat2.variantLabel}!`
    : !shaped
      ? `Tap the ${mat2.variantLabel} ${tapsToShape} times to chip it into shape!`
      : step === 'shape'
        ? station === 1 && !moving
          ? `Here comes your ${mat1.variantLabel}!`
          : 'Nice chipping! Off to the next station!'
        : step === 'attach' && !attached
          ? `Drag your ${mat2.variantLabel} onto the glowing spot on the ${tool.id === 'arrow' ? 'shaft' : 'handle'}!`
          : step !== 'bind'
            ? 'Perfect fit! Off to the binding station!'
            : bound
              ? 'Beautiful! Your tool is complete!'
              : drawnPx >= DONE_AFTER_PX
                ? [`Keep drawing the ${mat3.variantLabel} with your finger, or tap Done when it’s tied on tight!`]
                : [
                    `Now tie it together! Use your finger to draw the ${mat3.variantLabel} right where the stone meets the ${tool.id === 'arrow' ? 'shaft' : 'handle'}.`,
                    'Rub your finger back and forth over the glowing circle to wrap it round!',
                  ];

  const strip = useAsset(['conveyor_strip']);
  const stripShift = ((beltOffset % STAGE_WIDTH) + STAGE_WIDTH) % STAGE_WIDTH;

  return (
    <div ref={stageRef} className="absolute inset-0 anim-wipe-in select-none">
      <AssetImage
        assetKey={WORKSHOP_LOOK === 'portal' ? 'menu_background' : 'bg_conveyor'}
        className="absolute inset-0 w-full h-full object-cover"
        showLabel={false}
      />

      {/* Portal look: the handle and the stone each ride on a portal instead of the belt */}
      {WORKSHOP_LOOK === 'portal' && arrived[1] && layout.ready && (
        <Portal x={toolX} y={TOOL_BOTTOM - 10} w={Math.max(380, layout.w * 0.9)} open zIndex={9} />
      )}
      {WORKSHOP_LOOK === 'portal' && arrived[0] && !attached && (
        <Portal x={stoneX} y={TOOL_BOTTOM - 10} w={Math.max(300, stoneW * 2.2)} open zIndex={9} />
      )}

      {/* Conveyor belt — two copies side by side so it never shows a gap
          while sliding right. Add conveyor_strip.png to replace the stripes. */}
      <div
        className="absolute pointer-events-none overflow-hidden"
        style={{ left: 0, top: BELT_Y, width: STAGE_WIDTH, height: BELT_H, zIndex: 5, display: WORKSHOP_LOOK === 'portal' ? 'none' : undefined }}
      >
        <div
          className="absolute top-0 flex"
          style={{ left: -STAGE_WIDTH, width: STAGE_WIDTH * 2, height: BELT_H, transform: `translateX(${stripShift}px)` }}
        >
          {[0, 1].map((i) =>
            strip.asset ? (
              <img key={i} src={strip.asset.path} alt="" className="shrink-0 object-cover" style={{ width: STAGE_WIDTH, height: BELT_H }} draggable={false} />
            ) : (
              <div
                key={i}
                className="shrink-0"
                style={{
                  width: STAGE_WIDTH,
                  height: BELT_H,
                  background:
                    'repeating-linear-gradient(90deg, #3f3f46 0 70px, #52525b 70px 140px), #3f3f46',
                  boxShadow: 'inset 0 10px 0 #71717a, inset 0 -14px 0 #27272a',
                }}
              />
            ),
          )}
        </div>
      </div>

      {/* Station labels (below the belt) */}
      {['Shape', 'Attach', 'Bind'].map((label, i) => (
        <div
          key={label}
          className="absolute text-center"
          style={{ left: STATION_X[i] - 300, top: BELT_Y + BELT_H + 30, width: 600, zIndex: 6 }}
        >
          <div
            className={`inline-block rounded-2xl px-8 py-3 border-4 transition-colors ${
              station === i && !moving ? 'bg-amber-500/90 border-amber-200' : 'bg-slate-900/80 border-white/20'
            }`}
          >
            <span className="text-[2.4rem] font-extrabold text-white">
              Station {i + 1}: {label}
            </span>
          </div>
        </div>
      ))}

      {/* The handle (and, once attached, the stone + binding) */}
      <div
        className="absolute"
        style={{ left: toolLeft, top: toolTop, zIndex: 10, opacity: layout.ready && arrived[1] ? 1 : 0 }}
      >
        <div
          className={arrived[1] ? 'anim-portal-drop' : ''}
          style={{ ['--drop' as string]: `${Math.max(120, toolTop + layout.h / 2 - PORTAL_Y[1])}px` }}
        >
          <Assembly
            layout={layout}
            showBit={attached}
            overlay={
              step === 'bind' || bound ? (
                paintPng && bound ? (
                  <img src={paintPng} alt="" className="w-full h-full" draggable={false} />
                ) : (
                  <PaintLayer
                    width={overlayW}
                    height={overlayH}
                    color={paintColor}
                    target={paintTarget}
                    sprites={paintSprites}
                    reach={PAINT_REACH}
                    onAmount={setDrawnPx}
                    finishSignal={finishSignal}
                    enabled={step === 'bind' && !bound && !moving}
                    onDone={handlePaintDone}
                  />
                )
              ) : undefined
            }
          />
        </div>
      </div>

      {/* Glowing spot on the handle where the stone goes */}
      {step === 'attach' && !attached && (
        <div
          className="absolute rounded-full border-4 border-dashed border-cyan-300 anim-pulse-glow pointer-events-none"
          style={{ left: target.x - 70, top: target.y - 70, width: 140, height: 140, zIndex: 12 }}
        />
      )}

      {/* The stone: chipped at Station 1, rides the belt, then dragged onto the handle */}
      {arrived[0] && !attached && (
        <div
          onPointerDown={stoneDown}
          onPointerMove={stoneMove}
          onPointerUp={stoneUp}
          onPointerCancel={stoneUp}
          aria-label={step === 'shape' ? 'Tap to chip' : 'Drag the stone'}
          className={`absolute touch-none flex items-center justify-center ${
            step === 'attach' && !drag ? 'cursor-grab' : ''
          }`}
          style={{
            // generous touch area around the stone
            left: stoneCenter.x - stoneW / 2 - 70,
            top: stoneCenter.y - stoneH / 2 - 70,
            width: stoneW + 140,
            height: stoneH + 140,
            zIndex: drag ? 32 : 20,
            transition: drag || moving ? 'none' : 'left 0.3s ease, top 0.3s ease',
          }}
        >
          <div
            className="anim-portal-drop"
            style={{ ['--drop' as string]: `${TOOL_BOTTOM - stoneH / 2 - PORTAL_Y[0]}px` }}
          >
            <div
              className={step === 'attach' && !drag ? 'anim-item-glow' : ''}
              style={{
                width: stoneW,
                height: stoneH,
                transform: `rotate(${wobble * 6}deg) scale(${drag ? 1.1 : 1})`,
                transition: 'transform 0.12s ease-out',
              }}
            >
              <AssetImage
                assetKey={stoneKeys[0]}
                fallbackKey={stoneKeys.slice(1)}
                category={mat2.category}
                className="w-full h-full drop-shadow-2xl pointer-events-none"
                style={{ clipPath: stoneClip, transition: 'clip-path 0.15s ease-out' }}
              />
            </div>
          </div>
        </div>
      )}

      {/* TAP badge at Station 1 */}
      {step === 'shape' && stoneReady && !shaped && (
        <div
          className="absolute anim-bounce-soft rounded-full bg-amber-500 border-4 border-amber-200 px-8 py-2 shadow-2xl pointer-events-none"
          style={{ left: STATION_X[0] + stoneW / 2 + 40, top: TOOL_BOTTOM - stoneH - 70, zIndex: 21 }}
        >
          <span className="text-5xl font-extrabold text-white drop-shadow">TAP! </span>
          <span className="text-3xl font-bold text-amber-100">
            {tapCount}/{tapsToShape}
          </span>
        </div>
      )}

      {/* Station 3: Done button once some string is drawn */}
      {step === 'bind' && !bound && drawnPx >= DONE_AFTER_PX && (
        <button
          onPointerDown={() => {
            Sound.pop();
            setFinishSignal((n) => n + 1);
          }}
          className="absolute anim-bubble-bounce"
          style={{ left: STATION_X[2] + 330, top: BELT_Y - 260, zIndex: 41 }}
        >
          <span
            className="anim-ad-pulse inline-block rounded-full bg-gradient-to-r from-green-400 to-emerald-500 px-14 py-6 text-6xl font-extrabold text-white shadow-2xl border-[6px] border-white/80"
          >
            Done ✓
          </span>
        </button>
      )}

      <Portal x={portal.x} y={portal.y} open={portal.open} />

      {/* Dim the stations that aren't in use */}
      {[0, 1, 2].map((sc) => (
        <div
          key={sc}
          className="absolute pointer-events-none"
          style={{
            left: SCREEN_WIDTH * sc,
            top: 0,
            width: SCREEN_WIDTH,
            height: STAGE_HEIGHT,
            zIndex: 30,
            background: 'rgba(10, 8, 20, 0.62)',
            opacity: station === sc ? 0 : 1,
            transition: 'opacity 0.7s ease',
          }}
        />
      ))}

      {chips.map((c) => (
        <StoneFlakes key={c.id} x={c.x} y={c.y} angle={c.angle} color={stoneColor} />
      ))}

      {burst && (
        <Sparkles
          key={burst.id}
          x={burst.x}
          y={burst.y}
          count={bound ? 28 : burst.flakes ? 12 : 10}
          colors={burst.flakes ? STONE_FLAKES : undefined}
        />
      )}

      <Lori
        pose={bound ? 'celebrate' : 'talk'}
        message={loriMessage}
        x={STATION_X[station] - 400}
        y={40}
        size={LORI_SIZE}
        bubble="right"
        bigFly={bound}
      />
    </div>
  );
}
