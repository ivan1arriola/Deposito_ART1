import type { FormEventHandler, ReactNode } from "react";

export interface CatalogCreateLayoutProps {
  title: string;
  description: string;
  saving: boolean;
  onBack: () => void;
  onSubmit?: FormEventHandler<HTMLFormElement>;
  children: ReactNode;
  actionDescription: string;
  action: ReactNode;
}
