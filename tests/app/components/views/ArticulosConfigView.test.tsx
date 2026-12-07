// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ArticulosConfigView } from "@/app/components/views/config/ArticulosConfigView";
import { buildArticulosCatalogHtml } from "@/app/components/views/config/articulosCatalogHtml";
import type { Articulo } from "@/types/entities";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const articulos: Articulo[] = [
  { articuloId: 1, nombre: "Lavandina", tipo: "LIMPIEZA", stockActual: 0 },
  { articuloId: 2, nombre: "Resma", tipo: "OFICINA", stockActual: 5 },
  { articuloId: 3, nombre: "Árbol de notas", tipo: "OFICINA", stockActual: 1 },
];

function buildProps() {
  return {
    articulos,
    editArticuloId: null as number | null,
    editArticuloNombre: "Resma",
    editArticuloTipo: "OFICINA" as const,
    onEditArticuloIdChange: vi.fn(),
    onEditArticuloNombreChange: vi.fn(),
    onEditArticuloTipoChange: vi.fn(),
    onUpdateArticulo: vi.fn(),
    onDeleteArticulo: vi.fn(),
    onSumarStock: vi.fn(),
    onEntregarArticulo: vi.fn(),
    onNavigateView: vi.fn(),
    isAdmin: true,
    canWrite: true,
  };
}

const clickFirst = (name: string | RegExp) =>
  fireEvent.click(screen.getAllByRole("button", { name })[0]!);
const openMenu = (nombre: string) =>
  fireEvent.click(screen.getAllByRole("button", { name: `Más acciones para ${nombre}` })[0]!);

