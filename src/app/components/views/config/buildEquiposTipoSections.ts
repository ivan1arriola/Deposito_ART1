import { compareEquiposByTipoAndName } from "@/lib/equipo-sort";
import type { Equipo, EquipoTipo } from "@/types/entities";

export function buildEquiposTipoSections(input: {
  tiposEquipo: EquipoTipo[];
  equipos: Equipo[];
  activos: Equipo[];
  inactivos: Equipo[];
}) {
  const alphabetic = [...input.equipos].sort(compareEquiposByTipoAndName);
  return input.tiposEquipo.map((tipo) => {
    const ofTipo = (items: Equipo[]) => items.filter((equipo) => equipo.tipo === tipo.clave);
    const activeItems = ofTipo(input.activos);
    const inactiveItems = ofTipo(input.inactivos);
    return {
      key: tipo.clave,
      label: tipo.esGeneral ? "Generales" : tipo.nombre,
      alphabeticLabel: tipo.esGeneral ? "Equipos Generales" : tipo.nombre,
      alphabeticItems: ofTipo(alphabetic),
      activeItems,
      inactiveItems,
      activeOrderById: new Map(activeItems.map((equipo, index) => [equipo.equipoId, index])),
      inactiveOrderById: new Map(inactiveItems.map((equipo, index) => [equipo.equipoId, index])),
    };
  });
}
