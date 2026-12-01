// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FirmaConfigView } from "@/app/components/views/config/FirmaConfigView";

afterEach(cleanup);

describe("Configuración de firmas", () => {
  it("conserva textos institucionales, campos, guardado y estados", () => {
    const draft = {
      encargadoRango: "Sgto.",
      encargadoNombre: "Nombre encargado",
      oficialRango: "Tte.",
      oficialNombre: "Nombre oficial",
    };
    const onChange = vi.fn();
    const onSave = vi.fn((event: React.FormEvent<HTMLFormElement>) => event.preventDefault());
    const props = { draft, onChange, onSave, config: null, error: null, loading: false };
    const { rerender } = render(<FirmaConfigView {...props} saving={false} />);

    expect(screen.getByText(/El Encargado del Depósito General/)).toBeTruthy();
    expect(screen.getByText(/El Oficial de Administración/)).toBeTruthy();
    const encargado = screen.getByRole("group", { name: "Datos del Encargado" });
    const oficial = screen.getByRole("group", { name: "Datos del Oficial" });
    const rango = within(encargado).getByRole<HTMLInputElement>("textbox", { name: "Grado" });
    expect(rango.value).toBe("Sgto.");
    expect(rango.className).toContain("min-h-11");
    fireEvent.change(rango, { target: { value: "Sgto. 1ro." } });
    expect(onChange).toHaveBeenCalledWith("encargadoRango", "Sgto. 1ro.");
    fireEvent.change(within(oficial).getByRole("textbox", { name: "Nombre" }), {
      target: { value: "Nuevo nombre" },
    });
    expect(onChange).toHaveBeenCalledWith("oficialNombre", "Nuevo nombre");
    expect(screen.getByText("Sin actualizaciones registradas todavía.")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Guardar firmas" }));
    expect(onSave).toHaveBeenCalledOnce();

    rerender(
      <FirmaConfigView
        {...props}
        config={{ ...draft, updatedAt: "2026-11-30T10:00:00Z" }}
        error="No se pudo guardar"
        saving
      />
    );
    expect(screen.getByText(/Última actualización:/)).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("No se pudo guardar");
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Guardando..." }).disabled).toBe(
      true
    );
    expect(screen.getAllByRole<HTMLInputElement>("textbox").every((field) => field.disabled)).toBe(
      true
    );

    rerender(<FirmaConfigView {...props} loading saving={false} />);
    expect(screen.getByText("Cargando configuración de firmas...")).toBeTruthy();
    expect(screen.queryByRole("textbox")).toBeNull();
  });
});
