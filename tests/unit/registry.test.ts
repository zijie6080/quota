import { describe, expect, it } from 'vitest';
import { matchPlatform, getAllDescriptors, DESCRIPTORS } from '../../src/platforms';
import { manualToMetric } from '../../src/shared/quota/manual';
import { ALL_PLATFORM_IDS } from '../../src/shared/types/usage';

describe('matchPlatform', () => {
  it('maps known origins to platforms', () => {
    expect(matchPlatform('https://claude.ai/new')).toBe('claude');
    expect(matchPlatform('https://chatgpt.com/')).toBe('chatgpt');
    expect(matchPlatform('https://chat.deepseek.com/a/chat')).toBe('deepseek');
  });
  it('routes chatgpt.com/codex to Codex, not ChatGPT', () => {
    expect(matchPlatform('https://chatgpt.com/codex')).toBe('codex');
    expect(matchPlatform('https://chatgpt.com/codex/task/1')).toBe('codex');
  });
  it('returns null for unrelated sites and bad URLs', () => {
    expect(matchPlatform('https://example.com')).toBeNull();
    expect(matchPlatform('not a url')).toBeNull();
  });
});

describe('descriptors', () => {
  it('exposes all 11 platforms with capabilities and never <all_urls>', () => {
    expect(getAllDescriptors()).toHaveLength(11);
    for (const id of ALL_PLATFORM_IDS) {
      const d = DESCRIPTORS[id];
      expect(d.matches.some((m) => m.includes('<all_urls>'))).toBe(false);
      expect(d.capabilities).toBeTruthy();
    }
  });
  it('marks only DeepSeek API balance as supported (honest capability matrix)', () => {
    expect(DESCRIPTORS.deepseek.capabilities.apiBalance).toBe('supported');
    expect(DESCRIPTORS.claude.capabilities.apiBalance).toBe('unavailable');
    expect(DESCRIPTORS.claude.capabilities.supportsConsumerApiKey).toBe(false);
  });
});

describe('manualToMetric', () => {
  it('tags data as manual with origin manual', () => {
    const metric = manualToMetric('claude', {
      id: 'abc',
      name: 'My weekly',
      scope: 'subscription',
      period: 'week',
      totalCount: 100,
      remainingCount: 30,
    });
    expect(metric.isManual).toBe(true);
    expect(metric.origin).toBe('manual');
    expect(metric.id).toBe('manual:abc');
    expect(metric.valueKind).toBe('remaining_percentage');
  });
});
