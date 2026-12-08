import { moveIdInOrder } from "@/lib/array-utils";
import { compareEquiposByTipoAndOrder } from "@/lib/equipo-sort";
import { GENERAL_TIPO_EQUIPO_CLAVE } from "@/lib/equipo-tipos";
import type { Equipo, EquipoTipo } from "@/types/entities";

export function buildTiposEquipoOptions(
  equipos: Equipo[],
  tiposEquipo: EquipoTipo[]
): EquipoTipo[] {
  const baseTipos =
    tiposEquipo.length > 0
      ? tiposEquipo
      : [
          {
            tipoEquipoId: null,
            clave: GENERAL_TIPO_EQUIPO_CLAVE,
            nombre: "General",
            orden: 0,
            esGeneral: true,
          },
        ];

  const byKey = new Map(baseTipos.map((tipo) => [tipo.clave, tipo]));
  for (const equipo of equipos) {
    if (byKey.has(equipo.tipo)) continue;
    byKey.set(equipo.tipo, {
      tipoEquipoId: equipo.tipoEquipoId ?? null,
      clave: equipo.tipo,
      nombre: equipo.tipoLabel ?? equipo.tipo,
      orden: typeof equipo.tipoOrden === "number" ? equipo.tipoOrden : byKey.size,
      esGeneral: equipo.tipo === GENERAL_TIPO_EQUIPO_CLAVE,
    });
  }

  return Array.from(byKey.values()).sort((left, right) => {
    if (left.orden !== right.orden) return left.orden - right.orden;
    return left.nombre.localeCompare(right.nombre, "es", { sensitivity: "base" });
  });
}

export function countEquiposPorTipo(equipos: Equipo[]) {
  const next = new Map<number, number>();

  for (const equipo of equipos) {
    if (equipo.tipoEquipoId === null || equipo.tipoEquipoId === undefined) continue;
    next.set(equipo.tipoEquipoId, (next.get(equipo.tipoEquipoId) ?? 0) + 1);
  }

  return next;
}

export function orderEquipos(equipos: Equipo[]) {
  return [...equipos].sort(compareEquiposByTipoAndOrder);
}

export function groupEquipoIds(equipos: Equipo[], tiposEquipoOptions: EquipoTipo[]) {
  const next = new Map<string, Set<string>>();
  for (const tipo of tiposEquipoOptions) {
    next.set(
      tipo.clave,
      new Set(
        equipos.filter((equipo) => equipo.tipo === tipo.clave).map((equipo) => equipo.equipoId)
      )
    );
  }
  return next;
}

export function applyEquipoOrder(equipos: Equipo[], draftIds: string[] | null) {
  if (!draftIds) return equipos;
  const activeById = new Map(equipos.map((equipo) => [equipo.equipoId, equipo]));
  return draftIds
    .map((equipoId) => activeById.get(equipoId))
    .filter((equipo): equipo is Equipo => equipo !== undefined);
}

export function hasEquipoOrderChanges(equipos: Equipo[], draftIds: string[] | null) {
  if (!draftIds) return false;
  const currentActiveIds = equipos.map((equipo) => equipo.equipoId);
  if (draftIds.length !== currentActiveIds.length) return true;
  return draftIds.some((equipoId, index) => equipoId !== currentActiveIds[index]);
}

export function moveEquipoByDirection(
  currentOrder: string[],
  equipoId: string,
  direction: "up" | "down"
) {
  const currentIndex = currentOrder.indexOf(equipoId);
  if (currentIndex < 0) return currentOrder;
  const targetIndex = direction === "up" ? currentIndex - 1 : currentIndex + 1;
  if (targetIndex < 0 || targetIndex >= currentOrder.length) return currentOrder;
  return moveIdInOrder(currentOrder, currentIndex, targetIndex);
}

export function moveEquipoToPosition(
  currentOrder: string[],
  equipoId: string,
  nextPosition: number
) {
  const currentIndex = currentOrder.indexOf(equipoId);
  const targetIndex = nextPosition - 1;
  if (
    currentIndex < 0 ||
    targetIndex < 0 ||
    targetIndex >= currentOrder.length ||
    currentIndex === targetIndex
  ) {
    return currentOrder;
  }
  return moveIdInOrder(currentOrder, currentIndex, targetIndex);
}
