import type { ComponentPropsWithoutRef } from "react";

export function Checkbox({ className, ...props }: Omit<ComponentPropsWithoutRef<"input">, "type">) {
  return (
    <input
      {...props}
      type="checkbox"
      className={[
        "h-5 w-5 shrink-0 accent-military-action focus-visible:outline-2 focus-visible:outline-military-focus disabled:cursor-not-allowed disabled:opacity-50",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
