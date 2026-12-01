// @vitest-environment jsdom

import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { api } from "@/lib/api";
import { getStockLoadProfile, useStockProfileData } from "@/app/hooks/home/useStockProfileData";
import type { MainView, StockDashboardData } from "@/types/views";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));

const apiMock = vi.mocked(api);

function stockData(generatedAt: string): StockDashboardData {
  return { generatedAt, resumen: [], historial: [], prestamos: [] };
}

function deferred<T>() {
  let resolve!: (value: T) => void;
  let reject!: (reason?: unknown) => void;
  const promise = new Promise<T>((resolvePromise, rejectPromise) => {
    resolve = resolvePromise;
    reject = rejectPromise;
  });
  return { promise, resolve, reject };
}

describe("getStockLoadProfile", () => {
  it.each([
    ["stock_historial", "historial"],
    ["stock_prestamos", "prestamos"],
    ["formularios", "prestamos"],
    ["prestamos_registrar", "prestamos"],
    ["prestamos_vigentes", "prestamos"],
    ["prestamos_historial", "prestamos"],
    ["stock", "summary"],
    ["stock_total", "summary"],
    ["stock_actual", "summary"],
    ["stock_alta", "summary"],
    ["stock_baja", "summary"],
  ] as const)("maps %s to the %s profile", (view, key) => {
    expect(getStockLoadProfile(view)).toMatchObject({ key });
  });

  it("returns no profile for unrelated views", () => {
    expect(getStockLoadProfile("dashboard")).toBeNull();
  });
});

