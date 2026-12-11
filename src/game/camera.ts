import { SCREEN_WIDTH } from './toolData';

/**
 * Where the action is, for the "follow" view (two screens at a time).
 *
 * Lori reports where she's going, so by default the view follows her.
 * A phase can take over with `cameraFocus(...)` (e.g. the title screens look
 * at the middle, the museum looks at the photos) and give it back with
 * `cameraFocus(null)`.
 */
export type Focus = number | 'center';

type Listener = () => void;
let loriScreen = 1;
let override: Focus | null = 'center';
const listeners = new Set<Listener>();
const emit = () => listeners.forEach((l) => l());

/** Lori is heading to stage x (her left edge). */
export function cameraFollowLori(x: number) {
  const s = Math.min(2, Math.max(0, Math.floor((x + 130) / SCREEN_WIDTH)));
  if (s !== loriScreen) {
    loriScreen = s;
    emit();
  }
}

/** Point the camera at a screen (0–2), at the middle, or back at Lori (null). */
export function cameraFocus(f: Focus | null) {
  if (f !== override) {
    override = f;
    emit();
  }
}

export function cameraTarget(): Focus {
  return override ?? loriScreen;
}

export function subscribeCamera(l: Listener) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}
