import type { OficialSuboficial, Personal, Talla } from "@/types/entities";
import type { MainView } from "@/types/views";
import type {
  PersonaProfileIdentity,
  PersonaProfileTipo,
} from "@/app/components/views/PersonaProfileView";

export type PersonaProfileReturnView = Extract<MainView, "personal" | "oficiales" | "suboficiales">;

export function resolvePersonaProfileReturnView(
  tipo: PersonaProfileTipo
): PersonaProfileReturnView {
  if (tipo === "OFICIAL") return "oficiales";
  if (tipo === "SUBOFICIAL") return "suboficiales";
  return "personal";
}

export function buildSubalternoProfileIdentity(persona: Personal): PersonaProfileIdentity {
  return {
    ci: persona.ci,
    tipo: "SUBALTERNO",
    apellido: [persona.apellido1, persona.apellido2].filter(Boolean).join(" ").trim(),
    nombre: [persona.nombre1, persona.nombre2].filter(Boolean).join(" ").trim(),
    gradoAbreviacion: persona.rango.abreviacion,
    gradoNombre: persona.rango.nombreCompleto,
    bateriaNombre: persona.bateria?.nombre ?? null,
    telefonoContacto: persona.telefonoContacto,
    mailReferencia: null,
    esReingreso: persona.esReingreso,
    fechaIngreso: persona.fechaIngreso,
    fechaIngresoOriginal: persona.fechaIngresoOriginal,
    tallas: persona.tallas,
  };
}

export function buildOficialSuboficialProfileIdentity(
  registro: OficialSuboficial
): PersonaProfileIdentity {
  return {
    ci: registro.ci,
    tipo: registro.tipo,
    apellido: registro.apellido,
    nombre: registro.nombre,
    gradoAbreviacion: registro.gradoMando.abreviacion,
    gradoNombre: registro.gradoMando.nombreCompleto,
    bateriaNombre: null,
    telefonoContacto: registro.telefonoContacto,
    mailReferencia: null,
    esReingreso: null,
    fechaIngreso: null,
    fechaIngresoOriginal: null,
    tallas: registro.tallas as Talla[],
  };
}

export {
  buildEquipmentSummaryFromHoja,
  buildEquipmentSummaryFromPrestamos,
  type HojaEntregaSnapshot,
} from "@/lib/persona-profile/summary";
export { buildPersonaProfileTimeline } from "@/lib/persona-profile/timeline";
