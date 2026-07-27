import { makeBasicDescriptor, createManualAdapter } from '../base/basic';

/** Tongyi Qianwen (Alibaba). Domain re-verify pending (tongyi.aliyun.com / tongyi.com). */
export const QIANWEN_DESCRIPTOR = makeBasicDescriptor({
  id: 'qianwen',
  nameKey: 'name_qianwen',
  domains: ['https://tongyi.aliyun.com', 'https://www.tongyi.com'],
  homeUrl: 'https://www.tongyi.com',
  theme: { radiusPx: 10 },
});

export function createQianwenAdapter() {
  return createManualAdapter(QIANWEN_DESCRIPTOR);
}
