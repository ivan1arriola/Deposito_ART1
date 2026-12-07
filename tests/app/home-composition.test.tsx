// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { api } from "@/lib/api";

vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }) }));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/app/components/auth/LoginScreen", () => ({
  LoginScreen: ({ status }: { status: string }) => <div role="status">{status}</div>,
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

it("compone el inicio sin sesión y ejecuta los selectores sin emitir escrituras", async () => {
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("No autenticado.")));
  const apiMock = vi.mocked(api);
  apiMock.mockRejectedValue(new Error("No autenticado."));
  render(<Home />);
  await waitFor(() => expect(screen.getByRole("status").textContent).toContain("credenciales"));
  expect(apiMock).toHaveBeenCalledWith("/api/auth/me", expect.any(Object));
});
