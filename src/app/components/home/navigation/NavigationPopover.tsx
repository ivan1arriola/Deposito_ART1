import type { ComponentProps } from "react";
import { PopoverContent } from "@/components/ui/Popover";

export function NavigationPopover(props: Omit<ComponentProps<typeof PopoverContent>, "variant">) {
  return <PopoverContent {...props} variant="navigation" />;
}
