import { useState, useRef, useCallback, useEffect } from 'react';
import Lori from '@/components/Lori';
import AssetImage, { CATEGORY_COLORS } from '@/components/AssetImage';
import Assembly, { useAssemblyLayout, OVERLAY_PAD } from '@/components/Assembly';
import PaintLayer from '@/components/PaintLayer';
import Sparkles from '@/components/Sparkles';
import { Sound } from '@/game/sound';
import { useAsset, useSpriteColor } from '@/game/assets';
import { TAPS_TO_SHAPE, STAGE_WIDTH } from '@/game/toolData';
import type { ResolvedTool, PhaseStep } from '@/game/types';

interface AssembleProps {
  tool: ResolvedTool;
  /** receives a PNG of the child's binding strokes */
  onComplete: (paintPng: string | null) => void;
}

const STATION_X = [960, 2880, 4800]; // centre of each screen
const BELT_Y = 700;
const BELT_H = 120;
/** the tool rests with its bottom edge here */
const TOOL_BOTTOM = BELT_Y + 30;
const TOOL_MAX_W = 520;
const TOOL_MAX_H = 400;
const BELT_MS = 1700;
const LORI_SIZE = 260;
/** how close (stage px) the bit must be dropped to its spot */
const SNAP_DIST = 220;
const PAINT_RADIUS = 70;

