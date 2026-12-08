// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  buildPdfProgressLabel,
  formatDurationForStatus,
  formatElapsedTimer,
  parseHojasEntregaPdfMetricsHeader,
  phaseLog,
  type BulkDeliveryPdfPhase,
} from "@/app/hooks/home/bulk-delivery/pdfProgress";
import { downloadDeliverySheets } from "@/app/hooks/home/bulk-delivery/pdfDownload";
import { usePdfProgress } from "@/app/hooks/home/bulk-delivery/usePdfProgress";
import { useBulkDeliveryPdf } from "@/app/hooks/home/bulk-delivery/useBulkDeliveryPdf";

vi.mock("@/app/components/shared", () => ({
  toast: { info: vi.fn() },
}));

const fetchMock = vi.fn<typeof fetch>();
const createUrl = vi.fn(() => "blob:synthetic");
const revokeUrl = vi.fn();
const progress = { startedAtMs: 0, elapsedMs: 1000, msPerHoja: 450, logEntries: ["prueba"] };
const metrics = { loadingMs: 10, renderingMs: 3000, totalMs: 3500, hojas: 2 };

beforeEach(() => {
  vi.clearAllMocks();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.stubGlobal(
    "URL",
    Object.assign(class extends URL {}, { createObjectURL: createUrl, revokeObjectURL: revokeUrl })
  );
  vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => undefined);
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe("Progreso de generación", () => {
  it("preserva métricas y tolera valores inválidos", () => {
    expect(parseHojasEntregaPdfMetricsHeader(JSON.stringify(metrics))).toEqual(metrics);
    expect(parseHojasEntregaPdfMetricsHeader(null)).toBeNull();
    expect(parseHojasEntregaPdfMetricsHeader("invalid")).toBeNull();
    expect(parseHojasEntregaPdfMetricsHeader('{"loadingMs":-3,"totalMs":2.4,"hojas":-1}')).toEqual({
      loadingMs: 0,
      renderingMs: null,
      totalMs: 2,
      hojas: 0,
    });
    expect(formatDurationForStatus(450)).toBe("450ms");
    expect(formatDurationForStatus(1500)).toBe("1.50s");
    expect(formatDurationForStatus(null)).toBeNull();
    expect(formatElapsedTimer(3_661_000)).toBe("01:01:01");
    expect(formatElapsedTimer(65000)).toBe("01:05");
    expect(formatElapsedTimer(null)).toBeNull();
  });

  it.each([
    ["requesting", "Etapa 0/3"],
    ["rendering-server", "Etapa 1/3"],
    ["downloading-response", "Etapa final"],
    ["preparing-download", "Etapa final"],
    ["triggering-download", "Etapa final"],
    ["idle", "Procesando PDF"],
  ] as const)("describe la fase %s", (phase, label) => {
    expect(buildPdfProgressLabel(true, 2, { ...progress, phase })).toContain(label);
    if (phase === "idle") expect(phaseLog(phase, 2)).toBeNull();
    else expect(phaseLog(phase, 2)).not.toBeNull();
  });

  it.each([
    [5000, "Etapa 2/3", "Restante estimado"],
    [9500, "Etapa 3/3", "Restante estimado"],
    [15000, "Etapa 3/3", "Demora sobre estimado"],
  ] as const)("describe avance y estimación a los %i ms", (elapsedMs, phase, estimate) => {
    const label = buildPdfProgressLabel(true, 2, {
      ...progress,
      phase: "rendering-server",
      elapsedMs,
    });
    expect(label).toContain(phase);
    expect(label).toContain(estimate);
    expect(label).toContain("Log de avance");
    expect(buildPdfProgressLabel(false, 2, { ...progress, phase: "idle" })).toBe("");
  });

  it("registra fases, cronómetro y métricas sin mantener intervalos tras finalizar", async () => {
    const { result, unmount } = renderHook(() => usePdfProgress(30));
    act(() => result.current.begin());
    expect(result.current.loading).toBe(true);
    act(() => result.current.recordMetrics(null));
    act(() => result.current.recordMetrics(metrics));
    act(() => result.current.setPhase("rendering-server"));
    await act(async () => vi.advanceTimersByTimeAsync(1000));
    expect(result.current.label).toContain("Transcurrido: 00:01");
    act(() => result.current.appendLog("prueba"));
    expect(result.current.label).toContain("prueba");
    act(() => result.current.finish());
    expect(result.current.label).toBe("");
    unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});

function callbacks() {
  return {
    setPhase: vi.fn<(phase: BulkDeliveryPdfPhase) => void>(),
    setStatus: vi.fn<(message: string) => void>(),
    recordMetrics: vi.fn(),
  };
}

describe("Transporte PDF", () => {
  it.each([
    ["attachment; filename*=UTF-8''hoja%20de%20entrega.pdf", "hoja de entrega.pdf"],
    [null, "hoja-entrega-unidad.pdf"],
    ["attachment; filename=bad%ZZ.pdf", "bad%ZZ.pdf"],
  ] as const)("descarga con el nombre previsto", async (disposition, name) => {
    const headers = new Headers();
    if (disposition) headers.set("Content-Disposition", disposition);
    if (disposition) headers.set("X-Hoja-Entrega-Pdf-Metrics", JSON.stringify(metrics));
    fetchMock.mockResolvedValueOnce(new Response("pdf", { headers }));
    const ctx = callbacks();
    const result = await downloadDeliverySheets(ctx);
    expect(result.fileName).toBe(name);
    expect(result.metricsLabel).toBe(
      disposition ? " Servidor: carga 10ms, render 3.00s, total 3.50s." : ""
    );
    expect(ctx.setPhase.mock.calls.flat()).toEqual([
      "rendering-server",
      "downloading-response",
      "preparing-download",
      "triggering-download",
    ]);
    expect(createUrl).toHaveBeenCalledTimes(1);
    expect(document.querySelector("a[download]")).toBeNull();
    await vi.advanceTimersByTimeAsync(1500);
    expect(revokeUrl).toHaveBeenCalledWith("blob:synthetic");
  });

  it.each([
    ['{"error":"Falló el PDF"}', "Falló el PDF"],
    ["not-json", "No se pudo generar"],
    ["{}", "No se pudo generar"],
  ])("informa errores de generación", async (body, error) => {
    fetchMock.mockResolvedValueOnce(new Response(body, { status: 500 }));
    await expect(downloadDeliverySheets(callbacks())).rejects.toThrow(error);
    expect(createUrl).not.toHaveBeenCalled();
  });
});

describe("Controlador de descarga", () => {
  it("bloquea la generación simultánea y finaliza al recibir el archivo", async () => {
    const setStatus = vi.fn();
    const { result, rerender } = renderHook(({ count }) => useBulkDeliveryPdf(count, setStatus), {
      initialProps: { count: 0 },
    });
    await act(async () => result.current.printAllDeliverySheets());
    expect(fetchMock).not.toHaveBeenCalled();
    rerender({ count: 2 });
    let resolveResponse!: (response: Response) => void;
    fetchMock.mockReturnValueOnce(
      new Promise<Response>((resolve) => {
        resolveResponse = resolve;
      })
    );
    let pending!: Promise<void>;
    act(() => {
      pending = result.current.printAllDeliverySheets();
    });
    expect(result.current.bulkDeliveryPdfLoading).toBe(true);
    await act(async () => result.current.printAllDeliverySheets());
    expect(fetchMock).toHaveBeenCalledTimes(1);
    await act(async () => {
      resolveResponse(new Response("pdf"));
      await pending;
    });
    expect(result.current.bulkDeliveryPdfLoading).toBe(false);
    expect(setStatus).toHaveBeenCalledWith(expect.stringContaining("Descarga iniciada"));
  });

  it("libera el estado tras una respuesta fallida", async () => {
    const setStatus = vi.fn();
    const { result } = renderHook(() => useBulkDeliveryPdf(2, setStatus));
    fetchMock.mockRejectedValueOnce(new Error("Red no disponible"));
    await act(async () => result.current.printAllDeliverySheets());
    expect(result.current.bulkDeliveryPdfLoading).toBe(false);
    expect(setStatus).toHaveBeenCalledWith(expect.stringContaining("Red no disponible"));
  });
});
