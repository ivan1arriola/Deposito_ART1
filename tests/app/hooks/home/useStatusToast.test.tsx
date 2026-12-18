// @vitest-environment jsdom
import { cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useStatusToast } from "@/app/hooks/home/useStatusToast";

const toast = vi.hoisted(() => ({ success: vi.fn(), error: vi.fn() }));
vi.mock("@/app/components/shared", () => ({ toast }));

const ignoredStatuses = ["Datos actualizados."] as const;

function setup(status: string, enabled = true) {
  return renderHook(
    (props: { status: string; enabled: boolean }) => useStatusToast({ ...props, ignoredStatuses }),
    { initialProps: { status, enabled } }
  );
}

beforeEach(() => vi.clearAllMocks());
afterEach(cleanup);

describe("Avisos de estado de Home", () => {
  it("clasifica los avisos finales como confirmación o error", () => {
    const { rerender } = setup("Cambios guardados.");
    rerender({ status: "No se pudo completar.", enabled: true });
    expect(toast.success.mock.calls).toEqual([["Cambios guardados."]]);
    expect(toast.error.mock.calls).toEqual([["No se pudo completar."]]);
  });

  it("no muestra mensajes ignorados, de progreso ni con puntos suspensivos", () => {
    const { rerender } = setup("Datos actualizados.");
    for (const status of ["ACTUALIZANDO ficha", "Guardando cambios", "Procesando..."]) {
      rerender({ status, enabled: true });
    }
    expect(toast.success).not.toHaveBeenCalled();
    expect(toast.error).not.toHaveBeenCalled();
  });

  it("no repite el mismo aviso por un render o un estado vacío", () => {
    const status = "Cambios guardados.";
    const { rerender } = setup(status);
    rerender({ status, enabled: true });
    rerender({ status: "", enabled: true });
    rerender({ status, enabled: true });
    expect(toast.success).toHaveBeenCalledExactlyOnceWith(status);
  });

  it("permite repetir un aviso después de un estado transitorio distinto", () => {
    const status = "Cambios guardados.";
    const { rerender } = setup(status);
    rerender({ status: "Guardando cambios...", enabled: true });
    rerender({ status, enabled: true });
    expect(toast.success.mock.calls).toEqual([[status], [status]]);
  });

  it("restablece la deduplicación al desactivar los avisos", () => {
    const status = "Cambios guardados.";
    const { rerender } = setup(status);
    rerender({ status, enabled: false });
    rerender({ status: "No se pudo completar.", enabled: false });
    rerender({ status, enabled: true });
    expect(toast.success.mock.calls).toEqual([[status], [status]]);
    expect(toast.error).not.toHaveBeenCalled();
  });
});
