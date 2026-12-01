// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersonalBajasView } from "@/app/components/views/PersonalBajasView";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const emoji = /[\u2600-\u27bf\u{1F300}-\u{1FAFF}]/u;

describe("PersonalBajasView", () => {
  it("usa foco de token, iconos ocultos y sin animación ni blur persistentes", async () => {
    globalThis.fetch = vi.fn(async () => ({
      ok: true,
      json: async () => ({ pendientes: [], historial: [] }),
    })) as unknown as typeof fetch;
    const { container } = render(<PersonalBajasView />);
    await screen.findByText(/Pendiente de Devolución por Baja/);

    for (const input of container.querySelectorAll("input")) {
      expect(input.className).toContain("focus-visible:outline-military-focus");
      expect(input.className).not.toContain("focus:outline-none");
    }
    expect(container.textContent).not.toMatch(emoji);
    expect(container.querySelectorAll('svg[aria-hidden="true"]').length).toBeGreaterThan(0);
    expect(container.innerHTML).not.toMatch(/animate-pulse|backdrop-blur|font-extrabold/);
  });

  it("muestra el error con icono decorativo y sin emoji", async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new Error("Sin conexión");
    }) as unknown as typeof fetch;
    const { container } = render(<PersonalBajasView />);
    const message = await screen.findByText("Sin conexión");
    expect(message.querySelector('svg[aria-hidden="true"]')).toBeTruthy();
    expect(container.textContent).not.toMatch(emoji);
  });
});
