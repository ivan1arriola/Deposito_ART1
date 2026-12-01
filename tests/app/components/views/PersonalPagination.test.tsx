// @vitest-environment jsdom

import { cleanup, fireEvent, render, renderHook, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersonalPagination } from "@/app/components/personal/PersonalPagination";
import { usePersonalResultsFocus } from "@/app/components/personal/usePersonalResultsFocus";

afterEach(cleanup);

describe("Paginación de personal", () => {
  it("conserva rango, límites, selección directa y cambio de tamaño", () => {
    const onPageChange = vi.fn();
    const onPageSizeChange = vi.fn();
    const onNavigate = vi.fn();
    const props = { total: 235, pageSize: 25, onPageChange, onPageSizeChange, onNavigate };
    const { rerender } = render(<PersonalPagination {...props} page={1} />);
    const mobile = within(screen.getByRole("navigation", { name: "Paginación móvil de personal" }));
    expect(screen.getByText("Mostrando 1 a 25 de 235 subalternos")).toBeTruthy();
    expect(mobile.getByRole<HTMLButtonElement>("button", { name: "Anterior" }).disabled).toBe(true);
    fireEvent.click(mobile.getByRole("button", { name: "Siguiente" }));
    expect(onPageChange).toHaveBeenLastCalledWith(2);
    expect(onNavigate).toHaveBeenCalledOnce();
    fireEvent.change(mobile.getByRole("combobox", { name: "Ir a página" }), {
      target: { value: "10" },
    });
    expect(onPageChange).toHaveBeenLastCalledWith(10);

    rerender(<PersonalPagination {...props} page={10} />);
    expect(screen.getByText("Mostrando 226 a 235 de 235 subalternos")).toBeTruthy();
    expect(mobile.getByRole<HTMLButtonElement>("button", { name: "Siguiente" }).disabled).toBe(
      true
    );
    fireEvent.click(mobile.getByRole("button", { name: "Anterior" }));
    expect(onPageChange).toHaveBeenLastCalledWith(9);
    fireEvent.change(screen.getByRole("combobox", { name: "Por página" }), {
      target: { value: "50" },
    });
    expect(onPageSizeChange).toHaveBeenCalledWith(50);
    expect(onPageChange).toHaveBeenLastCalledWith(1);

    rerender(<PersonalPagination {...props} total={0} page={1} />);
    expect(screen.getByText("Mostrando 0 a 0 de 0 subalternos")).toBeTruthy();
    expect(screen.queryByRole("navigation")).toBeNull();
  });
});

describe("Foco de resultados", () => {
  it("desplaza y enfoca el encabezado al navegar y tolera que no esté montado", () => {
    const { result } = renderHook(() => usePersonalResultsFocus());
    result.current.focusResults();
    const heading = document.createElement("h3");
    const focus = vi.spyOn(heading, "focus");
    const scrollIntoView = vi.fn();
    heading.scrollIntoView = scrollIntoView;
    result.current.resultsRef.current = heading;
    result.current.focusResults();
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
    expect(scrollIntoView).toHaveBeenCalledWith({ block: "start", behavior: "instant" });
  });
});
