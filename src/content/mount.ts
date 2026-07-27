import cardCss from '../styles/card.css?raw';

export const HOST_ID = 'aum-host-root';

export interface ShadowMount {
  host: HTMLDivElement;
  mountEl: HTMLDivElement;
  shadow: ShadowRoot;
}

/**
 * Create the Shadow-DOM host for the card. Returns null if a host already
 * exists (guards against duplicate injection). Styles are injected into the
 * shadow root only, so the host page's CSS can neither leak in nor be polluted.
 */
export function createShadowHost(): ShadowMount | null {
  if (document.getElementById(HOST_ID)) return null;
  const host = document.createElement('div');
  host.id = HOST_ID;
  host.style.all = 'initial';
  const shadow = host.attachShadow({ mode: 'open' });

  const style = document.createElement('style');
  style.textContent = cardCss;
  shadow.appendChild(style);

  const mountEl = document.createElement('div');
  mountEl.className = 'aum-root';
  shadow.appendChild(mountEl);

  // Park the host on <html> initially; the layout controller relocates it.
  (document.documentElement || document.body).appendChild(host);
  return { host, mountEl, shadow };
}

/** Apply a platform theme to the shadow root via CSS variables. */
export function applyTheme(mountEl: HTMLElement, theme: import('../shared/types/platform').PlatformThemeConfig, isDark: boolean) {
  const s = mountEl.style;
  s.setProperty('--aum-font', theme.fontFamily);
  s.setProperty('--aum-fs', `${theme.fontSizePx}px`);
  s.setProperty('--aum-bg', isDark ? theme.backgroundDark : theme.background);
  s.setProperty('--aum-border', isDark ? theme.borderDark : theme.border);
  s.setProperty('--aum-text', isDark ? theme.textColorDark : theme.textColor);
  s.setProperty('--aum-muted', isDark ? theme.mutedColorDark : theme.mutedColor);
  s.setProperty('--aum-radius', `${theme.radiusPx}px`);
  s.setProperty('--aum-pad', `${theme.paddingPx}px`);
}