const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function Assemble({ tool, onComplete }: AssembleProps) {
  const [mat1, mat2, mat3] = tool.materials;
  const [step, setStep] = useState<PhaseStep>('shape');
  const [station, setStation] = useState(0);
  const [tapCount, setTapCount] = useState(0);
  const [shaped, setShaped] = useState(false);
  const [attached, setAttached] = useState(false);
  const [bound, setBound] = useState(false);
  const [moving, setMoving] = useState(false);
  const [wobble, setWobble] = useState(0);
  const [itemX, setItemX] = useState(STATION_X[0]);
  const [beltOffset, setBeltOffset] = useState(0);
  const [drag, setDrag] = useState<{ id: number; x: number; y: number } | null>(null);
  const [burst, setBurst] = useState<{ x: number; y: number; id: number } | null>(null);
  const [paintPng, setPaintPng] = useState<string | null>(null);
  const itemXRef = useRef(STATION_X[0]);
  const rafRef = useRef(0);
  const timers = useRef<number[]>([]);
  const stageRef = useRef<HTMLDivElement>(null);

  const later = useCallback((fn: () => void, ms: number) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  useEffect(
    () => () => {
      cancelAnimationFrame(rafRef.current);
      timers.current.forEach(clearTimeout);
    },
    [],
  );

  const layout = useAssemblyLayout(tool, shaped, TOOL_MAX_W, TOOL_MAX_H);
  const toolLeft = itemX - layout.w / 2;
  const toolTop = TOOL_BOTTOM - layout.h;
  const target = { x: toolLeft + layout.attach.x, y: toolTop + layout.attach.y };

  const paintColor = useSpriteColor(
    [mat3.rawAsset],
    mat3.paintColor ?? CATEGORY_COLORS[mat3.category].bg,
  );

  /* Slide the belt (and the tool riding on it) to a station. */
  const moveBelt = useCallback((targetIdx: number, onArrive: () => void) => {
    const from = itemXRef.current;
    const to = STATION_X[targetIdx];
    const t0 = performance.now();
    setMoving(true);
    setStation(targetIdx);
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / BELT_MS);
      const x = from + (to - from) * easeInOut(t);
      itemXRef.current = x;
      setItemX(x);
      setBeltOffset(x - STATION_X[0]);
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setMoving(false);
        onArrive();
      }
    };
    rafRef.current = requestAnimationFrame(tick);
  }, []);

  /* Stage coords from a pointer event (the stage is scaled to fit the window). */
  const toStage = (e: React.PointerEvent) => {
    const rect = stageRef.current!.getBoundingClientRect();
    const scale = rect.width / STAGE_WIDTH;
    return { x: (e.clientX - rect.left) / scale, y: (e.clientY - rect.top) / scale };
  };

  /* ── Station 1: tap the handle to shape it ── */
  function handleShapeTap(e: React.PointerEvent) {
    if (shaped || moving) return;
    Sound.chip();
    const p = toStage(e);
    setBurst({ x: p.x, y: p.y, id: Date.now() });
    setWobble((w) => (w > 0 ? -1 : 1));
    later(() => setWobble(0), 140);
    const next = tapCount + 1;
    setTapCount(next);
    if (next >= TAPS_TO_SHAPE) {
      setShaped(true);
      Sound.snap();
      later(() => moveBelt(1, () => setStep('attach')), 900);
    }
  }

  /* ── Station 2: drag the bit onto the handle ── */
  const bitHome = { x: STATION_X[1] - 560, y: BELT_Y - 230 };
  const bitDragSize = Math.max(160, Math.max(layout.bit.w, layout.bit.h) * 1.4);

  function bitDown(e: React.PointerEvent) {
    if (step !== 'attach' || attached || drag) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toStage(e);
    setDrag({ id: e.pointerId, x: p.x, y: p.y });
    Sound.pop();
  }
  function bitMove(e: React.PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const p = toStage(e);
    setDrag({ id: e.pointerId, x: p.x, y: p.y });
  }
  function bitUp(e: React.PointerEvent) {
    if (!drag || drag.id !== e.pointerId) return;
    const dist = Math.hypot(drag.x - target.x, drag.y - target.y);
    setDrag(null);
    if (dist < SNAP_DIST) {
      Sound.snap();
      setAttached(true);
      setBurst({ x: target.x, y: target.y, id: Date.now() });
      later(() => moveBelt(2, () => setStep('bind')), 1000);
    }
  }

  /* ── Station 3: paint the binding ── */
  const overlayW = Math.round(layout.w * (1 + OVERLAY_PAD * 2));
  const overlayH = Math.round(layout.h * (1 + OVERLAY_PAD * 2));
  const paintTarget = {
    x: layout.attach.x + layout.w * OVERLAY_PAD,
    y: layout.attach.y + layout.h * OVERLAY_PAD,
    r: PAINT_RADIUS,
  };
  const handlePaintDone = useCallback(
    (png: string) => {
      setPaintPng(png);
      setBound(true);
      Sound.sparkle();
      setBurst({ x: itemXRef.current, y: TOOL_BOTTOM - 200, id: Date.now() });
      later(() => {
        Sound.fanfare();
        onComplete(png);
      }, 2200);
    },
    [later, onComplete],
  );

  /* ── Lori ── */
  const loriMessage =
    step === 'shape'
      ? shaped
        ? 'Great shaping! Off to the next station!'
        : `Tap the ${mat1.variantLabel} ${TAPS_TO_SHAPE} times to shape it!`
      : step === 'attach'
        ? attached
          ? 'Perfect fit! Off to the binding station!'
          : `Drag the ${mat2.variantLabel} onto the glowing spot!`
        : bound
          ? 'Beautiful! Your tool is complete!'
          : `Rub your finger around the circle to wrap the ${mat3.variantLabel}!`;

  const strip = useAsset(['conveyor_strip']);
  const stripShift = ((beltOffset % STAGE_WIDTH) + STAGE_WIDTH) % STAGE_WIDTH;

  return (
    <div ref={stageRef} className="absolute inset-0 anim-wipe-in select-none">
      <AssetImage
        assetKey="bg_conveyor"
        className="absolute inset-0 w-full h-full object-cover"
        showLabel={false}
      />

      {/* Conveyor belt — two copies side by side so it never shows a gap
          while sliding right. Add conveyor_strip.png to replace the stripes. */}
      <div
        className="absolute pointer-events-none overflow-hidden"
        style={{ left: 0, top: BELT_Y, width: STAGE_WIDTH, height: BELT_H, zIndex: 5 }}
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
            <span className="text-3xl font-extrabold text-white">
              Station {i + 1}: {label}
            </span>
          </div>
        </div>
      ))}

      {/* The tool riding the belt */}
      <div
        className="absolute"
        style={{
          left: toolLeft,
          top: toolTop,
          zIndex: 10,
          transform: `rotate(${wobble * 3}deg)`,
          transition: 'transform 0.12s ease-out',
          opacity: layout.ready ? 1 : 0,
        }}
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
                  enabled={step === 'bind' && !bound && !moving}
                  onDone={handlePaintDone}
                />
              )
            ) : undefined
          }
        />
      </div>

      {/* Station 1: the whole tool is the tap target */}
      {step === 'shape' && !shaped && (
        <>
          <button
            onPointerDown={handleShapeTap}
            aria-label="Tap to shape"
            className="absolute rounded-3xl"
            style={{ left: toolLeft - 60, top: toolTop - 60, width: layout.w + 120, height: layout.h + 120, zIndex: 20 }}
          />
          <div
            className="absolute anim-bounce-soft rounded-full bg-amber-500 border-4 border-amber-200 px-8 py-2 shadow-2xl pointer-events-none"
            style={{ left: STATION_X[0] + layout.w / 2 + 10, top: toolTop - 40, zIndex: 21 }}
          >
            <span className="text-5xl font-extrabold text-white drop-shadow">TAP! </span>
            <span className="text-3xl font-bold text-amber-100">
              {tapCount}/{TAPS_TO_SHAPE}
            </span>
          </div>
        </>
      )}

      {/* Station 2: glowing drop spot + the draggable bit */}
      {step === 'attach' && !attached && (
        <>
          <div
            className="absolute rounded-full border-4 border-dashed border-cyan-300 anim-pulse-glow pointer-events-none"
            style={{ left: target.x - 70, top: target.y - 70, width: 140, height: 140, zIndex: 12 }}
          />
          <div
            className="absolute rounded-full bg-slate-900/40 border-4 border-white/20 pointer-events-none"
            style={{ left: bitHome.x - 130, top: bitHome.y - 40, width: 260, height: 80, zIndex: 11 }}
          />
          <div
            onPointerDown={bitDown}
            onPointerMove={bitMove}
            onPointerUp={bitUp}
            onPointerCancel={bitUp}
            className={`absolute touch-none flex items-center justify-center ${drag ? '' : 'anim-float-bob cursor-grab'}`}
            style={{
              left: (drag ? drag.x : bitHome.x) - bitDragSize / 2,
              top: (drag ? drag.y : bitHome.y - 30) - bitDragSize / 2,
              width: bitDragSize,
              height: bitDragSize,
              zIndex: 30,
              transition: drag ? 'none' : 'left 0.3s ease, top 0.3s ease',
            }}
          >
            <AssetImage
              assetKey={layout.bitKeys[0]}
              fallbackKey={layout.bitKeys.slice(1)}
              category={mat2.category}
              className="max-w-full max-h-full object-contain drop-shadow-2xl pointer-events-none"
              style={{ width: '100%', height: '100%' }}
            />
          </div>
        </>
      )}

      {/* Station 3: the chosen binding shown as the paint source */}
      {(step === 'bind' || (station === 2 && moving)) && !bound && (
        <div
          className="absolute flex flex-col items-center anim-fade-in pointer-events-none"
          style={{ left: STATION_X[2] - 760, top: BELT_Y - 470, width: 300, zIndex: 11 }}
        >
          <div className="rounded-3xl bg-slate-900/70 border-4 border-white/20 p-4 flex flex-col items-center">
            <div style={{ width: 220, height: 260 }} className="flex items-center justify-center">
              <AssetImage
                assetKey={mat3.rawAsset}
                category={mat3.category}
                className="max-w-full max-h-full object-contain"
                style={{ width: '100%', height: '100%' }}
              />
            </div>
            <div className="flex items-center gap-3 mt-2">
              <div className="w-10 h-10 rounded-full border-4 border-white/70" style={{ background: paintColor }} />
              <span className="text-2xl font-extrabold text-white">{mat3.variantLabel}</span>
            </div>
          </div>
        </div>
      )}

      {burst && <Sparkles key={burst.id} x={burst.x} y={burst.y} count={bound ? 28 : 10} />}

      <Lori
        pose={bound ? 'celebrate' : 'talk'}
        message={loriMessage}
        x={STATION_X[station] - 400}
        y={12}
        size={LORI_SIZE}
        bubble="right"
        bigFly={bound}
      />
    </div>
  );
}
