// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { signOut } from "next-auth/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import type { CurrentUser, Personal } from "@/types/entities";
import { api } from "@/lib/api";

vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }), signOut: vi.fn() }));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  window.history.replaceState(null, "", "/");
});

async function renderSystemHome(personal: Personal[] = []) {
  const user: CurrentUser = {
    accountType: "SISTEMA",
    usuarioId: "cuenta-de-prueba",
    rangoId: null,
    grado: "Grado de prueba",
    nombre: "Prueba",
    apellido: "Sintética",
    username: "cuenta-de-prueba",
    mailReferencia: null,
    personalCi: null,
    rol: "READ_ONLY",
  };
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Red de prueba aislada.")));
  vi.stubGlobal(
    "matchMedia",
    vi
      .fn()
      .mockReturnValue({
        matches: false,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })
  );
  vi.mocked(api).mockImplementation(async (path) => {
    if (path === "/api/db-init") return { needsInit: false, userCount: 1 };
    if (path === "/api/auth/me") return { user };
    if (path === "/api/db-status") return { ok: true };
    if (path === "/api/personal") return personal;
    if (path === "/api/registros?summary=1") return { total: 0 };
    if (
      [
        "/api/rangos",
        "/api/rangos?tipo=OFICIAL",
        "/api/rangos?tipo=SUBOFICIAL",
        "/api/baterias",
        "/api/articulos",
        "/api/equipos/tipos",
        "/api/equipos",
        "/api/oficiales-suboficiales",
      ].includes(path)
    )
      return [];
    throw new Error("Ruta no configurada en la prueba.");
  });
  window.history.replaceState(null, "", "/#dashboard");

  render(<Home />);
  return screen.findByRole("navigation", { name: "Menú principal" });
}

it("conserva la navegación móvil dentro del contenido y el lateral fuera", async () => {
  const sidebar = await renderSystemHome();
  const main = screen.getByRole("main");
  expect(sidebar.parentElement).toBe(main.parentElement);
  expect(sidebar.nextElementSibling).toBe(main);

  const openMenu = within(main).getByRole("button", { name: "Abrir menú" });
  expect(openMenu.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(openMenu);
  const drawer = await screen.findByRole("dialog", { name: "Menú principal móvil" });
  expect(main.contains(drawer)).toBe(false);
  fireEvent.click(within(drawer).getByRole("button", { name: "Cerrar menú" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: "Menú principal móvil" })).toBeNull()
  );
  expect(openMenu.getAttribute("aria-expanded")).toBe("false");

  fireEvent.click(within(main).getByRole("button", { name: "Buscar personal" }));
  const search = await screen.findByRole("dialog", { name: "Buscador de personal" });
  expect(main.contains(search)).toBe(false);
  expect(document.activeElement).toBe(
    within(search).getByRole("textbox", { name: "Buscar por cédula o nombre" })
  );
  fireEvent.click(within(search).getByRole("button", { name: "Cerrar buscador" }));
  await waitFor(() =>
    expect(screen.queryByRole("dialog", { name: "Buscador de personal" })).toBeNull()
  );
  expect(window.location.hash).toBe("#dashboard");
});

it("colapsa y expande el lateral y vuelve a pedir el resumen operativo", async () => {
  const sidebar = await renderSystemHome();
  const collapse = within(sidebar).getByRole("button", { name: "Colapsar menú" });
  expect(collapse.getAttribute("aria-expanded")).toBe("true");
  fireEvent.click(collapse);
  const expand = within(sidebar).getByRole("button", { name: "Expandir menú" });
  expect(expand.getAttribute("aria-expanded")).toBe("false");
  fireEvent.click(expand);
  expect(
    within(sidebar).getByRole("button", { name: "Colapsar menú" }).getAttribute("aria-expanded")
  ).toBe("true");

  const stockRequests = () =>
    vi.mocked(api).mock.calls.filter(([path]) => path === "/api/stock").length;
  await waitFor(() => expect(stockRequests()).toBe(1));
  fireEvent.click(within(sidebar).getByRole("button", { name: "Recargar" }));
  await waitFor(() => expect(stockRequests()).toBe(2));
  expect(window.location.hash).toBe("#dashboard");
});

it("abre la ficha de la persona seleccionada y cierra el buscador", async () => {
  await renderSystemHome([
    {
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
    },
  ]);
  fireEvent.click(
    within(screen.getByRole("main")).getByRole("button", { name: "Buscar personal" })
  );
  const search = await screen.findByRole("dialog", { name: "Buscador de personal" });
  fireEvent.change(within(search).getByRole("textbox", { name: "Buscar por cédula o nombre" }), {
    target: { value: "Persona Sintética" },
  });
  fireEvent.click(await within(search).findByRole("button", { name: /Persona Sintética/ }));
  expect(await screen.findByRole("heading", { name: "Sintética, Persona" })).toBeTruthy();
  expect(screen.queryByRole("dialog", { name: "Buscador de personal" })).toBeNull();
  expect(vi.mocked(api)).toHaveBeenCalledWith(
    "/api/registros?ci=12345672&limit=300",
    expect.any(Object)
  );
});

it("cierra la sesión del sistema desde el lateral y vuelve al ingreso", async () => {
  const sidebar = await renderSystemHome();
  fireEvent.click(within(sidebar).getByRole("button", { name: "Cerrar sesión" }));
  expect(await screen.findByRole("heading", { name: "Iniciar sesión" })).toBeTruthy();
  expect(screen.queryByRole("navigation", { name: "Menú principal" })).toBeNull();
  expect(signOut).toHaveBeenCalledWith({ redirect: false });
});
