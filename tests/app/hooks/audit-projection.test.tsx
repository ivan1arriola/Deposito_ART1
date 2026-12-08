// @vitest-environment jsdom

import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { AuditoriaRecord } from "@/types/entities";
import {
  AUDIT_USER_FILTER_ALL,
  filterAuditRecords,
  useAuditProjection,
} from "@/app/hooks/home/auditProjection";

const base: AuditoriaRecord = {
  auditoriaId: "a",
  usuarioId: null,
  usuario: null,
  accion: "CREATE",
  entidad: "REGISTRO",
  entidadId: null,
  detalle: null,
  createdAt: "2026-01-01",
};

const staff: AuditoriaRecord = {
  ...base,
  auditoriaId: "b",
  usuarioId: "u",
  usuario: {
    usuarioId: "u",
    username: "operador",
    nombre: "Ana",
    apellido: "Sosa",
    rango: { abreviacion: "Tte." },
    rol: "ADMIN",
  },
};

const personal: AuditoriaRecord = {
  ...base,
  auditoriaId: "c",
  entidad: "AUTH",
  detalle: { accountType: "PERSONAL", ci: "12345678", nombre: "José", grado: "Soldado" },
};

describe("Proyección de auditoría", () => {
  const records = [base, staff, personal];

  it("conserva el orden, la referencia original y el filtro de entidad", () => {
    expect(filterAuditRecords(records, "TODOS", AUDIT_USER_FILTER_ALL)).toBe(records);
    expect(filterAuditRecords(records, "MOVIMIENTOS", "")).toEqual([base, staff]);
    expect(filterAuditRecords(records, "AUTENTICACION", "")).toEqual([personal]);
  });

  it.each(["operador", "ana sosa", "tte.", "  OPERADOR  "])(
    "encuentra usuarios del sistema por %s",
    (query) => {
      expect(filterAuditRecords(records, "TODOS", query)).toEqual([staff]);
    }
  );

  it.each(["123456", "josé", "soldado"])("encuentra personal por %s", (query) => {
    expect(filterAuditRecords(records, "TODOS", query)).toEqual([personal]);
  });

  it("distingue eventos del sistema de cuentas personales y usuarios", () => {
    expect(filterAuditRecords(records, "TODOS", "__SYSTEM__")).toEqual([base]);
    expect(filterAuditRecords(records, "TODOS", "sistema")).toEqual([base]);
    expect(filterAuditRecords(records, "TODOS", "inexistente")).toEqual([]);
    expect(
      filterAuditRecords(
        [
          { ...base, detalle: [] },
          { ...base, detalle: "texto" },
        ],
        "TODOS",
        "__SYSTEM__"
      )
    ).toHaveLength(2);
  });

  it("mantiene paginación segura cuando se reduce el resultado", () => {
    const { result } = renderHook(() =>
      useAuditProjection(records, "MOVIMIENTOS", AUDIT_USER_FILTER_ALL, 9, 1)
    );
    expect(result.current.auditTotalPages).toBe(2);
    expect(result.current.auditoriaFiltradaPaginada).toEqual([staff]);
    expect(result.current.auditUserOptions).toEqual([]);
  });
});
