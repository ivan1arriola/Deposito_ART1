// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { AppShellNavbar } from "@/app/components/home/AppShellNavbar";

afterEach(cleanup);

describe("AppShellNavbar", () => {
  it("comparte la identidad y permite abrir la búsqueda y el menú", () => {
    const onOpenMenu = vi.fn();
    const onOpenSearch = vi.fn();
    const { rerender } = render(
      <AppShellNavbar
        mobileMenuOpen={false}
        onOpenMenu={onOpenMenu}
        onOpenSearch={onOpenSearch}
      />
    );

    expect(screen.getByText("Depósito General")).toBeTruthy();
    expect(screen.getByRole("img", { name: "Escudo institucional" })).toBeTruthy();
    const menu = screen.getByRole("button", { name: "Abrir menú" });
    expect(menu.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(menu);
    fireEvent.click(screen.getByRole("button", { name: "Buscar personal" }));
    expect(onOpenMenu).toHaveBeenCalledOnce();
    expect(onOpenSearch).toHaveBeenCalledOnce();

    rerender(
      <AppShellNavbar
        mobileMenuOpen
        onOpenMenu={onOpenMenu}
        onOpenSearch={onOpenSearch}
      />
    );
    expect(menu.getAttribute("aria-expanded")).toBe("true");
  });
});
