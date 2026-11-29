import type { ComponentPropsWithoutRef } from "react";
import { fieldControlClass } from "./field-control.styles";

export function Input({ className, ...props }: ComponentPropsWithoutRef<"input">) {
  return <input {...props} className={[fieldControlClass, className].filter(Boolean).join(" ")} />;
}
