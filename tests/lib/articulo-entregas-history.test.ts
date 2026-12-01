import { describe, expect, it } from "vitest";

import {
  describeDateRange,
  filterArticuloEntregasHistorial,
  summarizeArticuloEntregas,
  totalUnidadesEntrega,
  type ArticuloEntregaHistorialEntry,
} from "@/lib/articulo-entregas-history";

const SAMPLE_ENTREGAS: ArticuloEntregaHistorialEntry[] = [
  {
    articuloEntregaPersonalId: "301",
    personalCi: "12345672",
    personalLabel: "Sdo. Gomez, Luis",
    ordenanteCi: "12345688",
    ordenanteLabel: "Cap. Lopez, Mario",
    usuarioEntregaId: "usr-1",
    usuarioEntregaLabel: "Tte. Perez, Ana",
    fecha: "2026-05-20",
    comentario: "Entrega semanal",
    equipos: [
      {
        articuloId: 1,
        nombre: "Block de Hojas A4",
        tipo: "OFICINA",
        cantidad: 5,
      },
    ],
  },
  {
    articuloEntregaPersonalId: "302",
    personalCi: "99887766",
    personalLabel: "Sgto. Diaz, Pedro",
    ordenanteCi: "12345688",
    ordenanteLabel: "Cap. Lopez, Mario",
    usuarioEntregaId: "usr-2",
    usuarioEntregaLabel: "Tte. Perez, Ana",
    fecha: "2026-05-10",
    comentario: null,
    equipos: [
      {
        articuloId: 2,
        nombre: "Lavandina",
        tipo: "LIMPIEZA",
        cantidad: 2,
      },
    ],
  },
];

describe("filterArticuloEntregasHistorial", () => {
  it("filtra por texto en artículos y comentarios", () => {
    expect(filterArticuloEntregasHistorial(SAMPLE_ENTREGAS, { searchTerm: "block" })).toHaveLength(
      1
    );
    expect(
      filterArticuloEntregasHistorial(SAMPLE_ENTREGAS, { searchTerm: "semanal" })
    ).toHaveLength(1);
    expect(
      filterArticuloEntregasHistorial(SAMPLE_ENTREGAS, { searchTerm: "lavandina" })
    ).toHaveLength(1);
  });

  it("filtra por rango de fechas ISO", () => {
    const filtered = filterArticuloEntregasHistorial(SAMPLE_ENTREGAS, {
      startDate: "2026-05-15",
      endDate: "2026-05-21",
    });

    expect(filtered).toEqual([SAMPLE_ENTREGAS[0]]);
  });

  it("combina filtros de texto y fecha", () => {
    const filtered = filterArticuloEntregasHistorial(SAMPLE_ENTREGAS, {
      searchTerm: "diaz",
      startDate: "2026-05-01",
      endDate: "2026-05-15",
    });

    expect(filtered).toEqual([SAMPLE_ENTREGAS[1]]);
  });
});

describe("filtro normalizado", () => {
  it("ignora tildes, mayúsculas y espacios repetidos", () => {
    const entregas = [{ ...SAMPLE_ENTREGAS[0], personalLabel: "Sdo. Gómez Núñez, Luis" }];
    expect(
      filterArticuloEntregasHistorial(entregas, { searchTerm: "  GOMEZ   nunez " })
    ).toHaveLength(1);
    expect(filterArticuloEntregasHistorial(entregas, { searchTerm: "gómez" })).toHaveLength(1);
  });

  it("busca cédulas con o sin formato", () => {
    expect(filterArticuloEntregasHistorial(SAMPLE_ENTREGAS, { searchTerm: "1.234.567-2" })).toEqual(
      [SAMPLE_ENTREGAS[0]]
    );
    expect(filterArticuloEntregasHistorial(SAMPLE_ENTREGAS, { searchTerm: "-" })).toHaveLength(0);
  });
});

describe("métricas", () => {
  it("se calculan sobre el conjunto filtrado, igual que la impresión", () => {
    const filtered = filterArticuloEntregasHistorial(SAMPLE_ENTREGAS, { startDate: "2026-05-15" });
    expect(summarizeArticuloEntregas(filtered)).toEqual({
      entregas: 1,
      unidades: 5,
      personas: 1,
      articulosDistintos: 1,
    });
    expect(summarizeArticuloEntregas(SAMPLE_ENTREGAS).unidades).toBe(7);
    expect(totalUnidadesEntrega(SAMPLE_ENTREGAS[1])).toBe(2);
    expect(summarizeArticuloEntregas([])).toMatchObject({ entregas: 0, unidades: 0, personas: 0 });
  });
});

describe("límite superior de fecha", () => {
  it("excluye entregas posteriores a la fecha hasta", () => {
    expect(filterArticuloEntregasHistorial(SAMPLE_ENTREGAS, { endDate: "2026-05-15" })).toEqual([
      SAMPLE_ENTREGAS[1],
    ]);
  });
});

describe("describeDateRange", () => {
  const f = (v: string) => `<${v}>`;
  it("resume el rango", () => {
    expect(describeDateRange("", "", f)).toBe("Todas las fechas");
    expect(describeDateRange("a", "", f)).toBe("Desde el <a>");
    expect(describeDateRange("", "b", f)).toBe("Hasta el <b>");
    expect(describeDateRange("a", "b", f)).toBe("Del <a> al <b>");
  });
});
