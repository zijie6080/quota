import { makeTheme } from '../base/theme';

/** Claude's calm, paper-like aesthetic. */
export const CLAUDE_THEME = makeTheme({
  fontFamily:
    'Copernicus, Georgia, ui-serif, "Times New Roman", "PingFang SC", "Microsoft YaHei", serif',
  fontSizePx: 13,
  background: '#f5f4ee',
  backgroundDark: '#2b2a27',
  border: 'rgba(60,50,40,0.12)',
  borderDark: 'rgba(255,255,255,0.10)',
  radiusPx: 10,
  paddingPx: 12,
  textColor: '#2c2b28',
  textColorDark: '#e8e6e1',
  mutedColor: '#73716b',
  mutedColorDark: '#a7a49d',
});
