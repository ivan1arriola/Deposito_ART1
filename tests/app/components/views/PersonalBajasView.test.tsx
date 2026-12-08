// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PersonalBajasView } from "@/app/components/views/PersonalBajasView";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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

describe("carga y recarga de bajas", () => {
  const persona = {
    ci: "sintetica-1",
    apellido1: "Prueba",
    apellido2: null,
    nombre1: "Persona",
    nombre2: null,
    telefonoContacto: null,
    grado: "Grado de prueba",
    gradoAbreviacion: "Prueba",
    tipo: "SUBALTERNO",
  };
  const pending = { ...persona, bateria: null, outstandingLoans: [], outstandingVestuario: [] };
  const history = { ...persona, bajaAt: "2026-11-27T12:00:00Z", tallas: [], observaciones: [] };

  it.each([
    {
      action: "Confirmar Devolución",
      confirmation: "Confirmar y Archivar",
      endpoint: "confirmar-devolucion",
      initial: { pendientes: [pending], historial: [] },
      success: /Devolución confirmada con éxito/,
    },
    {
      action: "Reincorporar",
      confirmation: "Confirmar Reincorporación",
      endpoint: "reactivar",
      initial: { pendientes: [], historial: [history] },
      success: /Personal reactivado con éxito/,
    },
  ])("espera la lectura posterior al confirmar $action", async (scenario) => {
    const initialRead = Promise.withResolvers<Response>();
    const reload = Promise.withResolvers<Response>();
    const fetchMock = vi
      .fn<typeof fetch>()
      .mockReturnValueOnce(initialRead.promise)
      .mockResolvedValueOnce(Response.json({}))
      .mockReturnValueOnce(reload.promise);
    vi.stubGlobal("fetch", fetchMock);

    render(<PersonalBajasView />);
    expect(screen.getByText("Reconstruyendo estado de bajas...")).toBeTruthy();
    expect(fetchMock.mock.calls).toEqual([["/api/personal/bajas"]]);
    initialRead.resolve(Response.json(scenario.initial));
    fireEvent.click(await screen.findByRole("button", { name: scenario.action }));
    fireEvent.click(screen.getByRole("button", { name: scenario.confirmation }));
    expect(await screen.findByText("Reconstruyendo estado de bajas...")).toBeTruthy();
    expect(fetchMock.mock.calls).toEqual([
      ["/api/personal/bajas"],
      [`/api/personal/sintetica-1/${scenario.endpoint}`, { method: "POST" }],
      ["/api/personal/bajas"],
    ]);
    expect(screen.queryByText(scenario.success)).toBeNull();
    reload.resolve(Response.json({ pendientes: null, historial: null }));
    expect(await screen.findByText(scenario.success)).toBeTruthy();
    expect(screen.queryByText("Prueba Persona")).toBeNull();
    expect(screen.queryByText("Reconstruyendo estado de bajas...")).toBeNull();
  });

  it("mantiene el mensaje de lectura HTTP sin mostrar el cuerpo de error", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn<typeof fetch>()
        .mockResolvedValue(Response.json({ error: "Texto interno" }, { status: 403 }))
    );
    render(<PersonalBajasView />);
    expect(await screen.findByText("No se pudo obtener la información de bajas.")).toBeTruthy();
    expect(screen.queryByText("Texto interno")).toBeNull();
  });

  it("mantiene el mensaje genérico si la lectura rechaza un valor que no es Error", async () => {
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue("Sin conexión"));
    render(<PersonalBajasView />);
    expect(await screen.findByText("Error al conectar con el servidor.")).toBeTruthy();
  });
});
