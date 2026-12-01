import type { PrestamoDraft } from "@/types/forms";

export interface PrestamoGeneralFieldsProps extends Pick<
  PrestamoDraft,
  "fechaPrestamo" | "fechaEstimadaDevolucionTexto" | "comentarios"
> {
  maxDate: string;
  saving: boolean;
  fullWidthComments?: boolean;
  commentsPlaceholder?: string;
  showEstimatedPlaceholder?: boolean;
  returnDate?: { value: string; onChange: (value: string) => void };
  onChange: (
    field: "fechaPrestamo" | "fechaEstimadaDevolucionTexto" | "comentarios",
    value: string
  ) => void;
}
