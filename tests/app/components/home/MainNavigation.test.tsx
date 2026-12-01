// @vitest-environment jsdom
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MainNavigation } from "@/app/components/home/MainNavigation";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function setViewportMatch(isMobile: boolean) {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query.includes("899.95px") ? isMobile : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("MainNavigation (#13, #21, #22)", () => {
  it("en escritorio colapsado abre popover fuera de overflow, expone ARIA, cierra con Escape y devuelve el foco", async () => {
    setViewportMatch(false);
    const onSelectView = vi.fn();

    render(
      <MainNavigation
        activeView="stock_total"
        canWrite={true}
        isAdmin={true}
        showConfigViews={false}
        isConfigView={false}
        configMenuRef={createRef<HTMLDivElement>()}
        onSelectView={onSelectView}
        onSetConfigViews={vi.fn()}
        onOpenSearch={vi.fn()}
        collapsed={true}
        onToggleCollapsed={vi.fn()}
      />
    );

    expect(screen.queryByRole("button", { name: "Manuales" })).toBeNull();
    const stockTrigger = screen.getByRole("button", { name: "Stock" });
    expect(stockTrigger.getAttribute("aria-expanded")).toBe("false");
    expect(stockTrigger.getAttribute("aria-controls")).toBeNull();

    fireEvent.click(stockTrigger);
    expect(stockTrigger.getAttribute("aria-expanded")).toBe("true");
    const panelId = stockTrigger.getAttribute("aria-controls");
    expect(panelId).toBeTruthy();
    expect(document.getElementById(panelId ?? "")).toBeTruthy();

    const stockTotalBtn = await screen.findByRole("button", { name: "Stock de Equipos" });
    expect(stockTotalBtn.getAttribute("aria-current")).toBe("page");

    const region = screen.getByRole("region", { name: "Stock" });
    fireEvent.keyDown(region, { key: "Escape" });

    await waitFor(() => {
      expect(stockTrigger.getAttribute("aria-expanded")).toBe("false");
      expect(document.activeElement).toBe(stockTrigger);
    });

    fireEvent.click(stockTrigger);
    fireEvent.click(await screen.findByRole("button", { name: "Catálogo de Equipos" }));
    expect(onSelectView).toHaveBeenCalledWith("equipos");
  });

  it("en móvil ignora collapsed sin disparar onToggleCollapsed y mantiene grupos e ítems accesibles", () => {
    setViewportMatch(true);
    const onToggleCollapsed = vi.fn();

    render(
      <MainNavigation
        activeView="dashboard"
        canWrite={true}
        isAdmin={false}
        showConfigViews={false}
        isConfigView={false}
        configMenuRef={createRef<HTMLDivElement>()}
        onSelectView={vi.fn()}
        onSetConfigViews={vi.fn()}
        collapsed={true}
        onToggleCollapsed={onToggleCollapsed}
      />
    );

    expect(onToggleCollapsed).not.toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Manuales" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Manual de Usuario Final" })).toBeNull();
    expect(screen.queryByRole("link", { name: "Presentación del Producto" })).toBeNull();
    const homeButton = screen.getByRole("button", { name: "Página Principal" });
    expect(homeButton.getAttribute("aria-current")).toBe("page");
    fireEvent.click(screen.getByRole("button", { name: /^Personal$/ }));
    expect(screen.getByRole("button", { name: "Personal subalterno" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: /^Préstamos$/ }));
    expect(screen.getByRole("button", { name: "Asignaciones a Recintos" })).toBeTruthy();
  });
});

describe("Alta de personal destacada", () => {
  it.each([true, false])("conserva permisos de escritura (%s)", (canWrite) => {
    setViewportMatch(false);
    const onSelectView = vi.fn();
    render(
      <MainNavigation
        activeView="personal"
        canWrite={canWrite}
        isAdmin={false}
        showConfigViews={false}
        isConfigView={false}
        configMenuRef={createRef<HTMLDivElement>()}
        onSelectView={onSelectView}
        onSetConfigViews={vi.fn()}
      />
    );
    expect(
      screen.getByRole("button", { name: "Personal subalterno" }).getAttribute("aria-current")
    ).toBe("page");
    const alta = screen.queryByRole("button", { name: /^Alta de personal$/ });
    if (canWrite) {
      expect(alta).toBeTruthy();
      expect(alta?.className).toContain("bg-military-action");
      expect(alta?.className).not.toContain("border-military-accent");
      const configuracion = screen.getByRole("button", { name: "Configuración" });
      if (!alta) throw new Error("Falta Alta de personal");
      expect(
        configuracion.compareDocumentPosition(alta) & Node.DOCUMENT_POSITION_FOLLOWING
      ).toBeTruthy();
      fireEvent.click(alta);
      fireEvent.click(screen.getByRole("button", { name: "Alta de subalterno" }));
      expect(onSelectView).toHaveBeenCalledWith("personal_nuevo");
      expect(screen.getByRole("button", { name: "Alta de oficial" })).toBeTruthy();
      expect(screen.getByRole("button", { name: "Alta de suboficial" })).toBeTruthy();
    } else {
      expect(alta).toBeNull();
    }
  });
});
