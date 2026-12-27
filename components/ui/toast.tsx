"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CheckCircle2, Info, X, XCircle } from "lucide-react";
import { cn } from "@/lib/cn";

type Tone = "success" | "danger" | "info";
type ToastAction = { label: string; onClick: () => void };
type ToastItem = { id: number; tone: Tone; message: string; action?: ToastAction };

const ToastCtx = createContext<(message: string, tone?: Tone, action?: ToastAction) => void>(() => {});

export function useToast() {
  return useContext(ToastCtx);
}

const icons = { success: CheckCircle2, danger: XCircle, info: Info };
const tones = { success: "text-success", danger: "text-danger", info: "text-accent" };

const UNDO_MS = 8000;

function Toast({ item, onClose }: { item: ToastItem; onClose: (id: number) => void }) {
  const { id, tone, message, action } = item;
  const [held, setHeld] = useState(false);
  const actionRef = useRef<HTMLButtonElement>(null);
  const Icon = icons[tone];

  // Deleting a row also removes the button that had focus: hand focus to the undo button.
  useEffect(() => {
    if (document.activeElement === document.body) actionRef.current?.focus({ preventScroll: true });
  }, []);

  // Waits while the pointer or keyboard focus is on it, and longer when there is something to undo.
  useEffect(() => {
    if (held) return;
    const timer = setTimeout(() => onClose(id), action ? UNDO_MS : 4000);
    return () => clearTimeout(timer);
  }, [held, id, action, onClose]);

  return (
    <div
      role="status"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={(e) => setHeld(e.target.matches(":focus-visible"))}
      onBlur={() => setHeld(false)}
      className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-md border border-border bg-bg py-1 pl-4 pr-1 text-sm text-fg shadow-pop motion-safe:animate-[k-fade-in_250ms_var(--ease-k)]"
    >
      <Icon className={cn("size-4 shrink-0", tones[tone])} aria-hidden />
      <span className="min-w-0 flex-1 py-2">{message}</span>
      {action && (
        <button
          ref={actionRef}
          type="button"
          onClick={() => {
            action.onClick();
            onClose(id);
          }}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-sm px-2 font-semibold text-accent hover:bg-accent-soft"
        >
          {/* Full while held, then starts over, just like the timer. */}
          <svg viewBox="0 0 16 16" className="size-4 -rotate-90 motion-reduce:hidden" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
            <circle cx="8" cy="8" r="6" className="opacity-20" />
            <circle
              cx="8"
              cy="8"
              r="6"
              pathLength={1}
              strokeDasharray={1}
              className={held ? undefined : "animate-[k-countdown_linear_forwards]"}
              style={{ animationDuration: `${UNDO_MS}ms` }}
            />
          </svg>
          {action.label}
        </button>
      )}
      <button
        type="button"
        onClick={() => onClose(id)}
        aria-label="Tutup pesan"
        className="inline-flex size-11 shrink-0 items-center justify-center rounded-sm text-fg-muted hover:bg-surface-2 hover:text-fg"
      >
        <X className="size-4" aria-hidden />
      </button>
    </div>
  );
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const push = useCallback((message: string, tone: Tone = "success", action?: ToastAction) => {
    const id = Date.now() + Math.random();
    setItems((prev) => [...prev.slice(-2), { id, tone, message, action }]);
  }, []);
  const close = useCallback((id: number) => setItems((prev) => prev.filter((t) => t.id !== id)), []);

  return (
    <ToastCtx.Provider value={push}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:items-end"
      >
        {items.map((t) => (
          <Toast key={t.id} item={t} onClose={close} />
        ))}
      </div>
    </ToastCtx.Provider>
  );
}
