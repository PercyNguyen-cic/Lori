import AssetImage from '@/components/AssetImage';
import { Sound } from '@/game/sound';
import Float from '@/components/Float';
import { MENU_LAYERS, MENU_LORI, MENU_QUOTE, MENU_PLAY, type MenuLayer } from '@/game/menuLayout';
import { STAGE_WIDTH, STAGE_HEIGHT } from '@/game/toolData';

/** clocks first, waves on top of them */
const DRAW_ORDER = [
  ...MENU_LAYERS.filter((l) => !l.key.includes('wave')),
  ...MENU_LAYERS.filter((l) => l.key.includes('wave')),
];

/**
 * How a layer may move. Pieces touching a screen edge only move up and down
 * (never sideways or tilting, which would pull them off the edge), and never
 * away from a top/bottom edge they touch, so no gap ever shows.
 */
function motion(l: MenuLayer) {
  const { dx, dy, rot, secs, delay } = l.drift;
  const left = l.x <= 2;
  const right = l.x + l.w >= STAGE_WIDTH - 2;
  const top = l.y <= 2;
  const bottom = l.y + l.h >= STAGE_HEIGHT - 2;
  const pinned = left || right || top || bottom;
  return {
    x: pinned ? 0 : dx,
    rot: pinned ? 0 : rot,
    y: (top ? [-dy, 0] : bottom ? [0, dy] : [-dy, dy]) as [number, number],
    xSecs: secs * 0.55,
    ySecs: secs * 0.38,
    rotSecs: secs * 0.68,
    offset: -delay / secs,
  };
}

interface LoadingScreenProps {
  onStart: () => void;
}

/**
 * Title screen, built from the layers in public/assets/menu/:
 *  - waves and clocks bob gently, as if carried along (MENU_LAYERS drift)
 *  - Lori floats around like a splash-art idle screen
 *  - the quote floats and every few seconds a metallic shine sweeps across it
 *  - the Play button pulses big/small like an ad button
 * Tapping anywhere also starts the game.
 */
export function LoadingScreen({ onStart }: LoadingScreenProps) {
  function handleStart() {
    Sound.unlock();
    Sound.pop();
    onStart();
  }

  return (
    <div className="absolute inset-0 anim-fade-in overflow-hidden" onClick={handleStart}>
      <AssetImage assetKey="menu_background" className="absolute inset-0 w-full h-full object-cover" showLabel={false} />

      {DRAW_ORDER.map((l) => (
        <Float
          key={l.key}
          className="absolute pointer-events-none"
          style={{ left: l.x, top: l.y, width: l.w, height: l.h }}
          {...motion(l)}
        >
          <AssetImage assetKey={l.key} className="w-full h-full" showLabel={false} />
        </Float>
      ))}

      {/* Lori, drifting around */}
      <Float
        className="absolute pointer-events-none"
        style={{ left: MENU_LORI.x, top: MENU_LORI.y, width: MENU_LORI.w, height: MENU_LORI.h }}
        x={46}
        y={[-34, 30]}
        rot={3}
        xSecs={5.3}
        ySecs={3.7}
        rotSecs={6.4}
      >
        <div className="w-full h-full anim-menu-breathe">
          <AssetImage assetKey="menu_lori" className="w-full h-full" showLabel={false} />
        </div>
      </Float>

      {/* Quote: floats, with a metal shine passing over the letters */}
      <div
        className="absolute anim-menu-float pointer-events-none"
        style={{ left: MENU_QUOTE.x, top: MENU_QUOTE.y, width: MENU_QUOTE.w, height: MENU_QUOTE.h }}
      >
        {/* letters a touch darker so the shine stands out, like brushed silver */}
        <AssetImage assetKey="menu_quote" className="w-full h-full" style={{ filter: 'brightness(0.78) sepia(0.15)' }} showLabel={false} />
        {/* the shine: a bright band masked to the letters, with a glow */}
        <div className="absolute inset-0" style={{ filter: 'drop-shadow(0 0 6px rgba(255,255,255,0.9)) drop-shadow(0 0 14px rgba(160,236,214,0.8))' }}>
          <div
            className="absolute inset-0 anim-metal-shine"
            style={{
              WebkitMaskImage: 'url(/assets/menu/menu_quote.png)',
              maskImage: 'url(/assets/menu/menu_quote.png)',
              WebkitMaskSize: '100% 100%',
              maskSize: '100% 100%',
            }}
          />
        </div>
      </div>

      {/* Play button */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleStart();
        }}
        aria-label="Play"
        className="absolute z-20 anim-ad-pulse"
        style={{ left: MENU_PLAY.x, top: MENU_PLAY.y, width: MENU_PLAY.w, height: MENU_PLAY.h }}
      >
        <AssetImage assetKey="menu_play" className="w-full h-full pointer-events-none" showLabel={false} />
      </button>
    </div>
  );
}
