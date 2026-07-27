import { describe, expect, it } from 'vitest';
import { redactError } from '../../src/shared/storage/secrets';

describe('redactError', () => {
  it('redacts sk- style keys', () => {
    const out = redactError(new Error('request failed for sk-abcdef1234567890XYZ'));
    expect(out).not.toContain('abcdef1234567890');
    expect(out).toContain('sk-***');
  });

  it('redacts Authorization bearer tokens', () => {
    expect(redactError('Authorization: Bearer eyJhbGciOi.something.here')).toContain('Bearer ***');
  });

  it('redacts api_key style assignments', () => {
    const out = redactError('api_key=SUPERSECRETVALUE123456');
    expect(out).not.toContain('SUPERSECRETVALUE');
  });

  it('passes through harmless messages', () => {
    expect(redactError(new Error('network offline'))).toBe('network offline');
  });
});
