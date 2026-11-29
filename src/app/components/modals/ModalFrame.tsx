"use client";

import type { ReactNode } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";

export { DialogTitle as ModalFrameTitle };

type ModalFrameProps = {
  children: ReactNode;
  onClose: () => void;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
  size?: "md" | "lg" | "xl";
};

const sizeVariantMap = {
  md: "operational",
  lg: "operational-wide",
  xl: "operational-extra-wide",
} as const;

export function ModalFrame({
  children,
  onClose,
  closeOnBackdrop = true,
  closeOnEscape = false,
  size = "md",
}: ModalFrameProps) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <DialogContent
        variant={sizeVariantMap[size]}
        aria-describedby={undefined}
        onEscapeKeyDown={(event) => {
          if (!closeOnEscape) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (!closeOnBackdrop) event.preventDefault();
        }}
      >
        {children}
      </DialogContent>
    </Dialog>
  );
}
