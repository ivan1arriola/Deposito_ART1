// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { signIn, signOut } from "next-auth/react";
import Home from "@/app/page";
import { api } from "@/lib/api";
import type { CurrentUser } from "@/types/entities";
import type { ComponentProps } from "react";
import type { PersonalPortalView } from "@/app/components/home/PersonalPortalView";
import type { LoginScreenProps } from "@/app/components/auth/LoginScreenProps";
import type { PersonaProfileState } from "@/app/components/views/PersonaProfileView";

type SaveContact = ComponentProps<typeof PersonalPortalView>["onSaveContact"];

const { portalStatus } = vi.hoisted(() => ({
  portalStatus: {
    callback: null as ((message: string) => void) | null,
    saveContact: null as SaveContact | null,
  },
}));

vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null }),
  signIn: vi.fn(),
  signOut: vi.fn(),
}));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/app/components/auth/LoginScreen", () => ({
  LoginScreen: ({
    status,
    loginUsername,
    loginPassword,
    onLoginUsernameChange,
    onLoginPasswordChange,
    onLoginSubmit,
  }: LoginScreenProps) => (
    <form onSubmit={onLoginSubmit}>
      <div role="status">{status}</div>
      <input
        aria-label="Identificación sintética"
        value={loginUsername}
        onChange={(event) => onLoginUsernameChange(event.target.value)}
      />
      <input
        aria-label="Contraseña sintética"
        type="password"
        value={loginPassword}
        onChange={(event) => onLoginPasswordChange(event.target.value)}
      />
      <button type="submit">Ingresar</button>
    </form>
  ),
}));
vi.mock("@/app/components/home/PersonalPortalView", () => ({
  PersonalPortalView: ({
    currentUser,
    personalSelfProfile,
    onStatusChange,
    onSaveContact,
    onLogout,
  }: {
    currentUser: Pick<CurrentUser, "nombre">;
    personalSelfProfile: PersonaProfileState | null;
    onStatusChange: (message: string) => void;
    onSaveContact: SaveContact;
    onLogout: () => Promise<void>;
  }) => {
    portalStatus.callback = onStatusChange;
    portalStatus.saveContact = onSaveContact;
    return (
      <>
        <h1>Portal de {currentUser.nombre}</h1>
        <p>{personalSelfProfile?.identity.nombre}</p>
        <p>{personalSelfProfile?.identity.mailReferencia}</p>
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
  portalStatus.saveContact = null;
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

function fixtureProfile(
  user: CurrentUser,
  name: string
): Omit<PersonaProfileState, "loading" | "error"> {
  return {
    identity: {
      ci: user.personalCi ?? user.username,
      tipo: "SUBALTERNO",
      nombre: name,
      apellido: user.apellido,
      gradoAbreviacion: user.grado,
      gradoNombre: user.grado,
      bateriaNombre: null,
      telefonoContacto: null,
      mailReferencia: null,
      esReingreso: null,
      fechaIngreso: null,
      fechaIngresoOriginal: null,
      tallas: [],
    },
    registros: [],
    prestamos: [],
    observaciones: [],
    equipmentSummary: [],
    timeline: [],
  };
}

it("no muestra la ficha tardía de una cuenta anterior al entrar con otra cuenta", async () => {
  const first: CurrentUser = {
    accountType: "PERSONAL",
    usuarioId: "primera-persona-sintetica",
    rangoId: null,
    grado: "Grado de prueba",
    nombre: "Primera cuenta",
    apellido: "Sintética",
    username: "primera-persona-sintetica",
    mailReferencia: null,
    personalCi: null,
    rol: "READ_ONLY",
  };
  const second: CurrentUser = {
    ...first,
    usuarioId: "segunda-persona-sintetica",
    nombre: "Segunda cuenta",
    username: "12345672",
    personalCi: "12345672",
  };
  let active = first;
  let resolveOldProfile!: (profile: ReturnType<typeof fixtureProfile>) => void;
  const pendingProfile = new Promise<ReturnType<typeof fixtureProfile>>((resolve) => {
    resolveOldProfile = resolve;
  });

  const fetchMock = vi.fn<typeof fetch>().mockRejectedValue(new Error("Red de prueba aislada."));
  vi.stubGlobal("fetch", fetchMock);
  const apiMock = vi.mocked(api);
  apiMock.mockImplementation(async (path) => {
    if (path === "/api/db-init") return { needsInit: false, userCount: 2 };
    if (path === "/api/auth/me") return { user: active };
    if (path === "/api/personal/self/profile") {
      return active === first ? pendingProfile : fixtureProfile(second, "Ficha nueva");
    }
    throw new Error("Ruta no configurada en la prueba.");
  });

  vi.mocked(signOut).mockResolvedValue({ url: "/" });
  vi.mocked(signIn).mockImplementation(async () => {
    active = second;
    return { ok: true, status: 200, error: null, url: "/" };
  });
  window.history.replaceState(null, "", "/#dashboard");

  render(<Home />);
  await screen.findByRole("heading", { name: "Portal de Primera cuenta" });
  await waitFor(() => expect(apiMock).toHaveBeenCalledWith("/api/personal/self/profile"));
  fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("Sesión cerrada"));

  fireEvent.change(screen.getByLabelText("Identificación sintética"), {
    target: { value: second.username },
  });
  fireEvent.change(screen.getByLabelText("Contraseña sintética"), { target: { value: "fixture" } });
  fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));

  await screen.findByRole("heading", { name: "Portal de Segunda cuenta" });
  await screen.findByText("Ficha nueva");
  expect(signIn).toHaveBeenCalledWith("credentials", {
    username: second.username,
    password: "fixture",
    redirect: false,
  });

  await act(async () => {
    resolveOldProfile(fixtureProfile(first, "Ficha anterior"));
    await pendingProfile;
  });
  expect(screen.getByText("Ficha nueva")).toBeTruthy();
  expect(screen.queryByText("Ficha anterior")).toBeNull();
  expect(window.location.hash).toBe("#dashboard");
  for (const [, init] of apiMock.mock.calls) {
    expect(init?.method ?? "GET").toBe("GET");
  }
  for (const [input, init] of fetchMock.mock.calls) {
    expect(init?.method ?? (input instanceof Request ? input.method : "GET")).toBe("GET");
  }
});

it.each([false, true])(
  "limita la respuesta de contacto a la sesión que guardó (cambio de cuenta: %s)",
  async (changesAccount) => {
    const first: CurrentUser = {
      accountType: "PERSONAL",
      usuarioId: "contacto-primero-sintetico",
      rangoId: null,
      grado: "Grado de prueba",
      nombre: "Primera cuenta de contacto",
      apellido: "Sintética",
      username: "12345678",
      personalCi: "12345678",
      mailReferencia: null,
      rol: "READ_ONLY",
    };
    const second: CurrentUser = {
      ...first,
      usuarioId: "contacto-segundo-sintetico",
      nombre: "Segunda cuenta de contacto",
      username: "12345672",
      personalCi: "12345672",
    };
    const input = { telefonoContacto: null, mailReferencia: "entrada@example.invalid" };
    const response = { telefonoContacto: null, mailReferencia: "guardado@example.invalid" };
    let activeUser = first;
    let finishSave!: (result: typeof response) => void;
    const pendingSave = new Promise<typeof response>((resolve) => {
      finishSave = resolve;
    });
    let finishReload!: (result: ReturnType<typeof fixtureProfile>) => void;
    const pendingReload = new Promise<ReturnType<typeof fixtureProfile>>((resolve) => {
      finishReload = resolve;
    });
    let reads = 0;
    const apiMock = vi.mocked(api);
    apiMock.mockImplementation(async (path) => {
      if (path === "/api/db-init") return { needsInit: false, userCount: 2 };
      if (path === "/api/auth/me") return { user: activeUser };
      if (path === "/api/personal/self/profile") {
        reads += 1;
        return reads > 1 && activeUser === first
          ? pendingReload
          : fixtureProfile(activeUser, activeUser.nombre);
      }
      if (path === "/api/personal/self/contact") return pendingSave;
      throw new Error("Ruta no configurada en la prueba.");
    });
    vi.stubGlobal("fetch", vi.fn<typeof fetch>().mockRejectedValue(new Error("Red aislada.")));
    vi.mocked(signOut).mockResolvedValue({ url: "/" });
    vi.mocked(signIn).mockImplementation(async () => {
      activeUser = second;
      return { ok: true, status: 200, error: null, url: "/" };
    });

    render(<Home />);
    await screen.findByText(first.nombre);
    const saveContact = portalStatus.saveContact;
    expect(saveContact).not.toBeNull();
    if (!saveContact) throw new Error("No se expuso el guardado del portal.");
    let completion!: Promise<void>;
    act(() => {
      completion = saveContact(input);
    });
    expect(apiMock).toHaveBeenCalledWith("/api/personal/self/contact", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(input),
    });
    expect(reads).toBe(1);

    if (changesAccount) {
      fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
      await waitFor(() =>
        expect(screen.getByRole("status").textContent).toContain("Sesión cerrada")
      );
      fireEvent.change(screen.getByLabelText("Identificación sintética"), {
        target: { value: second.username },
      });
      fireEvent.change(screen.getByLabelText("Contraseña sintética"), {
        target: { value: "fixture" },
      });
      fireEvent.click(screen.getByRole("button", { name: "Ingresar" }));
      await screen.findByText(second.nombre);

      await act(async () => {
        finishSave(response);
        await completion;
      });
      expect(screen.queryByText(response.mailReferencia)).toBeNull();
      expect(screen.getByText(second.nombre)).toBeTruthy();
      expect(reads).toBe(2);
    } else {
      await act(async () => {
        finishSave(response);
        await pendingSave;
      });
      expect(screen.getByText(response.mailReferencia)).toBeTruthy();
      expect(reads).toBe(2);
      await act(async () => {
        const profile = fixtureProfile(first, first.nombre);
        finishReload({ ...profile, identity: { ...profile.identity, ...response } });
        await completion;
      });
      expect(screen.getByText(response.mailReferencia)).toBeTruthy();
    }
    expect(apiMock.mock.calls.filter(([, init]) => init?.method === "PUT")).toHaveLength(1);
  }
);
