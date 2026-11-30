import { useEffect, useRef } from 'react';
import AssetImage from './AssetImage';
import type { MaterialCategory } from '@/game/types';

export interface Flight {
  id: number;
  assetKey: string;
  category: MaterialCategory;
  /** start box in stage px */
  from: { x: number; y: number; w: number; h: number };
  /** end centre in stage px and size the item shrinks/grows to */
  to: { x: number; y: number; w: number; h: number };
  ms?: number;
}

/** A sprite that arcs from one spot to another, then calls onDone. */
export default function FlyingItem({ flight, onDone }: { flight: Flight; onDone: (id: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const { from, to } = flight;

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const dx = to.x + to.w / 2 - (from.x + from.w / 2);
    const dy = to.y + to.h / 2 - (from.y + from.h / 2);
    const sx = to.w / from.w;
    const sy = to.h / from.h;
    const lift = -Math.min(260, 120 + Math.abs(dx) * 0.08);
    const anim = el.animate(
      [
        { transform: 'translate(0px, 0px) scale(1)' },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 + lift}px) scale(${(1 + sx) / 2 * 1.15}, ${(1 + sy) / 2 * 1.15})`, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) scale(${sx}, ${sy})` },
      ],
      { duration: flight.ms ?? 750, easing: 'cubic-bezier(0.45, 0, 0.35, 1)', fill: 'forwards' },
    );
    anim.onfinish = () => onDone(flight.id);
    return () => anim.cancel();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      ref={ref}
      className="absolute pointer-events-none"
      style={{ left: from.x, top: from.y, width: from.w, height: from.h, zIndex: 35, transformOrigin: 'center' }}
    >
      <AssetImage assetKey={flight.assetKey} category={flight.category} className="w-full h-full object-contain drop-shadow-2xl" showLabel={false} />
    </div>
  );
}
