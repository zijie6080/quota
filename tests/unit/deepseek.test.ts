import { describe, expect, it } from 'vitest';
import { parseDeepseekBalance, buildBalanceRequest, DEEPSEEK_BALANCE_URL } from '../../src/platforms/deepseek/api';

const NOW = Date.parse('2026-07-27T12:00:00Z');

describe('DeepSeek balance API', () => {
  it('builds a Bearer request to the official endpoint (no key in URL)', () => {
    const { url, init } = buildBalanceRequest('sk-test');
    expect(url).toBe(DEEPSEEK_BALANCE_URL);
    expect(url).not.toContain('sk-test');
    expect((init.headers as Record<string, string>).Authorization).toBe('Bearer sk-test');
  });

  it('parses balance_infos into money metrics, keeping original currency', () => {
    const snap = parseDeepseekBalance(
      {
        is_available: true,
        balance_infos: [
          { currency: 'CNY', total_balance: '110.00', granted_balance: '10.00', topped_up_balance: '100.00' },
          { currency: 'USD', total_balance: '5.00' },
        ],
      },
      NOW,
    );
    expect(snap.connectionStatus).toBe('connected');
    expect(snap.apiMetrics).toHaveLength(2);
    const cny = snap.apiMetrics.find((m) => m.currency === 'CNY');
    expect(cny?.valueKind).toBe('remaining_money');
    expect(cny?.monetaryValue).toBe(110);
    expect(cny?.origin).toBe('official_api');
    expect(cny?.availability).toBe('available');
    // No currency conversion happened.
    expect(snap.apiMetrics.some((m) => m.currency === 'USD')).toBe(true);
  });

  it('marks exhausted when not available', () => {
    const snap = parseDeepseekBalance({ is_available: false, balance_infos: [{ currency: 'CNY', total_balance: 0 }] }, NOW);
    expect(snap.apiMetrics[0]?.availability).toBe('exhausted');
  });

  it('handles empty/garbage responses without throwing', () => {
    expect(parseDeepseekBalance({}, NOW).connectionStatus).toBe('error');
    expect(parseDeepseekBalance(null, NOW).apiMetrics).toHaveLength(0);
  });
});
