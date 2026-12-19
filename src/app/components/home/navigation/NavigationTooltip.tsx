"use client";

import { useState, type ReactElement } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/Tooltip";

export function NavigationTooltip({
  enabled,
  label,
  children,
}: {
  enabled: boolean;
  label: string;
  children: ReactElement;
}) {
  const [open, setOpen] = useState(false);
  if (!enabled && open) setOpen(false);

  return (
    <Tooltip open={enabled && open} onOpenChange={(nextOpen) => setOpen(enabled && nextOpen)}>
      <TooltipTrigger asChild>{children}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}
