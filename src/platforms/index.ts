import type { PlatformAdapter, PlatformDescriptor } from '../shared/types/platform';
import type { PlatformId } from '../shared/types/usage';
import { ALL_PLATFORM_IDS } from '../shared/types/usage';
import { CLAUDE_DESCRIPTOR, createClaudeAdapter } from './claude';
import { CHATGPT_DESCRIPTOR, createChatgptAdapter } from './chatgpt';
import { GEMINI_DESCRIPTOR, createGeminiAdapter } from './gemini';
import { DEEPSEEK_DESCRIPTOR, createDeepseekAdapter } from './deepseek';
import { CURSOR_DESCRIPTOR, createCursorAdapter } from './cursor';
import { CODEX_DESCRIPTOR, createCodexAdapter } from './codex';
import { KIMI_DESCRIPTOR, createKimiAdapter } from './kimi';
import { DOUBAO_DESCRIPTOR, createDoubaoAdapter } from './doubao';
import { QIANWEN_DESCRIPTOR, createQianwenAdapter } from './qianwen';
import { GLM_DESCRIPTOR, createGlmAdapter } from './glm';
import { YUANBAO_DESCRIPTOR, createYuanbaoAdapter } from './yuanbao';

export const DESCRIPTORS: Record<PlatformId, PlatformDescriptor> = {
  claude: CLAUDE_DESCRIPTOR,
  chatgpt: CHATGPT_DESCRIPTOR,
  gemini: GEMINI_DESCRIPTOR,
  deepseek: DEEPSEEK_DESCRIPTOR,
  cursor: CURSOR_DESCRIPTOR,
  codex: CODEX_DESCRIPTOR,
  kimi: KIMI_DESCRIPTOR,
  doubao: DOUBAO_DESCRIPTOR,
  qianwen: QIANWEN_DESCRIPTOR,
  glm: GLM_DESCRIPTOR,
  yuanbao: YUANBAO_DESCRIPTOR,
};

const FACTORIES: Record<PlatformId, () => PlatformAdapter> = {
  claude: createClaudeAdapter,
  chatgpt: createChatgptAdapter,
  gemini: createGeminiAdapter,
  deepseek: createDeepseekAdapter,
  cursor: createCursorAdapter,
  codex: createCodexAdapter,
  kimi: createKimiAdapter,
  doubao: createDoubaoAdapter,
  qianwen: createQianwenAdapter,
  glm: createGlmAdapter,
  yuanbao: createYuanbaoAdapter,
};

export function getDescriptor(id: PlatformId): PlatformDescriptor {
  return DESCRIPTORS[id];
}

export function getAllDescriptors(): PlatformDescriptor[] {
  return ALL_PLATFORM_IDS.map((id) => DESCRIPTORS[id]);
}

export function createAdapter(id: PlatformId): PlatformAdapter {
  return FACTORIES[id]();
}

/**
 * Map a full URL to the platform that owns it. Codex (chatgpt.com/codex) is
 * checked before ChatGPT so the /codex path routes correctly.
 */
export function matchPlatform(rawUrl: string): PlatformId | null {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    return null;
  }
  const origin = `${url.protocol}//${url.host}`;
  if (url.host === 'chatgpt.com' && url.pathname.startsWith('/codex')) return 'codex';
  for (const id of ALL_PLATFORM_IDS) {
    if (id === 'codex') continue; // handled above
    if (DESCRIPTORS[id].domains.includes(origin)) return id;
  }
  return null;
}

/** The optional host-permission origin pattern for a platform's site. */
export function originPatternsFor(id: PlatformId): string[] {
  return DESCRIPTORS[id].domains.map((d) => `${d}/*`);
}
