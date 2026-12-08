// @vitest-environment jsdom

import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useHomeNavigation } from "@/app/hooks/home/useHomeNavigation";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  window.history.replaceState(null, "", "/");
});

it("abre el tablero sin fragmento y restaura los enlaces directos de Home", () => {
  window.history.replaceState(null, "", "/");
  const initial = renderHook(() => useHomeNavigation());

  expect(initial.result.current.activeView).toBe("dashboard");
  expect(window.location.hash).toBe("#dashboard");
  initial.unmount();

  window.history.replaceState(null, "", "/#stock");
  const direct = renderHook(() => useHomeNavigation());

  expect(direct.result.current.activeView).toBe("stock");
  expect(window.history.state).toEqual({ view: "stock" });
});

it("conserva las entradas al ir atrás y adelante sin duplicar la vista activa", async () => {
  window.history.replaceState(null, "", "/#dashboard");
  const { result } = renderHook(() => useHomeNavigation());
  const pushState = vi.spyOn(window.history, "pushState");

  act(() => {
    result.current.setActiveView("personal");
    result.current.setActiveView((previous) => (previous === "personal" ? "stock" : "dashboard"));
  });
  act(() => result.current.setActiveView("stock"));

  expect(window.location.hash).toBe("#stock");
  expect(pushState.mock.calls).toEqual([
    [{ view: "personal" }, "", "#personal"],
    [{ view: "stock" }, "", "#stock"],
  ]);

  window.history.back();
  await waitFor(() => expect(result.current.activeView).toBe("personal"));
  expect(window.location.hash).toBe("#personal");

  window.history.forward();
  await waitFor(() => expect(result.current.activeView).toBe("stock"));
  expect(window.location.hash).toBe("#stock");
  expect(pushState).toHaveBeenCalledTimes(2);
});

it("recupera el fragmento si la entrada anterior no tiene estado", () => {
  window.history.replaceState({ view: "dashboard" }, "", "/#dashboard");
  const { result } = renderHook(() => useHomeNavigation());

  window.history.replaceState(null, "", "/#prestamos_vigentes");
  act(() => window.dispatchEvent(new PopStateEvent("popstate", { state: null })));

  expect(result.current.activeView).toBe("prestamos_vigentes");
  expect(window.history.state).toEqual({ view: "prestamos_vigentes" });
});
