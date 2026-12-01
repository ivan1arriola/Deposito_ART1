// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PrestamoGeneralFields } from "@/app/components/views/prestamos/PrestamoGeneralFields";

afterEach(cleanup);

function props() {
  return {
    fechaPrestamo: "",
    fechaEstimadaDevolucionTexto: "",
    comentarios: "",
    maxDate: "29/11/2026",
    saving: false,
    onChange: vi.fn(),
  };
}

describe("PrestamoGeneralFields", () => {
  it("conserva la normalización de fecha y los campos de texto libre", () => {
    const p = props();
    render(<PrestamoGeneralFields {...p} />);
    fireEvent.change(screen.getByRole("textbox", { name: /Fecha del préstamo/ }), {
      target: { value: "29112026" },
    });
    fireEvent.change(screen.getByLabelText("Fecha estimada devolución (texto)"), {
      target: { value: "Dos semanas" },
    });
    fireEvent.change(screen.getByLabelText("Comentarios"), { target: { value: "Detalle" } });
    expect(p.onChange.mock.calls).toEqual([
      ["fechaPrestamo", "29/11/2026"],
      ["fechaEstimadaDevolucionTexto", "Dos semanas"],
      ["comentarios", "Detalle"],
    ]);
  });

  it("conserva los valores y las diferencias de presentación", () => {
    const p = { ...props(), comentarios: "Detalle" };
    const { rerender } = render(<PrestamoGeneralFields {...p} />);
    const comments = screen.getByLabelText("Comentarios") as HTMLInputElement;
    expect(comments.value).toBe("Detalle");
    expect(comments.getAttribute("placeholder")).toBeNull();
    rerender(
      <PrestamoGeneralFields
        {...p}
        fullWidthComments
        commentsPlaceholder="Dato adicional del préstamo (opcional)"
      />
    );
    expect(comments.getAttribute("placeholder")).toBe("Dato adicional del préstamo (opcional)");
    expect(comments.closest("div")?.className).toBe("md:col-span-2");
  });

  it("bloquea los tres campos durante el guardado", () => {
    render(<PrestamoGeneralFields {...props()} saving />);
    for (const input of screen.getAllByRole("textbox")) {
      expect((input as HTMLInputElement).disabled).toBe(true);
    }
  });
});

describe("Campos generales en edición administrativa", () => {
  it("muestra fecha de devolución solo cuando está disponible y conserva su callback", () => {
    const p = props();
    const onReturnDate = vi.fn();
    const { rerender } = render(<PrestamoGeneralFields {...p} />);
    expect(screen.queryByRole("textbox", { name: /Fecha devolución/ })).toBeNull();
    rerender(
      <PrestamoGeneralFields
        {...p}
        returnDate={{ value: "", onChange: onReturnDate }}
        showEstimatedPlaceholder={false}
      />
    );
    const returnInput = screen.getByRole("textbox", { name: /Fecha devolución/ });
    fireEvent.change(returnInput, { target: { value: "28112026" } });
    expect(onReturnDate).toHaveBeenCalledWith("28/11/2026");
    expect(p.onChange).not.toHaveBeenCalled();
    const estimated = screen.getByLabelText("Fecha estimada devolución (texto)");
    expect(estimated.getAttribute("placeholder")).toBeNull();
    rerender(
      <PrestamoGeneralFields
        {...p}
        returnDate={{ value: "28/11/2026", onChange: onReturnDate }}
        saving
      />
    );
    expect((returnInput as HTMLInputElement).disabled).toBe(true);
  });
});
