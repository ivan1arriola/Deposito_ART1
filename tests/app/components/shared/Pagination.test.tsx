// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pagination } from "@/components/ui/Pagination";

afterEach(cleanup);

describe("Pagination", () => {
  it.each(["institutional", "compact"] as const)(
    "utiliza controles táctiles y una página actual identificable en variante %s",
    (variant) => {
      const onChange = vi.fn();
      render(<Pagination page={5} count={20} onChange={onChange} variant={variant} />);

      const current = screen.getByRole("button", { name: "Página 5, actual" });
      expect(current.getAttribute("aria-current")).toBe("page");
      expect(current.className).toContain("bg-military-");
      for (const button of screen.getAllByRole("button")) {
        expect(button.className).toContain("min-h-11");
        expect(button.className).toContain("min-w-11");
        expect(button.className).toContain("focus-visible:outline-military-focus");
      }
      expect(screen.getByRole("list").className).toContain("flex-wrap");
      fireEvent.click(screen.getByRole("button", { name: "Página siguiente" }));
      expect(onChange).toHaveBeenCalledWith(6);
    }
  );

  it("conserva los límites y las acciones de primera y última página", () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Pagination page={1} count={10} onChange={onChange} showFirstButton showLastButton />
    );
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Primera página" }).disabled).toBe(
      true
    );
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Página anterior" }).disabled
    ).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Última página" }));
    expect(onChange).toHaveBeenCalledWith(10);

    rerender(
      <Pagination page={10} count={10} onChange={onChange} showFirstButton showLastButton />
    );
    expect(screen.getByRole<HTMLButtonElement>("button", { name: "Última página" }).disabled).toBe(
      true
    );
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Página siguiente" }).disabled
    ).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Primera página" }));
    expect(onChange).toHaveBeenCalledWith(1);
  });
});
