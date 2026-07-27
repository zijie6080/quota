import { makeBasicDescriptor, createManualAdapter } from '../base/basic';

/**
 * Codex (OpenAI). Shown as a distinct product from ChatGPT but shares the
 * OpenAI account. Only official web surfaces are read — never the desktop app,
 * CLI or IDE plugin internals. Ships as manual/estimate (experimental web DOM).
 * Codex web lives under chatgpt.com/codex; platform routing prefers this over
 * plain ChatGPT for that path.
 */
export const CODEX_DESCRIPTOR = makeBasicDescriptor({
  id: 'codex',
  nameKey: 'name_codex',
  domains: ['https://chatgpt.com'],
  homeUrl: 'https://chatgpt.com/codex',
  capabilities: { subscriptionDom: 'experimental', estimate: 'manual_only' },
  theme: { background: '#ffffff', backgroundDark: '#171717', radiusPx: 10 },
});
// Route only the /codex path to this adapter (see platform registry).
CODEX_DESCRIPTOR.matches = ['https://chatgpt.com/codex/*'];

export function createCodexAdapter() {
  return createManualAdapter(CODEX_DESCRIPTOR);
}
