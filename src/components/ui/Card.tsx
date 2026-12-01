import type { ReactNode } from "react";

export function Card(props: {
  children: ReactNode;
  className?: string;
  variant?: "default" | "elevated" | "outlined";
  padding?: "none" | "sm" | "md" | "lg";
  hover?: boolean;
}) {
  const { variant = "default", padding = "md", hover = false } = props;

  const paddingClass = {
    none: "p-0",
    sm: "p-3",
    md: "p-4 sm:p-6",
    lg: "p-6 sm:p-8",
  };

  const variantClass = {
    default: "border border-military-border",
    elevated: "border border-military-border shadow-[var(--shadow-sm)]",
    outlined: "border-2 border-military-control-border shadow-none",
  };

  return (
    <div
      className={`min-w-0 rounded-[var(--radius-md)] bg-military-surface text-military-deep transition-[box-shadow,border-color] duration-150 motion-reduce:transition-none ${
        variantClass[variant] ?? variantClass.default
      } ${paddingClass[padding] ?? paddingClass.md} ${
        hover ? "hover:border-military-control-border hover:shadow-[var(--shadow-sm)]" : ""
      } ${props.className ?? ""}`}
    >
      {props.children}
    </div>
  );
}
