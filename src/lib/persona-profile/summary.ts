import type { PrestamoStockEntry } from "@/types/views";

export type HojaEntregaSnapshot = {
  matrix: Array<{ equipo: string; entregaTotal: number; devolucionTotal: number }>;
};

type PersonaProfileEquipmentRow = {
  equipo: string;
  entregado: number;
  devuelto: number;
  saldo: number;
  fuente: "REGISTROS" | "PRESTAMOS";
};

export function buildEquipmentSummaryFromHoja(
  hojaSnapshot: HojaEntregaSnapshot | null
): PersonaProfileEquipmentRow[] {
  if (!hojaSnapshot) return [];
  return hojaSnapshot.matrix
    .map((row) => {
      const entregado = row.entregaTotal;
      const saldo = Math.max(row.devolucionTotal, 0);
      const devuelto = Math.max(entregado - saldo, 0);
      return {
        equipo: row.equipo,
        entregado,
        devuelto,
        saldo,
        fuente: "REGISTROS" as const,
      };
    })
    .filter((row) => row.entregado > 0 || row.saldo > 0)
    .sort((left, right) => left.equipo.localeCompare(right.equipo, "es", { sensitivity: "base" }));
}

export function buildEquipmentSummaryFromPrestamos(
  prestamos: PrestamoStockEntry[]
): PersonaProfileEquipmentRow[] {
  const prestadoMap = new Map<string, number>();
  const devueltoMap = new Map<string, number>();
  const saldoMap = new Map<string, number>();

  for (const prestamo of prestamos) {
    for (const equipo of prestamo.equipos) {
      prestadoMap.set(equipo.nombre, (prestadoMap.get(equipo.nombre) ?? 0) + equipo.cantidad);
      if (prestamo.estado === "DEVUELTO") {
        devueltoMap.set(equipo.nombre, (devueltoMap.get(equipo.nombre) ?? 0) + equipo.cantidad);
      } else {
        saldoMap.set(equipo.nombre, (saldoMap.get(equipo.nombre) ?? 0) + equipo.cantidad);
      }
    }
  }

  return Array.from(new Set([...prestadoMap.keys(), ...devueltoMap.keys(), ...saldoMap.keys()]))
    .sort((left, right) => left.localeCompare(right, "es", { sensitivity: "base" }))
    .map((equipo) => ({
      equipo,
      entregado: prestadoMap.get(equipo) ?? 0,
      devuelto: devueltoMap.get(equipo) ?? 0,
      saldo: saldoMap.get(equipo) ?? 0,
      fuente: "PRESTAMOS" as const,
    }))
    .filter((row) => row.entregado > 0 || row.saldo > 0);
}
