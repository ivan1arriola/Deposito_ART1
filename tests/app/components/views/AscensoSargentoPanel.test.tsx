// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AscensoSargentoPanel } from "@/app/components/personal/AscensoSargentoPanel";

afterEach(cleanup);

describe("Panel de ascenso", () => {
  it("mantiene impresión opcional, autorización y reinicio", () => {
    const onContinue = vi.fn();
    const onPrintDeliverySheet = vi.fn().mockReturnValueOnce(false).mockReturnValueOnce(true);
    render(
      <AscensoSargentoPanel
        ci="12345678"
        busy={false}
        onContinue={onContinue}
        onPrintDeliverySheet={onPrintDeliverySheet}
      />
    );
    const password = screen.getByLabelText<HTMLInputElement>("Contraseña de administrador");
    const submit = screen.getByRole<HTMLButtonElement>("button", { name: "Continuar ascenso" });
    expect(submit.disabled).toBe(true);
    expect(password.className).toContain("min-h-11");
    fireEvent.change(password, { target: { value: "   " } });
    expect(submit.disabled).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Imprimir hoja" }));
    expect(screen.queryByRole("button", { name: "Reimprimir hoja" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Imprimir hoja" }));
    expect(screen.getByRole("button", { name: "Reimprimir hoja" })).toBeTruthy();
    expect(onPrintDeliverySheet).toHaveBeenCalledTimes(2);
    expect(onPrintDeliverySheet).toHaveBeenCalledWith("12345678");

    fireEvent.change(password, { target: { value: " clave-prueba " } });
    fireEvent.click(submit);
    expect(onContinue).toHaveBeenCalledWith("12345678", "clave-prueba");
    fireEvent.click(screen.getByRole("button", { name: "Reiniciar" }));
    expect(password.value).toBe("");
    expect(submit.disabled).toBe(true);
    expect(screen.getByRole("button", { name: "Imprimir hoja" })).toBeTruthy();
  });

  it("permite continuar sin imprimir y bloquea acciones mientras procesa", () => {
    const onContinue = vi.fn();
    const onPrintDeliverySheet = vi.fn();
    const props = { ci: "12345678", onContinue, onPrintDeliverySheet };
    const { rerender } = render(<AscensoSargentoPanel {...props} busy={false} />);
    const password = screen.getByLabelText<HTMLInputElement>("Contraseña de administrador");
    fireEvent.change(password, { target: { value: "clave-prueba" } });
    fireEvent.click(screen.getByRole("button", { name: "Continuar ascenso" }));
    expect(onContinue).toHaveBeenCalledOnce();
    expect(onPrintDeliverySheet).not.toHaveBeenCalled();

    rerender(<AscensoSargentoPanel {...props} busy />);
    expect(password.disabled).toBe(true);
    for (const button of screen.getAllByRole<HTMLButtonElement>("button")) {
      expect(button.disabled).toBe(true);
    }
    const form = password.closest("form");
    if (!form) throw new Error("No se encontró el formulario");
    fireEvent.submit(form);
    expect(onContinue).toHaveBeenCalledOnce();
  });
});
