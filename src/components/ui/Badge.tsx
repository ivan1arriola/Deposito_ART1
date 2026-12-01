import type { ReactNode } from "react";

export function Badge(props: {
  children: ReactNode;
  variant?: "default" | "success" | "error" | "warning" | "info";
  size?: "sm" | "md" | "lg";
  className?: string;
}) {
  const { variant = "default", size = "md" } = props;

  const sizeClass = {
    sm: "min-h-6 px-2 py-1",
    md: "min-h-7 px-3 py-1",
    lg: "min-h-8 px-3 py-1",
  };

  const toneClass = {
    default: "bg-military-subtle text-military-muted border-military-border",
    success: "bg-status-success-soft text-status-success border-status-success",
    error: "bg-status-error-soft text-status-error border-status-error",
    warning: "bg-status-warning-soft text-status-warning border-status-warning",
    info: "bg-status-info-soft text-status-info border-status-info",
  } as const;

  return (
    <span
      className={`inline-flex max-w-full min-w-0 items-center justify-center rounded-[var(--radius-xs)] border text-ui-aux font-semibold ${
        sizeClass[size]
      } ${toneClass[variant]} ${props.className ?? ""}`}
    >
      <span className="min-w-0 break-words">{props.children}</span>
    </span>
  );
}
