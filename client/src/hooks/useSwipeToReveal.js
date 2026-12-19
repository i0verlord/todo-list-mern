import { useCallback, useEffect, useRef, useState } from "react";

export const REVEAL_WIDTH = 80;
const OPEN_THRESHOLD = 40;
const DRAG_SLOP = 8;

let closeOpenRow = null;

function clamp(value) {
  return Math.min(0, Math.max(-REVEAL_WIDTH, value));
}

export default function useSwipeToReveal() {
  const rowRef = useRef(null);
  const gesture = useRef(null);
  const swallowClick = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [dragX, setDragX] = useState(null);

  const close = useCallback(() => setIsOpen(false), []);

  useEffect(() => {
    if (!isOpen) return undefined;
    if (closeOpenRow && closeOpenRow !== close) closeOpenRow();
    closeOpenRow = close;

    const onPointerDown = (event) => {
      if (!rowRef.current?.contains(event.target)) close();
    };
    const onKeyDown = (event) => {
      if (event.key === "Escape") close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
      if (closeOpenRow === close) closeOpenRow = null;
    };
  }, [isOpen, close]);

  const onPointerDown = (event) => {
    if (!event.isPrimary || (event.pointerType === "mouse" && event.button !== 0)) return;
    swallowClick.current = false;
    gesture.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      base: isOpen ? -REVEAL_WIDTH : 0,
      swiping: false,
    };
  };

  const onPointerMove = (event) => {
    const current = gesture.current;
    if (!current || event.pointerId !== current.pointerId) return;
    const dx = event.clientX - current.startX;
    const dy = event.clientY - current.startY;
    if (!current.swiping) {
      if (Math.abs(dx) < DRAG_SLOP && Math.abs(dy) < DRAG_SLOP) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        gesture.current = null;
        return;
      }
      current.swiping = true;
      event.currentTarget.setPointerCapture?.(event.pointerId);
    }
    setDragX(clamp(current.base + dx));
  };

  const finish = (event, commit) => {
    const current = gesture.current;
    if (!current || event.pointerId !== current.pointerId) return;
    gesture.current = null;
    if (!current.swiping) return;
    const x = clamp(current.base + event.clientX - current.startX);
    swallowClick.current = true;
    setDragX(null);
    if (commit) setIsOpen(x < -OPEN_THRESHOLD);
  };

  const onClickCapture = (event) => {
    if (!swallowClick.current) return;
    swallowClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return {
    rowRef,
    isOpen,
    dragging: dragX !== null,
    offset: dragX ?? (isOpen ? -REVEAL_WIDTH : 0),
    contentHandlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: (event) => finish(event, true),
      onPointerCancel: (event) => finish(event, false),
      onClickCapture,
    },
  };
}
