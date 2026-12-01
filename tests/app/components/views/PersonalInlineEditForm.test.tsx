// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersonalInlineEditForm } from "@/app/components/personal/PersonalInlineEditForm";
import { EMPTY_PERSONAL_FORM } from "@/types/forms";

afterEach(cleanup);

describe("Edición de personal", () => {
  it("mantiene callbacks, controles canónicos y ayuda accesible de celular", () => {
    const onChange = vi.fn();
    const onSave = vi.fn();
    const props = {
      rangos: [{ rangoId: 1, abreviacion: "Sdo.", nombreCompleto: "Soldado", orden: 1 }],
      baterias: [{ bateriaId: 1, nombre: "Batería A", orden: 1 }],
      tallaOptionsByKey: {
        PARKA: ["M"],
        CAMISACO: ["M"],
        PANTALON: ["M"],
        KEPI: ["56"],
        CALZADO: ["42"],
      },
      maxFechaIngreso: "30/11/2026",
      onChange,
      onSave,
    };
    const { rerender } = render(
      <PersonalInlineEditForm {...props} editPersonal={EMPTY_PERSONAL_FORM} />
    );
    const phone = screen.getByRole("textbox", { name: "Celular de contacto" });
    expect(phone.getAttribute("aria-invalid")).toBe("false");
    expect(document.getElementById(phone.getAttribute("aria-describedby") ?? "")).toBeTruthy();
    const surname = screen.getByRole("textbox", { name: /Primer apellido/ });
    expect(surname.className).toContain("min-h-11");
    fireEvent.change(surname, { target: { value: "Pérez" } });
    expect(onChange).toHaveBeenCalledWith("apellido1", "Pérez");
    fireEvent.click(screen.getByRole("checkbox", { name: "Es reingreso" }));
    expect(onChange).toHaveBeenCalledWith("esReingreso", true);
    fireEvent.change(screen.getByRole("combobox", { name: "Talla Parka" }), {
      target: { value: "M" },
    });
    expect(onChange).toHaveBeenCalledWith("PARKA", "M");
    fireEvent.click(screen.getByRole("button", { name: "Guardar cambios" }));
    expect(onSave).toHaveBeenCalledOnce();

    rerender(
      <PersonalInlineEditForm
        {...props}
        editPersonal={{ ...EMPTY_PERSONAL_FORM, esReingreso: true, telefonoContacto: "123" }}
      />
    );
    expect(phone.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("Ingresa un celular uruguayo válido.")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Fecha Ingreso original" })).toBeTruthy();
  });
});
