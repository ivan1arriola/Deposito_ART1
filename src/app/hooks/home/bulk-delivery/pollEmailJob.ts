import { toast } from "@/app/components/shared";
import type { HojasEntregaEmailJobSnapshot } from "@/lib/hojas-entrega-email-job";
import { jobError, requestEmailJob } from "./emailJobApi";
import { BULK_DELIVERY_EMAIL_TOAST_ID, syncBulkDeliveryEmailToast } from "./emailJobToast";
import type { PollContext } from "./emailJobTypes";

function applyPollJob(context: PollContext, job: HojasEntregaEmailJobSnapshot) {
  context.setJob(job);
  syncBulkDeliveryEmailToast(job, context.onCancel);

  switch (job.status) {
    case "completed":
      context.setStatus(job.to ? `PDF enviado por correo a ${job.to}.` : "PDF enviado por correo.");
      return null;
    case "failed":
      context.setStatus(`Error al enviar PDF por correo: ${job.error ?? job.message}`);
      return null;
    case "cancelled":
      context.setStatus(job.message || "Envío cancelado por el usuario.");
      return null;
    default:
      return 1200;
  }
}

function missingJob(context: PollContext, jobId: string, message: string) {
  context.setJob((previous) => {
    if (!previous || previous.jobId !== jobId) return previous;
    return {
      ...previous,
      status: "failed",
      step: "failed",
      progress: 100,
      message,
      error: message,
      updatedAt: new Date().toISOString(),
    };
  });
  toast.error("Seguimiento del envío no disponible.", {
    id: BULK_DELIVERY_EMAIL_TOAST_ID,
    description: `${message}\nPuedes iniciar un nuevo envío cuando lo necesites.`,
    duration: 9000,
  });
  context.setStatus(`No se pudo continuar el seguimiento del envío: ${message}`);
}

function retryPoll(context: PollContext, jobId: string, message: string) {
  toast.loading("Enviando PDF por correo en segundo plano...", {
    id: BULK_DELIVERY_EMAIL_TOAST_ID,
    description: `Seguimos consultando el estado del envío...\n${message}`,
    duration: Infinity,
    cancel: { label: "Cancelar", onClick: () => context.onCancel(jobId) },
  });
  return 2500;
}

export async function pollEmailJob(context: PollContext, jobId: string): Promise<number | null> {
  try {
    const response = await requestEmailJob("GET", jobId);
    if (response.status === 404 && !response.ok) {
      missingJob(context, jobId, jobError(response, "No se pudo consultar el estado del envío."));
      return null;
    }
    if (!response.ok)
      throw new Error(jobError(response, "No se pudo consultar el estado del envío."));
    if (!response.payload?.job) throw new Error("El servidor no devolvió el estado del envío.");
    return applyPollJob(context, response.payload.job);
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "No se pudo consultar el estado del envío.";
    return retryPoll(context, jobId, message);
  }
}
