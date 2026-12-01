import { describe, expect, it } from "vitest";

import {
  normalizeRecintoClase,
  resolveDestinatarioMovimiento,
} from "@/lib/movimiento-destinatario";

describe("movimiento-destinatario", () => {
  it("normaliza la clase del recinto", () => {
    expect(normalizeRecintoClase("externo")).toBe("EXTERNO");
    expect(normalizeRecintoClase("interno")).toBe("INTERNO");
    expect(normalizeRecintoClase("")).toBe("INTERNO");
  });

  it("resume destinatarios de recinto sin CI", () => {
    const destinatario = resolveDestinatarioMovimiento({
      destinatarioRecinto: {
        clase: "EXTERNO",
        nombre: "Ministerio de Defensa",
      },
    });

    expect(destinatario).not.toBeNull();
    expect(destinatario?.tipo).toBe("RECINTO");
    expect(destinatario?.clase).toBe("EXTERNO");
    expect(destinatario?.ci).toBe("");
    expect(destinatario?.perfilCi).toBeNull();
    expect(destinatario?.etiqueta).toBe("Ministerio de Defensa");
  });
  it("mantiene la prioridad de personal sobre externo y recinto", () => {
    const destinatario = resolveDestinatarioMovimiento({
      destinatarioPersonal: {
        personal: {
          ci: "12345678",
          apellido1: "Pérez",
          apellido2: null,
          nombre1: "Ana",
          nombre2: null,
          rango: { abreviacion: "Sgto.", tipo: "SUBALTERNO" },
        },
      },
      destinatarioExterno: {
        personaExterna: {
          ci: "87654321",
          grado: "Cap.",
          nombre: "Juan",
          apellido: "García",
          unidadDestino: "Otra unidad",
        },
      },
      destinatarioRecinto: { clase: "EXTERNO", nombre: "Recinto" },
    });

    expect(destinatario).toMatchObject({
      clase: "INTERNO",
      tipo: "PERSONAL",
      perfilCi: "12345678",
      nombre: "Pérez, Ana",
    });
  });

  it("mantiene la prioridad de externo sobre recinto", () => {
    const destinatario = resolveDestinatarioMovimiento({
      destinatarioExterno: {
        personaExterna: {
          ci: "87654321",
          grado: "Cap.",
          nombre: "Juan",
          apellido: "García",
          unidadDestino: "Otra unidad",
        },
      },
      destinatarioRecinto: { clase: "INTERNO", nombre: "Recinto" },
    });

    expect(destinatario).toMatchObject({
      clase: "EXTERNO",
      tipo: "EXTERNO",
      perfilCi: null,
      unidadDestino: "Otra unidad",
    });
  });

  it("clasifica un recinto interno sin convertirlo en persona externa", () => {
    expect(
      resolveDestinatarioMovimiento({
        destinatarioRecinto: { clase: "INTERNO", nombre: "Depósito" },
      })
    ).toMatchObject({
      clase: "INTERNO",
      tipo: "RECINTO",
      perfilCi: null,
      grado: "Recinto interno",
      unidadDestino: "Dentro de la unidad",
    });
  });

  it("devuelve null cuando ningún responsable reconoce el destinatario", () => {
    expect(resolveDestinatarioMovimiento({})).toBeNull();
    expect(
      resolveDestinatarioMovimiento({
        destinatarioPersonal: null,
        destinatarioExterno: null,
        destinatarioRecinto: null,
      })
    ).toBeNull();
  });
});
