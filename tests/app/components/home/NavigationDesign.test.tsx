// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { NavigationButton } from "@/app/components/home/navigation/NavigationButton";
import { NavigationIconButton } from "@/app/components/home/navigation/NavigationIconButton";
import { AppShellBrand } from "@/app/components/home/AppShellBrand";

afterEach(cleanup);

describe("Reglas de diseño de navegación", () => {
  it("mantiene filas de 48 px y diferencia la vista activa", () => {
    render(
      <>
        <NavigationButton active>Inicio</NavigationButton>
        <NavigationButton nested>Detalle</NavigationButton>
      </>
    );
    const inicio = screen.getByRole("button", { name: "Inicio" });
    const detalle = screen.getByRole("button", { name: "Detalle" });
    expect(inicio.classList.contains("min-h-12")).toBe(true);
    expect(detalle.classList.contains("min-h-12")).toBe(true);
    expect(inicio.getAttribute("aria-current")).toBe("page");
    expect(inicio.classList.contains("border-military-accent")).toBe(true);
    expect(detalle.classList.contains("border-military-accent")).toBe(false);
  });

  it("conserva controles táctiles y foco visible", () => {
    render(<NavigationIconButton aria-label="Acción" />);
    const button = screen.getByRole("button", { name: "Acción" });
    expect(button.classList.contains("h-11")).toBe(true);
    expect(button.classList.contains("w-11")).toBe(true);
    expect(button.classList.contains("focus-visible:outline-military-accent")).toBe(true);
    expect(button.classList.contains("motion-reduce:transition-none")).toBe(true);
  });

  it("preserva el nombre institucional completo", () => {
    render(<AppShellBrand />);
    expect(screen.getByText(/Brigadier General Manuel Oribe/)).toBeTruthy();
  });
});
