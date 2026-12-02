import { useEffect, useRef, useState, useCallback, useMemo } from 'react';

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
  /** the binding zone around the joint, in this layer's px */
  target: { x: number; y: number; r: number };
  /**
   * The tool's sprites (handle + stone) in this layer's px. Paint only sticks
   * within `reach` px of them, so the binding hugs the tool.
   */
  sprites: MaskSprite[];
  reach?: number;
  /** 0..1 of the paintable area that must be covered */
  threshold?: number;
  enabled: boolean;
  onProgress?: (p: number) => void;
  /** called once with a PNG of the strokes when enough is covered */
  onDone: (png: string) => void;
}

const OUTLINE = 'rgba(38, 26, 18, 0.9)';
/** brush width in stage px (the dark edge adds a little on each side) */
const BRUSH = 16;

function shade(color: string, amt: number): string {
  const m = color.match(/\d+/g);
  if (!m) return color;
  const [r, g, b] = m.map(Number).map((v) => Math.max(0, Math.min(255, Math.round(v + amt))));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Finger-paint layer for the binding station.
 *  - A soft, see-through zigzag shows the motion to make.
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
  threshold = 0.45,
  enabled,
  onProgress,
  onDone,
}: PaintLayerProps) {
  const outlineRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef<HTMLCanvasElement>(null);
  const maskRef = useRef<HTMLCanvasElement | null>(null);
  const maskCount = useRef(0);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const doneRef = useRef(false);
  const lastCheck = useRef(0);
  const [progress, setProgress] = useState(0);
  const [maskReady, setMaskReady] = useState(false);
  const [painting, setPainting] = useState(false);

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
        // no art yet: allow the whole zone
        ctx.fillStyle = '#fff';
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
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
        ctx.globalCompositeOperation = 'source-in';
        ctx.fillStyle = '#fff';
        ctx.fillRect(0, 0, width, height);
        ctx.globalCompositeOperation = 'destination-in';
        ctx.beginPath();
        ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = 'source-over';
      }
      // how many pixels can be painted (for progress)
      const x0 = Math.max(0, Math.floor(target.x - target.r));
      const y0 = Math.max(0, Math.floor(target.y - target.r));
      const sw = Math.min(width - x0, Math.ceil(target.r * 2));
      const sh = Math.min(height - y0, Math.ceil(target.r * 2));
      const d = ctx.getImageData(x0, y0, sw, sh).data;
      let n = 0;
      for (let i = 3; i < d.length; i += 8) if (d[i] > 128) n++;
      maskCount.current = Math.max(1, n);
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

  const measure = useCallback(() => {
    const c = colorRef.current?.getContext('2d', { willReadFrequently: true });
    if (!c || doneRef.current || !maskRef.current) return;
    const x0 = Math.max(0, Math.floor(target.x - target.r));
    const y0 = Math.max(0, Math.floor(target.y - target.r));
    const sw = Math.min(width - x0, Math.ceil(target.r * 2));
    const sh = Math.min(height - y0, Math.ceil(target.r * 2));
    const d = c.getImageData(x0, y0, sw, sh).data;
    let painted = 0;
    for (let i = 3; i < d.length; i += 8) if (d[i] > 128) painted++;
    const p = Math.min(1, painted / maskCount.current / threshold);
    setProgress(p);
    onProgress?.(p);
    if (p >= 1) {
      doneRef.current = true;
      const out = document.createElement('canvas');
      out.width = width;
      out.height = height;
      const ctx = out.getContext('2d')!;
      ctx.drawImage(outlineRef.current!, 0, 0);
      ctx.drawImage(colorRef.current!, 0, 0);
      onDone(out.toDataURL('image/png'));
    }
  }, [target, threshold, width, height, onDone, onProgress]);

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
    setPainting(true);
  };
  const move = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !active) return;
    const p = toLocal(e);
    segment(prev, p);
    pointers.current.set(e.pointerId, p);
    const now = performance.now();
    if (now - lastCheck.current > 120) {
      lastCheck.current = now;
      measure();
    }
  };
  const up = (e: React.PointerEvent) => {
    if (pointers.current.delete(e.pointerId)) measure();
    if (pointers.current.size === 0) setPainting(false);
  };

  /* The zigzag to trace: back and forth across the joint. */
  const zigzag = useMemo(() => {
    const { x, y, r } = target;
    const pts: string[] = [];
    const n = 7;
    for (let i = 0; i < n; i++) {
      const px = x - r * 0.62 + (i / (n - 1)) * r * 1.24;
      const py = y + (i % 2 === 0 ? -1 : 1) * r * 0.5;
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return pts;
  }, [target]);
  const zigPath = `M${zigzag.join(' L')}`;
  const ring = 2 * Math.PI * (target.r + 12);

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
      {enabled && progress < 1 && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 ${width} ${height}`}>
          {/* soft zone */}
          <circle cx={target.x} cy={target.y} r={target.r} fill="rgba(255,255,255,0.07)" stroke="rgba(134,239,172,0.55)" strokeWidth={4} strokeDasharray="14 12" />
          {/* see-through zigzag guide — fades while the child is painting */}
          <g style={{ opacity: painting ? 0.3 : 0.85, transition: 'opacity 0.4s' }}>
            <path d={zigPath} fill="none" stroke="#ffffff" strokeOpacity={0.5} strokeWidth={BRUSH + 10} strokeLinecap="round" strokeLinejoin="round" />
            <path
              d={zigPath}
              fill="none"
              stroke="#fef08a"
              strokeWidth={6}
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeDasharray="4 22"
              className="anim-zigzag-march"
            />
            {/* a glowing "finger" tracing the zigzag */}
            <circle r={18} fill="rgba(255,255,255,0.85)" stroke="#16a34a" strokeWidth={5}>
              <animateMotion dur="2.4s" repeatCount="indefinite" path={zigPath} keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" />
            </circle>
          </g>
          {/* progress ring */}
          <circle
            cx={target.x}
            cy={target.y}
            r={target.r + 12}
            fill="none"
            stroke="#4ade80"
            strokeWidth={10}
            strokeLinecap="round"
            strokeDasharray={`${ring * progress} ${ring}`}
            transform={`rotate(-90 ${target.x} ${target.y})`}
          />
        </svg>
      )}
    </div>
  );
}
