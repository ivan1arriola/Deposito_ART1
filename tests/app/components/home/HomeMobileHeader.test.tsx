// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { HomeMobileHeader } from "@/app/components/home/HomeMobileHeader";
import type { RecordatorioTarea } from "@/types/entities";

afterEach(cleanup);

describe("HomeMobileHeader", () => {
  it("abre recordatorios desde el encabezado sin depender del avatar", () => {
    const onOpenReminders = vi.fn();
    const { rerender } = render(
      <HomeMobileHeader
        mobileMenuOpen={false}
        onOpenMenu={vi.fn()}
        onOpenSearch={vi.fn()}
        onOpenReminders={onOpenReminders}
      />
    );
    const trigger = screen.getByRole("button", { name: "Recordatorios: 0 pendientes, 0 urgentes" });
    expect(trigger.className).toContain("h-11");
    fireEvent.click(trigger);
    expect(onOpenReminders).toHaveBeenCalledWith("recordatorios");

    const task: RecordatorioTarea = {
      tareaId: "t1",
      usuarioId: "u1",
      titulo: "Tarea de prueba",
      nota: "",
      fechaLimite: null,
      prioridad: "URGENTE",
      completada: false,
      createdAt: "",
      updatedAt: "",
    };
    rerender(
      <HomeMobileHeader
        mobileMenuOpen={false}
        onOpenMenu={vi.fn()}
        onOpenSearch={vi.fn()}
        onOpenReminders={onOpenReminders}
        reminderTasks={[task, { ...task, tareaId: "t2", completada: true }]}
      />
    );
    expect(
      screen.getByRole("button", { name: "Recordatorios: 1 pendientes, 1 urgentes" })
    ).toBeTruthy();
  });

  it("comparte la identidad y permite abrir la búsqueda y el menú", () => {
    const onOpenMenu = vi.fn();
    const onOpenSearch = vi.fn();
    const { rerender } = render(
      <HomeMobileHeader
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
      <HomeMobileHeader mobileMenuOpen onOpenMenu={onOpenMenu} onOpenSearch={onOpenSearch} />
    );
    expect(menu.getAttribute("aria-expanded")).toBe("true");
  });
});
