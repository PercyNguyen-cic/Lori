import AssetImage from '@/components/AssetImage';
import { Sound } from '@/game/sound';

interface LoadingScreenProps {
  onStart: () => void;
}

/**
 * Title screen: your title art plus the Play button.
 *
 * HOW TO ADD YOUR OWN ANIMATION:
 * -------------------------------
 * 1. Drop your animated file (GIF, APNG, or a CSS-animated sprite) into
 *    /assets/backgrounds/loading_bg.png (or create a new asset key).
 * 2. If it's a GIF/APNG, just place it at that path and the AssetImage
 *    component will render it automatically.
 * 3. The play button is the one painted in the art; PLAY_BUTTON below
 *    marks where it is. Tapping anywhere also starts the game.
 *
 * For now, clicking anywhere starts the game.
 */
export function LoadingScreen({ onStart }: LoadingScreenProps) {
  function handleStart() {
    Sound.unlock();
    Sound.pop();
    onStart();
  }

  /* The play button painted into bg_attract.png (stage px). If you move it
     in the art, update these numbers. */
  const PLAY_BUTTON = { x: 3245, y: 605, w: 395, h: 395 };

  return (
    <div className="absolute inset-0 anim-fade-in" onClick={handleStart}>
      {/* Your title art — shown as-is (no title text, no darkening). */}
      <AssetImage
        assetKey="loading_bg"
        fallbackKey="bg_attract"
        className="absolute inset-0 w-full h-full object-cover"
        showLabel={false}
      />

      {/* Tap area over the painted play button, with a soft pulsing glow */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          handleStart();
        }}
        aria-label="Play"
        className="absolute z-20 anim-art-button-glow"
        style={{
          left: PLAY_BUTTON.x,
          top: PLAY_BUTTON.y,
          width: PLAY_BUTTON.w,
          height: PLAY_BUTTON.h,
          borderRadius: 10,
          background: 'transparent',
        }}
      />
    </div>
  );
}
