// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useWidgetDrag } from "@/app/components/home/soldado-widget/useWidgetDrag";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function setup(isMobile = false) {
  vi.stubGlobal("innerWidth", 1000);
  vi.stubGlobal("innerHeight", 800);
  const onStart = vi.fn();
  const onTap = vi.fn();
  const onDrop = vi.fn();
  const resolveLeftBoundary = vi.fn((padding: number) => Math.max(padding, 200));
  const hook = renderHook(() =>
    useWidgetDrag({ isMobile, onStart, onTap, onDrop, resolveLeftBoundary })
  );
  const container = document.createElement("div");
  vi.spyOn(container, "getBoundingClientRect").mockReturnValue(new DOMRect(220, 40, 100, 100));
  const button = document.createElement("button");
  const capture = vi.fn();
  const release = vi.fn();
  const hasCapture = vi.fn(() => true);
  Object.assign(button, {
    setPointerCapture: capture,
    releasePointerCapture: release,
    hasPointerCapture: hasCapture,
  });
  const event = (clientX = 230, clientY = 50, pointerId = 1, buttonValue = 0) => ({
    currentTarget: button,
    pointerId,
    button: buttonValue,
    clientX,
    clientY,
  });
  return {
    ...hook,
    container,
    event,
    capture,
    release,
    hasCapture,
    onStart,
    onTap,
    onDrop,
    resolveLeftBoundary,
  };
}

describe("useWidgetDrag", () => {
  it("distingue toque, umbral, puntero ajeno y arrastre con límites", () => {
    const h = setup();
    act(() => h.result.current.handleSoldierPointerDown(h.event()));
    expect(h.onStart).toHaveBeenCalledOnce();
    expect(h.capture).not.toHaveBeenCalled();
    h.result.current.widgetContainerRef.current = h.container;

    act(() => h.result.current.handleSoldierPointerDown(h.event(230, 50, 1, 2)));
    expect(h.capture).not.toHaveBeenCalled();
    act(() => h.result.current.handleSoldierPointerDown(h.event()));
    expect(h.capture).toHaveBeenCalledWith(1);
    act(() => h.result.current.handleSoldierPointerMove(h.event(232, 52)));
    expect(h.result.current.isDragging).toBe(false);
    act(() => h.result.current.handleSoldierPointerUp(h.event(232, 52, 2)));
    expect(h.onTap).not.toHaveBeenCalled();
    act(() => h.result.current.handleSoldierPointerUp(h.event(232, 52)));
    expect(h.onTap).toHaveBeenCalledOnce();
    expect(h.release).toHaveBeenCalledWith(1);

    act(() => h.result.current.handleSoldierPointerDown(h.event()));
    act(() => h.result.current.handleSoldierPointerMove(h.event(0, 0, 2)));
    expect(h.result.current.dragPreview).toBeNull();
    act(() => h.result.current.handleSoldierPointerMove(h.event(0, 0)));
    expect(h.result.current.dragPreview).toEqual({ left: 200, top: 12 });
    act(() => h.result.current.handleSoldierPointerMove(h.event(1200, 900)));
    expect(h.result.current.dragPreview).toEqual({ left: 888, top: 688 });
    act(() => h.result.current.handleSoldierPointerUp(h.event(1200, 900)));
    expect(h.onDrop).toHaveBeenCalledWith("BOTTOM_RIGHT");
    expect(h.result.current.isDragging).toBe(false);
    expect(h.result.current.dragPreview).toBeNull();
  });

  it("aplica margen móvil y cancela sin cambiar la esquina", () => {
    const h = setup(true);
    h.result.current.widgetContainerRef.current = h.container;
    act(() => h.result.current.handleSoldierPointerDown(h.event()));
    act(() => h.result.current.handleSoldierPointerMove(h.event(0, 0)));
    expect(h.resolveLeftBoundary).toHaveBeenCalledWith(8);
    expect(h.result.current.dragPreview).toEqual({ left: 200, top: 8 });
    h.hasCapture.mockReturnValue(false);
    act(() => h.result.current.handleSoldierPointerCancel(h.event()));
    expect(h.result.current.dragPreview).toBeNull();
    expect(h.result.current.isDragging).toBe(false);
    expect(h.onDrop).not.toHaveBeenCalled();
    expect(h.onTap).not.toHaveBeenCalled();
  });
});
