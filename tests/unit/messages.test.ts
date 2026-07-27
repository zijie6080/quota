import { describe, expect, it } from 'vitest';
import { isValidMessage, isPlatformId } from '../../src/shared/types/messages';

describe('isValidMessage', () => {
  it('accepts well-formed messages', () => {
    expect(isValidMessage({ type: 'REQUEST_PERMISSION', platformId: 'claude' })).toBe(true);
    expect(isValidMessage({ type: 'GET_ALL_STATUS' })).toBe(true);
    expect(isValidMessage({ type: 'REPORT_LOCAL_EVENT', platformId: 'chatgpt', kind: 'message' })).toBe(true);
    expect(isValidMessage({ type: 'DISABLE_PLATFORM', platformId: 'gemini', removePermission: true })).toBe(true);
    expect(isValidMessage({ type: 'SAVE_UI_STATE', platformId: 'claude', patch: { defaultSize: 'mini' } })).toBe(true);
  });

  it('rejects unknown types and bad platform ids', () => {
    expect(isValidMessage({ type: 'NOPE', platformId: 'claude' })).toBe(false);
    expect(isValidMessage({ type: 'REQUEST_PERMISSION', platformId: 'evil' })).toBe(false);
    expect(isValidMessage({ type: 'REQUEST_PERMISSION' })).toBe(false);
  });

  it('rejects disallowed event kinds (defends the estimator)', () => {
    expect(isValidMessage({ type: 'REPORT_LOCAL_EVENT', platformId: 'claude', kind: 'read_chat' })).toBe(false);
  });

  it('rejects non-object and malformed payloads', () => {
    expect(isValidMessage(null)).toBe(false);
    expect(isValidMessage('string')).toBe(false);
    expect(isValidMessage({ type: 'DISABLE_PLATFORM', platformId: 'claude' })).toBe(false);
    expect(isValidMessage({ type: 'SAVE_UI_STATE', platformId: 'claude', patch: null })).toBe(false);
  });
});

describe('isPlatformId', () => {
  it('validates the platform union', () => {
    expect(isPlatformId('deepseek')).toBe(true);
    expect(isPlatformId('unknown')).toBe(false);
    expect(isPlatformId(42)).toBe(false);
  });
});
