import type { PrestamoDraft } from "@/types/forms";

export interface PrestamoGeneralFieldsProps extends Pick<
  PrestamoDraft,
  "fechaPrestamo" | "fechaEstimadaDevolucionTexto" | "comentarios"
> {
  maxDate: string;
  saving: boolean;
  fullWidthComments?: boolean;
  commentsPlaceholder?: string;
  onChange: (
    field: "fechaPrestamo" | "fechaEstimadaDevolucionTexto" | "comentarios",
    value: string
  ) => void;
}
