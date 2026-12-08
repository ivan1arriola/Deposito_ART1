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
  personalLabel: "Sdo. Pérez, Juan",
  ordenanteCi: "87654321",
  ordenanteLabel: "Cap. Gómez, Ana",
  usuarioEntregaId: "u1",
  usuarioEntregaLabel: "Operador",
  fecha: "2026-11-20",
  comentario: null as string | null,
  equipos: [
    { articuloId: 1, nombre: "Casco", tipo: "VESTUARIO", cantidad: 2 },
    { articuloId: 2, nombre: "Guantes", tipo: "VESTUARIO", cantidad: 3 },
  ],
};
const otra = {
  ...entrega,
  articuloEntregaPersonalId: "8",
  personalCi: "11111111",
  personalLabel: "Cbo. Núñez, Luis",
  fecha: "2026-10-01",
  comentario: "Reposición",
  equipos: [{ articuloId: 3, nombre: "Lavandina", tipo: "LIMPIEZA", cantidad: 10 }],
};

function response(payload: unknown, ok = true) {
  return {
    ok,
    status: ok ? 200 : 500,
    text: async () => JSON.stringify(payload),
    json: async () => payload,
  };
}

function mockFetch(list: unknown[], onDelete?: () => ReturnType<typeof response>) {
  globalThis.fetch = vi.fn(async (_url: unknown, init?: RequestInit) =>
    init?.method === "DELETE" && onDelete ? onDelete() : response(list)
  ) as unknown as typeof fetch;
}

function deleteCalls() {
  return vi.mocked(globalThis.fetch).mock.calls.filter(([, init]) => init?.method === "DELETE");
}

async function openMenuAndDelete(id: string) {
  const triggers = await screen.findAllByRole("button", { name: `Más acciones de entrega #${id}` });
  fireEvent.keyDown(triggers[0], { key: "Enter" });
  fireEvent.click(await screen.findByRole("menuitem", { name: "Eliminar" }));
  return screen.findByRole("alertdialog");
}

