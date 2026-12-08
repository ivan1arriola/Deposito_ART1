// @vitest-environment jsdom

import { act, renderHook } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useReferenceCatalogs } from "@/app/hooks/home/useReferenceCatalogs";
import { api } from "@/lib/api";
import type { ConfirmDialogState } from "@/types/views";

vi.mock("@/lib/api", () => ({ api: vi.fn() }));

function setup(isAdmin = true) {
  const setStatus = vi.fn();
  const loadData = vi.fn(async () => undefined);
  const openConfirmDialog =
    vi.fn<
      (
        options: Pick<
          ConfirmDialogState,
          "title" | "message" | "confirmText" | "tone" | "onConfirm"
        >
      ) => void
    >();
  const rank = { rangoId: 1, abreviacion: "Sdo.", nombreCompleto: "Soldado", orden: 1 };
  const { result } = renderHook(() =>
    useReferenceCatalogs({
      isAdmin,
      rangos: [rank],
      rangosOficiales: [
        { ...rank, rangoId: 2 },
        { ...rank, rangoId: 3, orden: 0 },
      ],
      rangosSuboficiales: [{ ...rank, rangoId: 4 }],
      baterias: [],
      setStatus,
      loadData,
      openConfirmDialog,
    })
  );
  return { result, setStatus, loadData, openConfirmDialog };
}

describe("Catálogos de referencia", () => {
  it("ordena grados por categoría y orden sin modificar la lista", () => {
    const { result } = setup();
    expect(result.current.rangosConfigView.map((rango) => rango.rangoId)).toEqual([3, 2, 4, 1]);
  });

  it("crea y actualiza grados, reinicia formularios y recarga datos", async () => {
    vi.mocked(api).mockReset().mockResolvedValue({});
    const { result, loadData } = setup();
    act(() => {
      result.current.setNewRangoAbreviacion("Tte.");
      result.current.setNewRangoNombreCompleto("Teniente");
      result.current.setNewRangoOrden("2");
      result.current.setEditRangoId(1);
      result.current.setEditRangoAbreviacion("Sdo.");
      result.current.setEditRangoNombreCompleto("Soldado");
      result.current.setEditRangoOrden("");
    });
    await act(async () => result.current.createRango());
    expect(api).toHaveBeenCalledWith("/api/rangos", expect.objectContaining({ method: "POST" }));
    expect(result.current.newRangoAbreviacion).toBe("");
    await act(async () => result.current.updateRango(1));
    expect(api).toHaveBeenCalledWith("/api/rangos/1", expect.objectContaining({ method: "PUT" }));
    expect(result.current.editRangoId).toBeNull();
    expect(loadData).toHaveBeenCalledTimes(2);
  });

  it("confirma la eliminación antes de escribir y crea baterías", async () => {
    vi.mocked(api).mockReset().mockResolvedValue({});
    const { result, openConfirmDialog, loadData } = setup();
    act(() => result.current.deleteRango(1));
    expect(api).not.toHaveBeenCalled();
    const options = openConfirmDialog.mock.calls[0][0];
    expect(options.message).toContain("Soldado");
    await act(async () => options.onConfirm());
    expect(api).toHaveBeenCalledWith("/api/rangos/1", { method: "DELETE" });
    act(() => {
      result.current.setNewBateria("B");
      result.current.setNewBateriaOrden("2");
    });
    await act(async () => result.current.createBateria());
    expect(api).toHaveBeenCalledWith("/api/baterias", expect.objectContaining({ method: "POST" }));
    expect(result.current.newBateria).toBe("");
    expect(loadData).toHaveBeenCalledTimes(2);
  });

  it("bloquea escrituras de usuarios sin permisos", async () => {
    vi.mocked(api).mockReset();
    const { result, openConfirmDialog, setStatus } = setup(false);
    await act(async () => result.current.createRango());
    await act(async () => result.current.updateRango(1));
    act(() => result.current.deleteRango(1));
    await act(async () => result.current.createBateria());
    expect(api).not.toHaveBeenCalled();
    expect(openConfirmDialog).not.toHaveBeenCalled();
    expect(setStatus).toHaveBeenCalledTimes(4);
  });

  it("preserva el formulario e informa fallos de escritura", async () => {
    vi.mocked(api).mockReset().mockRejectedValue(new Error("Error de prueba"));
    const { result, openConfirmDialog, setStatus, loadData } = setup();
    act(() => result.current.setNewRangoAbreviacion("Tte."));
    await act(async () => result.current.createRango());
    await act(async () => result.current.updateRango(1));
    act(() => result.current.deleteRango(999));
    await act(async () => openConfirmDialog.mock.calls[0][0].onConfirm());
    await act(async () => result.current.createBateria());
    expect(setStatus).toHaveBeenCalledWith("Error de prueba");
    expect(loadData).not.toHaveBeenCalled();
    expect(result.current.newRangoAbreviacion).toBe("Tte.");
  });
});
