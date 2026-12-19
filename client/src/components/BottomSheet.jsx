import { useEffect, useRef } from "react";

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

function trapTab(event, panel) {
  const focusable = [...panel.querySelectorAll(FOCUSABLE)];
  if (focusable.length === 0) {
    event.preventDefault();
    return;
  }
  const first = focusable[0];
  const last = focusable[focusable.length - 1];
  const active = document.activeElement;
  if (!panel.contains(active)) {
    event.preventDefault();
    first.focus();
  } else if (event.shiftKey && (active === first || active === panel)) {
    event.preventDefault();
    last.focus();
  } else if (!event.shiftKey && active === last) {
    event.preventDefault();
    first.focus();
  }
}

function useScrollLock() {
  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);
}

function useFocusReturn(panelRef) {
  useEffect(() => {
    const opener = document.activeElement;
    panelRef.current.focus();
    return () => {
      if (opener instanceof HTMLElement && opener.isConnected) opener.focus();
    };
  }, [panelRef]);
}

function useSheetKeys(panelRef, onClose) {
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === "Escape") onCloseRef.current();
      else if (event.key === "Tab") trapTab(event, panelRef.current);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [panelRef]);
}

export default function BottomSheet({ labelledBy, onClose, children }) {
  const panelRef = useRef(null);
  useScrollLock();
  useFocusReturn(panelRef);
  useSheetKeys(panelRef, onClose);

  return (
    <div className="fixed inset-0 z-40 flex items-end justify-center md:items-center md:p-6">
      <div aria-hidden="true" data-testid="sheet-scrim" onClick={onClose} className="absolute inset-0 bg-scrim" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className="relative max-h-[90vh] w-full max-w-[480px] animate-sheet-up md:max-h-[85vh] md:max-w-[520px] md:animate-dialog-in overflow-y-auto overscroll-contain bg-white outline-none"
      >
        {children}
      </div>
    </div>
  );
}