describe("ArticuloEntregasHistorialView", () => {
  it("muestra resumen sobre lo filtrado y contador N de M", async () => {
    mockFetch([entrega, otra]);
    render(<ArticuloEntregasHistorialView />);
    const resumen = await screen.findByRole("region", { name: "Resumen de resultados" });
    expect(resumen.textContent).toContain("2 de 2 entregas");
    expect(resumen.textContent).toContain("Unidades entregadas15");

    fireEvent.change(screen.getByLabelText("Buscar entregas"), { target: { value: " NUNEZ " } });
    expect(resumen.textContent).toContain("1 de 2 entregas");
    expect(resumen.textContent).toContain("Unidades entregadas10");
    expect(resumen.textContent).toContain("Personas1");
  });

  it("filtra por fechas con etiquetas visibles y resume el rango", async () => {
    mockFetch([entrega, otra]);
    render(<ArticuloEntregasHistorialView />);
    await screen.findAllByText("Entrega #7");
    expect(screen.getByText("Todas las fechas")).toBeTruthy();

    fireEvent.change(screen.getByLabelText("Desde"), { target: { value: "2026-11-01" } });
    expect(screen.queryByText("Entrega #8")).toBeNull();
    expect(screen.getByText("Desde el 01/11/2026")).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Hasta"), { target: { value: "2026-11-30" } });
    expect(screen.getByText("Del 01/11/2026 al 30/11/2026")).toBeTruthy();
  });

  it("muestra tarjeta móvil y tabla de escritorio con los mismos datos", async () => {
    mockFetch([entrega]);
    render(<ArticuloEntregasHistorialView />);
    await screen.findAllByText("Entrega #7");
    expect(screen.getByText("2 artículos distintos")).toBeTruthy();
    expect(screen.getByText("5 unidades")).toBeTruthy();
    const table = screen.getByRole("table", { name: "Entregas a personal" });
    for (const header of ["Entrega", "Fecha", "Beneficiario", "Unidades", "Acciones"]) {
      expect(within(table).getByRole("columnheader", { name: header })).toBeTruthy();
    }
    expect(within(table).getByText("Sdo. Pérez, Juan")).toBeTruthy();
    expect(screen.queryByRole("button", { name: /Más acciones/ })).toBeNull();
  });

  it("muestra estados de carga, vacío y error", async () => {
    mockFetch([]);
    const first = render(<ArticuloEntregasHistorialView />);
    expect(screen.getByText("Cargando historial...")).toBeTruthy();
    expect(await screen.findByText(/Aún no se ha registrado/)).toBeTruthy();
    first.unmount();

    globalThis.fetch = vi.fn(async () =>
      response({ error: "Falla" }, false)
    ) as unknown as typeof fetch;
    render(<ArticuloEntregasHistorialView />);
    expect((await screen.findByRole("alert")).textContent).toContain("No se pudo cargar");
  });

  it("limpia el error y recupera el historial al actualizar tras una falla inicial", async () => {
    const retry = Promise.withResolvers<Response>();
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ error: "Falla inicial" }), { status: 500 })
      )
      .mockReturnValueOnce(retry.promise);
    globalThis.fetch = fetchMock;

    render(<ArticuloEntregasHistorialView />);

    expect(screen.getByText("Cargando historial...")).toBeTruthy();
    expect((await screen.findByRole("alert")).textContent).toContain("Falla inicial");

    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(screen.queryByRole("alert")).toBeNull();
    expect(screen.getByText("Cargando historial...")).toBeTruthy();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Actualizar" }).disabled).toBe(
      true
    );

    retry.resolve(new Response(JSON.stringify([entrega])));
    expect((await screen.findAllByText("Entrega #7")).length).toBeGreaterThan(0);
    expect(screen.queryByText("Cargando historial...")).toBeNull();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Actualizar" }).disabled).toBe(
      false
    );
    expect(fetchMock.mock.calls.map(([url, init]) => [url, init?.method ?? "GET"])).toEqual([
      ["/api/articulos/entregas", "GET"],
      ["/api/articulos/entregas", "GET"],
    ]);
  });

  it("abre el detalle accesible con constancia y total, y cierra con Escape", async () => {
    mockFetch([{ ...entrega, comentario: "Urgente" }]);
    render(<ArticuloEntregasHistorialView isAdmin />);
    const ver = await screen.findAllByRole("button", { name: "Ver detalle de entrega #7" });
    fireEvent.click(ver[0]);

    const dialog = await screen.findByRole("dialog", { name: "Constancia Detallada de Entrega" });
    expect(within(dialog).getByText("Recibe")).toBeTruthy();
    expect(within(dialog).getByText("Autoriza")).toBeTruthy();
    expect(within(dialog).getByText("Registra")).toBeTruthy();
    expect(within(dialog).getByText("C.I. 8.765.432-1")).toBeTruthy();
    expect(within(dialog).getByText("Casco")).toBeTruthy();
    expect(within(dialog).getByText("Total de unidades").closest("tr")?.textContent).toContain("5");
    expect(within(dialog).getByText("Urgente")).toBeTruthy();

    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("imprime la constancia y la cancelación de eliminar no llama a la API", async () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    mockFetch([entrega]);
    render(<ArticuloEntregasHistorialView isAdmin />);
    const ver = await screen.findAllByRole("button", { name: "Ver detalle de entrega #7" });
    fireEvent.click(ver[0]);
    const dialog = await screen.findByRole("dialog", { name: "Constancia Detallada de Entrega" });

    fireEvent.click(within(dialog).getByRole("button", { name: "Imprimir constancia" }));
    expect(open).toHaveBeenCalledWith(
      "/api/articulos/entregas/7/constancia",
      "_blank",
      "noopener,noreferrer"
    );

    fireEvent.click(within(dialog).getByRole("button", { name: "Eliminar" }));
    const confirm = await screen.findByRole("alertdialog");
    fireEvent.click(within(confirm).getByRole("button", { name: "Cancelar" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(deleteCalls()).toHaveLength(0);

    fireEvent.click(within(dialog).getByRole("button", { name: "Cerrar" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("calcula las unidades a reintegrar y elimina solo al confirmar", async () => {
    mockFetch([entrega, otra], () => response({ ok: true }));
    render(<ArticuloEntregasHistorialView isAdmin />);
    const confirm = await openMenuAndDelete("7");
    expect(within(confirm).getByText("Unidades que se reintegrarán: 5")).toBeTruthy();
    expect(within(confirm).getByText("Acción reservada a administradores.")).toBeTruthy();

    fireEvent.click(within(confirm).getByRole("button", { name: "Sí, Eliminar" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).toBeNull());
    expect(deleteCalls().map(([url]) => String(url))).toEqual(["/api/articulos/entregas/7"]);
  });

  it("informa el fallo al eliminar dentro del diálogo, sin alert nativo", async () => {
    const nativeAlert = vi.spyOn(window, "alert").mockImplementation(() => undefined);
    mockFetch([entrega], () => response({ error: "No se pudo eliminar el registro." }, false));
    render(<ArticuloEntregasHistorialView isAdmin />);
    const confirm = await openMenuAndDelete("7");
    fireEvent.click(within(confirm).getByRole("button", { name: "Sí, Eliminar" }));
    const alert = await within(confirm).findByRole("alert");
    expect(alert.textContent).toBe("No se pudo eliminar el registro.");
    expect(nativeAlert).not.toHaveBeenCalled();
  });

  it("imprime el listado con los filtros activos y la constancia desde la tarjeta", async () => {
    const open = vi.spyOn(window, "open").mockImplementation(() => null);
    mockFetch([entrega, otra]);
    render(<ArticuloEntregasHistorialView />);
    await screen.findAllByText("Entrega #7");
    fireEvent.change(screen.getByLabelText("Buscar entregas"), { target: { value: " nunez " } });
    fireEvent.change(screen.getByLabelText("Desde"), { target: { value: "2026-09-01" } });
    fireEvent.change(screen.getByLabelText("Hasta"), { target: { value: "2026-10-31" } });
    fireEvent.click(screen.getByRole("button", { name: "Imprimir listado" }));
    expect(open).toHaveBeenCalledWith(
      "/listado-entregas-articulos?autoprint=1&search=nunez&startDate=2026-09-01&endDate=2026-10-31",
      "_blank",
      "noopener,noreferrer"
    );

    const imprimir = screen.getAllByRole("button", { name: "Imprimir constancia de entrega #8" });
    fireEvent.click(imprimir[0]);
    expect(open).toHaveBeenLastCalledWith(
      "/api/articulos/entregas/8/constancia",
      "_blank",
      "noopener,noreferrer"
    );
  });

  it("actualiza el historial y vuelve con el botón Volver", async () => {
    const onBack = vi.fn();
    mockFetch([entrega]);
    render(<ArticuloEntregasHistorialView onBack={onBack} />);
    await screen.findAllByText("Entrega #7");
    const calls = () => vi.mocked(globalThis.fetch).mock.calls.length;
    const before = calls();
    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    await waitFor(() => expect(calls()).toBe(before + 1));
    fireEvent.click(screen.getByRole("button", { name: "Volver" }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });
});
