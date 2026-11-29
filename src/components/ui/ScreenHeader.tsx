import type { ReactNode } from "react";

export function ScreenHeader({
  title,
  description,
  actions,
  className,
}: {
  title: string;
  description: string;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <header
      className={[
        "flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    >
      <div className="min-w-0">
        <h2 className="text-ui-h2 font-semibold text-military-deep">{title}</h2>
        <p className="mt-2 max-w-2xl text-ui-base text-military-muted">{description}</p>
      </div>
      {actions ? <div className="flex flex-wrap items-center gap-2">{actions}</div> : null}
    </header>
  );
}
