// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BateriasConfigView } from "@/app/components/views/config/BateriasConfigView";
import { GradosConfigView } from "@/app/components/views/config/GradosConfigView";

afterEach(cleanup);

describe("Catálogos de configuración", () => {
  it("conserva la restricción de grados y los callbacks de edición", () => {
    const props = {
      isAdmin: true,
      rangos: [{ rangoId: 1, abreviacion: "Sdo.", nombreCompleto: "Soldado", orden: 1 }],
      editRangoId: null,
      editRangoAbreviacion: "Sdo.",
      editRangoNombreCompleto: "Soldado",
      editRangoOrden: "1",
      onEditRangoIdChange: vi.fn(),
      onEditRangoAbreviacionChange: vi.fn(),
      onEditRangoNombreCompletoChange: vi.fn(),
      onEditRangoOrdenChange: vi.fn(),
      onUpdateRango: vi.fn(),
      onDeleteRango: vi.fn(),
      rangoLabel: () => "Soldado",
    };
    const { rerender } = render(<GradosConfigView {...props} />);
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    expect(props.onEditRangoIdChange).toHaveBeenCalledWith(1);
    expect(props.onEditRangoAbreviacionChange).toHaveBeenCalledWith("Sdo.");
    fireEvent.click(screen.getByRole("button", { name: "Borrar" }));
    expect(props.onDeleteRango).toHaveBeenCalledWith(1);
    rerender(<GradosConfigView {...props} editRangoId={1} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Nombre completo" }), {
      target: { value: "Soldado de primera" },
    });
    expect(props.onEditRangoNombreCompletoChange).toHaveBeenCalledWith("Soldado de primera");
    fireEvent.change(screen.getByRole("textbox", { name: "Abreviación" }), {
      target: { value: "Sdo. 1ra." },
    });
    expect(props.onEditRangoAbreviacionChange).toHaveBeenCalledWith("Sdo. 1ra.");
    fireEvent.change(screen.getByRole("spinbutton", { name: "Orden" }), { target: { value: "3" } });
    expect(props.onEditRangoOrdenChange).toHaveBeenCalledWith("3");
    fireEvent.click(screen.getByRole("button", { name: "Ok" }));
    expect(props.onUpdateRango).toHaveBeenCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(props.onEditRangoIdChange).toHaveBeenCalledWith(null);
    rerender(<GradosConfigView {...props} isAdmin={false} editRangoId={1} />);
    expect(screen.queryByRole("button", { name: "Editar" })).toBeNull();
    expect(screen.queryByRole("button", { name: "Ok" })).toBeNull();
    expect(screen.getByText(/Modo solo lectura/)).toBeTruthy();
  });

  it("conserva operaciones y orden de baterías", () => {
    const props = {
      isAdmin: true,
      baterias: [{ bateriaId: 1, nombre: "Batería A", orden: 2 }],
      newBateria: "",
      newBateriaOrden: "",
      editBateriaId: null,
      editBateriaNombre: "Batería A",
      editBateriaOrden: "2",
      onNewBateriaChange: vi.fn(),
      onNewBateriaOrdenChange: vi.fn(),
      onEditBateriaIdChange: vi.fn(),
      onEditBateriaNombreChange: vi.fn(),
      onEditBateriaOrdenChange: vi.fn(),
      onCreateBateria: vi.fn(),
      onUpdateBateria: vi.fn(),
      onDeleteBateria: vi.fn(),
    };
    const { rerender } = render(<BateriasConfigView {...props} />);
    expect(screen.getByText("Orden 2")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    expect(props.onEditBateriaIdChange).toHaveBeenCalledWith(1);
    expect(props.onEditBateriaOrdenChange).toHaveBeenCalledWith("2");
    fireEvent.click(screen.getByRole("button", { name: "Borrar" }));
    expect(props.onDeleteBateria).toHaveBeenCalledWith(1);
    rerender(<BateriasConfigView {...props} editBateriaId={1} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Nombre" }), {
      target: { value: "Batería B" },
    });
    expect(props.onEditBateriaNombreChange).toHaveBeenCalledWith("Batería B");
    fireEvent.change(screen.getByRole("spinbutton", { name: "Orden" }), { target: { value: "5" } });
    expect(props.onEditBateriaOrdenChange).toHaveBeenCalledWith("5");
    fireEvent.click(screen.getByRole("button", { name: "Ok" }));
    expect(props.onUpdateBateria).toHaveBeenCalledWith(1);
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    expect(props.onEditBateriaIdChange).toHaveBeenCalledWith(null);
    fireEvent.change(screen.getByLabelText("Nueva batería"), { target: { value: "Batería C" } });
    expect(props.onNewBateriaChange).toHaveBeenCalledWith("Batería C");
    fireEvent.change(screen.getByLabelText("Orden de nueva batería"), { target: { value: "7" } });
    expect(props.onNewBateriaOrdenChange).toHaveBeenCalledWith("7");
    fireEvent.click(screen.getByRole("button", { name: "Crear" }));
    expect(props.onCreateBateria).toHaveBeenCalledTimes(1);
  });

  // Fija el comportamiento actual (discrepancia documentada en el issue #149).
  it("con isAdmin=false muestra el aviso y mantiene visibles Editar y Borrar en baterías", () => {
    render(
      <BateriasConfigView
        isAdmin={false}
        baterias={[{ bateriaId: 1, nombre: "Batería A", orden: 2 }]}
        newBateria=""
        newBateriaOrden=""
        editBateriaId={null}
        editBateriaNombre=""
        editBateriaOrden=""
        onNewBateriaChange={vi.fn()}
        onNewBateriaOrdenChange={vi.fn()}
        onEditBateriaIdChange={vi.fn()}
        onEditBateriaNombreChange={vi.fn()}
        onEditBateriaOrdenChange={vi.fn()}
        onCreateBateria={vi.fn()}
        onUpdateBateria={vi.fn()}
        onDeleteBateria={vi.fn()}
      />
    );
    expect(screen.getByText(/Modo solo lectura/)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Editar" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Borrar" })).toBeTruthy();
  });
});
