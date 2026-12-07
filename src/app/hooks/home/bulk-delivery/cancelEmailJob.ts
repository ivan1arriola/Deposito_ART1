import { toast } from "@/app/components/shared";
import { jobError, requestEmailJob, type JobResponse } from "./emailJobApi";
import { BULK_DELIVERY_EMAIL_TOAST_ID, syncBulkDeliveryEmailToast } from "./emailJobToast";
import type { JobContext } from "./emailJobTypes";

function cancelLocally(context: JobContext, jobId: string, message: string) {
  context.setJob((previous) => {
    if (!previous || previous.jobId !== jobId) return previous;
    return {
      ...previous,
      status: "cancelled",
      step: "cancelled",
      progress: 100,
      message,
      error: null,
      updatedAt: new Date().toISOString(),
    };
  });
}

function notifyLocalCancellation(
  context: JobContext,
  jobId: string,
  description: string,
  status: string
) {
  cancelLocally(context, jobId, "Seguimiento cancelado localmente por el usuario.");
  toast.info("Seguimiento cancelado.", {
    id: BULK_DELIVERY_EMAIL_TOAST_ID,
    description,
    duration: 7000,
  });
  context.setStatus(status);
}

function applyCancelResponse(context: JobContext, jobId: string, response: JobResponse) {
  const { payload } = response;
  if (response.status === 409 && payload?.job) {
    context.setJob(payload.job);
    syncBulkDeliveryEmailToast(payload.job);
    context.setStatus(payload.error || payload.message || payload.job.message);
    return;
  }

  if (response.status === 404) {
    const message = jobError(response, "No se encontró el seguimiento del envío solicitado.");
    notifyLocalCancellation(
      context,
      jobId,
      `${message}\nEl seguimiento local se detuvo.`,
      "Seguimiento del envío cancelado localmente."
    );
    return;
  }

  if (!response.ok) throw new Error(jobError(response, "No se pudo cancelar el envío."));
  if (payload?.job) {
    context.setJob(payload.job);
    syncBulkDeliveryEmailToast(payload.job);
    context.setStatus(payload.message || payload.job.message || "Envío cancelado por el usuario.");
    return;
  }

  cancelLocally(context, jobId, "Envío cancelado por el usuario.");
  toast.info("Envío cancelado.", {
    id: BULK_DELIVERY_EMAIL_TOAST_ID,
    description: "Se detuvo el seguimiento del envío en segundo plano.",
    duration: 7000,
  });
  context.setStatus("Envío cancelado por el usuario.");
}

export async function cancelEmailJob(context: JobContext, jobId: string) {
  try {
    applyCancelResponse(context, jobId, await requestEmailJob("DELETE", jobId));
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "No se pudo cancelar el envío.";
    notifyLocalCancellation(
      context,
      jobId,
      `Se detuvo el seguimiento local del envío.\n${message}`,
      `Seguimiento cancelado localmente: ${message}`
    );
  }
}
