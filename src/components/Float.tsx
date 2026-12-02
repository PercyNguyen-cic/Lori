import type { CSSProperties, ReactNode } from 'react';

interface FloatProps {
  /** sideways sway in px (each way) */
  x?: number;
  /** up/down range in px: [lowest, highest] offset, e.g. [-14, 14] */
  y?: [number, number];
  /** tilt in degrees (each way) */
  rot?: number;
  /** seconds for one sway in each direction */
  xSecs?: number;
  ySecs?: number;
  rotSecs?: number;
  /** start part-way through so neighbours don't move in step */
  offset?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/**
 * Smooth idle float: nested sideways / up-down / tilt sways, each easing in
 * and out on its own timing. Used for Lori and the title-screen pieces.
 */
export default function Float({
  x = 0,
  y = [0, 0],
  rot = 0,
  xSecs = 6,
  ySecs = 4,
  rotSecs = 7,
  offset = 0,
  className = '',
  style,
  children,
}: FloatProps) {
  const vars = {
    '--fx': `${x}px`,
    '--fx-t': `${xSecs}s`,
    '--fy-lo': `${y[0]}px`,
    '--fy-hi': `${y[1]}px`,
    '--fy-t': `${ySecs}s`,
    '--fr': `${rot}deg`,
    '--fr-t': `${rotSecs}s`,
  } as CSSProperties;
  const delay = (s: number) => ({ animationDelay: `${-offset * s}s` });
  return (
    <div className={className} style={{ ...style, ...vars }}>
      <div className={`w-full h-full ${x ? 'float-x' : ''}`} style={delay(xSecs)}>
        <div className={`w-full h-full ${y[0] !== y[1] ? 'float-y' : ''}`} style={delay(ySecs)}>
          <div className={`w-full h-full ${rot ? 'float-r' : ''}`} style={delay(rotSecs)}>
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}
