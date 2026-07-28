// Vitest setup. jsdom provides the DOM; Node 22 provides global crypto.
// A tiny chrome stub is installed only where a test opts in; pure-logic tests
// need nothing here.
import { vi } from 'vitest';

// Enable React 18 act() support for component tests.
(globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

if (!('matchMedia' in globalThis)) {
  // jsdom lacks matchMedia; provide a light-theme default.
  Object.defineProperty(globalThis, 'matchMedia', {
    writable: true,
    value: (query: string) => ({
      matches: false,
      media: query,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }),
  });
}
