// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

afterEach(cleanup);

describe("ScreenHeader", () => {
  it("conserva la jerarquía semántica, la descripción y la acción", () => {
    const onClick = vi.fn();
    render(
      <ScreenHeader
        title="Resumen operativo"
        description="Información consolidada"
        actions={<Button onClick={onClick}>Actualizar</Button>}
        className="p-4"
      />
    );
    const heading = screen.getByRole("heading", { level: 2, name: "Resumen operativo" });
    expect(heading.classList.contains("text-ui-h2")).toBe(true);
    expect(heading.closest("header")?.classList.contains("p-4")).toBe(true);
    expect(screen.getByText("Información consolidada")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Actualizar" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  it("permite encabezados sin acciones", () => {
    render(<ScreenHeader title="Consulta" description="Solo lectura" />);
    expect(screen.getByRole("heading", { level: 2, name: "Consulta" })).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });
});
