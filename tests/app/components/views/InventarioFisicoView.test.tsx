// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { InventarioFisicoView } from "@/app/components/views/catalogo-sie/InventarioFisicoView";
import { parseExcelWorkbook } from "@/lib/server/catalogo-sie/parseExcelWorkbook";
import {
  inventarioFisicoWorkbook,
  USUARIO_EMISOR,
} from "../../../fixtures/catalogoSieInventarioFisico";

afterEach(cleanup);

function renderView() {
  const inventario = parseExcelWorkbook(inventarioFisicoWorkbook()).inventarioFisico;
  if (!inventario) throw new Error("fixture inválido");
  return render(<InventarioFisicoView inventario={inventario} />);
}

describe("InventarioFisicoView", () => {
  it("muestra encabezado, rótulo de referencia, subtotales, total y negativos", () => {
    const { container } = renderView();
    expect(screen.getByRole("heading", { name: "Inventario Físico" })).toBeTruthy();
    expect(
      screen.getByText("Existencias del Servicio de Intendencia del Ejército (SIE) — referencia")
    ).toBeTruthy();
    expect(screen.getByText("Subtotal 3,01")).toBeTruthy();
    expect(screen.getByText("Total general 5,51")).toBeTruthy();
    expect(screen.getByText("Subtotal general 5,51")).toBeTruthy();
    expect(screen.getAllByText("Negativo en SIE")).toHaveLength(1);
    expect(container.querySelectorAll("details")).toHaveLength(2);
    expect(container.querySelector("th[scope='row']")?.textContent).toBe("00000006");
    expect(container.textContent).not.toContain("NOMBRE SECRETO");
    expect(container.textContent).not.toContain(USUARIO_EMISOR);
  });

  it("filtra por búsqueda y por sección, con estado vacío", () => {
    const { container } = renderView();
    fireEvent.change(screen.getByLabelText("Buscar por código o detalle"), {
      target: { value: "asta" },
    });
    expect(container.querySelectorAll("details")).toHaveLength(1);
    fireEvent.change(screen.getByLabelText("Buscar por código o detalle"), {
      target: { value: "" },
    });
    fireEvent.change(screen.getByLabelText("Sección"), { target: { value: "0" } });
    expect(container.querySelectorAll("details")).toHaveLength(1);
    fireEvent.change(screen.getByLabelText("Buscar por código o detalle"), {
      target: { value: "zzz" },
    });
    expect(screen.getByText("No hay artículos que coincidan con la búsqueda.")).toBeTruthy();
  });
});
