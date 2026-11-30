// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SoldierAvatarIndicators } from "@/app/components/home/soldado-widget/SoldierAvatarIndicators";
import { SoldierAvatarAnimationStyles } from "@/app/components/home/soldado-widget/SoldierAvatarAnimationStyles";

afterEach(cleanup);

describe("Presentación del avatar", () => {
  it("conserva tamaño, contadores, límite de urgentes y señal de arrastre", () => {
    const { container, rerender } = render(
      <SoldierAvatarIndicators
        avatarSize={96}
        variant="CLASICO"
        pendingCount={0}
        urgentCount={0}
        showDragHandle={false}
      />
    );
    expect(container.querySelector<HTMLElement>(".soldier-avatar")?.style.width).toBe("96px");
    expect(screen.queryByText("0")).toBeNull();
    expect(container.querySelector(".lucide-move")).toBeNull();

    rerender(
      <SoldierAvatarIndicators
        avatarSize={132}
        variant="CLASICO"
        pendingCount={120}
        urgentCount={105}
        showDragHandle
      />
    );
    expect(container.querySelector<HTMLElement>(".soldier-avatar")?.style.width).toBe("132px");
    expect(screen.getByText("120")).toBeTruthy();
    expect(screen.getByText("Urg 99+")).toBeTruthy();
    expect(container.querySelector(".lucide-move")?.getAttribute("aria-hidden")).toBe("true");

    rerender(
      <SoldierAvatarIndicators
        avatarSize={82}
        variant="CLASICO"
        pendingCount={1}
        urgentCount={1}
        showDragHandle={false}
      />
    );
    expect(screen.getByText("Urg 1")).toBeTruthy();
    expect(container.querySelector(".lucide-move")).toBeNull();
  });

  it("preserva los keyframes y la regla de movimiento reducido", () => {
    const { container } = render(<SoldierAvatarAnimationStyles />);
    const css = container.querySelector("style")?.textContent;
    expect(css).toContain("@keyframes soldier-float");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
    expect(css).toContain("animation: none !important");
  });
});
