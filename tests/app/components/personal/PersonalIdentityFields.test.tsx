// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersonalIdentityFields } from "@/app/components/personal/PersonalIdentityFields";

afterEach(cleanup);

const values = {
  ci: "12345678",
  apellido1: "Apellido",
  apellido2: "",
  nombre1: "Nombre",
  nombre2: "",
  telefonoContacto: "",
};

const defaults = {
  values,
  ciPlaceholder: "12345678",
  ciHasError: false,
  phoneValid: true,
};

describe("PersonalIdentityFields", () => {
  it("limpia la cédula al escribir o pegar y bloquea puntos y guiones", () => {
    const onChange = vi.fn();
    render(<PersonalIdentityFields {...defaults} onChange={onChange} />);
    const ci = screen.getByLabelText("Cédula de identidad *");
    fireEvent.change(ci, { target: { value: "1.234.567-8" } });
    fireEvent.paste(ci, { clipboardData: { getData: () => "2.345.678-9" } });
    expect(onChange.mock.calls).toEqual([
      ["ci", "12345678"],
      ["ci", "23456789"],
    ]);
    expect(fireEvent.keyDown(ci, { key: "." })).toBe(false);
    expect(fireEvent.keyDown(ci, { key: "-" })).toBe(false);
    expect(fireEvent.keyDown(ci, { key: "1" })).toBe(true);
  });

  it("emite los cambios de nombres, apellidos y contacto sin normalizarlos", () => {
    const onChange = vi.fn();
    render(<PersonalIdentityFields {...defaults} onChange={onChange} />);
    const fields = [
      ["Primer apellido *", "apellido1"],
      ["Segundo apellido", "apellido2"],
      ["Nombre 1 *", "nombre1"],
      ["Nombre 2", "nombre2"],
      ["Celular de contacto", "telefonoContacto"],
    ];
    fields.forEach(([label, key]) => {
      fireEvent.change(screen.getByLabelText(label), { target: { value: " dato " } });
      expect(onChange).toHaveBeenLastCalledWith(key, " dato ");
    });
  });

  it("explica la cédula inválida sin confundirla con una repetida", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <PersonalIdentityFields {...defaults} onChange={onChange} ciHasError />
    );
    const ci = screen.getByLabelText("Cédula de identidad *");
    const help = document.getElementById(ci.getAttribute("aria-describedby") || "");
    expect(ci.getAttribute("aria-invalid")).toBe("true");
    expect(help?.textContent).toBe("La cédula ingresada no es válida.");
    expect(help?.classList.contains("text-status-error")).toBe(true);

    rerender(<PersonalIdentityFields {...defaults} onChange={onChange} />);
    expect(ci.getAttribute("aria-invalid")).toBe("false");
    expect(help?.textContent).toBe("Sin puntos ni guion.");
  });

  it("conserva el bloqueo de cédula y vincula mensajes accesibles", () => {
    render(
      <PersonalIdentityFields
        {...defaults}
        onChange={vi.fn()}
        disableCi
        ciHasError
        phoneValid={false}
        duplicateMessage="Cédula repetida"
      />
    );
    const ci = screen.getByLabelText("Cédula de identidad *") as HTMLInputElement;
    const phone = screen.getByLabelText("Celular de contacto");
    expect(ci.disabled).toBe(true);
    expect(ci.value).toBe(values.ci);
    expect(ci.getAttribute("aria-invalid")).toBe("true");
    expect(phone.getAttribute("aria-invalid")).toBe("true");
    const ciHelp = document.getElementById(ci.getAttribute("aria-describedby") || "");
    const phoneHelp = document.getElementById(phone.getAttribute("aria-describedby") || "");
    expect(ciHelp?.textContent).toBe("Cédula repetida");
    expect(phoneHelp?.textContent).toBe("Ingresa un celular uruguayo válido.");
  });
});
