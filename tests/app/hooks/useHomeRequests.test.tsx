// @vitest-environment jsdom
import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useHomeRequests } from "@/app/hooks/home/useHomeRequests";
import type { MainView } from "@/types/views";

describe("useHomeRequests", () => {
  it("cancela solicitudes sustituidas y comprueba su identidad", () => {
    const { result, unmount } = renderHook(() => useHomeRequests("hoja_matrix", false));
    const first = result.current.beginRequest("core");
    const second = result.current.beginRequest("core");

    expect(first.signal.aborted).toBe(true);
    expect(result.current.isCurrentRequest("core", first.requestId)).toBe(false);
    expect(result.current.isCurrentRequest("core", second.requestId)).toBe(true);

    unmount();
    expect(second.signal.aborted).toBe(true);
  });

  it("cancela las cargas de vistas abandonadas y limpia sus indicadores", () => {
    const { result, rerender } = renderHook(
      ({ view, admin }: { view: MainView; admin: boolean }) => useHomeRequests(view, admin),
      { initialProps: { view: "hoja_matrix" as MainView, admin: true } }
    );

    const hoja = result.current.beginRequest("hojaMatrix");
    const firma = result.current.beginRequest("admin");
    const equipo = result.current.beginRequest("equipoResumen");

    act(() => {
      result.current.setHojaMatrixLoading(true);
      result.current.setFirmaConfigLoading(true);
      result.current.setEquipoResumenLoading(true);
    });

    rerender({ view: "equipo_resumen", admin: false });
    expect(hoja.signal.aborted).toBe(true);
    expect(firma.signal.aborted).toBe(true);
    expect(equipo.signal.aborted).toBe(false);
    expect(result.current.hojaMatrixLoading).toBe(false);
    expect(result.current.firmaConfigLoading).toBe(false);
    expect(result.current.equipoResumenLoading).toBe(true);

    rerender({ view: "hoja_matrix", admin: false });
    expect(equipo.signal.aborted).toBe(true);
    expect(result.current.equipoResumenLoading).toBe(false);

    const core = result.current.beginRequest("core");
    result.current.abortAllRequests();
    expect(core.signal.aborted).toBe(true);
  });
});
