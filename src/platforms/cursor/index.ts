import { makeBasicDescriptor, createManualAdapter } from '../base/basic';

/**
 * Cursor. We target the official web dashboard only — never the desktop app's
 * internal state. A stable public usage surface is not yet verified, so this
 * ships as manual/estimate with an experimental DOM flag.
 */
export const CURSOR_DESCRIPTOR = makeBasicDescriptor({
  id: 'cursor',
  nameKey: 'name_cursor',
  domains: ['https://cursor.com', 'https://www.cursor.com'],
  homeUrl: 'https://cursor.com/dashboard',
  capabilities: { subscriptionDom: 'experimental', estimate: 'manual_only' },
  theme: { background: '#ffffff', backgroundDark: '#181818', radiusPx: 8 },
});

export function createCursorAdapter() {
  return createManualAdapter(CURSOR_DESCRIPTOR);
}
