import { createRoot } from 'react-dom/client';
import { matchPlatform, createAdapter } from '../platforms';
import { sendToBackground } from '../shared/messaging';
import { createShadowHost } from './mount';
import { ContentApp } from './ContentApp';

/**
 * Content-script entry point. Runs in the ISOLATED world on a permitted AI site.
 * Guards against duplicate injection, resolves the platform adapter, asks the
 * background worker for this platform's state, and mounts the Shadow-DOM card.
 */
const INJECT_FLAG = '__AUM_INJECTED__';

async function main() {
  const w = window as unknown as Record<string, unknown>;
  if (w[INJECT_FLAG]) return; // already mounted in this document
  const platformId = matchPlatform(location.href);
  if (!platformId) return;
  w[INJECT_FLAG] = true;

  const res = await sendToBackground({ type: 'GET_CONTENT_STATE', platformId });
  if (!res.ok || !res.contentState) return;
  const initial = res.contentState;
  if (!initial.settings.enabled) {
    // Not enabled here (the popup handles enabling); render nothing in-page.
    w[INJECT_FLAG] = false;
    return;
  }

  const mount = createShadowHost();
  if (!mount) return; // host already exists

  const adapter = createAdapter(platformId);
  const root = createRoot(mount.mountEl);
  root.render(<ContentApp adapter={adapter} host={mount.host} mountEl={mount.mountEl} initial={initial} />);
}

void main().catch(() => {
  /* never surface errors into the host page */
});
