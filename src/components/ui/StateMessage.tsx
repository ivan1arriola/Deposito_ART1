import type { ReactNode } from "react";

export function StateMessage({
  children,
  kind = "empty",
  className,
  id,
}: {
  children: ReactNode;
  kind?: "empty" | "error";
  className?: string;
  id?: string;
}) {
  return (
    <p
      id={id}
      role={kind === "error" ? "alert" : undefined}
      className={[
        "rounded-[var(--radius-sm)] border px-3 py-2 text-ui-base",
        kind === "error"
          ? "border-status-error bg-status-error-soft text-status-error"
          : "border-dashed border-military-control-border bg-military-surface text-military-muted",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      {children}
    </p>
  );
}
