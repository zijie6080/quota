import { describe, expect, it } from 'vitest';
import { migrateState } from '../../src/shared/storage/schema';
import { SCHEMA_VERSION } from '../../src/shared/storage/defaults';

describe('migrateState', () => {
  it('returns defaults for null/garbage input', () => {
    const s = migrateState(null);
    expect(s.schemaVersion).toBe(SCHEMA_VERSION);
    expect(s.global.otherPlatformsOrder.length).toBeGreaterThan(0);
    expect(s.platforms).toEqual({});
  });

  it('preserves known fields and upgrades the version', () => {
    const legacy = {
      schemaVersion: 0,
      global: { otherPlatformsOrder: ['claude', 'chatgpt'], language: 'zh_CN' },
      platforms: { claude: { enabled: true, embedMode: 'sidebar', defaultSize: 'compact', collapsed: false, estimateEnabled: false, preferManual: false } },
      manual: { claude: [] },
    };
    const s = migrateState(legacy);
    expect(s.schemaVersion).toBe(SCHEMA_VERSION);
    expect(s.global.language).toBe('zh_CN');
    expect(s.global.otherPlatformsOrder).toEqual(['claude', 'chatgpt']);
    expect(s.platforms.claude?.enabled).toBe(true);
  });

  it('drops unknown/legacy fields and repairs missing sub-objects', () => {
    const s = migrateState({ schemaVersion: 1, legacyJunk: true, platforms: 'not-an-object' });
    expect('legacyJunk' in s).toBe(false);
    expect(s.platforms).toEqual({});
    expect(s.estimateCounters).toEqual({});
  });
});
