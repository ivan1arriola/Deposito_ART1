"use client";

import { useRef } from "react";
import { Dialog, DialogContent, DialogDescription } from "@/components/ui/Dialog";
import { consumePendingMenuTrigger } from "@/components/ui/DropdownMenu";
import type { OperationalDialogProps } from "./OperationalDialogProps";

const variants = {
  md: "operational",
  lg: "operational-wide",
  xl: "operational-extra-wide",
} as const;

export function OperationalDialog({
  children,
  description,
  onClose,
  size = "md",
  busy = false,
  closeOnBackdrop = true,
  closeOnEscape = true,
}: OperationalDialogProps) {
  const returnFocusRef = useRef<HTMLElement | null>(null);

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent
        variant={variants[size]}
        onOpenAutoFocus={() => {
          returnFocusRef.current = consumePendingMenuTrigger();
        }}
        onCloseAutoFocus={(event) => {
          const target = returnFocusRef.current;
          returnFocusRef.current = null;
          if (target?.isConnected) {
            event.preventDefault();
            target.focus();
          }
        }}
        onEscapeKeyDown={(event) => {
          if (busy || !closeOnEscape) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (busy || !closeOnBackdrop) event.preventDefault();
        }}
      >
        <DialogDescription className="sr-only">{description}</DialogDescription>
        {children}
      </DialogContent>
    </Dialog>
  );
}
