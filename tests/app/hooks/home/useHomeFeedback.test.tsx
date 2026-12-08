// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { toast } from "@/app/components/shared";
import { useHomeFeedback } from "@/app/hooks/home/useHomeFeedback";

vi.mock("@/app/components/shared", () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const quiet = { status: "", enabled: false, ignoredStatuses: [] };

const operation = {
  title: "Operación de prueba",
  message: "Sin cambios reales.",
  confirmText: "Aceptar",
};

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it("no ejecuta acciones sin un diálogo y permite restablecer una confirmación abierta", async () => {
  const { result } = renderHook(() => useHomeFeedback(quiet));
  const onConfirm = vi.fn();

  await act(() => result.current.confirmDialogAccept());
  act(() => result.current.closeConfirmDialog());
  expect(result.current.confirmDialog).toBeNull();
  expect(result.current.confirmDialogBusy).toBe(false);

  act(() => result.current.openConfirmDialog({ ...operation, onConfirm }));
  expect(result.current.confirmDialog).toMatchObject({ cancelText: "Cancelar", tone: "danger" });
  act(() => result.current.resetConfirmDialog());
  await act(() => result.current.confirmDialogAccept());
  expect(onConfirm).not.toHaveBeenCalled();
  expect(result.current.confirmDialog).toBeNull();
  expect(result.current.confirmDialogBusy).toBe(false);
});

it("restablece el estado aun con la acción pendiente y no repone la confirmación al resolverla", async () => {
  const { result } = renderHook(() => useHomeFeedback(quiet));
  const pending = Promise.withResolvers<void>();
  const onConfirm = vi.fn(() => pending.promise);
  act(() => result.current.openConfirmDialog({ ...operation, onConfirm }));
  let acceptance: Promise<void> | undefined;
  act(() => {
    acceptance = result.current.confirmDialogAccept();
  });
  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(result.current.confirmDialogBusy).toBe(true);
  act(() => result.current.closeConfirmDialog());
  expect(result.current.confirmDialog).not.toBeNull();

  act(() => result.current.resetConfirmDialog());
  expect(result.current.confirmDialog).toBeNull();
  expect(result.current.confirmDialogBusy).toBe(false);
  await act(async () => {
    pending.resolve();
    await acceptance;
  });
  expect(result.current.confirmDialog).toBeNull();
  expect(result.current.confirmDialogBusy).toBe(false);
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

it("propaga el rechazo, desbloquea el diálogo y admite cerrarlo después", async () => {
  const { result } = renderHook(() => useHomeFeedback(quiet));
  const error = new Error("Fallo de prueba.");
  const onConfirm = vi.fn<() => Promise<void>>().mockRejectedValueOnce(error);
  act(() =>
    result.current.openConfirmDialog({
      ...operation,
      onConfirm,
      cancelText: "Volver",
      tone: "neutral",
    })
  );
  expect(result.current.confirmDialog).toMatchObject({ cancelText: "Volver", tone: "neutral" });
  const initial = result.current.confirmDialog;
  await act(async () => {
    await expect(result.current.confirmDialogAccept()).rejects.toBe(error);
  });
  expect(result.current.confirmDialog).toBe(initial);
  expect(result.current.confirmDialogBusy).toBe(false);
  act(() => result.current.closeConfirmDialog());
  expect(result.current.confirmDialog).toBeNull();
});

it("mantiene estable la apertura y ejecuta solo la acción de la confirmación más reciente", async () => {
  const { result } = renderHook(() => useHomeFeedback(quiet));
  const abrir = result.current.openConfirmDialog;
  const anterior = vi.fn();
  const reciente = vi.fn();

  act(() => abrir({ ...operation, onConfirm: anterior }));
  expect(result.current.openConfirmDialog).toBe(abrir);
  act(() => abrir({ ...operation, title: "Segunda confirmación", onConfirm: reciente }));
  expect(result.current.confirmDialog?.title).toBe("Segunda confirmación");
  await act(() => result.current.confirmDialogAccept());
  expect(anterior).not.toHaveBeenCalled();
  expect(reciente).toHaveBeenCalledTimes(1);
});

it("reenvía la configuración del aviso sin acoplarla a la confirmación", () => {
  const ignoredStatuses = ["Sin aviso."];
  const { result, rerender } = renderHook(
    ({ status, enabled }) => useHomeFeedback({ status, enabled, ignoredStatuses }),
    { initialProps: { status: "Cambio de prueba realizado.", enabled: false } }
  );
  expect(toast.success).not.toHaveBeenCalled();
  rerender({ status: "Cambio de prueba realizado.", enabled: true });
  expect(toast.success).toHaveBeenCalledExactlyOnceWith("Cambio de prueba realizado.");
  act(() => result.current.openConfirmDialog({ ...operation, onConfirm: vi.fn() }));
  expect(toast.success).toHaveBeenCalledTimes(1);
  rerender({ status: "Sin aviso.", enabled: true });
  expect(toast.success).toHaveBeenCalledTimes(1);
  rerender({ status: "Error de prueba.", enabled: true });
  expect(toast.error).toHaveBeenCalledExactlyOnceWith("Error de prueba.");
  expect(result.current.confirmDialog?.title).toBe(operation.title);
});
