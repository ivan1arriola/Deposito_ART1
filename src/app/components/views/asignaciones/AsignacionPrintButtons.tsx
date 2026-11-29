import { Button } from "@/components/ui/Button";
import type { AsignacionPrintButtonsProps } from "./AsignacionPrintButtonsProps";

export function AsignacionPrintButtons({
  onPrint,
  listado = false,
  destinationName,
  disabled = false,
}: AsignacionPrintButtonsProps) {
  const label = listado ? "Imprimir listado" : "Imprimir";
  const accessibleLabel = destinationName
    ? `Imprimir recibo de asignación ${destinationName}`
    : label;

  return (
    <>
      <Button
        variant="secondary"
        className="min-h-[44px]"
        disabled={disabled}
        aria-label={accessibleLabel}
        onClick={() => onPrint(false)}
      >
        {label}
      </Button>
      <Button
        variant="secondary"
        className="min-h-[44px]"
        disabled={disabled}
        aria-label={`${accessibleLabel} (solo equipos)`}
        onClick={() => onPrint(true)}
      >
        Solo equipos
      </Button>
    </>
  );
}
