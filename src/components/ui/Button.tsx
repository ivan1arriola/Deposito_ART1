import type { ButtonProps } from "./ButtonProps";

const variants = {
  danger: "border-status-error bg-status-error text-military-on-action hover:opacity-90",
  primary:
    "border-military-action bg-military-action text-military-on-action hover:bg-military-nav active:bg-military-deep",
  secondary:
    "border-military-control-border bg-military-surface text-military-deep hover:bg-military-subtle",
} as const;

export function Button({
  variant = "primary",
  type = "button",
  className,
  busy = false,
  disabled,
  "aria-busy": ariaBusy,
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type={type}
      disabled={disabled || busy}
      aria-busy={busy ? true : ariaBusy}
      className={[
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-4 py-2 text-ui-base font-semibold transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-military-focus motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50",
        variants[variant],
        className,
      ]
        .filter(Boolean)
        .join(" ")}
    />
  );
}
