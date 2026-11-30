import { useEffect, useRef, useState, useCallback } from 'react';

interface PaintLayerProps {
  /** canvas size in stage px */
  width: number;
  height: number;
  color: string;
  /** circle the child has to cover, in this layer's px */
  target: { x: number; y: number; r: number };
  /** 0..1 of the target that must be painted */
  threshold?: number;
  enabled: boolean;
  onProgress?: (p: number) => void;
  /** called once with a PNG of the strokes when the target is covered */
  onDone: (png: string) => void;
}

const OUTLINE = 'rgba(38, 26, 18, 0.9)';
const BRUSH = 30;

function shade(color: string, amt: number): string {
  const m = color.match(/\d+/g);
  if (!m) return color;
  const [r, g, b] = m.map(Number).map((v) => Math.max(0, Math.min(255, Math.round(v + amt))));
  return `rgb(${r}, ${g}, ${b})`;
}

/**
 * Finger-paint layer for the binding station. Strokes get a dark ink edge
 * (on a canvas underneath) plus lighter fibre streaks, so they sit with the
 * hand-drawn art. Every finger paints independently.
 */
export default function PaintLayer({
  width,
  height,
  color,
  target,
  threshold = 0.45,
  enabled,
  onProgress,
  onDone,
}: PaintLayerProps) {
  const outlineRef = useRef<HTMLCanvasElement>(null);
  const colorRef = useRef<HTMLCanvasElement>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const doneRef = useRef(false);
  const lastCheck = useRef(0);
  const [progress, setProgress] = useState(0);

  const toLocal = (e: React.PointerEvent) => {
    const rect = colorRef.current!.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * width,
      y: ((e.clientY - rect.top) / rect.height) * height,
    };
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
      o.lineWidth = BRUSH + 8;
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
        { off: -7, col: shade(color, 35), w: 4 },
        { off: 6, col: shade(color, -30), w: 3 },
      ].forEach(({ off, col, w }) => {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        c.moveTo(a.x + nx * off, a.y + ny * off);
        c.lineTo(b.x + nx * off, b.y + ny * off);
        c.stroke();
      });
    },
    [color],
  );

  const measure = useCallback(() => {
    const c = colorRef.current?.getContext('2d', { willReadFrequently: true });
    if (!c || doneRef.current) return;
    const x0 = Math.max(0, Math.floor(target.x - target.r));
    const y0 = Math.max(0, Math.floor(target.y - target.r));
    const size = Math.ceil(target.r * 2);
    const data = c.getImageData(x0, y0, size, size).data;
    let inside = 0;
    let painted = 0;
    for (let yy = 0; yy < size; yy += 2) {
      for (let xx = 0; xx < size; xx += 2) {
        const dx = x0 + xx - target.x;
        const dy = y0 + yy - target.y;
        if (dx * dx + dy * dy > target.r * target.r) continue;
        inside++;
        if (data[(yy * size + xx) * 4 + 3] > 0) painted++;
      }
    }
    const p = inside ? Math.min(1, painted / inside / threshold) : 0;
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

  const down = (e: React.PointerEvent) => {
    if (!enabled || doneRef.current) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const p = toLocal(e);
    pointers.current.set(e.pointerId, p);
    segment(p, { x: p.x + 0.1, y: p.y + 0.1 });
  };
  const move = (e: React.PointerEvent) => {
    const prev = pointers.current.get(e.pointerId);
    if (!prev || !enabled || doneRef.current) return;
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
  };

  const ring = 2 * Math.PI * (target.r + 14);

  return (
    <div className="absolute inset-0">
      <canvas ref={outlineRef} width={width} height={height} className="absolute inset-0 w-full h-full pointer-events-none" />
      <canvas
        ref={colorRef}
        width={width}
        height={height}
        className="absolute inset-0 w-full h-full touch-none"
        style={{ cursor: enabled ? 'crosshair' : 'default' }}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      />
      {enabled && progress < 1 && (
        <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox={`0 0 ${width} ${height}`}>
          <circle
            cx={target.x}
            cy={target.y}
            r={target.r}
            fill="rgba(255,255,255,0.08)"
            stroke="#86efac"
            strokeWidth={6}
            strokeDasharray="18 14"
            className="anim-dash-spin"
            style={{ transformOrigin: `${target.x}px ${target.y}px` }}
          />
          <circle
            cx={target.x}
            cy={target.y}
            r={target.r + 14}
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
