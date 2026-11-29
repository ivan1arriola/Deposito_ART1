export interface AsignacionPrintButtonsProps {
  onPrint: (soloEquipos: boolean) => void;
  listado?: boolean;
  destinationName?: string;
  disabled?: boolean;
}
