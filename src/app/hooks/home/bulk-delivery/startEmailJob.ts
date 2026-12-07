import { toast } from "@/app/components/shared";
import { jobError, requestEmailJob } from "./emailJobApi";
import { syncBulkDeliveryEmailToast } from "./emailJobToast";
import type { PollContext } from "./emailJobTypes";

export async function startEmailJob(context: PollContext, schedule: (jobId: string) => void) {
  try {
    const response = await requestEmailJob("POST");
    const { payload } = response;
    const existing = response.status === 409 && Boolean(payload?.job);
    if (!response.ok && !existing) {
      throw new Error(jobError(response, "No se pudo iniciar el envío del PDF por correo."));
    }
    if (!payload?.job) throw new Error("El servidor no devolvió el seguimiento del envío.");
    context.setJob(payload.job);
    syncBulkDeliveryEmailToast(payload.job, context.onCancel);
    schedule(payload.job.jobId);
    context.setStatus(
      existing
        ? "El envío ya estaba en curso. Se retomó el seguimiento."
        : payload.message || "Envío de PDF iniciado en segundo plano."
    );
  } catch (error: unknown) {
    const message =
      error instanceof Error ? error.message : "No se pudo iniciar el envío del PDF por correo.";
    context.setStatus(`Error al iniciar envío de PDF por correo: ${message}`);
    toast.error("No se pudo iniciar el envío por correo.", { description: message });
  }
}
