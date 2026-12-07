import { useEffect, useRef, useState, useCallback } from 'react';

export interface MaskSprite {
  src: string;
  x: number;
  y: number;
  w: number;
  h: number;
}

interface PaintLayerProps {
  /** canvas size in stage px */
  width: number;
  height: number;
  color: string;
  /** the joint, where the "paint here" hint shows (this layer's px); r is unused now */
  target: { x: number; y: number; r: number };
  /**
   * The tool's sprites (handle + stone) in this layer's px. Paint only sticks
   * within `reach` px of them, so the binding hugs the tool.
   */
  sprites: MaskSprite[];
  reach?: number;
  enabled: boolean;
  /** how much string has been drawn so far (stage px of stroke) */
  onAmount?: (px: number) => void;
  /** bump to finish: onDone is called with a PNG of the strokes */
  finishSignal?: number;
  onDone: (png: string) => void;
}

const OUTLINE = 'rgba(38, 26, 18, 0.9)';
/** brush width in stage px (the dark edge adds a little on each side) */
const BRUSH = 10;

function shade(color: string, amt: number): string {
  const m = color.match(/\d+/g);
  if (!m) return color;
  const [r, g, b] = m.map(Number).map((v) => Math.max(0, Math.min(255, Math.round(v + amt))));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Finger-paint layer for the binding station.
 *  - Kids draw the string any way they like; a pulsing ring marks the joint until they start.
 *  - It never finishes by itself: the screen shows a Done button and bumps finishSignal.
 *  - Strokes get a dark ink edge plus lighter fibre streaks.
 *  - Paint is clipped to the zone and to `reach` px around the tool sprites.
 *  - Every finger paints independently.
 */
export default function PaintLayer({
  width,
  height,
  color,
  target,
  sprites,
  reach = 34,
  enabled,
  onAmount,
  finishSignal = 0,
  onDone,
}: PaintLayerProps) {
  const outlineRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const drawn = useRef(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const doneRef = useRef(false);
  const [maskReady, setMaskReady] = useState(false);
  const [started, setStarted] = useState(false);

  /* Build the "where paint may go" mask: sprites grown by `reach`, inside the zone circle. */
  const spriteSig = sprites.map((s) => `${s.src}@${s.x},${s.y},${s.w},${s.h}`).join('|');
  useEffect(() => {
    let alive = true;
    const mask = document.createElement('canvas');
    mask.width = width;
    mask.height = height;
    const ctx = mask.getContext('2d', { willReadFrequently: true })!;

    Promise.all(
      sprites.map(
        (sp) =>
          new Promise<{ img: HTMLImageElement; sp: MaskSprite } | null>((res) => {
            const img = new Image();
            img.onload = () => res({ img, sp });
            img.onerror = () => res(null);
            img.src = sp.src;
          }),
      ),
    ).then((loaded) => {
      if (!alive) return;
      const ok = loaded.filter(Boolean) as { img: HTMLImageElement; sp: MaskSprite }[];
      if (ok.length === 0) {
        // no art yet: allow the area around the joint
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(target.x, target.y, Math.min(width, height) * 0.35, 0, Math.PI * 2);
        ctx.fill();
      } else {
        // grow each sprite by drawing it shifted in rings around itself
        for (const { img, sp } of ok) {
          ctx.drawImage(img, sp.x, sp.y, sp.w, sp.h);
          for (const ring of [reach / 2, reach]) {
            for (let a = 0; a < 16; a++) {
              const ang = (a / 16) * Math.PI * 2;
              ctx.drawImage(img, sp.x + Math.cos(ang) * ring, sp.y + Math.sin(ang) * ring, sp.w, sp.h);
            }
          }
        }
        // (no limit on how far along the tool the string goes; it just stays close to it)
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'source-over';
      }
      maskRef.current = mask;
      setMaskReady(true);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spriteSig, width, height, target.x, target.y, target.r, reach]);

  const toLocal = (e: React.PointerEvent) => {
    const rect = colorRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * width,
      y: ((e.clientY - rect.top) / rect.height) * height,
    };
  };

  const clipToMask = (ctx: CanvasRenderingContext2D) => {
    if (!maskRef.current) return;
    ctx.globalCompositeOperation = 'destination-in';
    ctx.drawImage(maskRef.current, 0, 0);
    ctx.globalCompositeOperation = 'source-over';
  };

  const segment = useCallback(
    (a: { x: number; y: number }, b: { x: number; y: number }) => {
      const o = outlineRef.current?.getContext('2d');
      const c = colorRef.current?.getContext('2d', { willReadFrequently: true });
      if (!o || !c) return;
      for (const ctx of [o, c]) {
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
      }
      o.strokeStyle = OUTLINE;
      o.lineWidth = BRUSH + 6;
      o.beginPath();
      o.moveTo(a.x, a.y);
      o.lineTo(b.x, b.y);
      o.stroke();

      c.strokeStyle = color;
      c.lineWidth = BRUSH;
      c.beginPath();
      c.moveTo(a.x, a.y);
      c.lineTo(b.x, b.y);
      c.stroke();

      // fibre streaks
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      [
        { off: -4, col: shade(color, 35), w: 3 },
        { off: 4, col: shade(color, -30), w: 2 },
      ].forEach(({ off, col, w }) => {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(a.x + nx * off, a.y + ny * off);
        c.lineTo(b.x + nx * off, b.y + ny * off);
        c.stroke();
      });

      clipToMask(o);
      clipToMask(c);
    },
    [color],
  );

  /* Finish when asked: hand back a PNG of everything drawn. */
  const firstFinish = useRef(finishSignal);
  useEffect(() => {
    if (finishSignal === firstFinish.current || doneRef.current) return;
    doneRef.current = true;
    const out = document.createElement('canvas');
    out.width = width;
    out.height = height;
    const ctx = out.getContext('2d')!;
    ctx.drawImage(outlineRef.current!, 0, 0);
    ctx.drawImage(colorRef.current!, 0, 0);
    onDone(out.toDataURL('image/png'));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finishSignal]);

  useEffect(() => {
    if (!enabled) pointers.current.clear();
  }, [enabled]);

  const active = enabled && maskReady && !doneRef.current;

  const down = (e: React.PointerEvent) => {
    if (!active) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toLocal(e);
    pointers.current.set(e.pointerId, p);
    segment(p, { x: p.x + 0.1, y: p.y + 0.1 });
    setStarted(true);
  };
  const move = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !active) return;
    const p = toLocal(e);
    segment(prev, p);
    drawn.current += Math.hypot(p.x - prev.x, p.y - prev.y);
    onAmount?.(drawn.current);
    pointers.current.set(e.pointerId, p);
  };
  const up = (e: React.PointerEvent) => {
    pointers.current.delete(e.pointerId);
  };


  return (
    <div className="absolute inset-0">
      <canvas ref={outlineRef} width={width} height={height} className="absolute inset-0 w-full h-full pointer-events-none" />
      <canvas
        ref={colorRef}
        width={width}
        height={height}
        className="absolute inset-0 w-full h-full touch-none"
        style={{ cursor: active ? 'crosshair' : 'default' }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      />
      {/* "paint here" hint on the joint until they start drawing */}
      {enabled && !started && (
        <div
          className="absolute pointer-events-none anim-paint-hint rounded-full"
          style={{
            left: `${((target.x - 46) / width) * 100}%`,
            top: `${((target.y - 46) / height) * 100}%`,
            width: `${(92 / width) * 100}%`,
            height: `${(92 / height) * 100}%`,
            border: '6px solid rgba(255,255,255,0.9)',
            boxShadow: '0 0 24px 6px rgba(72,183,158,0.9)',
          }}
        />
      )}
    </div>
  );
}
