import type { ComponentPropsWithoutRef } from "react";
import { fieldControlClass } from "./field-control.styles";

export function Select({ className, ...props }: ComponentPropsWithoutRef<"select">) {
  return <select {...props} className={[fieldControlClass, className].filter(Boolean).join(" ")} />;
}
