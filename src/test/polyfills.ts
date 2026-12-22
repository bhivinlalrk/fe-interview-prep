/* eslint-disable max-classes-per-file, class-methods-use-this -- test-only stubs for browser APIs */
// Browser APIs that Chakra (Ark UI / zag) uses but jsdom doesn't implement.
if (typeof window.PointerEvent === 'undefined') {
  class PointerEventPolyfill extends MouseEvent {
    readonly pointerId: number;

    readonly pointerType: string;

    constructor(type: string, init: PointerEventInit = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 1;
      this.pointerType = init.pointerType ?? 'mouse';
    }
  }
  Object.defineProperty(window, 'PointerEvent', { value: PointerEventPolyfill, writable: true });
}
if (typeof window.ResizeObserver === 'undefined') {
  class ResizeObserverPolyfill {
    observe() {}

    unobserve() {}

    disconnect() {}
  }
  Object.defineProperty(window, 'ResizeObserver', { value: ResizeObserverPolyfill, writable: true });
}
window.scrollTo = () => {};
Element.prototype.scrollTo = () => {};
