// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { useStatusToast } from "@/app/hooks/home/useStatusToast";
import { api } from "@/lib/api";
import type { CurrentUser, Personal } from "@/types/entities";

vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }) }));
vi.mock("@/app/hooks/home/useStatusToast", () => ({ useStatusToast: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  window.history.replaceState(null, "", "/");
});

it("informa el texto faltante al guardar desde Home y no envía una escritura", async () => {
  const usuario: CurrentUser = {
    accountType: "SISTEMA",
    usuarioId: "admin-sintetico",
    rangoId: null,
    grado: "Grado de prueba",
    nombre: "Cuenta",
    apellido: "Sintética",
    username: "admin-sintetico",
    mailReferencia: null,
    personalCi: null,
    rol: "ADMIN",
  };
  const persona: Personal = {
    ci: "12345672",
    nombre1: "Persona",
    nombre2: null,
    apellido1: "Sintética",
    apellido2: null,
    telefonoContacto: null,
    esReingreso: false,
    fechaIngreso: null,
    fechaIngresoOriginal: null,
    rangoId: 1,
    bateriaId: null,
    rango: { rangoId: 1, abreviacion: "Sdo.", nombreCompleto: "Soldado", orden: 1 },
    bateria: null,
    tallas: [],
  };
  const directFetch = vi.fn<typeof fetch>().mockRejectedValue(new Error("Red de prueba aislada."));
  vi.stubGlobal("fetch", directFetch);
  vi.stubGlobal(
    "matchMedia",
    vi
      .fn()
      .mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })
  );
  const apiMock = vi.mocked(api);
  apiMock.mockImplementation(async (path, init) => {
    if ((init?.method ?? "GET") !== "GET") throw new Error("La prueba no admite escrituras.");
    if (path === "/api/db-init") return { needsInit: false, userCount: 1 };
    if (path === "/api/auth/me") return { user: usuario };
    if (path === "/api/db-status") return { connected: true };
    if (path === "/api/personal") return [persona];
    if (path === "/api/registros?summary=1") return { total: 0 };
    if (path === "/api/tareas/config") return { mostrarMuneco: false };
    if (path === "/api/movimientos/recintos") return { rows: [] };
    return [];
  });
  window.history.replaceState(null, "", "/#personal");
  render(<Home />);

  const table = await screen.findByRole("table");
  const trigger = within(table).getByRole("button", {
    name: "Más acciones para Sintética, Persona",
  });
  fireEvent.keyDown(trigger, { key: "Enter" });
  const menu = await screen.findByRole("menu");
  fireEvent.click(within(menu).getByRole("menuitem", { name: "Observación" }));

  const dialog = await screen.findByRole("dialog", { name: "Registrar Observación" });
  await within(dialog).findByText("Sin observaciones registradas.");
  const texto = within(dialog).getByPlaceholderText("Detalle asociado a la persona");
  fireEvent.change(texto, { target: { value: "   " } });
  fireEvent.click(within(dialog).getByRole("button", { name: "Guardar observación" }));

  expect(useStatusToast).toHaveBeenCalledWith(
    expect.objectContaining({ status: "Ingresa el texto de la observación." })
  );
  expect(screen.getByRole("dialog", { name: "Registrar Observación" })).toBe(dialog);
  expect(
    apiMock.mock.calls.map(([, init]) => init?.method ?? "GET").every((m) => m === "GET")
  ).toBe(true);
  expect(
    directFetch.mock.calls.every(
      ([input, init]) =>
        (init?.method ?? (input instanceof Request ? input.method : "GET")) === "GET"
    )
  ).toBe(true);
});
