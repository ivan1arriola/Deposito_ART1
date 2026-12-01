// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useSoldierDialogue } from "@/app/components/home/soldado-widget/useSoldierDialogue";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("useSoldierDialogue", () => {
  it("muestra pendientes una vez y permite descartar el mensaje", () => {
    vi.useFakeTimers();
    const { result, rerender } = renderHook(
      ({ count }) => useSoldierDialogue("Juan Pérez", count, 1),
      { initialProps: { count: 2 } }
    );
    expect(result.current.activeDialogue).toBeNull();
    act(() => vi.advanceTimersByTime(80));
    expect(result.current.activeDialogue).toEqual({
      kind: "TASKS_TO_DO",
      message: "2 tareas por hacer, 1 urgente(s).",
    });
    act(() => result.current.dismissDialogue());
    rerender({ count: 3 });
    act(() => vi.advanceTimersByTime(80));
    expect(result.current.activeDialogue).toBeNull();
  });

  it("retira automáticamente el mensaje sin mantener un overlay permanente", () => {
    vi.useFakeTimers();
    const { result } = renderHook(() => useSoldierDialogue("Juan", 0, 0));
    act(() => vi.advanceTimersByTime(80));
    expect(result.current.activeDialogue).not.toBeNull();
    act(() => vi.advanceTimersByTime(5999));
    expect(result.current.activeDialogue).not.toBeNull();
    act(() => vi.advanceTimersByTime(1));
    expect(result.current.activeDialogue).toBeNull();
  });

  it("saluda por nombre y limpia el temporizador al desmontar", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 10, 30, 10));
    const { result, unmount } = renderHook(() => useSoldierDialogue("Juan Pérez", 0, 0));
    act(() => vi.advanceTimersByTime(80));
    expect(result.current.activeDialogue).toEqual({
      kind: "TIME_GREETING",
      message: "Buenos dias, Juan.",
    });
    unmount();
    const pending = renderHook(() => useSoldierDialogue("Juan", 0, 0));
    pending.unmount();
    expect(vi.getTimerCount()).toBe(0);
  });
});
