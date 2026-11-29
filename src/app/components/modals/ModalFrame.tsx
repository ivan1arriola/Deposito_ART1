"use client";

import type { ComponentPropsWithoutRef, ReactNode } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/Dialog";

function ModalFrameTitle({
  className,
  ...props
}: ComponentPropsWithoutRef<typeof DialogTitle>) {
  return (
    <DialogTitle
      className={className ?? "text-lg font-semibold text-military-deep"}
      {...props}
    />
  );
}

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

function ModalFrameRoot({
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

export const ModalFrame = Object.assign(ModalFrameRoot, { Title: ModalFrameTitle });
