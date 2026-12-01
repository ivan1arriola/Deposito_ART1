// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TiposEquipoConfigView } from "@/app/components/views/config/TiposEquipoConfigView";
import type { Equipo, EquipoTipo } from "@/types/entities";

afterEach(cleanup);

describe("Tipos de equipo", () => {
  it("conserva General, orden, navegación, creación y edición según permisos", () => {
    const tiposEquipo: EquipoTipo[] = [
      { tipoEquipoId: null, clave: "GENERAL", nombre: "General", orden: 0, esGeneral: true },
      { tipoEquipoId: 2, clave: "TEST", nombre: "Categoría de prueba", orden: 1, esGeneral: false },
    ];
    const props = {
      canWrite: true,
      equipos: [],
      tiposEquipo,
      newTipoEquipoNombre: "",
      newTipoEquipoOrden: "",
      editTipoEquipoId: null,
      editTipoEquipoNombre: "Categoría de prueba",
      editTipoEquipoOrden: "1",
      onNewTipoEquipoNombreChange: vi.fn(),
      onNewTipoEquipoOrdenChange: vi.fn(),
      onEditTipoEquipoIdChange: vi.fn(),
      onEditTipoEquipoNombreChange: vi.fn(),
      onEditTipoEquipoOrdenChange: vi.fn(),
      onCreateTipoEquipo: vi.fn(),
      onUpdateTipoEquipo: vi.fn(),
      onDeleteTipoEquipo: vi.fn(),
      onOpenEquipos: vi.fn(),
    };
    const { rerender } = render(<TiposEquipoConfigView {...props} />);
    expect(screen.getByText("Categoría por defecto")).toBeTruthy();
    expect(screen.getAllByText("0 equipos")).toHaveLength(2);
    fireEvent.click(screen.getByRole("button", { name: "Ir al catálogo de equipos" }));
    expect(props.onOpenEquipos).toHaveBeenCalledOnce();
    fireEvent.change(screen.getByRole("textbox", { name: "Nuevo tipo de equipo" }), {
      target: { value: "Nuevo" },
    });
    expect(props.onNewTipoEquipoNombreChange).toHaveBeenCalledWith("Nuevo");
    fireEvent.change(screen.getByRole("spinbutton", { name: "Orden" }), {
      target: { value: "3" },
    });
    expect(props.onNewTipoEquipoOrdenChange).toHaveBeenCalledWith("3");
    fireEvent.click(screen.getByRole("button", { name: "Crear tipo" }));
    expect(props.onCreateTipoEquipo).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    expect(props.onEditTipoEquipoIdChange).toHaveBeenCalledWith(2);
    fireEvent.click(screen.getByRole("button", { name: "Borrar" }));
    expect(props.onDeleteTipoEquipo).toHaveBeenCalledWith(2);

    rerender(<TiposEquipoConfigView {...props} editTipoEquipoId={2} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Nombre del tipo" }), {
      target: { value: "Renombrada" },
    });
    expect(props.onEditTipoEquipoNombreChange).toHaveBeenCalledWith("Renombrada");
    fireEvent.change(screen.getByRole("spinbutton", { name: "Orden del tipo" }), {
      target: { value: "2" },
    });
    expect(props.onEditTipoEquipoOrdenChange).toHaveBeenCalledWith("2");
    fireEvent.click(screen.getByRole("button", { name: "Ok" }));
    expect(props.onUpdateTipoEquipo).toHaveBeenCalledWith(2);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(props.onEditTipoEquipoIdChange).toHaveBeenCalledWith(null);

    rerender(<TiposEquipoConfigView {...props} canWrite={false} editTipoEquipoId={2} />);
    expect(screen.queryByRole("button", { name: "Ok" })).toBeNull();
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Crear tipo" }).disabled).toBe(
      true
    );
    expect(screen.getByText(/Modo solo lectura/)).toBeTruthy();

    const equipos = [{ tipo: "TEST" }, { tipo: "TEST" }, { tipo: "GENERAL" }] as Equipo[];
    rerender(<TiposEquipoConfigView {...props} equipos={equipos} />);
    expect(screen.getByText("2 equipos")).toBeTruthy();
    expect(screen.getByText("1 equipo")).toBeTruthy();
  });
});
