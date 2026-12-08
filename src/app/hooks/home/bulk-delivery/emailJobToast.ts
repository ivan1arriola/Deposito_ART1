import { toast } from "@/app/components/shared";
import type { HojasEntregaEmailJobSnapshot } from "@/lib/hojas-entrega-email-job";

export const BULK_DELIVERY_EMAIL_TOAST_ID = "bulk-delivery-email-job";

export function isActiveHojasEntregaEmailJob(
  job: HojasEntregaEmailJobSnapshot | null | undefined
): job is HojasEntregaEmailJobSnapshot & { status: "queued" | "running" } {
  return job?.status === "queued" || job?.status === "running";
}

function describeHojasEntregaEmailJob(job: HojasEntregaEmailJobSnapshot) {
  const progressLabel = job.progress > 0 && job.progress < 100 ? ` (${job.progress}%)` : "";
  const fileLabel = job.fileName ? `\nArchivo: ${job.fileName}` : "";
  const recipientLabel = job.to ? `\nDestino: ${job.to}` : "";
  return `${job.message}${progressLabel}${recipientLabel}${fileLabel}`;
}

export function syncBulkDeliveryEmailToast(
  job: HojasEntregaEmailJobSnapshot,
  onCancel?: (jobId: string) => void
) {
  const description = describeHojasEntregaEmailJob(job);

  if (job.status === "completed") {
    toast.success(job.to ? `PDF enviado a ${job.to}` : "PDF enviado por correo.", {
      id: BULK_DELIVERY_EMAIL_TOAST_ID,
      description,
      duration: 8000,
    });
    return;
  }

  if (job.status === "failed") {
    toast.error("Error al enviar PDF por correo.", {
      id: BULK_DELIVERY_EMAIL_TOAST_ID,
      description,
      duration: 9000,
    });
    return;
  }

  if (job.status === "cancelled") {
    toast.info("Envío cancelado.", {
      id: BULK_DELIVERY_EMAIL_TOAST_ID,
      description,
      duration: 7000,
    });
    return;
  }

  toast.loading("Enviando PDF por correo en segundo plano...", {
    id: BULK_DELIVERY_EMAIL_TOAST_ID,
    description,
    duration: Infinity,
    cancel: onCancel
      ? {
          label: "Cancelar",
          onClick: () => onCancel(job.jobId),
        }
      : undefined,
  });
}
