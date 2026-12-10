import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

afterEach(() => {
  cleanup();
});

// jsdom lacks a few browser APIs that Radix and dnd-kit use.
class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

function polyfill(target: object, name: string, value: unknown) {
  if (!(name in target)) Object.defineProperty(target, name, { writable: true, value });
}

polyfill(globalThis, 'ResizeObserver', ResizeObserverStub);
polyfill(window, 'matchMedia', (query: string) => ({
  matches: false,
  media: query,
  onchange: null,
  addEventListener: () => undefined,
  removeEventListener: () => undefined,
  addListener: () => undefined,
  removeListener: () => undefined,
  dispatchEvent: () => false,
}));
polyfill(Element.prototype, 'scrollIntoView', () => undefined);
polyfill(Element.prototype, 'hasPointerCapture', () => false);
polyfill(Element.prototype, 'releasePointerCapture', () => undefined);
