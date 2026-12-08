export type BulkDeliveryPdfPhase =
  | "idle"
  | "requesting"
  | "rendering-server"
  | "downloading-response"
  | "preparing-download"
  | "triggering-download";

export type HojasEntregaPdfServerMetrics = {
  loadingMs: number | null;
  renderingMs: number | null;
  totalMs: number | null;
  hojas: number | null;
};

function normalizeDurationMs(value: unknown): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) return null;
  if (value < 0) return 0;
  return Math.round(value);
}

export function parseHojasEntregaPdfMetricsHeader(
  value: string | null
): HojasEntregaPdfServerMetrics | null {
  if (!value) return null;
  try {
    const parsed = JSON.parse(value) as Partial<HojasEntregaPdfServerMetrics>;
    return {
      loadingMs: normalizeDurationMs(parsed.loadingMs),
      renderingMs: normalizeDurationMs(parsed.renderingMs),
      totalMs: normalizeDurationMs(parsed.totalMs),
      hojas:
        typeof parsed.hojas === "number" && Number.isFinite(parsed.hojas)
          ? Math.max(0, Math.trunc(parsed.hojas))
          : null,
    };
  } catch {
    return null;
  }
}

export function formatDurationForStatus(ms: number | null | undefined) {
  if (typeof ms !== "number" || !Number.isFinite(ms)) return null;
  if (ms < 1000) return `${Math.max(0, Math.round(ms))}ms`;
  return `${(ms / 1000).toFixed(2)}s`;
}

export function formatElapsedTimer(ms: number | null | undefined) {
  if (typeof ms !== "number" || !Number.isFinite(ms)) return null;
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const seconds = totalSeconds % 60;
  const minutes = Math.floor(totalSeconds / 60) % 60;
  const hours = Math.floor(totalSeconds / 3600);

  if (hours > 0) {
    return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function formatClockTime(value: Date) {
  return value.toLocaleTimeString("es-UY", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

type Progress = {
  phase: BulkDeliveryPdfPhase;
  startedAtMs: number | null;
  elapsedMs: number;
  msPerHoja: number;
  logEntries: string[];
};

export function phaseLog(phase: BulkDeliveryPdfPhase, count: number): string | null {
  switch (phase) {
    case "requesting":
      return `Solicitud enviada al servidor (${count} hojas).`;
    case "rendering-server":
      return "Servidor procesando generación de hojas y compaginación.";
    case "downloading-response":
      return "Servidor finalizó, iniciando descarga de respuesta.";
    case "preparing-download":
      return "Archivo recibido, preparando descarga local.";
    case "triggering-download":
      return "Lanzando descarga en el navegador.";
    default:
      return null;
  }
}

function phaseLabel(phase: BulkDeliveryPdfPhase, count: number, ratio: number | null) {
  switch (phase) {
    case "requesting":
      return `Etapa 0/3: enviando solicitud al servidor para ${count} hoja(s)...`;
    case "rendering-server":
      if (ratio !== null && ratio < 0.2)
        return "Etapa 1/3: consultando datos de personal, tallas y movimientos...";
      if (ratio !== null && ratio < 0.8)
        return "Etapa 2/3: armando hojas de entrega por persona...";
      return "Etapa 3/3: compaginando PDF consolidado...";
    case "downloading-response":
      return "Etapa final: servidor completó la generación, descargando archivo...";
    case "preparing-download":
      return "Etapa final: archivo recibido, preparando descarga local...";
    case "triggering-download":
      return "Etapa final: lanzando descarga en el navegador...";
    default:
      return `Procesando PDF de ${count} hoja(s)...`;
  }
}

function estimateLabels(remaining: number | null, endAt: Date | null) {
  const lines: string[] = [];
  if (remaining !== null) {
    const label = formatElapsedTimer(Math.abs(remaining));
    if (label) {
      lines.push(
        remaining > 0 ? `Restante estimado: ${label}` : `Demora sobre estimado: +${label}`
      );
    }
  }
  if (endAt) {
    const prefix =
      remaining !== null && remaining > 0 ? "Finaliza aprox" : "Hora estimada original";
    lines.push(`${prefix}: ${formatClockTime(endAt)}`);
  }
  return lines;
}

export function buildPdfProgressLabel(loading: boolean, count: number, progress: Progress) {
  if (!loading) return "";
  const { phase, startedAtMs, elapsedMs, msPerHoja, logEntries } = progress;
  const estimating = (phase === "requesting" || phase === "rendering-server") && count > 0;
  const total = estimating ? Math.max(msPerHoja * count, 10_000) : null;
  const remaining = total === null ? null : total - elapsedMs;
  const endAt = total !== null && startedAtMs !== null ? new Date(startedAtMs + total) : null;
  const ratio = total !== null && total > 0 ? Math.min(1, elapsedMs / total) : null;
  const lines = [phaseLabel(phase, count, ratio)];
  const elapsed = formatElapsedTimer(elapsedMs);
  if (elapsed) lines.push(`Transcurrido: ${elapsed}`);
  lines.push(...estimateLabels(remaining, endAt));
  if (logEntries.length) {
    lines.push("Log de avance:", ...logEntries.slice(-4).map((entry) => `- ${entry}`));
  }
  return lines.join("\n");
}
