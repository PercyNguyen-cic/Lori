import { useEffect, useState } from 'react';
import { ASSET_MANIFEST, assetPath } from './assetManifest';

/** A manifest image that loaded successfully, with its natural pixel size. */
export interface LoadedAsset {
  key: string;
  path: string;
  w: number;
  h: number;
}

const pending = new Map<string, Promise<LoadedAsset | null>>();
const settled = new Map<string, LoadedAsset | null>();

/** Loads one manifest key once and remembers whether the file exists. */
export function probeAsset(key: string): Promise<LoadedAsset | null> {
  const existing = pending.get(key);
  if (existing) return existing;
  const path = assetPath(key);
  const p = new Promise<LoadedAsset | null>((resolve) => {
    if (!path) return resolve(null);
    const img = new Image();
    img.onload = () => resolve({ key, path, w: img.naturalWidth, h: img.naturalHeight });
    img.onerror = () => resolve(null);
    img.src = path;
  }).then((r) => {
    settled.set(key, r);
    return r;
  });
  pending.set(key, p);
  return p;
}

/** Warm the cache for every asset so later scenes appear instantly. */
export function preloadAllAssets(): Promise<void> {
  return Promise.all(Object.keys(ASSET_MANIFEST).map((k) => probeAsset(k))).then(() => undefined);
}

function resolveSync(keys: string[]): { done: boolean; asset: LoadedAsset | null } {
  for (const k of keys) {
    if (!settled.has(k)) return { done: false, asset: null };
    const r = settled.get(k);
    if (r) return { done: true, asset: r };
  }
  return { done: true, asset: null };
}

/**
 * Returns the first key in `keys` whose file exists. `ready` is false while
 * still checking; `asset` is null when none of the files exist yet (the
 * caller then shows a placeholder).
 */
export function useAsset(keys: (string | undefined | null)[]): {
  ready: boolean;
  asset: LoadedAsset | null;
} {
  const list = keys.filter((k): k is string => Boolean(k));
  const sig = list.join('|');
  const [state, setState] = useState(() => resolveSync(list));

  useEffect(() => {
    let alive = true;
    const now = resolveSync(list);
    setState(now);
    if (!now.done) {
      (async () => {
        for (const k of list) {
          const r = await probeAsset(k);
          if (r) {
            if (alive) setState({ done: true, asset: r });
            return;
          }
        }
        if (alive) setState({ done: true, asset: null });
      })();
    }
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sig]);

  return { ready: state.done, asset: state.asset };
}

/**
 * Average colour of a sprite, ignoring transparent pixels and the dark
 * outline strokes, so a lashing's paint colour matches the artwork.
 */
export function useSpriteColor(keys: (string | undefined)[], fallback: string): string {
  const { asset } = useAsset(keys);
  const [color, setColor] = useState(fallback);

  useEffect(() => {
    if (!asset) {
      setColor(fallback);
      return;
    }
    const img = new Image();
    img.onload = () => {
      const size = 48;
      const c = document.createElement('canvas');
      c.width = size;
      c.height = size;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      ctx.drawImage(img, 0, 0, size, size);
      const d = ctx.getImageData(0, 0, size, size).data;
      let r = 0, g = 0, b = 0, n = 0;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue;
        const luma = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        if (luma < 60) continue; // skip ink outlines
        r += d[i]; g += d[i + 1]; b += d[i + 2]; n++;
      }
      if (n > 0) setColor(`rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`);
    };
    img.src = asset.path;
  }, [asset, fallback]);

  return color;
}
