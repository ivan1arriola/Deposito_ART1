// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RegistroGeneralFields } from "@/app/components/modals/RegistroGeneralFields";
import type { RegistroGeneralFieldsProps } from "@/app/components/modals/RegistroGeneralFieldsProps";

afterEach(cleanup);

function props(): RegistroGeneralFieldsProps {
  return {
    tipo: "ASIGNACION",
    destinatarioTipo: "PERSONAL",
    fecha: "",
    comentarios: "",
    maxFechaIngreso: "29/11/2026",
    isRectificacion: false,
    saving: false,
    onDestinatarioTipoChange: vi.fn(),
    onDateChange: vi.fn(),
    onComentariosChange: vi.fn(),
  };
}

describe("RegistroGeneralFields", () => {
  it("conserva los tipos de destinatario permitidos para cada movimiento", () => {
    const p = props();
    const { rerender } = render(<RegistroGeneralFields {...p} />);
    expect(screen.getAllByRole("option")).toHaveLength(3);
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "RECINTO" } });
    expect(p.onDestinatarioTipoChange).toHaveBeenCalledWith("RECINTO");
    rerender(<RegistroGeneralFields {...p} tipo="ENTREGA" />);
    expect(screen.getAllByRole("option")).toHaveLength(1);
    rerender(<RegistroGeneralFields {...p} tipo="DEVOLUCION" />);
    expect(screen.getAllByRole("option")).toHaveLength(1);
    rerender(<RegistroGeneralFields {...p} isRectificacion />);
    expect(screen.queryByRole("combobox")).toBeNull();
  });

  it("conserva normalización de fecha y eventos de comentarios", () => {
    const p = props();
    render(<RegistroGeneralFields {...p} />);
    fireEvent.change(screen.getByRole("textbox", { name: /Fecha del movimiento/ }), {
      target: { value: "29112026" },
    });
    expect(p.onDateChange).toHaveBeenCalledWith("29/11/2026");
    fireEvent.change(screen.getByLabelText("Comentarios (opcional)"), {
      target: { value: "Detalle" },
    });
    expect(p.onComentariosChange).toHaveBeenCalledWith("Detalle");
  });

  it("deshabilita todos los campos durante el guardado", () => {
    render(<RegistroGeneralFields {...props()} saving />);
    expect((screen.getByRole("combobox") as HTMLSelectElement).disabled).toBe(true);
    for (const input of screen.getAllByRole("textbox")) {
      expect((input as HTMLInputElement).disabled).toBe(true);
    }
  });
});
