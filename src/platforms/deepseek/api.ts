import type { PlatformUsageSnapshot, UsageMetric } from '../../shared/types/usage';

/**
 * DeepSeek official balance API.
 * Verified against the DeepSeek API docs: `GET https://api.deepseek.com/user/balance`
 * with a Bearer token returns `{ is_available, balance_infos: [{ currency,
 * total_balance, granted_balance, topped_up_balance }] }`.
 *
 * The request is built here but only ever EXECUTED inside the background service
 * worker (which holds the secret). This module also exports a pure parser so it
 * can be unit-tested without any network or secret.
 */
export const DEEPSEEK_BALANCE_URL = 'https://api.deepseek.com/user/balance';

export function buildBalanceRequest(secret: string): { url: string; init: RequestInit } {
  return {
    url: DEEPSEEK_BALANCE_URL,
    init: {
      method: 'GET',
      headers: {
        Accept: 'application/json',
        Authorization: `Bearer ${secret}`,
      },
    },
  };
}

interface DeepseekBalanceInfo {
  currency?: string;
  total_balance?: string | number;
  granted_balance?: string | number;
  topped_up_balance?: string | number;
}
interface DeepseekBalanceResponse {
  is_available?: boolean;
  balance_infos?: DeepseekBalanceInfo[];
}

function num(v: string | number | undefined): number | undefined {
  if (v === undefined) return undefined;
  const n = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(n) ? n : undefined;
}

/**
 * Parse the balance response into API metrics. Currency is kept as returned by
 * DeepSeek — never converted. Returns a full snapshot with only apiMetrics set.
 */
export function parseDeepseekBalance(raw: unknown, now: number = Date.now()): PlatformUsageSnapshot {
  const data = (raw ?? {}) as DeepseekBalanceResponse;
  const updatedAt = new Date(now).toISOString();
  const infos = Array.isArray(data.balance_infos) ? data.balance_infos : [];
  const apiMetrics: UsageMetric[] = [];

  for (const info of infos) {
    const total = num(info.total_balance);
    if (total === undefined) continue;
    const currency = (info.currency ?? 'CNY').toUpperCase();
    apiMetrics.push({
      id: `balance_${currency}`,
      platformId: 'deepseek',
      scope: 'api',
      labelKey: 'deepseek_balance',
      valueKind: 'remaining_money',
      monetaryValue: total,
      currency,
      availability: data.is_available ? 'available' : 'exhausted',
      updatedAt,
      origin: 'official_api',
      isEstimated: false,
      isManual: false,
    });
  }

  return {
    platformId: 'deepseek',
    subscriptionMetrics: [],
    apiMetrics,
    connectionStatus: apiMetrics.length > 0 ? 'connected' : 'error',
    updatedAt,
  };
}
