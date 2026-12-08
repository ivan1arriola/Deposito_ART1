// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { signOut } from "next-auth/react";
import Home from "@/app/page";
import { api } from "@/lib/api";
import type { CurrentUser } from "@/types/entities";

const { portalStatus } = vi.hoisted(() => ({
  portalStatus: { callback: null as ((message: string) => void) | null },
}));

vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null }),
  signOut: vi.fn(),
}));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/app/components/auth/LoginScreen", () => ({
  LoginScreen: ({ status }: { status: string }) => <div role="status">{status}</div>,
}));
vi.mock("@/app/components/home/PersonalPortalView", () => ({
  PersonalPortalView: ({
    currentUser,
    onStatusChange,
    onLogout,
  }: {
    currentUser: Pick<CurrentUser, "nombre">;
    onStatusChange: (message: string) => void;
    onLogout: () => Promise<void>;
  }) => {
    portalStatus.callback = onStatusChange;
    return (
      <>
        <h1>Portal de {currentUser.nombre}</h1>
        <button type="button" onClick={() => void onLogout()}>
          Cerrar sesión
        </button>
      </>
    );
  },
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
  portalStatus.callback = null;
  window.history.replaceState(null, "", "/");
});

it.each(["correcto", "con error"])(
  "sale del portal y descarta avisos de la sesión anterior con cierre %s",
  async (result) => {
    const user: CurrentUser = {
      accountType: "PERSONAL",
      usuarioId: "persona-sintetica",
      rangoId: null,
      grado: "Grado de prueba",
      nombre: "Prueba",
      apellido: "Sintética",
      username: "persona-sintetica",
      mailReferencia: null,
      personalCi: "12345678",
      rol: "READ_ONLY",
    };

    const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(new Error("Red de prueba aislada."));
    vi.stubGlobal("fetch", fetchMock);
    const apiMock = vi.mocked(api);
    apiMock.mockImplementation(async (path) => {
      if (path === "/api/db-init") return { needsInit: false, userCount: 1 };
      if (path === "/api/auth/me") return { user };
      throw new Error("Ruta no configurada en la prueba.");
    });

    const signOutMock = vi.mocked(signOut);
    if (result === "con error") signOutMock.mockRejectedValue(new Error("Cierre remoto fallido."));
    else signOutMock.mockResolvedValue({ url: "/" });
    window.history.replaceState(null, "", "/#dashboard");

    render(<Home />);
    await screen.findByRole("heading", { name: "Portal de Prueba" });
    await waitFor(() => expect(apiMock).toHaveBeenCalledWith("/api/personal/self/profile"));

    const previousStatus = portalStatus.callback;
    expect(previousStatus).toBeTypeOf("function");
    fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));

    await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Sesión cerrada"));
    expect(screen.queryByRole("heading", { name: "Portal de Prueba" })).toBeNull();
    expect(signOutMock).toHaveBeenCalledWith({ redirect: false });
    expect(window.location.hash).toBe("#personal");

    act(() => previousStatus?.("Aviso de la sesión anterior."));
    expect(screen.getByRole("status").textContent).toContain("Sesión cerrada");

    for (const [, init] of apiMock.mock.calls) {
      expect(init?.method ?? "GET").toBe("GET");
    }
    for (const [input, init] of fetchMock.mock.calls) {
      expect(init?.method ?? (input instanceof Request ? input.method : "GET")).toBe("GET");
    }
  }
);
