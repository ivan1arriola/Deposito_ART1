import { describe, expect, it } from "vitest";
import {
  applyEquipoOrder,
  buildTiposEquipoOptions,
  countEquiposPorTipo,
  groupEquipoIds,
  hasEquipoOrderChanges,
  orderEquipos,
} from "@/app/hooks/home/equipmentSelectors";
import {
  buildPersonalSearchIndex,
  buildTallaOptions,
  filterPersonalSearch,
  normalizePersonalSearchFilters,
  orderPersonal,
  paginatePersonalSearch,
} from "@/app/hooks/home/personnelSelectors";
import {
  buildEquipmentSummaryFromHoja,
  buildEquipmentSummaryFromPrestamos,
  buildOficialSuboficialProfileIdentity,
  buildPersonaProfileTimeline,
  buildSubalternoProfileIdentity,
  resolvePersonaProfileReturnView,
} from "@/app/hooks/home/personaProfileSelectors";
import { EMPTY_OFICIAL_SUBOFICIAL_FORM, EMPTY_PERSONAL_FORM } from "@/types/forms";
import type { Equipo, OficialSuboficial, Personal } from "@/types/entities";
import type { PrestamoStockEntry, RegistroView } from "@/types/views";

const equipo: Equipo = {
  equipoId: "a",
  nombre: "Casco",
  tipo: "GENERAL",
  activo: true,
  ordenPdf: 2,
  existenciaSie: 1,
};
const persona: Personal = {
  ci: "12345678",
  apellido1: "Pérez",
  apellido2: null,
  nombre1: "José",
  nombre2: null,
  telefonoContacto: null,
  esReingreso: false,
  fechaIngreso: null,
  fechaIngresoOriginal: null,
  rangoId: 1,
  bateriaId: 2,
  rango: { rangoId: 1, abreviacion: "Sdo.", nombreCompleto: "Soldado", orden: 1 },
  bateria: { bateriaId: 2, nombre: "A", orden: 1 },
  tallas: [
    { tallaTipo: { nombre: "CALZADO" }, tallaValor: " 40 " },
    { tallaTipo: { nombre: "PARKA" }, tallaValor: "M" },
    { tallaTipo: { nombre: "KEPI" }, tallaValor: "99" },
  ],
};
const oficial: OficialSuboficial = {
  ci: "87654321",
  apellido1: "Sosa",
  apellido2: null,
  nombre1: "Ana",
  nombre2: null,
  telefonoContacto: null,
  rangoId: 2,
  nombre: "Ana",
  apellido: "Sosa",
  tipo: "OFICIAL",
  gradoMandoId: 2,
  gradoMando: { gradoMandoId: 2, abreviacion: "Tte.", nombreCompleto: "Teniente", orden: 2 },
  tallas: [{ tallaTipo: { nombre: "PARKA" }, tallaValor: "L" }],
};
const prestamo: PrestamoStockEntry = {
  prestamoId: "p1",
  reciboNumero: "1",
  clasePrestamo: "INTERNO",
  destinatarioTipo: "PERSONAL",
  destinatarioCi: persona.ci,
  perfilCi: persona.ci,
  destinatarioNombre: "José",
  destinatarioEtiqueta: "José Pérez",
  destinatarioGrado: null,
  destinatarioUnidadDestino: null,
  usuarioEntregaId: "u1",
  usuarioEntregaNombre: "Operador",
  actuanteCi: null,
  actuanteNombre: null,
  fechaPrestamo: "2026-01-01",
  fechaEstimadaDevolucionTexto: null,
  fechaDevolucion: null,
  usuarioRecibeDevolucionId: null,
  usuarioRecibeDevolucionNombre: null,
  comentarios: null,
  estado: "PENDIENTE",
  equipos: [
    {
      equipoId: "a",
      nombre: "Casco",
      cantidad: 2,
      estadoEntrega: "BUENO",
      comentarioEntrega: null,
      estadoDevolucion: null,
      comentarioDevolucion: null,
    },
  ],
};
const registro: RegistroView = {
  registroId: "r1",
  auditoria: null,
  ci: persona.ci,
  usuarioEntregaId: "u1",
  usuarioEntregaNombre: "Operador",
  fecha: "2026-01-01",
  tipo: "ENTREGA",
  afectaStock: true,
  comentarios: null,
  createdAt: "2026-01-01",
  equipos: [{ equipoId: "a", nombre: "Casco", cantidad: 3 }],
};

