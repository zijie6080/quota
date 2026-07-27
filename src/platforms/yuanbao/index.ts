import { makeBasicDescriptor, createManualAdapter } from '../base/basic';

/** Tencent Yuanbao (yuanbao.tencent.com). */
export const YUANBAO_DESCRIPTOR = makeBasicDescriptor({
  id: 'yuanbao',
  nameKey: 'name_yuanbao',
  domains: ['https://yuanbao.tencent.com'],
  homeUrl: 'https://yuanbao.tencent.com',
  theme: { radiusPx: 10 },
});

export function createYuanbaoAdapter() {
  return createManualAdapter(YUANBAO_DESCRIPTOR);
}
