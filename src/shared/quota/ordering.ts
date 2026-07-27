import type { UsageMetric } from '../types/usage';

/**
 * Order subscription metrics by a platform's FIXED preset order (never by
 * remaining ratio). Metrics whose id is not in the preset order are appended in
 * their original relative order.
 */
export function orderByPreset(metrics: UsageMetric[], presetOrder: string[]): UsageMetric[] {
  const rank = new Map(presetOrder.map((id, i) => [id, i]));
  return [...metrics].sort((a, b) => {
    const ra = rank.has(a.id) ? (rank.get(a.id) as number) : Number.MAX_SAFE_INTEGER;
    const rb = rank.has(b.id) ? (rank.get(b.id) as number) : Number.MAX_SAFE_INTEGER;
    return ra - rb;
  });
}