describe("Selectores de equipos", () => {
  it("preserva el orden original y resuelve borradores sin mutar el catálogo", () => {
    const other = { ...equipo, equipoId: "b", ordenPdf: 1, tipoEquipoId: 2 };
    const catalog = [equipo, other];
    expect(orderEquipos(catalog)).toEqual([other, equipo]);
    expect(applyEquipoOrder(catalog, null)).toBe(catalog);
    expect(applyEquipoOrder(catalog, ["b", "missing", "a"])).toEqual([other, equipo]);
    expect(hasEquipoOrderChanges(catalog, null)).toBe(false);
    expect(hasEquipoOrderChanges(catalog, ["a", "b"])).toBe(false);
    expect(hasEquipoOrderChanges(catalog, ["b", "a"])).toBe(true);
    expect(hasEquipoOrderChanges(catalog, ["a"])).toBe(true);
    expect(catalog).toEqual([equipo, other]);
  });

  it("mantiene el tipo general por defecto y agrupa los identificadores", () => {
    const extra = { ...equipo, equipoId: "b", tipo: "OTRO", tipoEquipoId: 2 };
    const catalog = [equipo, extra];
    const types = buildTiposEquipoOptions(catalog, []);
    expect(types.map((type) => type.clave)).toEqual(["GENERAL", "OTRO"]);
    expect(buildTiposEquipoOptions(catalog, types)).toEqual(types);
    expect(groupEquipoIds(catalog, types).get("OTRO")).toEqual(new Set(["b"]));
    expect(countEquiposPorTipo(catalog)).toEqual(new Map([[2, 1]]));
    expect(buildTiposEquipoOptions([{ ...extra, tipo: "X", tipoOrden: 1 }], types)).toHaveLength(3);
  });
});

describe("Selectores de personal", () => {
  it("busca por nombre, apellido, documento y batería sin perder el texto original", () => {
    const other = { ...persona, ci: "87654321", nombre1: "Ana", bateriaId: null };
    const index = buildPersonalSearchIndex(orderPersonal([persona, other]));
    expect(filterPersonalSearch(index, "2", "123", "jose", "perez")).toEqual([persona]);
    expect(filterPersonalSearch(index, "NONE", "", "", "")).toEqual([other]);
    expect(filterPersonalSearch(index, "ALL", "999", "", "")).toEqual([]);
    expect(filterPersonalSearch(index, "ALL", "", "otro", "")).toEqual([]);
    expect(filterPersonalSearch(index, "ALL", "", "", "otro")).toEqual([]);
    expect(filterPersonalSearch(index, "unknown", "", "", "")).toEqual([]);
    expect(
      buildPersonalSearchIndex([persona, { ...persona, ci: "11223344" }]).allEntries
    ).toHaveLength(2);
  });

  it("normaliza la búsqueda sin confundir el texto ingresado con la ausencia de filtros", () => {
    const index = buildPersonalSearchIndex([persona]);
    const query = normalizePersonalSearchFilters(" 123- ", " JOSÉ ", "PÉREZ", "2");
    expect(query).toEqual({
      searchCedulaDigits: "123",
      searchNombresText: "jose",
      searchApellidosText: "perez",
      hasPersonalFilters: true,
    });
    expect(
      filterPersonalSearch(
        index,
        "2",
        query.searchCedulaDigits,
        query.searchNombresText,
        query.searchApellidosText
      )
    ).toEqual([persona]);
    expect(normalizePersonalSearchFilters("  ", "", "\t", "ALL").hasPersonalFilters).toBe(false);
    expect(normalizePersonalSearchFilters("-", "", "", "ALL")).toMatchObject({
      searchCedulaDigits: "",
      hasPersonalFilters: true,
    });
    expect(normalizePersonalSearchFilters("", "", "", "NONE").hasPersonalFilters).toBe(true);
  });

  it("pagina los resultados en el orden recibido y limita páginas obsoletas", () => {
    const other = { ...persona, ci: "87654321" };
    const results = [persona, other];
    expect(paginatePersonalSearch(results, 1, 1)).toEqual({ totalPages: 2, rows: [persona] });
    expect(paginatePersonalSearch(results, 5, 1)).toEqual({ totalPages: 2, rows: [other] });
    expect(paginatePersonalSearch([], 3, 10)).toEqual({ totalPages: 1, rows: [] });
    expect(results).toEqual([persona, other]);
  });

  it("conserva las opciones válidas de tallas y excluye valores inválidos", () => {
    const result = buildTallaOptions(
      [persona],
      [oficial],
      { ...EMPTY_PERSONAL_FORM, PARKA: "m" },
      { ...EMPTY_OFICIAL_SUBOFICIAL_FORM, PARKA: "l" },
      { ...EMPTY_PERSONAL_FORM, CALZADO: "40" }
    );
    expect(result.PARKA).toContain("M");
    expect(result.PARKA).toContain("L");
    expect(result.CALZADO).toContain("40");
    expect(result.KEPI).not.toContain("99");
    expect(result.CALZADO.filter((value) => value === "40")).toHaveLength(1);
  });
});

