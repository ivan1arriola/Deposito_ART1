// @vitest-environment jsdom
import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usePrestamoReturn } from "@/app/components/views/prestamos/usePrestamoReturn";
import { getTodayDateInput } from "@/lib/date-helpers";
import type { StockDashboardData } from "@/types/views";

afterEach(cleanup);

const loan: StockDashboardData["prestamos"][number] = {
  prestamoId: "1",
  reciboNumero: "P-1",
  clasePrestamo: "INTERNO",
  destinatarioTipo: "PERSONAL",
  destinatarioCi: "12345678",
  perfilCi: null,
  destinatarioNombre: "Prueba",
  destinatarioEtiqueta: "Prueba",
  destinatarioGrado: null,
  destinatarioUnidadDestino: null,
  usuarioEntregaId: "1",
  usuarioEntregaNombre: "Operador",
  actuanteCi: null,
  actuanteNombre: null,
  fechaPrestamo: "20/11/2026",
  fechaEstimadaDevolucionTexto: null,
  fechaDevolucion: null,
  usuarioRecibeDevolucionId: null,
  usuarioRecibeDevolucionNombre: null,
  comentarios: null,
  estado: "PENDIENTE",
  equipos: [
    {
      equipoId: "a",
      nombre: "Equipo A",
      cantidad: 1,
      estadoEntrega: "BUENO",
      comentarioEntrega: null,
      estadoDevolucion: null,
      comentarioDevolucion: null,
    },
  ],
};

describe("usePrestamoReturn", () => {
  it("conserva el estado de entrega por defecto y aísla cambios por préstamo", () => {
    const { result } = renderHook(() => usePrestamoReturn("29/11/2026", vi.fn()));
    const item = loan.equipos[0];
    expect(result.current.getReturnItemData("1", item)).toEqual({
      estadoDevolucion: "BUENO",
      comentarioDevolucion: "",
    });
    act(() => {
      result.current.changeReturnItem("1", item, { estadoDevolucion: "REGULAR" });
      result.current.changeReturnItem("1", item, { comentarioDevolucion: "Detalle" });
    });
    expect(result.current.getReturnItemData("1", item)).toEqual({
      estadoDevolucion: "REGULAR",
      comentarioDevolucion: "Detalle",
    });
    expect(result.current.getReturnItemData("2", item).estadoDevolucion).toBe("BUENO");
  });

  it("conserva fecha, payload, cierre y fecha recordada por préstamo", () => {
    const onReturn = vi.fn();
    const { result } = renderHook(() => usePrestamoReturn("29/11/2026", onReturn));
    act(() => result.current.openReturnDialog(loan));
    expect(result.current.returnDialog?.fechaDevolucion).toBe("29/11/2026");
    act(() => result.current.changeReturnDate(" 28/11/2026 "));
    act(() => {
      result.current.changeReturnItem("1", loan.equipos[0], { comentarioDevolucion: "  " });
    });
    act(() => result.current.submitReturnDialog());
    expect(onReturn).toHaveBeenCalledWith("1", "28/11/2026", [
      { equipoId: "a", estadoDevolucion: "BUENO", comentarioDevolucion: undefined },
    ]);
    expect(result.current.returnDialog).toBeNull();
    act(() => result.current.openReturnDialog(loan));
    expect(result.current.returnDialog?.fechaDevolucion).toBe("28/11/2026");
  });

  it("usa hoy para fecha vacía y no envía al cancelar", () => {
    const onReturn = vi.fn();
    const { result } = renderHook(() => usePrestamoReturn("", onReturn));
    act(() => result.current.openReturnDialog(loan));
    expect(result.current.returnDialog?.fechaDevolucion).toBe(getTodayDateInput());
    act(() => result.current.closeReturnDialog());
    act(() => result.current.submitReturnDialog());
    expect(onReturn).not.toHaveBeenCalled();
  });
});
