import { describe, expect, it } from "vitest";
import { stockInsuficiente } from "@/lib/articulos/stock-insuficiente";

describe("especificación de disponibilidad de artículos", () => {
  it.each([
    [0, 1, true],
    [1, 1, false],
    [10, 1, false],
    [-1, 1, true],
    [2, 3, true],
  ])("evalúa stock %i y cantidad %i", (stock, cantidad, insuficiente) => {
    expect(stockInsuficiente(Number(stock), Number(cantidad))).toBe(insuficiente);
  });
});
