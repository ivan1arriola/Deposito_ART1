"use client";

import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { forwardRef } from "react";

let pendingMenuTrigger: HTMLElement | null = null;
let clearPendingTimer: number | null = null;

export function setPendingMenuTrigger(element: HTMLElement | null) {
  pendingMenuTrigger = element;
  if (typeof window !== "undefined") {
    if (clearPendingTimer !== null) {
      window.clearTimeout(clearPendingTimer);
    }
    clearPendingTimer = window.setTimeout(() => {
      pendingMenuTrigger = null;
      clearPendingTimer = null;
    }, 50);
  }
}

export function consumePendingMenuTrigger(): HTMLElement | null {
  const trigger = pendingMenuTrigger;
  pendingMenuTrigger = null;
  if (typeof window !== "undefined" && clearPendingTimer !== null) {
    window.clearTimeout(clearPendingTimer);
    clearPendingTimer = null;
  }
  return trigger;
}

export const DropdownMenu = DropdownMenuPrimitive.Root;
export const DropdownMenuTrigger = DropdownMenuPrimitive.Trigger;

export const DropdownMenuContent = forwardRef<
  ElementRef<typeof DropdownMenuPrimitive.Content>,
  ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Content>
>(function DropdownMenuContent(
  { className = "", sideOffset = 6, align = "end", collisionPadding = 12, ...props },
  ref
) {
  return (
    <DropdownMenuPrimitive.Portal>
      <DropdownMenuPrimitive.Content
        ref={ref}
        sideOffset={sideOffset}
        align={align}
        collisionPadding={collisionPadding}
        className={`z-[700] min-w-[11rem] max-w-[calc(100vw-24px)] max-h-[min(72dvh,560px)] overflow-y-auto rounded-[var(--radius-md)] border border-military-border bg-military-surface p-1.5 text-military-deep shadow-[var(--shadow-sm)] focus:outline-none ${className}`}
        {...props}
      />
    </DropdownMenuPrimitive.Portal>
  );
});

export const DropdownMenuItem = forwardRef<
  ElementRef<typeof DropdownMenuPrimitive.Item>,
  ComponentPropsWithoutRef<typeof DropdownMenuPrimitive.Item>
>(function DropdownMenuItem({ className = "", ...props }, ref) {
  return (
    <DropdownMenuPrimitive.Item
      ref={ref}
      className={`flex min-h-11 cursor-pointer select-none items-center gap-2 rounded-[var(--radius-sm)] px-3 py-2 text-ui-base font-normal outline-none transition-colors motion-reduce:transition-none data-[highlighted]:bg-military-subtle data-[highlighted]:outline-2 data-[highlighted]:-outline-offset-2 data-[highlighted]:outline-military-focus data-[disabled]:pointer-events-none data-[disabled]:opacity-50 ${className}`}
      {...props}
    />
  );
});
