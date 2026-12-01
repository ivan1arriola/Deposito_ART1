// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import HojaMatrizPage from "@/app/hoja-matriz/page";
import type { HojaMatrixData } from "@/types/views";

const data: HojaMatrixData = {
  generatedAt: "2026-01-01T00:00:00.000Z",
  equipos: [{ equipoId: "1", nombre: "Casco" }],
  rows: [
    {
      ci: "1",
      apellido1: "Albarello",
      apellido2: null,
      nombre1: "Raul",
      nombre2: null,
      bateria: "A",
      bateriaOrden: 1,
      grado: "Soldado",
      gradoOrden: 1,
      gradoAbreviacion: "Sdo.",
      totales: [1],
      totalGeneral: 1,
    },
  ],
};

vi.mock("@/lib/hoja-matrix", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/hoja-matrix")>()),
  getHojaMatrixData: vi.fn(async () => data),
}));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));
vi.mock("@/app/components/AutoPrintOnLoad", () => ({ AutoPrintOnLoad: () => null }));

afterEach(cleanup);

describe("Hoja matriz (pantalla/PDF)", () => {
  it("muestra Nº, Grado, Apellido y nombre con formato Apellidos, Nombres", async () => {
    render(await HojaMatrizPage({}));

    const headers = screen.getAllByRole("columnheader").map((th) => th.textContent);
    expect(headers).toEqual(expect.arrayContaining(["Nº", "Grado", "Apellido y nombre"]));
    expect(headers.indexOf("Grado")).toBe(headers.indexOf("Nº") + 1);
    expect(headers.indexOf("Apellido y nombre")).toBe(headers.indexOf("Grado") + 1);
    expect(screen.getByText("Albarello, Raul")).toBeTruthy();
  });
});
