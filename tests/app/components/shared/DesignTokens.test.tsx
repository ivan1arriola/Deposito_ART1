// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import { StateMessage } from "@/components/ui/StateMessage";
import { LoadingInline } from "@/app/components/shared/LoadingSpinner";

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

  it("bloquea la activación durante la carga y conserva el estado accesible", () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button busy onClick={onClick}>
        Creando...
      </Button>
    );
    const button = screen.getByRole<HTMLButtonElement>("button", { name: "Creando..." });
    expect(button.disabled).toBe(true);
    expect(button.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();

    rerender(<Button onClick={onClick}>Registrar</Button>);
    expect(button.disabled).toBe(false);
    expect(button.hasAttribute("aria-busy")).toBe(false);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button disabled onClick={onClick}>
        Registrar
      </Button>
    );
    expect(button.disabled).toBe(true);
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("mantiene el nombre accesible y vincula el mensaje de validación", () => {
    render(
      <FormField
        label="Nombre"
        message={{ id: "nombre-error", text: "Campo obligatorio", invalid: true }}
      >
        <Input aria-invalid="true" aria-describedby="nombre-error" />
      </FormField>
    );
    const input = screen.getByRole("textbox", { name: "Nombre" });
    const message = screen.getByText("Campo obligatorio");
    expect(input.getAttribute("aria-describedby")).toBe(message.id);
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(message.classList.contains("text-status-error")).toBe(true);
  });

  it("conserva la semántica nativa del texto multilínea", () => {
    const onChange = vi.fn();
    render(
      <FormField label="Observación">
        <Textarea rows={7} defaultValue="Texto" onChange={onChange} aria-invalid="true" />
      </FormField>
    );
    const control = screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Observación" });
    expect(control.tagName).toBe("TEXTAREA");
    expect(control.rows).toBe(7);
    expect(control.classList.contains("resize-y")).toBe(true);
    expect(control.classList.contains("text-ui-base")).toBe(true);
    expect(control.classList.contains("aria-invalid:border-status-error")).toBe(true);
    fireEvent.change(control, { target: { value: "Nueva observación" } });
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("conserva selección nativa, etiqueta y foco de una casilla", () => {
    const onChange = vi.fn();
    render(
      <label>
        <Checkbox onChange={onChange} />
        Incluir equipo
      </label>
    );
    const control = screen.getByRole<HTMLInputElement>("checkbox", { name: "Incluir equipo" });
    expect(control.checked).toBe(false);
    expect(control.classList.contains("accent-military-action")).toBe(true);
    expect(control.classList.contains("focus-visible:outline-military-focus")).toBe(true);
    fireEvent.click(control);
    expect(control.checked).toBe(true);
    expect(onChange).toHaveBeenCalledOnce();
  });

  it("distingue un error urgente de un estado vacío informativo", () => {
    render(
      <>
        <StateMessage>Sin resultados.</StateMessage>
        <StateMessage kind="error">No se pudo cargar.</StateMessage>
      </>
    );
    expect(screen.getByText("Sin resultados.").getAttribute("role")).toBeNull();
    const error = screen.getByRole("alert");
    expect(error.textContent).toBe("No se pudo cargar.");
    expect(error.classList.contains("bg-status-error-soft")).toBe(true);
  });

  it("mantiene el estado de carga accesible y respeta movimiento reducido", () => {
    render(<LoadingInline label="Cargando..." showSpinner />);
    const status = screen.getByRole("status");
    expect(status.textContent).toBe("Cargando...");
    const spinner = status.querySelector("svg");
    expect(spinner?.getAttribute("aria-hidden")).toBe("true");
    expect(spinner?.classList.contains("motion-reduce:animate-none")).toBe(true);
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
      expect(control.classList.contains("aria-invalid:border-status-error")).toBe(true);
      expect(control.classList.contains("aria-invalid:bg-status-error-soft")).toBe(true);
      expect(control.classList.contains("focus-visible:outline-military-focus")).toBe(true);
    }
  });

  it("asocia el mensaje al control sin que el llamador repita ids ni aria", () => {
    render(
      <FormField label="Correo" message={{ text: "Formato inválido", invalid: true }}>
        <Input aria-describedby="ayuda-externa" />
      </FormField>
    );
    const input = screen.getByRole("textbox", { name: "Correo" });
    const message = screen.getByText("Formato inválido");
    expect(message.id).not.toBe("");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBe(`ayuda-externa ${message.id}`);
  });

  it("no marca inválido el control cuando el mensaje es solo ayuda", () => {
    render(
      <FormField label="Alias" message={{ text: "Opcional" }}>
        <Input />
      </FormField>
    );
    const input = screen.getByRole("textbox", { name: "Alias" });
    expect(input.getAttribute("aria-invalid")).toBeNull();
    expect(input.getAttribute("aria-describedby")).toBe(screen.getByText("Opcional").id);
  });
});
