"use client";

import type { ReactNode } from "react";
import { Dialog, DialogContent } from "@/components/ui/Dialog";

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
