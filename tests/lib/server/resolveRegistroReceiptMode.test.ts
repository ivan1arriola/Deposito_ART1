import { describe, expect, it } from "vitest";
import { resolveRegistroReceiptMode } from "@/lib/server/resolveRegistroReceiptMode";

describe("resolveRegistroReceiptMode", () => {
  it("solo filtra asignaciones a recintos y externos con parámetro explícito", () => {
    const url = "http://localhost/recibo?soloEquipos=1";
    expect(resolveRegistroReceiptMode(url, true, true, false).soloEquipos).toBe(true);
    expect(resolveRegistroReceiptMode(url, true, false, true).soloEquipos).toBe(true);
    expect(resolveRegistroReceiptMode(url, false, true, false).soloEquipos).toBe(false);
    expect(resolveRegistroReceiptMode(url, true, false, false).soloEquipos).toBe(false);
    expect(resolveRegistroReceiptMode("http://localhost/recibo", true, true, false)).toEqual({
      soloEquipos: false,
      subtitleSuffix: "",
      filenameSuffix: "",
    });
  });
});
