// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";

afterEach(cleanup);

describe("Tokens de controles compartidos", () => {
  it("usa la escala base y los tokens de acción y foco", () => {
    render(<Button>Guardar</Button>);
    const button = screen.getByRole("button", { name: "Guardar" });
    expect(button.classList.contains("text-ui-base")).toBe(true);
    expect(button.classList.contains("text-military-on-action")).toBe(true);
    expect(button.classList.contains("focus-visible:outline-military-focus")).toBe(true);
    expect(button.classList.contains("active:bg-military-deep")).toBe(true);
    expect(button.getAttribute("type")).toBe("button");
  });

  it("comparte borde interactivo y tamaño entre campos", () => {
    render(
      <>
        <FormField label="Nombre">
          <Input />
        </FormField>
        <FormField label="Tipo">
          <Select>
            <option>Equipo</option>
          </Select>
        </FormField>
      </>
    );
    for (const name of ["Nombre", "Tipo"]) {
      const control = screen.getByLabelText(name);
      expect(control.classList.contains("border-military-control-border")).toBe(true);
      expect(control.classList.contains("text-ui-base")).toBe(true);
      expect(control.classList.contains("focus-visible:outline-military-focus")).toBe(true);
    }
  });
});
