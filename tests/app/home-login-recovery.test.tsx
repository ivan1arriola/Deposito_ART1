// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { useLoginState } from "@/app/hooks/useLoginState";
import { api } from "@/lib/api";

vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }) }));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it.each([false, true])(
  "mantiene la recuperación en la pantalla de acceso (error: %s)",
  async (fails) => {
    const fakeFetch = vi.fn<typeof fetch>().mockRejectedValue(new Error("Sin red real."));
    vi.stubGlobal("fetch", fakeFetch);
    const message = fails ? "No se pudo procesar la solicitud." : "Solicitud recibida.";
    type Result = { ok: true; message: string };
    let finish!: (result: Result) => void;
    let fail!: (error: Error) => void;
    const pending = new Promise<Result>((resolve, reject) => {
      finish = resolve;
      fail = reject;
    });
    const apiMock = vi.mocked(api);
    apiMock.mockImplementation(async (path) => {
      if (path === "/api/db-init") return { needsInit: false, userCount: 1 };
      if (path === "/api/auth/password-reset/request") return pending;
      throw new Error("No autenticado.");
    });

    render(<Home />);
    await screen.findByText("Ingresa tus credenciales.");
    expect(screen.queryByRole("button", { name: "¿Olvidaste tu contraseña?" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Usuario del sistema/ }));
    const toggle = screen.getByRole("button", { name: "¿Olvidaste tu contraseña?" });
    expect(toggle.getAttribute("aria-expanded")).toBe("false");
    fireEvent.click(toggle);
    expect(toggle.getAttribute("aria-expanded")).toBe("true");

    const submit = screen.getByRole("button", { name: "Enviar enlace de acceso" });
    fireEvent.click(submit);
    expect(screen.getByText("Ingresa tu usuario para recibir el enlace.")).toBeTruthy();
    expect(apiMock.mock.calls.filter(([, options]) => options?.method === "POST")).toHaveLength(0);

    const panel = document.getElementById(toggle.getAttribute("aria-controls") ?? "");
    if (!panel) throw new Error("No se montó el panel de recuperación.");
    fireEvent.change(within(panel).getByRole("textbox", { name: "Usuario" }), {
      target: { value: "  usuario-sintetico  " },
    });
    fireEvent.click(submit);
    const busy = screen.getByRole<HTMLButtonElement>("button", { name: "Enviando…" });
    expect(busy.disabled).toBe(true);
    expect(busy.getAttribute("aria-busy")).toBe("true");
    fireEvent.click(busy);
    const form = busy.form;
    if (!form) throw new Error("No se montó el formulario de recuperación.");
    fireEvent.submit(form);
    expect(apiMock.mock.calls.filter(([, options]) => options?.method === "POST")).toEqual([
      [
        "/api/auth/password-reset/request",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username: "usuario-sintetico" }),
        },
      ],
    ]);

    await act(async () => {
      if (fails) fail(new Error(message));
      else finish({ ok: true, message });
      await pending.catch(() => undefined);
    });
    expect(
      screen.getByRole<HTMLButtonElement>("button", { name: "Enviar enlace de acceso" }).disabled
    ).toBe(false);
    expect(within(panel).getByRole("status").textContent).toBe(message);

    fireEvent.click(screen.getByRole("button", { name: /^Personal/ }));
    expect(screen.queryByRole("button", { name: "Enviar enlace de acceso" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: /Usuario del sistema/ }));
    expect(
      screen
        .getByRole("button", { name: "¿Olvidaste tu contraseña?" })
        .getAttribute("aria-expanded")
    ).toBe("false");
    fireEvent.click(screen.getByRole("button", { name: "¿Olvidaste tu contraseña?" }));
    const reopened = document.getElementById("login-recovery");
    if (!reopened) throw new Error("No se volvió a montar el panel de recuperación.");
    expect(within(reopened).queryByRole("status")).toBeNull();
    expect(fakeFetch.mock.calls.some(([, options]) => options?.method === "POST")).toBe(false);
  }
);

it("no inicia una recuperación al enviar un formulario en modo personal", async () => {
  function RecoveryStateHarness() {
    const recovery = useLoginState(vi.fn());
    return (
      <form aria-label="Recuperación de prueba" onSubmit={recovery.requestPasswordReset}>
        <p role="status">{recovery.resetRequestMessage}</p>
      </form>
    );
  }
  render(<RecoveryStateHarness />);

  fireEvent.submit(screen.getByRole("form", { name: "Recuperación de prueba" }));

  expect(screen.getByRole("status").textContent).toContain("Solicita cambio al administrador.");
  expect(api).not.toHaveBeenCalled();
});
