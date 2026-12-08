import { useCallback } from "react";
import { toast } from "@/app/components/shared";
import { downloadDeliverySheets } from "./pdfDownload";
import { usePdfProgress } from "./usePdfProgress";

export function useBulkDeliveryPdf(count: number, setStatus: (message: string) => void) {
  const { loading, label, begin, finish, setPhase, appendLog, recordMetrics } =
    usePdfProgress(count);

  const printAllDeliverySheets = useCallback(async () => {
    if (!count) {
      toast.info("No hay personal para imprimir.");
      return;
    }
    if (loading) {
      setStatus("Ya hay una generación de PDF de hojas de entrega en curso.");
      return;
    }

    begin();
    setStatus(`Solicitando al servidor la generación del PDF A4 para ${count} hoja(s)...`);
    toast.info(`Generando PDF A4 de ${count} hojas.`);
    try {
      const { fileName, metricsLabel } = await downloadDeliverySheets({
        setPhase,
        setStatus,
        recordMetrics,
      });
      appendLog(`Descarga iniciada: ${fileName}.`);
      setStatus(`Descarga iniciada (${fileName}).${metricsLabel}`);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : "No se pudo generar el PDF de hojas de entrega.";
      appendLog(`Error: ${message}`);
      setStatus(`Error al generar PDF de hojas de entrega: ${message}`);
    } finally {
      finish();
    }
  }, [appendLog, begin, count, finish, loading, recordMetrics, setPhase, setStatus]);

  return { bulkDeliveryPdfLoading: loading, bulkDeliveryPdfLabel: label, printAllDeliverySheets };
}
