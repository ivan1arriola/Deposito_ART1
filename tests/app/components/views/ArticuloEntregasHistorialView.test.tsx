// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArticuloEntregasHistorialView } from "@/app/components/views/ArticuloEntregasHistorialView";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const entrega = {
  articuloEntregaPersonalId: "7",
  personalCi: "12345678",
  personalLabel: "Sdo. Pérez",
  ordenanteCi: "87654321",
  ordenanteLabel: "Cap. Gómez",
  usuarioEntregaId: "u1",
  usuarioEntregaLabel: "Operador",
  fecha: "2026-11-20",
  comentario: null,
  equipos: [{ articuloId: 1, nombre: "Casco", tipo: "VESTUARIO", cantidad: 2 }],
};

function response(payload: unknown, ok = true) {
  return {
    ok,
    status: ok ? 200 : 500,
    text: async () => JSON.stringify(payload),
    json: async () => payload,
  };
}

describe("ArticuloEntregasHistorialView", () => {
  it("abre el detalle como diálogo accesible y cierra con Escape", async () => {
    globalThis.fetch = vi.fn(async () => response([entrega])) as unknown as typeof fetch;
    render(<ArticuloEntregasHistorialView isAdmin />);
    fireEvent.click(await screen.findByRole("button", { name: "Ver Detalle" }));

    const dialog = await screen.findByRole("dialog", { name: "Constancia Detallada de Entrega" });
    expect(within(dialog).getByText("Casco")).toBeTruthy();
    expect(document.body.innerHTML).not.toContain("backdrop-blur-sm");

    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("informa el fallo al eliminar dentro del diálogo, sin alert nativo", async () => {
    const nativeAlert = vi.spyOn(window, "alert").mockImplementation(() => undefined);
    globalThis.fetch = vi.fn(async (_url: unknown, init?: RequestInit) =>
      init?.method === "DELETE"
        ? response({ error: "No se pudo eliminar el registro." }, false)
        : response([entrega])
    ) as unknown as typeof fetch;
    render(<ArticuloEntregasHistorialView isAdmin />);
    fireEvent.click(await screen.findByRole("button", { name: "Eliminar entrega #7" }));

    const confirm = await screen.findByRole("alertdialog");
    fireEvent.click(within(confirm).getByRole("button", { name: "Sí, Eliminar" }));
    const alert = await within(confirm).findByRole("alert");
    expect(alert.textContent).toBe("No se pudo eliminar el registro.");
    expect(nativeAlert).not.toHaveBeenCalled();
    expect(screen.getByRole("alertdialog")).toBeTruthy();
  });

  it("permite imprimir, cancelar la eliminación y cerrar desde el detalle", async () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    globalThis.fetch = vi.fn(async () => response([entrega])) as unknown as typeof fetch;
    render(<ArticuloEntregasHistorialView isAdmin />);
    fireEvent.click(await screen.findByRole("button", { name: "Ver Detalle" }));
    const dialog = await screen.findByRole("dialog", { name: "Constancia Detallada de Entrega" });

    fireEvent.click(within(dialog).getByRole("button", { name: "Imprimir Recibo" }));
    expect(open).toHaveBeenCalledWith(
      "/api/articulos/entregas/7/constancia",
      "_blank",
      "noopener,noreferrer"
    );

    fireEvent.click(within(dialog).getByRole("button", { name: "Eliminar" }));
    const confirm = await screen.findByRole("alertdialog");
    fireEvent.click(within(confirm).getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());

    fireEvent.click(within(dialog).getByRole("button", { name: "Cerrar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
