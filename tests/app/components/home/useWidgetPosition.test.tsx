// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useWidgetPosition } from "@/app/components/home/soldado-widget/useWidgetPosition";
import { WIDGET_CORNER_STORAGE_KEY } from "@/app/components/home/soldado-widget/utils";

afterEach(() => {
  cleanup();
  window.localStorage.removeItem(WIDGET_CORNER_STORAGE_KEY);
  document.querySelector('[data-home-sidebar="true"]')?.remove();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("useWidgetPosition", () => {
  it("recupera y persiste esquinas, aplica márgenes y descarta valores inválidos", () => {
    window.localStorage.setItem(WIDGET_CORNER_STORAGE_KEY, "invalid");
    const { result, rerender, unmount } = renderHook(
      ({ mobile }) => useWidgetPosition(mobile),
      { initialProps: { mobile: false } }
    );
    expect(result.current.widgetPositionStyle).toEqual({ bottom: 24, left: 24 });
    expect(result.current.isTopCorner).toBe(false);
    expect(result.current.isRightCorner).toBe(false);

    act(() => result.current.setCorner("TOP_RIGHT"));
    expect(result.current.widgetPositionStyle).toEqual({ top: 24, right: 24 });
    expect(result.current.isTopCorner).toBe(true);
    expect(result.current.isRightCorner).toBe(true);
    expect(window.localStorage.getItem(WIDGET_CORNER_STORAGE_KEY)).toBe("TOP_RIGHT");

    rerender({ mobile: true });
    expect(result.current.widgetPositionStyle).toEqual({ top: 14, right: 10 });
    unmount();
    const restored = renderHook(() => useWidgetPosition(false));
    expect(restored.result.current.widgetPositionStyle).toEqual({ top: 24, right: 24 });
  });

  it("respeta el límite lateral, observa cambios de menú y libera recursos al desmontar", () => {
    const sidebar = document.createElement("nav");
    sidebar.setAttribute("data-home-sidebar", "true");
    document.body.append(sidebar);
    const bounds = vi.spyOn(sidebar, "getBoundingClientRect");
    bounds.mockReturnValue(new DOMRect(0, 0, 200, 800));
    const observe = vi.fn();
    const disconnect = vi.fn();
    let notify: (() => void) | undefined;
    vi.stubGlobal(
      "ResizeObserver",
      class {
        constructor(callback: () => void) {
          notify = callback;
        }
        observe = observe;
        disconnect = disconnect;
      }
    );
    const { result, rerender, unmount } = renderHook(
      ({ mobile }) => useWidgetPosition(mobile),
      { initialProps: { mobile: false } }
    );
    expect(observe).toHaveBeenCalledWith(sidebar);
    expect(result.current.widgetPositionStyle).toEqual({ bottom: 24, left: 210 });

    bounds.mockReturnValue(new DOMRect(0, 0, 260, 800));
    act(() => notify?.());
    expect(result.current.widgetPositionStyle).toEqual({ bottom: 24, left: 270 });

    sidebar.style.display = "none";
    act(() => window.dispatchEvent(new Event("resize")));
    expect(result.current.resolveLeftBoundary(12)).toBe(12);
    sidebar.style.display = "";
    sidebar.style.visibility = "hidden";
    expect(result.current.resolveLeftBoundary(12)).toBe(12);
    sidebar.style.visibility = "";
    bounds.mockReturnValue(new DOMRect(0, 0, 0, 800));
    expect(result.current.resolveLeftBoundary(12)).toBe(12);

    bounds.mockReturnValue(new DOMRect(0, 0, 200, 800));
    rerender({ mobile: true });
    expect(result.current.resolveLeftBoundary(8)).toBe(208);
    unmount();
    expect(disconnect).toHaveBeenCalled();
  });
});
