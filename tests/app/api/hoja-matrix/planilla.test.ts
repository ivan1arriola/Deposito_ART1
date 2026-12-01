import ExcelJS from "exceljs";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({ authorizeRequest: vi.fn(async () => ({ ok: true })) }));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));
vi.mock("@/lib/hoja-matrix", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/hoja-matrix")>()),
  getHojaMatrixData: vi.fn(async () => ({
    generatedAt: "x",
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
  })),
}));

import { GET } from "@/app/api/hoja-matrix/planilla/route";

describe("GET /api/hoja-matrix/planilla", () => {
  it("usa encabezado Apellido y nombre y filas Apellidos, Nombres", async () => {
    const res = await GET(new Request("http://localhost/api/hoja-matrix/planilla"));
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(await res.arrayBuffer());
    const ws = wb.getWorksheet("Hoja Matriz")!;
    const col3: string[] = [];
    ws.getColumn(3).eachCell((c) => col3.push(String(c.value)));
    expect(ws.getCell(9, 2).value).toBe("Grado");
    expect(ws.getCell(9, 3).value).toBe("Apellido y nombre");
    expect(col3).toContain("Albarello, Raul");
  });
});
