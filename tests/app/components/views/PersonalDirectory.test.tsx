// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersonalActions } from "@/app/components/personal/PersonalActions";
import { PersonalHeader } from "@/app/components/personal/PersonalHeader";
import { PersonalFilters } from "@/app/components/personal/PersonalFilters";
import { PersonalTableDesktop } from "@/app/components/personal/PersonalTableDesktop";
import type { Personal } from "@/types/entities";

afterEach(cleanup);

function actions(canWrite: boolean, layout: "mobile" | "desktop" = "desktop") {
  const handlers = {
    onToggleEdit: vi.fn(),
    onDelete: vi.fn(),
    onToggleTallas: vi.fn(),
    onEntrega: vi.fn(),
    onDevolucion: vi.fn(),
    onObservacion: vi.fn(),
    onViewMoves: vi.fn(),
    onOpenProfile: vi.fn(),
    onOpenSheet: vi.fn(),
  };
  render(
    <PersonalActions
      canWrite={canWrite}
      editing={false}
      tallasOpen={false}
      layout={layout}
      {...handlers}
    />
  );
  return handlers;
}

describe("Directorio de personal subalterno", () => {
  it("mantiene ficha y entrega visibles y conserva las acciones secundarias", () => {
    const handlers = actions(true);
    fireEvent.click(screen.getByRole("button", { name: "Ver ficha" }));
    fireEvent.click(screen.getByRole("button", { name: "Entrega" }));
    expect(handlers.onOpenProfile).toHaveBeenCalledOnce();
    expect(handlers.onEntrega).toHaveBeenCalledOnce();
    expect(screen.queryByText("Devolución")).toBeNull();

    const more = screen.getByRole("button", { name: "Más acciones" });
    fireEvent.click(more);
    expect(more.getAttribute("aria-expanded")).toBe("true");
    fireEvent.click(screen.getByRole("menuitem", { name: "Devolución" }));
    expect(handlers.onDevolucion).toHaveBeenCalledOnce();
  });

  it("distribuye acciones móviles sin perder el objetivo táctil", () => {
    actions(true, "mobile");
    const profile = screen.getByRole("button", { name: "Ver ficha" });
    expect(profile.parentElement?.className).toContain(
      "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px]"
    );
    expect(profile.className).toContain("min-h-11");
    expect(screen.getByRole("button", { name: "Más acciones" }).className).toContain("min-w-11");
  });

  it("ofrece acciones de consulta a un rol de solo lectura", () => {
    actions(false, "mobile");
    expect(screen.getByRole("button", { name: "Ver ficha" }).parentElement?.className).toContain(
      "grid-cols-[minmax(0,1fr)_44px]"
    );
    expect(screen.queryByRole("button", { name: "Entrega" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Más acciones" }));
    expect(screen.getByRole("menuitem", { name: "Hoja de entrega" })).toBeTruthy();
    expect(screen.queryByRole("menuitem", { name: "Borrar" })).toBeNull();
  });

  it("identifica el panel de filtros móvil y ofrece un selector de batería", () => {
    const onBateriaFilterChange = vi.fn();
    const onSearchApellidosChange = vi.fn();
    const onSearchNombresChange = vi.fn();
    const onSearchCedulaChange = vi.fn();
    render(
      <PersonalFilters
        searchCedula=""
        searchApellidos=""
        searchNombres=""
        bateriaFilter="ALL"
        baterias={[{ bateriaId: 1, nombre: "Batería de prueba", orden: 1 }]}
        hasFilters={false}
        onSearchCedulaChange={onSearchCedulaChange}
        onSearchApellidosChange={onSearchApellidosChange}
        onSearchNombresChange={onSearchNombresChange}
        onBateriaFilterChange={onBateriaFilterChange}
        onClear={vi.fn()}
      />
    );
    const toggle = screen.getByRole("button", { name: "Filtros" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    expect(document.getElementById(toggle.getAttribute("aria-controls") ?? "")).toBeTruthy();
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");
    fireEvent.change(screen.getByRole("combobox", { name: "Batería" }), { target: { value: "1" } });
    expect(onBateriaFilterChange).toHaveBeenCalledWith("1");
    for (const [field, handler, value] of [
      [screen.getByRole("searchbox", { name: "Apellidos" }), onSearchApellidosChange, "Pérez"],
      [screen.getByRole("searchbox", { name: "Nombres" }), onSearchNombresChange, "Juan"],
      [screen.getByRole("textbox", { name: "Cédula" }), onSearchCedulaChange, "1234567"],
    ] as const) {
      expect(field.className).toContain("text-ui-base");
      expect(field.className).toContain("min-h-11");
      fireEvent.change(field, { target: { value } });
      expect(handler).toHaveBeenCalledWith(value);
    }
    expect(screen.getByRole("combobox", { name: "Batería" }).className).toContain(
      "border-military-control-border"
    );
  });
});

describe("Tabla de personal", () => {
  it("conserva columnas, cédula, identificación y acciones según permiso", () => {
    const persona: Personal = {
      ci: "12345678",
      nombre1: "Juan",
      nombre2: null,
      apellido1: "Pérez",
      apellido2: null,
      rangoId: 1,
      bateriaId: 1,
      fechaIngreso: "2020-01-10",
      esReingreso: false,
      fechaIngresoOriginal: null,
      telefonoContacto: null,
      tallas: [],
      rango: {
        rangoId: 1,
        abreviacion: "Sdo.",
        nombreCompleto: "Soldado",
        orden: 1,
      },
      bateria: { bateriaId: 1, nombre: "Batería A", orden: 1 },
    };
    const handlers = {
      onToggleEdit: vi.fn(),
      onDelete: vi.fn(),
      onEntrega: vi.fn(),
      onDevolucion: vi.fn(),
      onObservacion: vi.fn(),
      onViewMoves: vi.fn(),
      onOpenProfile: vi.fn(),
      onOpenSheet: vi.fn(),
    };
    const props = { personas: [persona], editPersonalCi: null, ...handlers };
    const { rerender } = render(<PersonalTableDesktop {...props} canWrite />);
    const region = screen.getByRole("region", { name: "Personal subalterno" });
    expect(region.tabIndex).toBe(0);
    expect(region.className).toContain("@min-[53rem]:block");
    const table = within(region).getByRole("table", { name: "Personal subalterno" });
    expect(table.className).toContain("min-w-[53rem]");
    expect(within(table).getAllByRole("columnheader")).toHaveLength(10);
    expect(within(table).getByRole("columnheader", { name: "Camisaco" })).toBeTruthy();
    expect(within(table).getByRole("rowheader", { name: /Pérez.*Juan/ })).toBeTruthy();
    expect(within(table).getByRole("cell", { name: "Batería A" })).toBeTruthy();
    fireEvent.click(within(table).getByRole("button", { name: /Ver ficha/ }));
    fireEvent.click(within(table).getByRole("button", { name: /Entrega/ }));
    expect(handlers.onOpenProfile).toHaveBeenCalledWith(persona);
    expect(handlers.onEntrega).toHaveBeenCalledWith(persona.ci);

    rerender(<PersonalTableDesktop {...props} canWrite={false} />);
    expect(within(table).queryByRole("button", { name: /Entrega/ })).toBeNull();
    expect(within(table).getByRole("button", { name: /Ver ficha/ })).toBeTruthy();
  });
});

describe("Encabezado de personal", () => {
  function header(canWrite: boolean, emailBusy = false) {
    const handlers = {
      onCreate: vi.fn(),
      onMassDelivery: vi.fn(),
      onPrintSheets: vi.fn(),
      onEmailSheets: vi.fn(),
      onCancelEmail: vi.fn(),
      onPrintList: vi.fn(),
    };
    render(
      <PersonalHeader
        canWrite={canWrite}
        loading={false}
        total={2}
        totalPersonal={3}
        hasFilters
        emailBusy={emailBusy}
        emailDisabledReason={null}
        {...handlers}
      />
    );
    return handlers;
  }

  it("mantiene un único título y las operaciones frecuentes", () => {
    const handlers = header(true);
    expect(screen.getAllByRole("heading")).toHaveLength(1);
    expect(screen.getByRole("heading", { name: "Personal subalterno" })).toBeTruthy();
    expect(screen.queryByText("Directorio")).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Registrar subalterno" }));
    fireEvent.click(screen.getByRole("button", { name: "Entrega masiva" }));
    expect(handlers.onCreate).toHaveBeenCalledOnce();
    expect(handlers.onMassDelivery).toHaveBeenCalledOnce();
    expect(screen.getByRole("button", { name: "Documentos" })).toBeTruthy();
  });

  it("conserva la consulta sin ofrecer escrituras a usuarios de solo lectura", () => {
    header(false);
    expect(screen.queryByRole("button", { name: "Registrar subalterno" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Entrega masiva" })).toBeNull();
    expect(screen.getByRole("button", { name: "Documentos" })).toBeTruthy();
  });

  it("permite cancelar un envío activo sin abrir el menú", () => {
    const handlers = header(true, true);
    expect(screen.getByText("Envío de hojas en curso.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cancelar envío de hojas" }));
    expect(handlers.onCancelEmail).toHaveBeenCalledOnce();
  });
});
