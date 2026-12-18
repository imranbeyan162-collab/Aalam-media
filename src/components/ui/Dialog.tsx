'use client';

import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';

/**
 * A full-screen pop-up for reading a lesson or viewing a photo.
 * Closes on Escape, on the backdrop and on the close button, and stops the page behind it from scrolling.
 */
export default function Dialog({
  open,
  onClose,
  label,
  closeLabel,
  wide = false,
  children
}: {
  open: boolean;
  onClose: () => void;
  label: string;
  closeLabel: string;
  wide?: boolean;
  children: React.ReactNode;
}) {
  const closeRef = useRef<HTMLButtonElement>(null);
  // Keep the latest onClose without re-running the open/close effect (which moves focus) on every render.
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onCloseRef.current(); };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-3 sm:p-6" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={label}
        onClick={e => e.stopPropagation()}
        className={`relative w-full ${wide ? 'max-w-5xl' : 'max-w-3xl'} max-h-[92vh] overflow-y-auto rounded-md bg-[#0D1310] border border-gray-800`}
      >
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label={closeLabel}
          className="sticky top-0 float-end m-2 w-10 h-10 inline-flex items-center justify-center rounded-full bg-black/70 text-gray-200 hover:text-white hover:bg-gray-800 z-10"
        >
          <X className="w-5 h-5" />
        </button>
        {children}
      </div>
    </div>
  );
}
