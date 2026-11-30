"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import type { ComponentPropsWithoutRef, ElementRef } from "react";
import { forwardRef } from "react";

export const TooltipProvider = TooltipPrimitive.Provider;
export const Tooltip = TooltipPrimitive.Root;
export const TooltipTrigger = TooltipPrimitive.Trigger;

export const TooltipContent = forwardRef<
  ElementRef<typeof TooltipPrimitive.Content>,
  ComponentPropsWithoutRef<typeof TooltipPrimitive.Content>
>(function TooltipContent(
  { className = "", side = "right", sideOffset = 8, collisionPadding = 8, ...props },
  ref
) {
  return (
    <TooltipPrimitive.Portal>
      <TooltipPrimitive.Content
        ref={ref}
        side={side}
        sideOffset={sideOffset}
        collisionPadding={collisionPadding}
        className={`z-[1350] max-w-[min(18rem,var(--radix-tooltip-content-available-width,calc(100vw-1rem)))] rounded-[var(--radius-sm)] bg-military-deep px-3 py-2 text-ui-aux font-normal break-words text-military-on-action shadow-[var(--shadow-sm)] select-none ${className}`}
        {...props}
      />
    </TooltipPrimitive.Portal>
  );
});
