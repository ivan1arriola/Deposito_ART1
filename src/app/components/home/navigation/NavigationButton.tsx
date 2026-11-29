import type { ComponentPropsWithoutRef } from "react";
import { inlineSubmenuButtonClass, navButtonClass } from "./navigation.styles";

type NavigationButtonProps = ComponentPropsWithoutRef<"button"> & {
  active?: boolean;
  collapsed?: boolean;
  nested?: boolean;
};

export function NavigationButton({
  active = false,
  collapsed = false,
  nested = false,
  className = "",
  ...props
}: NavigationButtonProps) {
  const style = nested ? inlineSubmenuButtonClass(active) : navButtonClass(active, collapsed);
  return (
    <button
      type="button"
      aria-current={active ? "page" : undefined}
      className={`${style} ${className}`}
      {...props}
    />
  );
}
