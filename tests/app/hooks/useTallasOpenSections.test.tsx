// @vitest-environment jsdom

import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useTallasOpenSections } from "@/app/components/views/tallas-resumen/useTallasOpenSections";
import type { TallasResumenSubView } from "@/app/components/views/tallas-resumen/types";

afterEach(cleanup);

describe("useTallasOpenSections", () => {
  it("reinicia la expansión al cambiar de subvista", () => {
    const { result, rerender } = renderHook(
      ({ view }: { view: TallasResumenSubView }) => useTallasOpenSections(view),
      { initialProps: { view: "general" as TallasResumenSubView } }
    );
    expect(result.current.openSections).toEqual({
      subalternos_unidad: false,
      subalternos_bateria: false,
      oficiales_suboficiales: false,
    });
    act(() => result.current.toggleSection("subalternos_unidad"));
    expect(result.current.openSections.subalternos_unidad).toBe(true);
    rerender({ view: "subalternos_bateria" });
    expect(result.current.openSections.subalternos_unidad).toBe(false);
    expect(result.current.openSections.subalternos_bateria).toBe(true);
    rerender({ view: "oficiales_suboficiales" });
    expect(result.current.openSections.oficiales_suboficiales).toBe(true);
    rerender({ view: "general" });
    expect(result.current.openSections.oficiales_suboficiales).toBe(false);
  });
});
