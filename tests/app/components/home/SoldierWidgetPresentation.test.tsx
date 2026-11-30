// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SoldierQuickActions } from "@/app/components/home/soldado-widget/SoldierQuickActions";
import { SoldierDialogueBubble } from "@/app/components/home/soldado-widget/SoldierDialogueBubble";

afterEach(cleanup);

describe("Presentación del widget", () => {
  it("conserva estados y acciones con botones canónicos", () => {
    const onOpenTasks = vi.fn();
    const onOpenComposer = vi.fn();
    const props = { isMobile: false, onOpenTasks, onOpenComposer };
    const { rerender } = render(
      <SoldierQuickActions {...props} pendingCount={2} urgentCount={1} />
    );
    const urgent = screen.getByRole("button", { name: /1 urgente\(s\)/i });
    expect(urgent.className).toContain("bg-status-error");
    expect(urgent.className).toContain("min-h-11");
    fireEvent.click(urgent);
    fireEvent.click(screen.getByRole("button", { name: "Nueva tarea rápida" }));
    expect(onOpenTasks).toHaveBeenCalledOnce();
    expect(onOpenComposer).toHaveBeenCalledOnce();

    rerender(<SoldierQuickActions {...props} pendingCount={2} urgentCount={0} />);
    expect(screen.getByRole("button", { name: /2 pendiente\(s\)/i }).className).toContain(
      "bg-military-action"
    );

    rerender(<SoldierQuickActions {...props} isMobile pendingCount={0} urgentCount={0} />);
    expect(screen.getByRole("button", { name: /Sin pendientes/i }).className).toContain(
      "bg-military-surface"
    );
  });

  it("conserva el mensaje y la orientación de la burbuja", () => {
    const { rerender } = render(
      <SoldierDialogueBubble message="Buenos días" isMobile isTopCorner isRightCorner />
    );
    const message = screen.getByText("Buenos días");
    const bubble = message.parentElement;
    expect(bubble?.getAttribute("aria-live")).toBe("polite");
    expect(bubble?.className).toContain("bg-military-surface");
    expect(bubble?.style.top).toBe("calc(100% + 8px)");
    expect(bubble?.style.right).toBe("0px");
    rerender(
      <SoldierDialogueBubble
        message="Buenos días"
        isMobile={false}
        isTopCorner={false}
        isRightCorner={false}
      />
    );
    expect(bubble?.style.bottom).toBe("calc(100% + 10px)");
    expect(bubble?.style.left).toBe("0px");
  });
});
