import type { ReactNode } from "react";

type OperationalTableProps = {
  label: string;
  children: ReactNode;
  className?: string;
  tableClassName?: string;
};

export function OperationalTable({
  label,
  children,
  className,
  tableClassName,
}: OperationalTableProps) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={[
        "overflow-auto rounded-[var(--radius-md)] border border-military-border bg-military-surface focus-visible:outline-2 focus-visible:outline-military-focus",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <table
        aria-label={label}
        className={[
          "w-full border-collapse text-left text-ui-base text-military-deep",
          tableClassName,
        ]
          .filter(Boolean)
          .join(" ")}
      >
        {children}
      </table>
    </div>
  );
}
