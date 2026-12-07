// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { SetStateAction } from "react";
import type { HojasEntregaEmailJobSnapshot } from "@/lib/hojas-entrega-email-job";
import { toast } from "@/app/components/shared";
import { cancelEmailJob } from "@/app/hooks/home/bulk-delivery/cancelEmailJob";
import { pollEmailJob } from "@/app/hooks/home/bulk-delivery/pollEmailJob";
import { startEmailJob } from "@/app/hooks/home/bulk-delivery/startEmailJob";
import { useBulkDeliveryEmail } from "@/app/hooks/home/bulk-delivery/useBulkDeliveryEmail";

vi.mock("@/app/components/shared", () => ({
  toast: { info: vi.fn(), error: vi.fn(), success: vi.fn(), loading: vi.fn() },
}));

const job: HojasEntregaEmailJobSnapshot = {
  jobId: "job-1",
  status: "running",
  step: "rendering-pdf",
  progress: 50,
  message: "Generando",
  to: "prueba@example.invalid",
  fileName: "hoja.pdf",
  hojas: 2,
  error: null,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
};

const fetchMock = vi.fn<typeof fetch>();

function response(body: object | string | null, status = 200) {
  return new Response(typeof body === "object" && body !== null ? JSON.stringify(body) : body, {
    status,
  });
}

function context(initial: HojasEntregaEmailJobSnapshot | null = job) {
  let current = initial;
  return {
    setJob: (action: SetStateAction<HojasEntregaEmailJobSnapshot | null>) => {
      current = typeof action === "function" ? action(current) : action;
    },
    current: () => current,
    setStatus: vi.fn<(message: string) => void>(),
    onCancel: vi.fn<(id: string) => void>(),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
  vi.useFakeTimers();
});

