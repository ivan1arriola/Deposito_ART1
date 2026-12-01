"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { createContext, forwardRef, useCallback, useContext, useLayoutEffect, useRef } from "react";

type DialogFocusContextValue = {
  restoreFocus: () => boolean;
};

const DialogFocusContext = createContext<DialogFocusContextValue | null>(null);

export function Dialog({ open, ...props }: ComponentPropsWithoutRef<typeof DialogPrimitive.Root>) {
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);

  useLayoutEffect(() => {
    if (open && !wasOpenRef.current) {
      const active = document.activeElement;
      if (active instanceof HTMLElement && active !== document.body) {
        previousFocusRef.current = active;
      }
    }
    wasOpenRef.current = Boolean(open);
  }, [open]);

  const restoreFocus = useCallback(() => {
    const target = previousFocusRef.current;
    previousFocusRef.current = null;
    if (target && target.isConnected) {
      target.focus();
      return true;
    }
    return false;
  }, []);

  return (
    <DialogFocusContext.Provider value={{ restoreFocus }}>
      <DialogPrimitive.Root open={open} {...props} />
    </DialogFocusContext.Provider>
  );
}

export const DialogTitle = DialogPrimitive.Title;
export const DialogDescription = DialogPrimitive.Description;

type DialogVariant = keyof typeof CONTENT_CLASSES;

type DialogContentProps = ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  variant?: DialogVariant;
};

const OPERATIONAL_CLASSES =
  "fixed inset-x-2 bottom-2 max-h-[calc(100dvh-1rem)] overflow-y-auto overscroll-contain rounded-[var(--radius-lg)] border border-military-border bg-military-surface p-4 text-military-deep focus:outline-none sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[calc(100%-24px)] sm:-translate-x-1/2 sm:-translate-y-1/2";

const CONTENT_CLASSES = {
  modal:
    "fixed left-1/2 top-1/2 z-[1250] w-[calc(100%-24px)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[var(--color-neutral-300)] bg-white p-5 shadow-[var(--shadow-md)] focus:outline-none",
  operational: `${OPERATIONAL_CLASSES} z-[1250] sm:max-w-md`,
  "operational-wide": `${OPERATIONAL_CLASSES} z-[1250] sm:max-w-2xl`,
  "operational-extra-wide": `${OPERATIONAL_CLASSES} z-[1250] sm:max-w-3xl`,
  confirmation: `${OPERATIONAL_CLASSES} z-[1350] sm:max-w-md`,
  search:
    "fixed left-1/2 top-8 z-[1250] w-[calc(100%-24px)] max-w-[600px] max-h-[calc(100vh-3rem)] supports-[height:100dvh]:max-h-[calc(100dvh-3rem)] -translate-x-1/2 overflow-y-auto overscroll-contain rounded-[var(--radius-lg)] border border-military-border bg-military-surface text-military-deep shadow-[var(--shadow-sm)] focus:outline-none sm:top-20 sm:max-h-[calc(100vh-6rem)] sm:supports-[height:100dvh]:max-h-[calc(100dvh-6rem)]",
  "drawer-left":
    "fixed inset-y-0 left-0 z-[1250] flex w-[min(88vw,300px)] flex-col overflow-y-auto border-r border-white/10 bg-[rgba(15,20,15,0.98)] p-4 pb-[max(16px,env(safe-area-inset-bottom))] backdrop-blur-xl focus:outline-none",
  navigation:
    "fixed inset-y-0 right-0 z-[1250] flex w-[min(88vw,320px)] flex-col overflow-hidden border-l border-military-muted bg-military-nav pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)] focus:outline-none",
  "drawer-bottom":
    "fixed inset-x-0 bottom-0 z-[1250] max-h-[82vh] supports-[height:100dvh]:max-h-[82dvh] overflow-y-auto overscroll-contain rounded-t-[var(--radius-lg)] border border-military-border bg-military-surface pb-[env(safe-area-inset-bottom)] text-military-deep shadow-[var(--shadow-sm)] focus:outline-none",
};

export const DialogContent = forwardRef<
  ElementRef<typeof DialogPrimitive.Content>,
  DialogContentProps
>(function DialogContent(
  { variant = "modal", className = "", onCloseAutoFocus, children, ...props },
  ref
) {
  const focusContext = useContext(DialogFocusContext);
  const overlayLayer = variant === "confirmation" ? "z-[1340]" : "z-[1240]";

  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay
        className={`fixed inset-0 ${overlayLayer} bg-[var(--color-overlay-dim)] ${variant === "navigation" || variant === "search" || variant === "drawer-bottom" ? "" : "backdrop-blur-[2px]"}`}
      />
      <DialogPrimitive.Content
        ref={ref}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          if (!event.defaultPrevented && focusContext?.restoreFocus()) {
            event.preventDefault();
          }
        }}
        className={`${CONTENT_CLASSES[variant]} ${className}`}
        {...props}
      >
        {children}
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
});