describe("Selectores de fichas personales", () => {
  it("preserva identidades, grados y destino de navegación", () => {
    expect(buildSubalternoProfileIdentity(persona)).toMatchObject({
      nombre: "José",
      apellido: "Pérez",
      bateriaNombre: "A",
      tipo: "SUBALTERNO",
    });
    expect(buildOficialSuboficialProfileIdentity(oficial)).toMatchObject({
      nombre: "Ana",
      gradoNombre: "Teniente",
      tipo: "OFICIAL",
    });
    expect(resolvePersonaProfileReturnView("SUBALTERNO")).toBe("personal");
    expect(resolvePersonaProfileReturnView("SUBOFICIAL")).toBe("suboficiales");
    expect(resolvePersonaProfileReturnView("OFICIAL")).toBe("oficiales");
  });

  it("conserva saldos y excluye filas sin movimientos", () => {
    expect(buildEquipmentSummaryFromHoja(null)).toEqual([]);
    expect(
      buildEquipmentSummaryFromHoja({
        matrix: [
          { equipo: "Z", entregaTotal: 1, devolucionTotal: -1 },
          { equipo: "A", entregaTotal: 2, devolucionTotal: 3 },
        ],
      }).map((row) => row.equipo)
    ).toEqual(["A", "Z"]);
    expect(
      buildEquipmentSummaryFromHoja({
        matrix: [
          { equipo: "Casco", entregaTotal: 3, devolucionTotal: 1 },
          { equipo: "Cero", entregaTotal: 0, devolucionTotal: 0 },
        ],
      })
    ).toEqual([{ equipo: "Casco", entregado: 3, devuelto: 2, saldo: 1, fuente: "REGISTROS" }]);
    expect(
      buildEquipmentSummaryFromPrestamos([
        prestamo,
        { ...prestamo, prestamoId: "p2", estado: "DEVUELTO" },
      ])
    ).toEqual([{ equipo: "Casco", entregado: 4, devuelto: 2, saldo: 2, fuente: "PRESTAMOS" }]);
  });

  it("mantiene entradas y devoluciones de préstamos en la cronología", () => {
    const rows = buildPersonaProfileTimeline(
      [registro, { ...registro, registroId: "r2", tipo: "DEVOLUCION", usuarioEntregaNombre: "" }],
      [
        prestamo,
        {
          ...prestamo,
          prestamoId: "p2",
          estado: "DEVUELTO",
          fechaDevolucion: "2026-01-02",
          usuarioRecibeDevolucionNombre: "Receptor",
        },
      ]
    );
    expect(rows.map((row) => row.tipo)).toEqual([
      "ENTREGA",
      "DEVOLUCION",
      "PRESTAMO",
      "PRESTAMO",
      "DEVOLUCION_PRESTAMO",
    ]);
    expect(rows[1].responsable).toBe("Usuario eliminado");
    expect(rows[4].responsable).toBe("Receptor");
  });
});

describe("Contrato compartido de fichas", () => {
  it("mantiene el contrato de autoservicio sin identificadores internos", () => {
    const rows = buildPersonaProfileTimeline(
      [{ ...registro, tipo: "AJUSTE", usuarioEntregaNombre: "" }],
      [{ ...prestamo, estado: "DEVUELTO", fechaDevolucion: "2026-01-02" }],
      "self"
    );
    expect(rows.map((row) => row.tipo)).toEqual(["ASIGNACION", "PRESTAMO", "DEVOLUCION_PRESTAMO"]);
    expect(rows[0].responsable).toBeNull();
    expect(rows[2].responsable).toBe("Operador");
    expect(
      buildPersonaProfileTimeline(
        [{ ...registro, usuarioEntregaId: "", usuarioEntregaNombre: "" }],
        []
      )[0].responsable
    ).toBeNull();
    for (const row of rows) expect(row).not.toHaveProperty("dbId");
  });

  it("conserva el identificador para uso interno y el responsable de auditoría", () => {
    const rows = buildPersonaProfileTimeline(
      [
        {
          ...registro,
          usuarioEntregaNombre: "",
          auditoria: {
            auditoriaId: "audit",
            createdAt: "2026-01-01",
            accion: "CREATE",
            usuarioId: "u",
            usuario: { usuarioId: "u", username: "audit-user", rol: "ADMIN" },
            detalle: null,
          },
        },
      ],
      []
    );
    expect(rows[0]).toMatchObject({ dbId: "r1", responsable: "audit-user" });
  });
});
