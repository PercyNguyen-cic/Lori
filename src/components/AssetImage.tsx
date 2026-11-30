import { useAsset } from '@/game/assets';
import { assetLabel, assetPath } from '@/game/assetManifest';
import type { MaterialCategory } from '@/game/types';

interface AssetImageProps {
  assetKey: string;
  /** tried in order if assetKey's file doesn't exist yet */
  fallbackKey?: string | string[];
  className?: string;
  style?: React.CSSProperties;
  /** category overrides the placeholder color; auto-detected from asset key if omitted */
  category?: MaterialCategory;
  /** show the filename label inside placeholder (default true) */
  showLabel?: boolean;
  onClick?: () => void;
}

export const CATEGORY_COLORS: Record<MaterialCategory, { bg: string; border: string; text: string }> = {
  wood: { bg: '#8B5A2B', border: '#D2A679', text: '#FFF3E0' },
  stone: { bg: '#6B7280', border: '#D1D5DB', text: '#F9FAFB' },
  bone: { bg: '#D6CDB7', border: '#F5F0E1', text: '#3D3422' },
  cordage: { bg: '#A67C52', border: '#D4B896', text: '#FFF8EE' },
};

export function guessCategory(key: string): MaterialCategory {
  const k = key.toLowerCase();
  if (k.includes('stone') || k.includes('flint') || k.includes('basalt') || k.includes('chert'))
    return 'stone';
  if (k.includes('bone') || k.includes('prong') || k.includes('antler')) return 'bone';
  if (
    k.includes('feather') ||
    k.includes('lashing') ||
    k.includes('cordage') ||
    k.includes('sinew') ||
    k.includes('rawhide') ||
    k.includes('spruce')
  )
    return 'cordage';
  return 'wood';
}

/**
 * Shows a manifest image. Until the PNG exists in public/assets, a
 * color-coded placeholder box with the expected filename is shown instead.
 */
export default function AssetImage({
  assetKey,
  fallbackKey,
  className = '',
  style,
  category,
  showLabel = true,
  onClick,
}: AssetImageProps) {
  const fallbacks = Array.isArray(fallbackKey) ? fallbackKey : fallbackKey ? [fallbackKey] : [];
  const { ready, asset } = useAsset([assetKey, ...fallbacks]);

  if (!ready) {
    // Still checking — keep the space without flashing a placeholder.
    return <div className={className} style={{ ...style, opacity: 0 }} onClick={onClick} />;
  }

  if (!asset) {
    const colors = CATEGORY_COLORS[category ?? guessCategory(assetKey)];
    const filename = assetPath(assetKey).split('/').pop() || `${assetKey}.png`;
    return (
      <div
        className={`flex flex-col items-center justify-center text-center ${
          showLabel ? 'rounded-lg border-4 border-dashed' : ''
        } ${className}`}
        style={{
          backgroundColor: colors.bg + 'CC',
          borderColor: colors.border,
          color: colors.text,
          ...style,
        }}
        onClick={onClick}
      >
        {showLabel && (
          <>
            <span className="font-bold text-sm leading-tight px-2">{assetLabel(assetKey)}</span>
            <span className="text-xs opacity-70 px-2 mt-1 break-all">{filename}</span>
          </>
        )}
      </div>
    );
  }

  return (
    <img
      src={asset.path}
      alt={assetLabel(asset.key)}
      className={className}
      style={style}
      onClick={onClick}
      draggable={false}
    />
  );
}
