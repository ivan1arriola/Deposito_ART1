// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfigViews } from "@/app/components/views/ConfigViews";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const log = {
  auditoriaId: "42",
  usuarioId: null,
  usuario: null,
  accion: "UPDATE",
  entidad: "ARTICULO",
  entidadId: "1",
  detalle: {},
  createdAt: new Date().toISOString(),
};

function renderAuditoria() {
  const props = {
    activeView: "auditoria",
    isAdmin: true,
    canWrite: true,
    usuarios: [],
    auditFilter: "TODOS",
    auditUserFilter: "ALL",
    auditoriaFiltrada: [log],
    auditoriaFiltradaPaginada: [log],
    auditPage: 1,
    auditPageSize: 10,
    onAuditFilterChange: vi.fn(),
    onAuditUserFilterChange: vi.fn(),
    onAuditPageChange: vi.fn(),
    onAuditPageSizeChange: vi.fn(),
    roleLabel: () => "Admin",
    auditActionLabel: () => "Actualizar",
    auditEntityLabel: () => "Artículo",
    renderAuditDetalle: () => null,
    reloadCurrentViewData: vi.fn(async () => undefined),
  };
  render(<ConfigViews {...(props as unknown as Parameters<typeof ConfigViews>[0])} />);
}

describe("Deshacer en Auditoría", () => {
  it("pide confirmación con el diálogo del sistema y no usa confirm nativo", async () => {
    const nativeConfirm = vi.spyOn(window, "confirm");
    const fetchMock = vi.fn(async () => ({ ok: true, json: async () => ({}) }) as Response);
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    renderAuditoria();

    fireEvent.click(screen.getByRole("button", { name: "Deshacer Cambio" }));
    expect(fetchMock).not.toHaveBeenCalled();
    const dialog = screen.getByRole("alertdialog");
    expect(dialog.textContent).toContain("revertirá la acción seleccionada");
    expect(dialog.textContent).toContain("quedará constancia de esta reversión en la auditoría");
    expect(dialog.textContent).not.toContain("irreversible");

    fireEvent.click(screen.getByRole("button", { name: "Deshacer cambio" }));
    await waitFor(() =>
      expect(fetchMock).toHaveBeenCalledWith("/api/auditoria/42/undo", expect.anything())
    );
    expect(nativeConfirm).not.toHaveBeenCalled();
  });

  it("cancelar no llama a la API", () => {
    const fetchMock = vi.fn();
    globalThis.fetch = fetchMock as unknown as typeof fetch;
    renderAuditoria();
    fireEvent.click(screen.getByRole("button", { name: "Deshacer Cambio" }));
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });

  it("muestra el error de la API si no se puede deshacer", async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: false,
      json: async () => ({ error: "Ya fue revertida" }),
    })) as unknown as typeof fetch;
    renderAuditoria();
    fireEvent.click(screen.getByRole("button", { name: "Deshacer Cambio" }));
    fireEvent.click(screen.getByRole("button", { name: "Deshacer cambio" }));
    expect(await screen.findByText("Ya fue revertida")).toBeTruthy();
    expect(screen.queryByRole("alertdialog")).toBeNull();
  });
});
