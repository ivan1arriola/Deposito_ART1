// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen } from "@testing-library/react";
import ListadoEntregasArticulosPage from "@/app/listado-entregas-articulos/page";

const base = {
  personalCi: "12345678",
  ordenanteCi: "87654321",
  ordenanteLabel: "Cap. Gómez, Ana",
  usuarioEntregaId: "u1",
  usuarioEntregaLabel: "Operador",
  comentario: null,
};
const entregas = [
  {
    ...base,
    articuloEntregaPersonalId: "7",
    personalLabel: "Sdo. Pérez, Juan",
    fecha: "2026-11-20",
    equipos: [
      { articuloId: 1, nombre: "Casco", tipo: "VESTUARIO", cantidad: 2 },
      { articuloId: 2, nombre: "Guantes", tipo: "VESTUARIO", cantidad: 3 },
    ],
  },
  {
    ...base,
    articuloEntregaPersonalId: "8",
    personalCi: "11111111",
    personalLabel: "Cbo. Núñez, Luis",
    fecha: "2026-10-01",
    equipos: [{ articuloId: 1, nombre: "Casco", tipo: "VESTUARIO", cantidad: 10 }],
  },
];

vi.mock("@/lib/server/articulo-entregas-history-data", () => ({
  listArticuloEntregasHistorial: vi.fn(async () => entregas),
}));
vi.mock("@/lib/firma-config", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/firma-config")>()),
  getFirmaConfig: vi.fn(async () => ({
    encargadoRango: "",
    encargadoNombre: "",
    oficialRango: "",
    oficialNombre: "",
  })),
}));
vi.mock("@/lib/prisma", () => ({ prisma: {} }));
vi.mock("@/app/components/AutoPrintOnLoad", () => ({ AutoPrintOnLoad: () => null }));

afterEach(cleanup);

function totals() {
  return Object.fromEntries(
    [...document.querySelectorAll(".totals-equipo")].map((el) => [
      el.querySelector(".totals-label")?.textContent,
      el.querySelector(".totals-value")?.textContent,
    ])
  );
}

describe("Listado imprimible de entregas", () => {
  it("calcula los totales sobre todas las entregas sin filtros", async () => {
    render(await ListadoEntregasArticulosPage({}));
    expect(totals()).toMatchObject({
      Entregas: "2",
      "Unidades entregadas": "15",
      "Personal beneficiario": "2",
      "Artículos distintos": "2",
    });
  });

  it("calcula los totales sobre el conjunto filtrado, igual que la pantalla", async () => {
    render(
      await ListadoEntregasArticulosPage({
        searchParams: Promise.resolve({ search: " PEREZ ", endDate: "2026-11-30" }),
      })
    );
    expect(totals()).toMatchObject({ Entregas: "1", "Unidades entregadas": "5" });
    expect(screen.getByText("Texto: PEREZ")).toBeTruthy();
    expect(screen.getByText("Hasta: 30/11/2026")).toBeTruthy();
  });
});
