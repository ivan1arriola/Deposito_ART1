import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "@/app/components/shared";
import type { HojasEntregaEmailJobSnapshot } from "@/lib/hojas-entrega-email-job";
import { cancelEmailJob } from "./cancelEmailJob";
import { pollEmailJob } from "./pollEmailJob";
import { startEmailJob } from "./startEmailJob";
import { isActiveHojasEntregaEmailJob, syncBulkDeliveryEmailToast } from "./emailJobToast";

export function useBulkDeliveryEmail(
  count: number,
  pdfLoading: boolean,
  referenceEmail: string,
  setStatus: (message: string) => void
) {
  const [job, setJob] = useState<HojasEntregaEmailJobSnapshot | null>(null);
  const timeout = useRef<number | null>(null);

  const clearPolling = useCallback(() => {
    if (timeout.current !== null) {
      window.clearTimeout(timeout.current);
      timeout.current = null;
    }
  }, []);

  useEffect(() => clearPolling, [clearPolling]);

  const cancelById = useCallback(
    (jobId: string) => {
      clearPolling();
      return cancelEmailJob({ setJob, setStatus }, jobId);
    },
    [clearPolling, setStatus]
  );

  const onCancel = useCallback(
    (jobId: string) => {
      void cancelById(jobId);
    },
    [cancelById]
  );

  const poll = useCallback(
    async function pollJobLoop(jobId: string) {
      const delay = await pollEmailJob({ setJob, setStatus, onCancel }, jobId);
      clearPolling();
      if (delay !== null) {
        timeout.current = window.setTimeout(() => void pollJobLoop(jobId), delay);
      }
    },
    [clearPolling, onCancel, setStatus]
  );

  const schedule = useCallback(
    (jobId: string) => {
      clearPolling();
      timeout.current = window.setTimeout(() => void poll(jobId), 250);
    },
    [clearPolling, poll]
  );

  const cancelBulkDeliveryEmailJob = useCallback(() => {
    if (!isActiveHojasEntregaEmailJob(job)) {
      setStatus("No hay un envío de hojas de entrega en curso para cancelar.");
      return;
    }
    void cancelById(job.jobId);
  }, [cancelById, job, setStatus]);

  const emailAllDeliverySheets = useCallback(async () => {
    if (!count) {
      toast.info("No hay personal para enviar.");
      return;
    }
    if (pdfLoading) {
      setStatus("Ya hay una generación local de PDF de hojas de entrega en curso.");
      return;
    }
    if (isActiveHojasEntregaEmailJob(job)) {
      setStatus("Ya hay un envío de hojas de entrega ejecutándose en segundo plano.");
      syncBulkDeliveryEmailToast(job, onCancel);
      return;
    }
    setStatus(`Iniciando envío en segundo plano de ${count} hojas de entrega...`);
    await startEmailJob({ setJob, setStatus, onCancel }, schedule);
  }, [count, job, onCancel, pdfLoading, schedule, setStatus]);

  const bulkDeliveryEmailBusy = isActiveHojasEntregaEmailJob(job);
  const bulkDeliveryEmailDisabledReason = bulkDeliveryEmailBusy
    ? "Ya hay un envío de hojas de entrega en curso. Puedes seguirlo desde la notificación flotante."
    : !referenceEmail
      ? "Configura un correo de referencia en tu usuario para habilitar este envío."
      : null;
  return {
    emailAllDeliverySheets,
    cancelBulkDeliveryEmailJob,
    bulkDeliveryEmailBusy,
    bulkDeliveryEmailDisabledReason,
  };
}
