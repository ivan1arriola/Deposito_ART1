import type { ReactNode } from "react";

export interface FormFieldProps {
  label: string;
  children: ReactNode;
  message?: { id?: string; text: string; invalid?: boolean };
}
