import { makeBasicDescriptor, createManualAdapter } from '../base/basic';

export const KIMI_DESCRIPTOR = makeBasicDescriptor({
  id: 'kimi',
  nameKey: 'name_kimi',
  domains: ['https://kimi.moonshot.cn', 'https://www.kimi.com'],
  homeUrl: 'https://www.kimi.com',
  theme: { radiusPx: 10 },
});

export function createKimiAdapter() {
  return createManualAdapter(KIMI_DESCRIPTOR);
}
