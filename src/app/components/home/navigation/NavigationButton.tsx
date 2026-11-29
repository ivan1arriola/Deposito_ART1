import { forwardRef, type ComponentPropsWithoutRef } from "react";
import { inlineSubmenuButtonClass, navButtonClass } from "./navigation.styles";

type NavigationButtonProps = ComponentPropsWithoutRef<"button"> & {
  active?: boolean;
  collapsed?: boolean;
  nested?: boolean;
};

export const NavigationButton = forwardRef<HTMLButtonElement, NavigationButtonProps>(
  function NavigationButton(
    { active = false, collapsed = false, nested = false, className = "", ...props },
    ref
  ) {
    const style = nested ? inlineSubmenuButtonClass(active) : navButtonClass(active, collapsed);
    return (
      <button
        ref={ref}
        type="button"
        aria-current={active ? "page" : undefined}
        className={`${style} ${className}`}
        {...props}
      />
    );
  }
);
