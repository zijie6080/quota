import { clamp } from '../shared/utils';

export interface Position {
  x: number;
  y: number;
}

/**
 * Pointer-events based dragging for the floating card. Keeps the card fully on
 * screen, avoids selecting text while dragging, and reports the final position.
 * Returns a cleanup function.
 */
export function attachDrag(
  handle: HTMLElement,
  host: HTMLElement,
  opts: { onEnd: (pos: Position) => void },
): () => void {
  let dragging = false;
  let startX = 0;
  let startY = 0;
  let originX = 0;
  let originY = 0;

  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    dragging = true;
    const rect = host.getBoundingClientRect();
    originX = rect.left;
    originY = rect.top;
    startX = e.clientX;
    startY = e.clientY;
    handle.setPointerCapture(e.pointerId);
    host.classList.add('aum-dragging');
    e.preventDefault();
  };

  const onMove = (e: PointerEvent) => {
    if (!dragging) return;
    const rect = host.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width;
    const maxY = window.innerHeight - rect.height;
    const x = clamp(originX + (e.clientX - startX), 0, Math.max(0, maxX));
    const y = clamp(originY + (e.clientY - startY), 0, Math.max(0, maxY));
    host.style.left = `${x}px`;
    host.style.top = `${y}px`;
    host.style.right = 'auto';
    host.style.bottom = 'auto';
  };

  const onUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    host.classList.remove('aum-dragging');
    try {
      handle.releasePointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    const rect = host.getBoundingClientRect();
    opts.onEnd({ x: rect.left, y: rect.top });
  };

  handle.addEventListener('pointerdown', onDown);
  handle.addEventListener('pointermove', onMove);
  handle.addEventListener('pointerup', onUp);
  handle.addEventListener('pointercancel', onUp);
  return () => {
    handle.removeEventListener('pointerdown', onDown);
    handle.removeEventListener('pointermove', onMove);
    handle.removeEventListener('pointerup', onUp);
    handle.removeEventListener('pointercancel', onUp);
  };
}

/** Clamp a stored position back into the current viewport. */
export function clampToViewport(pos: Position, width: number, height: number): Position {
  return {
    x: clamp(pos.x, 0, Math.max(0, window.innerWidth - width)),
    y: clamp(pos.y, 0, Math.max(0, window.innerHeight - height)),
  };
}
