// Keep native vertical panning and zooming. Capture only a deliberate horizontal gesture.
export function swipe(surface: HTMLElement, move: (step: number) => void, drag?: (delta: number) => void) {
  let start: { id: number; x: number; y: number; threshold: number } | undefined;
  let horizontal = false;

  function cancel() {
    if (start && horizontal) drag?.(0);
    start = undefined;
  }

  surface.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    horizontal = false;
    start = {
      id: event.pointerId, x: event.clientX, y: event.clientY,
      threshold: Math.min(64, surface.clientWidth * .1),
    };
  });
  surface.addEventListener('pointermove', event => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (!horizontal) {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dy) >= Math.abs(dx)) return cancel();
      horizontal = true;
      surface.setPointerCapture(event.pointerId);
    }
    drag?.(dx);
  });
  surface.addEventListener('pointerup', event => {
    if (!start || event.pointerId !== start.id) return;
    const dx = event.clientX - start.x;
    const change = horizontal && Math.abs(dx) >= start.threshold;
    cancel();
    if (change) move(-Math.sign(dx));
  });
  surface.addEventListener('click', event => {
    if (!horizontal || !event.detail) return;
    event.preventDefault();
    event.stopPropagation();
    horizontal = false;
  }, true);
  surface.addEventListener('lostpointercapture', event => {
    if (event.target === surface && event.pointerId === start?.id) cancel();
  });
  surface.addEventListener('pointercancel', cancel);
  document.addEventListener('fxchange', cancel);
  window.addEventListener('pagehide', cancel);
}
