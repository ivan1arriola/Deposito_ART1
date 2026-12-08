import type { HojasEntregaEmailJobSnapshot } from "@/lib/hojas-entrega-email-job";

type JobPayload = { error?: string; message?: string; job?: HojasEntregaEmailJobSnapshot };

export type JobResponse = { status: number; ok: boolean; payload: JobPayload | null };

export async function requestEmailJob(
  method: "GET" | "POST" | "DELETE",
  jobId?: string
): Promise<JobResponse> {
  const url = "/api/hojas-de-entrega/pdf/email" + (jobId ? "/" + encodeURIComponent(jobId) : "");
  const response = await fetch(url, { method, cache: "no-store" });
  const raw = await response.text();
  let payload: JobPayload | null = null;
  if (raw) {
    try {
      payload = JSON.parse(raw) as JobPayload;
    } catch {
      payload = null;
    }
  }
  return { status: response.status, ok: response.ok, payload };
}

export function jobError(response: JobResponse, fallback: string) {
  const error = response.payload?.error;
  return typeof error === "string" && error.trim() !== "" ? error : fallback;
}
