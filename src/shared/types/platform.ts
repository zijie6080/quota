import type { PlatformId, PlatformUsageSnapshot } from './usage';

/**
 * Static, declarative description of what a platform can and cannot do. Used to
 * drive UI honesty: only capabilities that were actually verified may be marked
 * `supported`; anything unverified stays `experimental`, `manual_only` or
 * `unavailable`. The store listing must never advertise beyond `supported`.
 */
export type CapabilityLevel = 'supported' | 'experimental' | 'manual_only' | 'unavailable';

export type EmbedMode = 'auto' | 'sidebar' | 'floating';
export type CardSize = 'full' | 'compact' | 'mini';

export interface PlatformCapabilities {
  /** Reading subscription quota from the visible official page DOM. */
  subscriptionDom: CapabilityLevel;
  /** Reading subscription/usage from an official public API with a user key. */
  subscriptionApi: CapabilityLevel;
  /** Reading API budget/balance from an official API with a user key. */
  apiBalance: CapabilityLevel;
  /** Local, opt-in usage estimation from local page events. */
  estimate: CapabilityLevel;
  /** Manual entry of quota values. Always available for preset platforms. */
  manual: CapabilityLevel;
  /** Whether a normal (non-admin/non-org) API key can read usage at all. */
  supportsConsumerApiKey: boolean;
}

export interface PlatformDescriptor {
  id: PlatformId;
  /** i18n key for the human-facing display name. */
  nameKey: string;
  /** Origins this platform is served from (used for permission requests). */
  domains: string[];
  /** URL patterns for dynamic content-script registration. */
  matches: string[];
  /** Canonical website opened when a popup row is clicked. */
  homeUrl: string;
  /** Optional host origin required for the platform's official API. */
  apiHostPermission?: string;
  capabilities: PlatformCapabilities;
  /** Fixed, preset ordering of subscription metric ids for the card. */
  subscriptionMetricOrder: string[];
  /** Per-platform native-feeling theme. */
  theme?: PlatformThemeConfig;
}

export type SidebarState = 'expanded' | 'collapsed' | 'unknown';

export interface EmbedTarget {
  /** The host element the card should be inserted into / near. */
  element: HTMLElement;
  /** Insert as first child, last child, or after the anchor. */
  position: 'prepend' | 'append' | 'after';
  /** Detected sidebar width in px (used to size the embedded card). */
  sidebarWidth?: number;
}

export interface PageContext {
  platformId: PlatformId;
  loggedIn: boolean | 'unknown';
  isDarkTheme: boolean;
}

export type LoginState = 'logged_in' | 'logged_out' | 'unknown';

export interface PlatformThemeConfig {
  fontFamily: string;
  fontSizePx: number;
  background: string;
  backgroundDark: string;
  border: string;
  borderDark: string;
  radiusPx: number;
  paddingPx: number;
  textColor: string;
  textColorDark: string;
  mutedColor: string;
  mutedColorDark: string;
}

export type LocalUsageEventKind =
  | 'message'
  | 'image_generation'
  | 'file_upload'
  | 'research'
  | 'code_task';

export interface LocalUsageEvent {
  platformId: PlatformId;
  kind: LocalUsageEventKind;
  at: string;
}

export type CleanupFunction = () => void;

/**
 * The interface every platform adapter implements. Adapters must be split into
 * adapter/selectors/parser/theme/capabilities files and fail safely (never throw
 * into the host page).
 */
export interface PlatformAdapter {
  readonly id: PlatformId;
  readonly descriptor: PlatformDescriptor;

  detectPageContext(): PageContext;
  findEmbedTarget(): EmbedTarget | null;
  detectSidebarState(): SidebarState;
  getThemeConfig(): PlatformThemeConfig;

  /** Read quota from the visible official page DOM. Returns null if not found. */
  extractVisibleUsage(): Promise<PlatformUsageSnapshot | null>;

  /** Optional: request official API usage via the background worker. */
  fetchOfficialUsage?(): Promise<PlatformUsageSnapshot | null>;

  validateLoginState(): Promise<LoginState>;

  /** Optional: observe local events for opt-in estimation. */
  startUsageEventObserver?(callback: (event: LocalUsageEvent) => void): CleanupFunction;

  /** Observe SPA navigation / relayout to trigger re-mount & refresh. */
  startPageObserver(callback: () => void): CleanupFunction;

  dispose(): void;
}