describe("useStockProfileData", () => {
  beforeEach(() => {
    apiMock.mockReset();
  });

  it("keeps an out-of-order response from replacing the active profile", async () => {
    const history = deferred<StockDashboardData>();
    const loans = deferred<StockDashboardData>();
    apiMock.mockReturnValueOnce(history.promise).mockReturnValueOnce(loans.promise);

    const { result, rerender } = renderHook(
      ({ activeView }: { activeView: MainView }) =>
        useStockProfileData({
          activeView,
          enabled: true,
          invalidationKey: 0,
          sessionKey: "user-1",
        }),
      { initialProps: { activeView: "stock_historial" as MainView } }
    );

    await waitFor(() => expect(apiMock).toHaveBeenCalledTimes(1));
    const historyRequest = apiMock.mock.calls[0]?.[1];
    rerender({ activeView: "prestamos_vigentes" });
    await waitFor(() => expect(apiMock).toHaveBeenCalledTimes(2));

    expect(historyRequest?.signal?.aborted).toBe(true);
    await act(async () => loans.resolve(stockData("loans")));
    await act(async () => history.resolve(stockData("history")));

    expect(result.current.profile?.key).toBe("prestamos");
    expect(result.current.data?.generatedAt).toBe("loans");
    expect(result.current.error).toBeNull();
  });

  it("invalidates cached and pending profiles when catalog data is refreshed", async () => {
    const oldRequest = deferred<StockDashboardData>();
    const refreshedRequest = deferred<StockDashboardData>();
    apiMock.mockReturnValueOnce(oldRequest.promise).mockReturnValueOnce(refreshedRequest.promise);

    const { result, rerender } = renderHook(
      ({ invalidationKey }: { invalidationKey: number }) =>
        useStockProfileData({
          activeView: "stock",
          enabled: true,
          invalidationKey,
          sessionKey: "user-1",
        }),
      { initialProps: { invalidationKey: 0 } }
    );

    await waitFor(() => expect(apiMock).toHaveBeenCalledTimes(1));
    const previousRequest = apiMock.mock.calls[0]?.[1];
    rerender({ invalidationKey: 1 });
    await waitFor(() => expect(apiMock).toHaveBeenCalledTimes(2));
    expect(previousRequest?.signal?.aborted).toBe(true);

    await act(async () => oldRequest.resolve(stockData("obsolete")));
    await act(async () => refreshedRequest.resolve(stockData("current")));
    expect(result.current.data?.generatedAt).toBe("current");
  });

  it("does not retry a failed profile until reload is called", async () => {
    const retry = deferred<StockDashboardData>();
    apiMock
      .mockRejectedValueOnce(new Error("Fallo de historial"))
      .mockReturnValueOnce(retry.promise);

    const { result, rerender } = renderHook(() =>
      useStockProfileData({
        activeView: "stock_historial",
        enabled: true,
        invalidationKey: 0,
        sessionKey: "user-1",
      })
    );

    await waitFor(() => expect(result.current.error).toBe("Fallo de historial"));
    rerender();
    expect(apiMock).toHaveBeenCalledTimes(1);

    let retryRequest: Promise<void> = Promise.resolve();
    act(() => {
      retryRequest = result.current.reload();
    });
    await waitFor(() => expect(apiMock).toHaveBeenCalledTimes(2));
    await act(async () => retry.resolve(stockData("recovered")));
    await retryRequest;

    expect(result.current.error).toBeNull();
    expect(result.current.data?.generatedAt).toBe("recovered");
  });

  it("loads a newly selected profile after reloading cached data", async () => {
    apiMock
      .mockResolvedValueOnce(stockData("initial"))
      .mockResolvedValueOnce(stockData("refreshed"))
      .mockResolvedValueOnce(stockData("loans"));

    const { result, rerender } = renderHook(
      ({ activeView }: { activeView: MainView }) =>
        useStockProfileData({
          activeView,
          enabled: true,
          invalidationKey: 0,
          sessionKey: "user-1",
        }),
      { initialProps: { activeView: "stock_historial" as MainView } }
    );

    await waitFor(() => expect(result.current.data?.generatedAt).toBe("initial"));
    await act(async () => result.current.reload());
    await waitFor(() => expect(result.current.data?.generatedAt).toBe("refreshed"));

    rerender({ activeView: "prestamos_vigentes" });
    await waitFor(() => expect(result.current.data?.generatedAt).toBe("loans"));
    expect(apiMock).toHaveBeenCalledTimes(3);
  });

  it("retries a profile after leaving and returning from an error", async () => {
    apiMock
      .mockRejectedValueOnce(new Error("Fallo de historial"))
      .mockResolvedValueOnce(stockData("loans"))
      .mockResolvedValueOnce(stockData("history-recovered"));

    const { result, rerender } = renderHook(
      ({ activeView }: { activeView: MainView }) =>
        useStockProfileData({
          activeView,
          enabled: true,
          invalidationKey: 0,
          sessionKey: "user-1",
        }),
      { initialProps: { activeView: "stock_historial" as MainView } }
    );

    await waitFor(() => expect(result.current.error).toBe("Fallo de historial"));
    rerender({ activeView: "prestamos_vigentes" });
    await waitFor(() => expect(result.current.data?.generatedAt).toBe("loans"));
    rerender({ activeView: "stock_historial" });
    await waitFor(() => expect(result.current.data?.generatedAt).toBe("history-recovered"));
    expect(apiMock).toHaveBeenCalledTimes(3);
  });

  it("does not expose cached data after changing session", async () => {
    const nextSession = deferred<StockDashboardData>();
    apiMock
      .mockResolvedValueOnce(stockData("previous-session"))
      .mockReturnValueOnce(nextSession.promise);

    const { result, rerender } = renderHook(
      ({ sessionKey }: { sessionKey: string }) =>
        useStockProfileData({
          activeView: "stock",
          enabled: true,
          invalidationKey: 0,
          sessionKey,
        }),
      { initialProps: { sessionKey: "user-1" } }
    );

    await waitFor(() => expect(result.current.data?.generatedAt).toBe("previous-session"));
    rerender({ sessionKey: "user-2" });
    await waitFor(() => expect(apiMock).toHaveBeenCalledTimes(2));
    expect(result.current.data).toBeNull();
    await act(async () => nextSession.resolve(stockData("new-session")));
    expect(result.current.data?.generatedAt).toBe("new-session");
  });

  it("ignores and clears a pending response after logout", async () => {
    const pending = deferred<StockDashboardData>();
    apiMock.mockReturnValue(pending.promise);

    const { result, rerender } = renderHook(
      ({ enabled }: { enabled: boolean }) =>
        useStockProfileData({
          activeView: "stock",
          enabled,
          invalidationKey: 0,
          sessionKey: enabled ? "user-1" : null,
        }),
      { initialProps: { enabled: true } }
    );

    await waitFor(() => expect(apiMock).toHaveBeenCalledTimes(1));
    const request = apiMock.mock.calls[0]?.[1];
    rerender({ enabled: false });
    await waitFor(() => expect(result.current.data).toBeNull());
    await act(async () => pending.resolve(stockData("late")));

    expect(request?.signal?.aborted).toBe(true);
    expect(result.current.data).toBeNull();
    expect(result.current.error).toBeNull();
  });
});
