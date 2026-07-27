import { makeBasicDescriptor, createManualAdapter } from '../base/basic';

export const DOUBAO_DESCRIPTOR = makeBasicDescriptor({
  id: 'doubao',
  nameKey: 'name_doubao',
  domains: ['https://www.doubao.com'],
  homeUrl: 'https://www.doubao.com',
  theme: { radiusPx: 12 },
});

export function createDoubaoAdapter() {
  return createManualAdapter(DOUBAO_DESCRIPTOR);
}
