// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SummaryRefreshButton } from "@/app/components/shared/SummaryRefreshButton";

afterEach(cleanup);

describe("SummaryRefreshButton", () => {
  it("conserva la etiqueta de carga inicial y evita activaciones durante la actualización", () => {
    const onReload = vi.fn(async () => {});
    const { rerender } = render(
      <SummaryRefreshButton loading={false} onReload={onReload} label="Cargar resumen" />
    );
    fireEvent.click(screen.getByRole("button", { name: "Cargar resumen" }));
    expect(onReload).toHaveBeenCalledTimes(1);

    rerender(<SummaryRefreshButton loading onReload={onReload} />);
    const busy = screen.getByRole<HTMLButtonElement>("button", { name: "Actualizando..." });
    expect(busy.disabled).toBe(true);
    expect(busy.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("status").textContent).toBe("Actualizando...");
    fireEvent.click(busy);
    expect(onReload).toHaveBeenCalledTimes(1);

    rerender(<SummaryRefreshButton loading={false} onReload={onReload} />);
    fireEvent.click(screen.getByRole("button", { name: "Actualizar resumen" }));
    expect(onReload).toHaveBeenCalledTimes(2);
  });
});
