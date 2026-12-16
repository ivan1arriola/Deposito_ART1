// @vitest-environment jsdom

import { cleanup, render, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { api } from "@/lib/api";

vi.mock("next-auth/react", () => ({ useSession: () => ({ data: null }) }));
vi.mock("@/lib/api", () => ({ api: vi.fn() }));
vi.mock("@/app/hooks/home/useHomeNavigation", () => ({
  useHomeNavigation: () => ({ activeView: "hoja_matrix", setActiveView: vi.fn() }),
}));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.resetAllMocks();
});

it("hace una sola carga inicial de Hoja Matriz en modo estricto", async () => {
  const apiMock = vi.mocked(api);
  vi.stubGlobal("fetch", vi.fn().mockRejectedValue(new Error("Red de prueba aislada.")));
  apiMock.mockImplementation(async (path) => {
    if (path === "/api/db-init") return { needsInit: false, userCount: 1 };
    if (path === "/api/hoja-matrix") return { generatedAt: null, equipos: [], rows: [] };
    throw new Error("Ruta no configurada en la prueba.");
  });

  const view = render(
    <StrictMode>
      <Home />
    </StrictMode>
  );

  let signal: AbortSignal | undefined | null;
  await waitFor(() => {
    const requests = apiMock.mock.calls.filter(([path]) => path === "/api/hoja-matrix");
    expect(requests).toHaveLength(1);
    signal = requests[0]?.[1]?.signal;
    expect(signal?.aborted).toBe(false);
  });

  view.unmount();
  expect(signal?.aborted).toBe(true);
});
