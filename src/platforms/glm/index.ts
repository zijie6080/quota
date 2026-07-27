import { makeBasicDescriptor, createManualAdapter } from '../base/basic';

/** Zhipu GLM / ChatGLM (chatglm.cn). */
export const GLM_DESCRIPTOR = makeBasicDescriptor({
  id: 'glm',
  nameKey: 'name_glm',
  domains: ['https://chatglm.cn'],
  homeUrl: 'https://chatglm.cn',
  theme: { radiusPx: 10 },
});

export function createGlmAdapter() {
  return createManualAdapter(GLM_DESCRIPTOR);
}
