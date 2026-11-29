export interface PrestamoReturnDialogProps {
  reciboNumero: string;
  destinatarioEtiqueta: string;
  fechaPrestamo: string;
  fechaDevolucion: string;
  actuanteLabel?: string;
  maxDate: string;
  saving: boolean;
  onDateChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}
