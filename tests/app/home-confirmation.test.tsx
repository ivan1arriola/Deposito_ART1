// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import type { HomeOverlaysLayerProps } from "@/app/components/home/overlays/types";
import type { useReferenceCatalogs } from "@/app/hooks/home/useReferenceCatalogs";
import Home from "@/app/page";
import { api } from "@/lib/api";
import type { CurrentUser } from "@/types/entities";

type OpenConfirmation = Parameters<typeof useReferenceCatalogs>[0]["openConfirmDialog"];
type ConfirmationOverlay = Pick<
  HomeOverlaysLayerProps,
  "confirmDialog" | "confirmDialogBusy" | "closeConfirmDialog" | "confirmDialogAccept"
>;

const bridge = vi.hoisted(() => ({
  open: null as OpenConfirmation | null,
  overlay: null as ConfirmationOverlay | null,
}));

vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }) }));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/app/hooks/home/useReferenceCatalogs", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/app/hooks/home/useReferenceCatalogs")>();
  return {
    ...actual,
    useReferenceCatalogs: (options: Parameters<typeof useReferenceCatalogs>[0]) => {
      bridge.open = options.openConfirmDialog;
      return actual.useReferenceCatalogs(options);
    },
  };
});
vi.mock("@/app/components/home/overlays/HomeOverlaysLayer", () => ({
  HomeOverlaysLayer: (props: ConfirmationOverlay) => {
    bridge.overlay = props;
    return <div>Superposiciones de Home</div>;
  },
}));
vi.mock("@/app/components/views/OperationalDashboardView", () => ({
  OperationalDashboardView: () => null,
}));

const administrator: CurrentUser = {
  accountType: "SISTEMA",
  usuarioId: "administrador-sintetico",
  rangoId: null,
  grado: "Grado de prueba",
  nombre: "Prueba",
  apellido: "Sintética",
  username: "administrador-sintetico",
  mailReferencia: null,
  personalCi: null,
  rol: "ADMIN",
};

async function renderConfirmationController() {
  const directFetch = vi.fn<typeof fetch>().mockRejectedValue(new Error("Red de prueba aislada."));
  vi.stubGlobal("fetch", directFetch);
  vi.mocked(api).mockImplementation(async (path, init) => {
    if ((init?.method ?? "GET") !== "GET") throw new Error("La prueba no admite escrituras.");
    if (path === "/api/db-init") return { needsInit: false, userCount: 1 };
    if (path === "/api/auth/me") return { user: administrator };
    if (path === "/api/db-status") return { connected: true };
    if (path === "/api/registros?summary=1") return { total: 0 };
    if (path === "/api/tareas/config") return { mostrarMuneco: false };
    if (path === "/api/movimientos/recintos") return { rows: [] };
    if (path === "/api/stock") throw new Error("Resumen fuera de esta prueba.");
    return [];
  });
  window.history.replaceState(null, "", "/#dashboard");
  render(<Home />);
  await screen.findByText("Superposiciones de Home");
}

function currentOverlay() {
  if (!bridge.overlay) throw new Error("No se compusieron las superposiciones de Home.");
  return bridge.overlay;
}

function openConfirmation(
  onConfirm: Parameters<OpenConfirmation>[0]["onConfirm"],
  tone: Parameters<OpenConfirmation>[0]["tone"] = "danger"
) {
  const open = bridge.open;
  if (!open) throw new Error("Home no conectó el controlador de confirmación.");
  act(() => {
    open({
      title: "Validar la operación de prueba",
      message: "No se realizan cambios reales.",
      confirmText: "Continuar",
      onConfirm,
      tone,
    });
  });
}

afterEach(() => {
  cleanup();
  const apiMethods = vi.mocked(api).mock.calls.map(([, init]) => init?.method ?? "GET");
  const directFetchMethods = vi
    .mocked(fetch)
    .mock.calls.map(
      ([input, init]) => init?.method ?? (input instanceof Request ? input.method : "GET")
    );
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  bridge.open = null;
  bridge.overlay = null;
  window.history.replaceState(null, "", "/");
  expect([...apiMethods, ...directFetchMethods].filter((method) => method !== "GET")).toEqual([]);
});

it("aplica el texto de cancelación por defecto y permite cerrar sin ejecutar la acción", async () => {
  await renderConfirmationController();
  const onConfirm = vi.fn();

  openConfirmation(onConfirm);
  expect(currentOverlay().confirmDialog).toMatchObject({
    title: "Validar la operación de prueba",
    confirmText: "Continuar",
    cancelText: "Cancelar",
    tone: "danger",
  });
  act(() => currentOverlay().closeConfirmDialog());
  expect(currentOverlay().confirmDialog).toBeNull();

  openConfirmation(onConfirm, "neutral");
  expect(currentOverlay().confirmDialog).toMatchObject({ tone: "neutral", cancelText: "Cancelar" });
  fireEvent.keyDown(window, { key: "Enter" });
  expect(currentOverlay().confirmDialog).not.toBeNull();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(currentOverlay().confirmDialog).toBeNull();
  await act(() => currentOverlay().confirmDialogAccept());
  expect(onConfirm).not.toHaveBeenCalled();
});

it("mantiene la confirmación pendiente pese a cancelar o pulsar Escape y la cierra al completar", async () => {
  await renderConfirmationController();
  const pending = Promise.withResolvers<void>();
  const onConfirm = vi.fn(() => pending.promise);
  openConfirmation(onConfirm);
  let action: Promise<void> | undefined;

  act(() => {
    action = currentOverlay().confirmDialogAccept();
  });

  expect(onConfirm).toHaveBeenCalledTimes(1);
  expect(currentOverlay().confirmDialogBusy).toBe(true);
  act(() => currentOverlay().closeConfirmDialog());
  expect(currentOverlay().confirmDialog).not.toBeNull();
  fireEvent.keyDown(window, { key: "Escape" });
  expect(currentOverlay().confirmDialog).not.toBeNull();

  await act(async () => {
    pending.resolve();
    await action;
  });

  expect(currentOverlay().confirmDialog).toBeNull();
  expect(currentOverlay().confirmDialogBusy).toBe(false);
  expect(onConfirm).toHaveBeenCalledTimes(1);
});

it("desbloquea la confirmación rechazada sin descartarla y admite un nuevo intento", async () => {
  await renderConfirmationController();
  const error = new Error("Fallo de prueba.");
  const onConfirm = vi
    .fn<() => Promise<void>>()
    .mockRejectedValueOnce(error)
    .mockResolvedValue(undefined);
  openConfirmation(onConfirm);
  const initial = currentOverlay().confirmDialog;

  await act(async () => {
    await expect(currentOverlay().confirmDialogAccept()).rejects.toBe(error);
  });

  expect(currentOverlay().confirmDialog).toBe(initial);
  expect(currentOverlay().confirmDialogBusy).toBe(false);
  await act(() => currentOverlay().confirmDialogAccept());
  expect(currentOverlay().confirmDialog).toBeNull();
  expect(currentOverlay().confirmDialogBusy).toBe(false);
  expect(onConfirm).toHaveBeenCalledTimes(2);
});
