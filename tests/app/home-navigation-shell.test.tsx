// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import type { CurrentUser } from "@/types/entities";
import { api } from "@/lib/api";

vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }) }));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  window.history.replaceState(null, "", "/");
});

it("conserva la navegación móvil dentro del contenido y el lateral fuera", async () => {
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
  vi.mocked(api).mockImplementation(async (path) => {
    if (path === "/api/db-init") return { needsInit: false, userCount: 1 };
    if (path === "/api/auth/me") return { user };
    throw new Error("Ruta no configurada en la prueba.");
  });
  window.history.replaceState(null, "", "/#dashboard");

  render(<Home />);
  await screen.findByRole("navigation", { name: "Menú principal" });
  const main = screen.getByRole("main");
  const sidebar = screen.getByRole("navigation", { name: "Menú principal" });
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
