import { makeTheme } from '../base/theme';

/** ChatGPT's clean, neutral system-font look. */
export const CHATGPT_THEME = makeTheme({
  fontFamily:
    'ui-sans-serif, -apple-system, "Segoe UI", Helvetica, "Apple Color Emoji", Arial, "PingFang SC", "Microsoft YaHei", sans-serif',
  fontSizePx: 13,
  background: '#ffffff',
  backgroundDark: '#171717',
  border: 'rgba(0,0,0,0.10)',
  borderDark: 'rgba(255,255,255,0.12)',
  radiusPx: 10,
  paddingPx: 12,
  textColor: '#0d0d0d',
  textColorDark: '#ececec',
  mutedColor: '#8f8f8f',
  mutedColorDark: '#b4b4b4',
});
