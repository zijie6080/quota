import type { EmbedMode } from '../shared/types/platform';
import type { EmbedTarget, SidebarState } from '../shared/types/platform';

export type Placement = 'sidebar' | 'floating';

export interface LayoutDecision {
  placement: Placement;
  /** Force mini card (e.g. collapsed sidebar → bottom-right mini). */
  forceMini: boolean;
}

/**
 * Decide placement from the user's per-platform mode, the current sidebar state
 * and whether a valid embed anchor exists.
 *
 * Priority: explicit user mode → auto (sidebar when anchored & expanded) →
 * floating fallback → mini floating when the sidebar is collapsed.
 */
export function decideLayout(
  mode: EmbedMode,
  sidebar: SidebarState,
  hasTarget: boolean,
): LayoutDecision {
  if (mode === 'floating') return { placement: 'floating', forceMini: false };
  if (mode === 'sidebar') {
    if (hasTarget && sidebar !== 'collapsed') return { placement: 'sidebar', forceMini: false };
    if (sidebar === 'collapsed') return { placement: 'floating', forceMini: true };
    return { placement: 'floating', forceMini: false };
  }
  // auto
  if (hasTarget && sidebar !== 'collapsed') return { placement: 'sidebar', forceMini: false };
  if (sidebar === 'collapsed') return { placement: 'floating', forceMini: true };
  return { placement: 'floating', forceMini: false };
}

/** Embed the host inside the sidebar anchor. */
export function placeInSidebar(host: HTMLElement, target: EmbedTarget): void {
  host.classList.remove('aum-floating');
  host.style.position = 'static';
  host.style.left = '';
  host.style.top = '';
  host.style.right = '';
  host.style.bottom = '';
  host.style.width = '100%';
  host.style.margin = '8px 0';
  host.style.zIndex = '';

  const { element, position } = target;
  if (host.parentElement === element && position !== 'after') return;
  try {
    if (position === 'prepend') element.prepend(host);
    else if (position === 'append') element.append(host);
    else element.parentElement?.insertBefore(host, element.nextSibling);
  } catch {
    /* anchor vanished — floating fallback will take over on next tick */
  }
}

/** Detach the host to a fixed floating position. */
export function placeFloating(host: HTMLElement, pos: { x: number; y: number } | null): void {
  if (host.parentElement !== document.documentElement && host.parentElement !== document.body) {
    (document.documentElement || document.body).appendChild(host);
  }
  host.classList.add('aum-floating');
  host.style.position = 'fixed';
  host.style.margin = '0';
  host.style.width = '';
  if (pos) {
    host.style.left = `${pos.x}px`;
    host.style.top = `${pos.y}px`;
    host.style.right = 'auto';
    host.style.bottom = 'auto';
  } else {
    // Default: bottom-right, clear of the scrollbar.
    host.style.left = 'auto';
    host.style.top = 'auto';
    host.style.right = '18px';
    host.style.bottom = '18px';
  }
}
