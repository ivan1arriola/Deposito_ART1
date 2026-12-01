"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { forwardRef } from "react";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export const PopoverContent = forwardRef<
  ElementRef<typeof PopoverPrimitive.Content>,
  ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> & {
    variant?: "default" | "navigation";
  }
>(function PopoverContent(
  {
    className = "",
    variant = "default",
    side = "right",
    align = "start",
    sideOffset = 8,
    collisionPadding = 12,
    ...props
  },
  ref
) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        ref={ref}
        side={side}
        align={align}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={`z-[1300] min-w-[min(14.375rem,var(--radix-popover-content-available-width,calc(100vw-1.5rem)))] max-w-[min(17.5rem,var(--radix-popover-content-available-width,calc(100vw-1.5rem)))] max-h-[var(--radix-popover-content-available-height,calc(100vh-1.5rem))] overflow-y-auto overscroll-contain rounded-[var(--radius-md)] border border-military-border text-ui-base font-normal text-military-on-action focus:outline-none ${variant === "navigation" ? "bg-military-nav p-2" : "bg-military-deep p-3 shadow-[var(--shadow-sm)]"} ${className}`}
        {...props}
      />
    </PopoverPrimitive.Portal>
  );
});
