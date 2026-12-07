import {
  formatDurationForStatus,
  parseHojasEntregaPdfMetricsHeader,
  type BulkDeliveryPdfPhase,
  type HojasEntregaPdfServerMetrics,
} from "./pdfProgress";

type PdfDownloadCallbacks = {
  setPhase: (phase: BulkDeliveryPdfPhase) => void;
  setStatus: (message: string) => void;
  recordMetrics: (metrics: HojasEntregaPdfServerMetrics | null) => void;
};

const PDF_ERROR = "No se pudo generar el PDF de hojas de entrega.";

async function responseError(response: Response) {
  try {
    const payload = (await response.json()) as { error?: string };
    if (typeof payload.error === "string" && payload.error.trim() !== "") return payload.error;
  } catch {
    // Conservar el mensaje por defecto si la respuesta no es JSON.
  }
  return PDF_ERROR;
}

function downloadName(disposition: string | null) {
  const match = disposition?.match(/filename\*?=(?:UTF-8''|\"?)([^\";]+)/i);
  const rawName = match?.[1]?.trim().replace(/^\"|\"$/g, "");
  if (!rawName) return "hoja-entrega-unidad.pdf";
  try {
    return decodeURIComponent(rawName);
  } catch {
    return rawName;
  }
}

function downloadBlob(blob: Blob, fileName: string) {
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = fileName;
  link.rel = "noopener";
  link.style.display = "none";
  document.body.appendChild(link);
  try {
    link.click();
  } finally {
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1_500);
  }
}

function metricsMessage(metrics: HojasEntregaPdfServerMetrics | null) {
  const load = formatDurationForStatus(metrics?.loadingMs);
  const render = formatDurationForStatus(metrics?.renderingMs);
  const total = formatDurationForStatus(metrics?.totalMs);
  if (![load, render, total].some(Boolean)) return "";
  return ` Servidor: carga ${load ?? "-"}, render ${render ?? "-"}, total ${total ?? "-"}.`;
}

export async function downloadDeliverySheets({
  setPhase,
  setStatus,
  recordMetrics,
}: PdfDownloadCallbacks) {
  setPhase("rendering-server");
  const response = await fetch("/api/hojas-de-entrega/pdf", { method: "GET", cache: "no-store" });
  if (!response.ok) throw new Error(await responseError(response));

  setPhase("downloading-response");
  setStatus("Servidor finalizó la generación. Descargando el archivo PDF...");
  const metrics = parseHojasEntregaPdfMetricsHeader(
    response.headers.get("X-Hoja-Entrega-Pdf-Metrics")
  );
  recordMetrics(metrics);
  const blob = await response.blob();
  setPhase("preparing-download");
  setStatus("Archivo PDF recibido. Preparando descarga local...");
  const fileName = downloadName(response.headers.get("Content-Disposition"));
  setPhase("triggering-download");
  setStatus(`Lanzando descarga de ${fileName}...`);
  downloadBlob(blob, fileName);
  return { fileName, metricsLabel: metricsMessage(metrics) };
}
