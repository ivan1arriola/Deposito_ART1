// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ActionMenu } from "@/app/components/shared/ActionMenu";

afterEach(cleanup);

describe("Menú de acciones institucional", () => {
  it("comparte superficie, escala tipográfica y objetivos táctiles sin cambiar acciones", () => {
    const edit = vi.fn();
    const remove = vi.fn();
    render(
      <ActionMenu
        buttonLabel="Acciones"
        actions={[
          { label: "Editar", icon: "edit", tone: "primary", onClick: edit },
          { label: "Borrar", icon: "trash", tone: "danger", onClick: remove, disabled: true },
        ]}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Acciones" }));
    const menu = screen.getByRole("menu");
    expect(menu.classList.contains("bg-military-surface")).toBe(true);
    expect(menu.classList.contains("text-military-deep")).toBe(true);

    const editItem = screen.getByRole("menuitem", { name: "Editar" });
    const removeItem = screen.getByRole("menuitem", { name: "Borrar" });
    for (const item of [editItem, removeItem]) {
      expect(item.classList.contains("min-h-11")).toBe(true);
      expect(item.classList.contains("text-ui-base")).toBe(true);
      expect(item.classList.contains("font-normal")).toBe(true);
      expect(item.classList.contains("data-[highlighted]:outline-military-focus")).toBe(true);
      expect(item.classList.contains("motion-reduce:transition-none")).toBe(true);
    }
    expect(screen.getByText("Editar").className).toBe("flex-1");
    expect(removeItem.getAttribute("aria-disabled")).toBe("true");

    fireEvent.click(editItem);
    expect(edit).toHaveBeenCalledOnce();
    expect(remove).not.toHaveBeenCalled();
  });
});
