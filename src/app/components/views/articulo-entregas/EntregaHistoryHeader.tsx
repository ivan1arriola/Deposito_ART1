import { ArrowLeft, Printer, RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

type EntregaHistoryHeaderProps = {
  loading: boolean;
  onBack?: () => void;
  onPrintList: () => void;
  onRefresh: () => void;
};

export function EntregaHistoryHeader({
  loading,
  onBack,
  onPrintList,
  onRefresh,
}: EntregaHistoryHeaderProps) {
  return (
    <ScreenHeader
      title="Historial de Entregas a Personal"
      description="Registro histórico de artículos de consumo distribuidos al personal."
      actions={
        <>
          {onBack ? (
            <Button variant="secondary" onClick={onBack}>
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              Volver
            </Button>
          ) : null}
          <Button variant="secondary" onClick={onPrintList} disabled={loading}>
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            Imprimir listado
          </Button>
          <Button variant="secondary" onClick={onRefresh} busy={loading}>
            <RefreshCw
              className={`h-4 w-4 shrink-0 ${loading ? "animate-spin motion-reduce:animate-none" : ""}`}
              aria-hidden="true"
            />
            Actualizar
          </Button>
        </>
      }
    />
  );
}
