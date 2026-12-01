import { describe, expect, it } from "vitest";
import type { OficialSuboficial, Personal } from "@/types/entities";
import { buildActuanteOptions } from "@/app/components/views/prestamos/buildActuanteOptions";
import { buildDestinatarioOptions } from "@/app/components/views/prestamos/buildDestinatarioOptions";
import { ESTADO_OPTIONS } from "@/app/components/views/prestamos/estado-options";
import { prestamoClaseLabel } from "@/app/components/views/prestamos/prestamoClaseLabel";
import { reciboHref } from "@/app/components/views/prestamos/reciboHref";
import * as stock from "@/app/components/views/stock/utils";
import * as formularios from "@/app/components/views/formularios-prestamos/utils";

const personal = [
  {
    ci: "1",
    apellido1: "Zapata",
    apellido2: null,
    nombre1: "Luis",
    nombre2: null,
    rango: { abreviacion: "Sgto. 1º" },
  },
  {
    ci: "2",
    apellido1: "Álvarez",
    apellido2: null,
    nombre1: "Ana",
    nombre2: null,
    rango: { abreviacion: "Sdo." },
  },
  {
    ci: "3",
    apellido1: "Pérez",
    apellido2: null,
    nombre1: "Eva",
    nombre2: null,
    rango: { abreviacion: "Sargento" },
  },
] as Personal[];

const mandos = [
  {
    ci: "1",
    apellido: "Zapata",
    nombre: "Luis",
    tipo: "SUBOFICIAL",
    gradoMando: { abreviacion: "Subof." },
  },
  {
    ci: "4",
    apellido: "Gómez",
    nombre: "José",
    tipo: "OFICIAL",
    gradoMando: { abreviacion: "Tte." },
  },
] as OficialSuboficial[];

describe("Selectores compartidos de préstamos", () => {
  it("ordena subalternos por apellido y mantiene las categorías separadas", () => {
    const subalternos = buildDestinatarioOptions("PERSONAL", personal, mandos);
    expect(subalternos.map((option) => option.ci)).toEqual(["2", "3", "1"]);
    expect(buildDestinatarioOptions("OFICIAL", personal, mandos)).toEqual([
      { ci: "4", label: "Tte. Gómez, José" },
    ]);
    expect(buildDestinatarioOptions("SUBOFICIAL", personal, mandos)).toEqual([
      { ci: "1", label: "Subof. Zapata, Luis" },
    ]);
    expect(personal.map((persona) => persona.ci)).toEqual(["1", "2", "3"]);
  });

  it("incluye mandos y sargentos, excluye otros grados y prioriza mandos por CI", () => {
    const options = buildActuanteOptions(mandos, personal);
    expect(options.map((option) => option.ci)).toEqual(["3", "1", "4"]);
    expect(options.find((option) => option.ci === "1")?.label).toBe("Subof. Zapata, Luis");
    expect(buildActuanteOptions([], personal).map((option) => option.ci)).toEqual(["3", "1"]);
  });

  it("preserva etiquetas, estados, codificación de recibos y exportaciones existentes", () => {
    expect(prestamoClaseLabel("INTERNO")).toBe("Préstamo interno");
    expect(prestamoClaseLabel("EXTERNO")).toBe("Préstamo externo");
    expect(prestamoClaseLabel("PENDIENTE")).toBe("Destinatario pendiente");
    expect(ESTADO_OPTIONS).toEqual(["NUEVO", "BUENO", "REGULAR", "MALO"]);
    expect(reciboHref("a/b")).toBe("/api/prestamos/a%2Fb/recibo");
    for (const legacy of [stock, formularios]) {
      expect(legacy.buildActuanteOptions).toBe(buildActuanteOptions);
      expect(legacy.buildDestinatarioOptions).toBe(buildDestinatarioOptions);
      expect(legacy.ESTADO_OPTIONS).toBe(ESTADO_OPTIONS);
      expect(legacy.prestamoClaseLabel).toBe(prestamoClaseLabel);
      expect(legacy.reciboHref).toBe(reciboHref);
    }
  });
});
