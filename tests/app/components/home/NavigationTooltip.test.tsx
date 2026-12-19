// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { TooltipProvider } from "@/components/ui/Tooltip";
import { NavigationTooltip } from "@/app/components/home/navigation/NavigationTooltip";

afterEach(cleanup);

it("mantiene el disparador y solo muestra la ayuda cuando el menú está contraído", () => {
  const tree = (enabled: boolean) => (
    <TooltipProvider>
      <NavigationTooltip enabled={enabled} label="Buscar personal">
        <button type="button">Buscar personal</button>
      </NavigationTooltip>
    </TooltipProvider>
  );
  const { rerender } = render(tree(true));
  const button = screen.getByRole("button", { name: "Buscar personal" });
  fireEvent.focus(button);
  expect(screen.getByRole("tooltip").textContent).toBe("Buscar personal");

  rerender(tree(false));
  expect(screen.queryByRole("tooltip")).toBeNull();
  expect(screen.getByRole("button", { name: "Buscar personal" })).toBe(button);
  fireEvent.focus(button);
  expect(screen.queryByRole("tooltip")).toBeNull();

  rerender(tree(true));
  expect(screen.queryByRole("tooltip")).toBeNull();
  fireEvent.focus(button);
  expect(screen.getByRole("tooltip")).toBeTruthy();
  fireEvent.blur(button);
  expect(screen.queryByRole("tooltip")).toBeNull();
});
