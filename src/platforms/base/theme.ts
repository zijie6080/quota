import type { PlatformThemeConfig } from '../../shared/types/platform';

/** Neutral base theme; each platform overrides fields to feel native. */
export const DEFAULT_THEME: PlatformThemeConfig = {
  fontFamily:
    'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, "PingFang SC", "Microsoft YaHei", sans-serif',
  fontSizePx: 13,
  background: '#ffffff',
  backgroundDark: '#1f1f1f',
  border: 'rgba(0,0,0,0.08)',
  borderDark: 'rgba(255,255,255,0.12)',
  radiusPx: 12,
  paddingPx: 12,
  textColor: '#1a1a1a',
  textColorDark: '#ededed',
  mutedColor: '#6b7280',
  mutedColorDark: '#9ca3af',
};

export function makeTheme(overrides: Partial<PlatformThemeConfig>): PlatformThemeConfig {
  return { ...DEFAULT_THEME, ...overrides };
}
