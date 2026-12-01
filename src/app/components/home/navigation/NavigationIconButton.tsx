import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { navigationIconClass } from "./navigation.styles";

export const NavigationIconButton = forwardRef<
  HTMLButtonElement,
  ComponentPropsWithoutRef<"button">
>(function NavigationIconButton({ className = "", ...props }, ref) {
  return (
    <button ref={ref} type="button" className={`${navigationIconClass} ${className}`} {...props} />
  );
});