describe("Catálogo de artículos", () => {
  it("agrupa por tipo, ordena por nombre y muestra el estado vacío", () => {
    const { rerender } = render(<ArticulosConfigView {...buildProps()} />);
    const headings = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual(["Oficina2 artículos", "Limpieza1 artículo"]);
    const text = document.body.textContent ?? "";
    expect(text.indexOf("Árbol de notas")).toBeLessThan(text.indexOf("Resma"));
    expect(text.indexOf("Resma")).toBeLessThan(text.indexOf("Lavandina"));
    expect(screen.getAllByText("Sin stock")).toHaveLength(2);
    expect(screen.getAllByText("Stock disponible")).toHaveLength(3);
    expect(screen.getByText("3 de 3 artículos")).toBeTruthy();
    expect(articulos[0]!.nombre).toBe("Lavandina");

    rerender(<ArticulosConfigView {...buildProps()} articulos={[]} />);
    expect(screen.getByText("Todavía no hay artículos registrados en el sistema.")).toBeTruthy();
    expect(screen.queryByRole("heading", { level: 3 })).toBeNull();
    expect(screen.queryByRole("searchbox")).toBeNull();
  });

  it("renderiza tarjetas móviles y tabla de escritorio con la misma fuente", () => {
    render(<ArticulosConfigView {...buildProps()} />);
    expect(screen.getAllByRole("listitem")).toHaveLength(3);
    const table = screen.getByRole("table", { name: "Artículos de Oficina" });
    expect(
      within(table)
        .getAllByRole("columnheader")
        .map((h) => h.textContent)
    ).toEqual(["Artículo", "Stock", "Operaciones"]);
    expect(
      within(table)
        .getAllByRole("rowheader")
        .map((h) => h.textContent)
    ).toEqual(["Árbol de notas", "Resma"]);
  });

  it("busca sin distinguir tildes ni mayúsculas, filtra por tipo y limpia", () => {
    render(<ArticulosConfigView {...buildProps()} />);
    const search = screen.getByRole("searchbox", { name: "Buscar artículo" });
    fireEvent.change(search, { target: { value: "ARBOL" } });
    expect(screen.getByText("1 de 3 artículos")).toBeTruthy();
    expect(screen.getAllByText("Árbol de notas").length).toBeGreaterThan(0);
    expect(screen.queryByText("Resma")).toBeNull();
    fireEvent.change(search, { target: { value: "árbol" } });
    expect(screen.getByText("1 de 3 artículos")).toBeTruthy();

    fireEvent.change(search, { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: "Limpieza" }));
    expect(screen.getByRole("button", { name: "Limpieza" }).getAttribute("aria-pressed")).toBe(
      "true"
    );
    expect(screen.getByText("1 de 3 artículos")).toBeTruthy();
    expect(screen.queryByText("Resma")).toBeNull();

    fireEvent.change(search, { target: { value: "zzz" } });
    expect(screen.getByText("0 de 3 artículos")).toBeTruthy();
    expect(screen.getByText(/No hay artículos que coincidan/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Limpiar filtros" }));
    expect(screen.getByText("3 de 3 artículos")).toBeTruthy();
    expect((search as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("button", { name: "Todos" }).getAttribute("aria-pressed")).toBe("true");
  });

  it("ejecuta las acciones y recurre a la navegación si no hay callback", () => {
    const props = buildProps();
    const { rerender } = render(<ArticulosConfigView {...props} />);
    clickFirst("Ingreso de stock");
    expect(props.onNavigateView).toHaveBeenLastCalledWith("articulo_stock_ingreso");
    clickFirst("Nuevo artículo");
    expect(props.onNavigateView).toHaveBeenLastCalledWith("articulo_nuevo");
    clickFirst(/^Sumar stock a/);
    expect(props.onSumarStock).toHaveBeenCalledWith(3);
    clickFirst(/^Entregar/);
    expect(props.onEntregarArticulo).toHaveBeenCalledWith(3);

    openMenu("Árbol de notas");
    fireEvent.click(screen.getByRole("menuitem", { name: "Editar" }));
    expect(props.onEditArticuloIdChange).toHaveBeenCalledWith(3);
    expect(props.onEditArticuloNombreChange).toHaveBeenCalledWith("Árbol de notas");
    expect(props.onEditArticuloTipoChange).toHaveBeenCalledWith("OFICINA");
    openMenu("Árbol de notas");
    fireEvent.click(screen.getByRole("menuitem", { name: "Eliminar" }));
    expect(props.onDeleteArticulo).toHaveBeenCalledWith(3);

    rerender(
      <ArticulosConfigView {...props} onSumarStock={undefined} onEntregarArticulo={undefined} />
    );
    clickFirst(/^Sumar stock a/);
    expect(props.onNavigateView).toHaveBeenLastCalledWith("articulo_stock_ingreso");
    clickFirst(/^Entregar/);
    expect(props.onNavigateView).toHaveBeenLastCalledWith("articulo_entrega_personal");
  });

  it("edita, confirma y cancela", () => {
    const props = buildProps();
    render(<ArticulosConfigView {...props} editArticuloId={2} />);
    fireEvent.change(screen.getAllByRole("textbox", { name: "Nombre del artículo" })[0]!, {
      target: { value: "Papel" },
    });
    expect(props.onEditArticuloNombreChange).toHaveBeenCalledWith("Papel");
    expect(screen.getAllByRole("option").map((o) => o.textContent)).toEqual([
      "Oficina",
      "Limpieza",
      "Oficina",
      "Limpieza",
    ]);
    fireEvent.change(screen.getAllByRole("combobox", { name: "Tipo de artículo" })[0]!, {
      target: { value: "LIMPIEZA" },
    });
    expect(props.onEditArticuloTipoChange).toHaveBeenCalledWith("LIMPIEZA");
    clickFirst("Ok");
    expect(props.onUpdateArticulo).toHaveBeenCalledWith(2);
    clickFirst("Cancelar");
    expect(props.onEditArticuloIdChange).toHaveBeenCalledWith(null);
    expect(props.onEditArticuloNombreChange).toHaveBeenLastCalledWith("");
    expect(props.onEditArticuloTipoChange).toHaveBeenLastCalledWith("OFICINA");
  });

  it("respeta canWrite e isAdmin por separado", () => {
    const props = buildProps();
    const menus = () => screen.queryAllByRole("button", { name: /^Más acciones para/ });
    const { rerender } = render(
      <ArticulosConfigView {...props} isAdmin={false} canWrite={false} editArticuloId={2} />
    );
    expect(screen.queryByRole("textbox", { name: "Nombre del artículo" })).toBeNull();
    expect(screen.queryByRole("button", { name: /^(Entregar|Sumar)/ })).toBeNull();
    expect(menus()).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Imprimir catálogo" })).toBeTruthy();
    expect(screen.getByText(/Modo solo lectura/)).toBeTruthy();

    rerender(<ArticulosConfigView {...props} isAdmin={false} />);
    expect(screen.getByRole("button", { name: "Ingreso de stock" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: /^Sumar stock a/ })).toHaveLength(6);
    expect(menus()).toHaveLength(0);
    expect(screen.queryByRole("button", { name: "Nuevo artículo" })).toBeNull();

    rerender(<ArticulosConfigView {...props} canWrite={false} />);
    expect(screen.queryByRole("button", { name: /^Sumar stock a/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "Ingreso de stock" })).toBeNull();
    expect(menus()).toHaveLength(6);
    expect(screen.getByRole("button", { name: "Nuevo artículo" })).toBeTruthy();
    expect(screen.queryByText(/Modo solo lectura/)).toBeNull();
  });
});

describe("Impresión del catálogo de artículos", () => {
  it("genera etiquetas de impresión, orden, totales y estado de stock", () => {
    const html = buildArticulosCatalogHtml(articulos, new Date(2026, 0, 15, 10, 30));
    const doc = new DOMParser().parseFromString(html, "text/html");
    const texts = (selector: string) =>
      [...doc.querySelectorAll(selector)].map((node) => node.textContent?.trim());
    expect(texts(".category-title")).toEqual(["Oficina y Papelería", "Limpieza e Higiene"]);
    expect(texts("tbody td:first-child")).toEqual(["Árbol de notas", "Resma", "Lavandina"]);
    expect(texts(".stock-positive")).toEqual(["1", "5"]);
    expect(texts(".stock-zero")).toEqual(["0"]);
    expect(doc.querySelector(".meta")?.textContent).toContain("Total de Artículos: 3");
    expect(doc.querySelector(".meta")?.textContent).toContain(
      new Date(2026, 0, 15).toLocaleDateString("es-UY")
    );
    expect(html).toContain("window.print();");
    expect(buildArticulosCatalogHtml([])).not.toContain('class="category-section"');
  });

  it("escapa nombres con marcado HTML y conserva nombres normales", () => {
    const html = buildArticulosCatalogHtml([
      { articuloId: 1, nombre: "<img src=x onerror=alert(1)>", tipo: "OFICINA", stockActual: 1 },
      { articuloId: 2, nombre: "\"&'<>", tipo: "LIMPIEZA", stockActual: 1 },
      { articuloId: 3, nombre: "Piña Ñandú á", tipo: "OFICINA", stockActual: 1 },
    ]);
    const doc = new DOMParser().parseFromString(html, "text/html");
    expect(doc.querySelector("img")).toBeNull();
    expect(html).toContain("&lt;img src=x onerror=alert(1)&gt;");
    expect(html).toContain("&quot;&amp;&#39;&lt;&gt;");
    expect(html).toContain("<td>Piña Ñandú á</td>");
  });

  it("escribe el documento en una ventana nueva y tolera el bloqueo", () => {
    const target = { open: vi.fn(), write: vi.fn(), close: vi.fn() };
    const open = vi
      .spyOn(window, "open")
      .mockReturnValueOnce(null)
      .mockReturnValue({ document: target } as unknown as Window);
    render(<ArticulosConfigView {...buildProps()} />);
    clickFirst("Imprimir catálogo");
    expect(target.write).not.toHaveBeenCalled();
    clickFirst("Imprimir catálogo");
    expect(open).toHaveBeenLastCalledWith("", "_blank");
    expect(target.open).toHaveBeenCalledOnce();
    expect(target.write).toHaveBeenCalledWith(expect.stringContaining("Oficina y Papelería"));
    expect(target.close).toHaveBeenCalledOnce();
  });
});
