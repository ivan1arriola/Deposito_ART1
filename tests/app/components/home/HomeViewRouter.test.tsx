// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, renderHook, screen } from "@testing-library/react";
import { HomeViewRouter } from "@/app/components/home/HomeViewRouter";
import type { HomeViewRouterProps } from "@/app/components/home/router/types";
import { useHomePermissions } from "@/app/hooks/home/useHomePermissions";
import type { CurrentUser } from "@/types/entities";

vi.mock("@/app/components/views/CatalogoSieView", () => ({
  CatalogoSieView: ({ isAdmin }: { isAdmin: boolean }) => (
    <div data-testid="catalogo-sie">{isAdmin ? "puede publicar" : "solo lectura"}</div>
  ),
}));

afterEach(cleanup);

function renderRouter(canPublishCatalogoSie: boolean) {
  const props = { activeView: "catalogo_sie", canPublishCatalogoSie } as HomeViewRouterProps;
  render(<HomeViewRouter {...props} />);
}

describe("HomeViewRouter catalogo_sie", () => {
  it("monta CatalogoSieView y ofrece la carga solo con permiso", () => {
    renderRouter(true);
    expect(screen.getByTestId("catalogo-sie").textContent).toBe("puede publicar");
    cleanup();
    renderRouter(false);
    expect(screen.getByTestId("catalogo-sie").textContent).toBe("solo lectura");
  });

  it("canPublishCatalogoSie es verdadero solo para ADMIN y DESARROLLADOR", () => {
    const can = (rol: string) =>
      renderHook(() =>
        useHomePermissions({ accountType: "SISTEMA", rol } as unknown as CurrentUser)
      ).result.current.canPublishCatalogoSie;
    expect(can("ADMIN")).toBe(true);
    expect(can("DESARROLLADOR")).toBe(true);
    expect(can("EDITOR")).toBe(false);
    expect(can("READ_ONLY")).toBe(false);
  });
});
