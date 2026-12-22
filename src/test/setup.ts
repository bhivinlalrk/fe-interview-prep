import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';
import 'test/polyfills';

// jsdom's CSS parser doesn't understand `@layer`, which Chakra's injected styles use.
// It logs (but otherwise ignores) every such stylesheet; drop only that message.
/* eslint-disable no-console -- intentionally wrapping console.error in the test environment */
const JSDOM_CSS_NOISE = 'Could not parse CSS stylesheet';
const originalConsoleError = console.error;
console.error = (...args: unknown[]) => {
  const [first] = args;
  const text = first instanceof Error ? first.message : String(first);
  if (text.includes(JSDOM_CSS_NOISE)) return;
  originalConsoleError(...args);
};
/* eslint-enable no-console */

afterEach(() => {
  cleanup();
  localStorage.clear();
});
