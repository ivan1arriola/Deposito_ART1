// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { api } from "@/lib/api";
import type { CurrentUser, Equipo } from "@/types/entities";

vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }) }));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));

const administrador: CurrentUser = {
  accountType: "SISTEMA",
  usuarioId: "administrador-sintetico",
  rangoId: null,
  grado: "Grado de prueba",
  nombre: "Prueba",
  apellido: "Sintética",
  username: "administrador-sintetico",
  mailReferencia: null,
  personalCi: null,
  rol: "ADMIN",
};

const equipos: Equipo[] = [
  {
    equipoId: "a1",
    nombre: "Visible A",
    tipo: "GENERAL",
    activo: true,
    ordenPdf: 1,
    existenciaSie: 0,
  },
  {
    equipoId: "a2",
    nombre: "Visible B",
    tipo: "GENERAL",
    activo: true,
    ordenPdf: 2,
    existenciaSie: 0,
  },
  {
    equipoId: "i1",
    nombre: "Oculto A",
    tipo: "GENERAL",
    activo: false,
    ordenPdf: 10001,
    existenciaSie: 0,
  },
  {
    equipoId: "i2",
    nombre: "Oculto B",
    tipo: "GENERAL",
    activo: false,
    ordenPdf: 10002,
    existenciaSie: 0,
  },
];

function controles(nombre: string) {
  const tarjeta = screen.getByRole("heading", { name: nombre }).closest<HTMLElement>(".group");
  if (!tarjeta) throw new Error(`No se encontró la tarjeta de ${nombre}.`);
  return within(tarjeta);
}

function posicion(nombre: string) {
  return controles(nombre).getByRole<HTMLSelectElement>("combobox").value;
}

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  window.history.replaceState(null, "", "/");
});

it("ordena con flechas y selector sin mezclar borradores visibles y ocultos", async () => {
  const directFetch = vi.fn<typeof fetch>().mockRejectedValue(new Error("Red de prueba aislada."));
  vi.stubGlobal("fetch", directFetch);
  vi.stubGlobal(
    "matchMedia",
    vi
      .fn()
      .mockReturnValue({ matches: true, addEventListener: vi.fn(), removeEventListener: vi.fn() })
  );
  vi.mocked(api).mockImplementation(async (path, init) => {
    if ((init?.method ?? "GET") !== "GET") throw new Error("La prueba no admite escrituras.");
    if (path === "/api/db-init") return { needsInit: false, userCount: 1 };
    if (path === "/api/auth/me") return { user: administrador };
    if (path === "/api/db-status") return { connected: true };
    if (path === "/api/equipos") return equipos;
    if (path === "/api/registros?summary=1") return { total: 0 };
    if (path === "/api/tareas/config") return { mostrarMuneco: false };
    if (path === "/api/movimientos/recintos") return { rows: [] };
    if (path === "/api/stock") throw new Error("Resumen fuera de esta prueba.");
    return [];
  });
  window.history.replaceState(null, "", "/#equipos");
  render(<Home />);
  await screen.findByRole("heading", { name: "Oculto B" });

  expect([posicion("Visible A"), posicion("Oculto A")]).toEqual(["1", "1"]);
  fireEvent.click(controles("Visible A").getByTitle("Bajar una posición"));
  expect([posicion("Visible A"), posicion("Oculto A")]).toEqual(["2", "1"]);
  fireEvent.click(controles("Oculto B").getByTitle("Subir una posición"));
  expect([posicion("Visible A"), posicion("Oculto A")]).toEqual(["2", "2"]);
  expect(screen.getByRole("button", { name: /^Guardar Orden$/ })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Guardar Orden Inactivos" })).toBeTruthy();

  fireEvent.change(controles("Visible A").getByRole("combobox"), { target: { value: "1" } });
  expect([posicion("Visible A"), posicion("Oculto A")]).toEqual(["1", "2"]);
  fireEvent.change(controles("Oculto A").getByRole("combobox"), { target: { value: "1" } });
  expect([posicion("Visible A"), posicion("Oculto A")]).toEqual(["1", "1"]);
  expect(screen.queryByRole("button", { name: /^Guardar Orden$/ })).toBeNull();
  expect(screen.queryByRole("button", { name: "Guardar Orden Inactivos" })).toBeNull();
  const apiMethods = vi.mocked(api).mock.calls.map(([, init]) => init?.method ?? "GET");
  const fetchMethods = directFetch.mock.calls.map(
    ([input, init]) => init?.method ?? (input instanceof Request ? input.method : "GET")
  );
  expect([...apiMethods, ...fetchMethods].filter((method) => method !== "GET")).toEqual([]);
});
