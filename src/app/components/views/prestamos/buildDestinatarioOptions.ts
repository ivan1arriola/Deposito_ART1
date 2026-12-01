import { apellidosLabel, nombresLabel } from "@/lib/formatters";
import type { OficialSuboficial, Personal } from "@/types/entities";
import type { PrestamoDraft } from "@/types/forms";

export function buildDestinatarioOptions(
  destinatarioTipo: PrestamoDraft["destinatarioTipo"],
  personal: Personal[],
  oficialesSuboficiales: OficialSuboficial[]
) {
  if (destinatarioTipo === "PERSONAL") {
    return [...personal]
      .sort((a, b) =>
        `${apellidosLabel(a)} ${nombresLabel(a)}`.localeCompare(
          `${apellidosLabel(b)} ${nombresLabel(b)}`,
          "es",
          {
            sensitivity: "base",
          }
        )
      )
      .map((persona) => ({
        ci: persona.ci,
        label: `${persona.rango.abreviacion} ${apellidosLabel(persona)}, ${nombresLabel(persona)}`,
      }));
  }

  return oficialesSuboficiales
    .filter((registro) =>
      destinatarioTipo === "OFICIAL" ? registro.tipo === "OFICIAL" : registro.tipo === "SUBOFICIAL"
    )
    .slice()
    .sort((a, b) =>
      `${a.apellido} ${a.nombre}`.localeCompare(`${b.apellido} ${b.nombre}`, "es", {
        sensitivity: "base",
      })
    )
    .map((registro) => ({
      ci: registro.ci,
      label: `${registro.gradoMando.abreviacion} ${registro.apellido}, ${registro.nombre}`,
    }));
}
