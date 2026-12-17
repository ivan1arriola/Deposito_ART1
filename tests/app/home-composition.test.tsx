// @vitest-environment jsdom

import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { api } from "@/lib/api";

vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }) }));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("compone el inicio sin sesión y ejecuta los selectores sin emitir escrituras", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("No autenticado.")));
  const apiMock = vi.mocked(api);
  let rejectSession: (error: Error) => void = () => undefined;
  apiMock.mockImplementationOnce(
    () =>
      new Promise((_resolve, reject) => {
        rejectSession = reject;
      })
  );
  apiMock.mockRejectedValue(new Error("No autenticado."));
  render(<Home />);
  const overlay = screen.getByRole("dialog", { name: "Verificando sesión activa..." });
  expect(overlay).toBeTruthy();
  await act(async () => {
    rejectSession(new Error("No autenticado."));
  });
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("credenciales"));
  expect(screen.queryByRole("dialog")).toBeNull();
  expect(apiMock).toHaveBeenCalledWith("/api/auth/me", expect.any(Object));
});
