'use client';

import React, { useEffect, useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { cn } from '@/lib/utils';

export type ToastVariant = 'success' | 'warning' | 'danger' | 'info' | 'default';

export interface ToastItem {
  id:       string;
  message:  string;
  variant?: ToastVariant;
  duration?: number;
}

export interface ToastProps extends ToastItem {
  onDismiss: (id: string) => void;
}

const icons: Record<ToastVariant, React.ReactNode> = {
  success: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  ),
  warning: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m-9.303 3.376c-.866 1.5.217 3.374 1.948 3.374h14.71c1.73 0 2.813-1.874 1.948-3.374L13.949 3.378c-.866-1.5-3.032-1.5-3.898 0L2.697 16.126zM12 15.75h.007v.008H12v-.008z" />
    </svg>
  ),
  danger: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  ),
  info: (
    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
    </svg>
  ),
  default: null,
};

const variantClasses: Record<ToastVariant, { wrapper: string; icon: string }> = {
  success: { wrapper: 'border-green-200  bg-green-50',  icon: 'text-green-600  bg-green-100' },
  warning: { wrapper: 'border-amber-200  bg-amber-50',  icon: 'text-amber-600  bg-amber-100' },
  danger:  { wrapper: 'border-red-200    bg-red-50',    icon: 'text-red-600    bg-red-100'   },
  info:    { wrapper: 'border-blue-200   bg-blue-50',   icon: 'text-blue-600   bg-blue-100'  },
  default: { wrapper: 'border-border     bg-surface',   icon: 'text-text-secondary bg-background' },
};

export function Toast({ id, message, variant = 'default', duration = 4000, onDismiss }: ToastProps) {
  const timerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    timerRef.current = setTimeout(() => onDismiss(id), duration);
    return () => clearTimeout(timerRef.current);
  }, [id, duration, onDismiss]);

  const v = variantClasses[variant];

  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 w-80 rounded-xl border px-4 py-3 shadow-card-md',
        'animate-toast-in',
        v.wrapper,
      )}
    >
      {icons[variant] && (
        <div className={cn('p-1 rounded-full flex-shrink-0 mt-0.5', v.icon)}>
          {icons[variant]}
        </div>
      )}
      <p className="text-sm text-text-primary flex-1 leading-snug pt-0.5">{message}</p>
      <button
        onClick={() => onDismiss(id)}
        aria-label="Dismiss"
        className="text-text-muted hover:text-text-primary transition-colors flex-shrink-0 mt-0.5"
      >
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
        </svg>
      </button>
    </div>
  );
}

// ── ToastContainer — render this once in your layout ─────────
export interface ToastContainerProps {
  toasts:    ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastContainer({ toasts, onDismiss }: ToastContainerProps) {
  if (typeof window === 'undefined') return null;
  return createPortal(
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-6 right-6 z-[100] flex flex-col gap-2 items-end"
    >
      {toasts.map((t) => (
        <Toast key={t.id} {...t} onDismiss={onDismiss} />
      ))}
    </div>,
    document.body,
  );
}

// ── useToast hook ─────────────────────────────────────────────

let _counter = 0;

export function useToast() {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const addToast = useCallback(
    (message: string, variant: ToastVariant = 'default', duration = 4000) => {
      const id = `toast-${++_counter}`;
      setToasts((prev) => [...prev, { id, message, variant, duration }]);
    },
    [],
  );

  const dismiss = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return {
    toasts,
    dismiss,
    toast:   (msg: string) => addToast(msg, 'default'),
    success: (msg: string) => addToast(msg, 'success'),
    warning: (msg: string) => addToast(msg, 'warning'),
    error:   (msg: string) => addToast(msg, 'danger'),
    info:    (msg: string) => addToast(msg, 'info'),
  };
}