afterEach(() => {
  cleanup();
  vi.clearAllTimers();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("Inicio y recuperación de envíos", () => {
  it.each([200, 409])("conserva el seguimiento cuando el servidor responde %i", async (status) => {
    const ctx = context(null);
    const schedule = vi.fn();
    fetchMock.mockResolvedValueOnce(response({ job }, status));
    await startEmailJob(ctx, schedule);
    expect(fetchMock).toHaveBeenCalledWith("/api/hojas-de-entrega/pdf/email", {
      method: "POST",
      cache: "no-store",
    });
    expect(ctx.current()).toEqual(job);
    expect(schedule).toHaveBeenCalledWith(job.jobId);
    expect(toast.loading).toHaveBeenCalled();
    expect(ctx.setStatus).toHaveBeenCalledWith(
      status === 409
        ? "El envío ya estaba en curso. Se retomó el seguimiento."
        : "Envío de PDF iniciado en segundo plano."
    );
  });

  it.each([
    [500, { error: "Servicio no disponible" }, "Servicio no disponible"],
    [500, "malformed", "No se pudo iniciar"],
    [200, {}, "El servidor no devolvió"],
  ] as const)("informa el error %i sin iniciar el temporizador", async (status, body, message) => {
    const ctx = context(null);
    const schedule = vi.fn();
    fetchMock.mockResolvedValueOnce(response(body, status));
    await startEmailJob(ctx, schedule);
    expect(schedule).not.toHaveBeenCalled();
    expect(ctx.setStatus).toHaveBeenCalledWith(expect.stringContaining(message));
    expect(toast.error).toHaveBeenCalled();
  });
});

describe("Seguimiento de envíos", () => {
  it.each([
    ["running", 1200],
    ["completed", null],
    ["failed", null],
    ["cancelled", null],
  ] as const)("interpreta el estado %s", async (status, delay) => {
    const ctx = context();
    const next = { ...job, status };
    fetchMock.mockResolvedValueOnce(response({ job: next }));
    expect(await pollEmailJob(ctx, job.jobId)).toBe(delay);
    expect(ctx.current()).toEqual(next);
    expect(fetchMock).toHaveBeenCalledWith("/api/hojas-de-entrega/pdf/email/job-1", {
      method: "GET",
      cache: "no-store",
    });
  });

  it("detiene el seguimiento de un trabajo ausente", async () => {
    const ctx = context();
    fetchMock.mockResolvedValueOnce(response({ error: "No encontrado" }, 404));
    expect(await pollEmailJob(ctx, job.jobId)).toBeNull();
    expect(ctx.current()).toMatchObject({ status: "failed", error: "No encontrado" });
    expect(toast.error).toHaveBeenCalled();
  });

  it.each([
    [503, {}],
    [200, {}],
  ] as const)("reintenta ante una respuesta incompleta o temporal (%i)", async (status, body) => {
    const ctx = context();
    fetchMock.mockResolvedValueOnce(response(body, status));
    expect(await pollEmailJob(ctx, job.jobId)).toBe(2500);
    expect(ctx.current()).toEqual(job);
    expect(toast.loading).toHaveBeenCalled();
  });
});

describe("Cancelación de envíos", () => {
  it.each([200, 409])("usa el estado devuelto por el servidor (%i)", async (status) => {
    const ctx = context();
    const next = { ...job, status: "cancelled" as const, step: "cancelled" as const };
    fetchMock.mockResolvedValueOnce(response({ job: next }, status));
    await cancelEmailJob(ctx, job.jobId);
    expect(ctx.current()).toEqual(next);
    expect(fetchMock).toHaveBeenCalledWith("/api/hojas-de-entrega/pdf/email/job-1", {
      method: "DELETE",
      cache: "no-store",
    });
  });

  it.each([204, 404, 503])("detiene el seguimiento local con respuesta %i", async (status) => {
    const ctx = context();
    fetchMock.mockResolvedValueOnce(response(null, status));
    await cancelEmailJob(ctx, job.jobId);
    expect(ctx.current()).toMatchObject({ status: "cancelled", progress: 100 });
    expect(toast.info).toHaveBeenCalled();
  });

  it("no reemplaza un trabajo distinto", async () => {
    const ctx = context({ ...job, jobId: "other" });
    fetchMock.mockResolvedValueOnce(response(null, 404));
    await cancelEmailJob(ctx, job.jobId);
    expect(ctx.current()).toMatchObject({ jobId: "other", status: "running" });
  });
});

describe("Controlador React de envíos", () => {
  it("respeta las precondiciones y limpia el temporizador al desmontarse", async () => {
    const setStatus = vi.fn<(message: string) => void>();
    const { result, rerender, unmount } = renderHook(
      ({ count, loading, email }) => useBulkDeliveryEmail(count, loading, email, setStatus),
      { initialProps: { count: 0, loading: false, email: "" } }
    );
    expect(result.current.bulkDeliveryEmailDisabledReason).toContain("correo de referencia");
    await act(async () => result.current.emailAllDeliverySheets());
    expect(fetchMock).not.toHaveBeenCalled();
    act(() => result.current.cancelBulkDeliveryEmailJob());
    expect(setStatus).toHaveBeenCalledWith(expect.stringContaining("No hay un envío"));

    rerender({ count: 2, loading: true, email: "prueba@example.invalid" });
    await act(async () => result.current.emailAllDeliverySheets());
    expect(fetchMock).not.toHaveBeenCalled();

    rerender({ count: 2, loading: false, email: "prueba@example.invalid" });
    fetchMock.mockResolvedValueOnce(response({ job }));
    await act(async () => result.current.emailAllDeliverySheets());
    expect(result.current.bulkDeliveryEmailBusy).toBe(true);
    await act(async () => result.current.emailAllDeliverySheets());
    expect(fetchMock).toHaveBeenCalledTimes(1);

    fetchMock.mockResolvedValueOnce(response({ job: { ...job, status: "running" } }));
    await act(async () => vi.advanceTimersByTimeAsync(250));
    expect(fetchMock).toHaveBeenCalledTimes(2);
    unmount();
    await vi.advanceTimersByTimeAsync(3000);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("permite cancelar desde el controlador sin volver a consultar el servidor", async () => {
    const setStatus = vi.fn();
    const { result } = renderHook(() => useBulkDeliveryEmail(2, false, "test", setStatus));
    fetchMock.mockResolvedValueOnce(response({ job }));
    await act(async () => result.current.emailAllDeliverySheets());
    fetchMock.mockResolvedValueOnce(response(null, 204));
    await act(async () => {
      result.current.cancelBulkDeliveryEmailJob();
    });
    expect(result.current.bulkDeliveryEmailBusy).toBe(false);
    await act(async () => vi.advanceTimersByTimeAsync(3000));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
