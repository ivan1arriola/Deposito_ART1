import type { OficialSuboficial, Personal, Talla } from "@/types/entities";
import type { MainView, PrestamoStockEntry, RegistroView } from "@/types/views";
import type {
  PersonaProfileEquipmentRow,
  PersonaProfileIdentity,
  PersonaProfileTimelineEntry,
  PersonaProfileTipo,
} from "@/app/components/views/PersonaProfileView";

export type HojaEntregaSnapshot = {
  matrix: Array<{
    equipo: string;
    entregaTotal: number;
    devolucionTotal: number;
  }>;
};

export type PersonaProfileReturnView = Extract<MainView, "personal" | "oficiales" | "suboficiales">;

export function resolvePersonaProfileReturnView(tipo: PersonaProfileTipo): PersonaProfileReturnView {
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
    .sort((left, right) =>
      left.equipo.localeCompare(right.equipo, "es", { sensitivity: "base" })
    );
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

export function buildPersonaProfileTimeline(
  registros: RegistroView[],
  prestamos: PrestamoStockEntry[]
): PersonaProfileTimelineEntry[] {
  const registrosTimeline = registros.map((registro) => ({
    id: `registro-${registro.registroId}`,
    dbId: registro.registroId,
    fecha: registro.fecha,
    tipo:
      registro.tipo === "ENTREGA"
        ? "ENTREGA"
        : registro.tipo === "DEVOLUCION"
          ? "DEVOLUCION"
          : "ASIGNACION",
    descripcion: `Registro ${registro.tipo.toLowerCase()} · ${registro.equipos.reduce((acc, equipo) => acc + equipo.cantidad, 0)} unidades`,
    responsable:
      registro.usuarioEntregaNombre?.trim() ||
      registro.auditoria?.usuario?.username ||
      (registro.usuarioEntregaId ? "Usuario eliminado" : null),
    estadoPrestamo: null,
    equipos: registro.equipos.map((equipo) => ({
      nombre: equipo.nombre,
      cantidad: equipo.cantidad,
    })),
  })) satisfies PersonaProfileTimelineEntry[];

  const prestamosTimeline = prestamos.flatMap((prestamo) => {
    const prestamoEntry: PersonaProfileTimelineEntry = {
      id: `prestamo-${prestamo.prestamoId}`,
      dbId: prestamo.prestamoId,
      fecha: prestamo.fechaPrestamo,
      tipo: "PRESTAMO",
      descripcion: `Préstamo ${prestamo.reciboNumero} · ${prestamo.estado.toLowerCase()}`,
      responsable: prestamo.usuarioEntregaNombre ?? null,
      estadoPrestamo: prestamo.estado,
      equipos: prestamo.equipos.map((equipo) => ({
        nombre: equipo.nombre,
        cantidad: equipo.cantidad,
      })),
    };

    if (!prestamo.fechaDevolucion) return [prestamoEntry];

    const devolucionEntry: PersonaProfileTimelineEntry = {
      id: `prestamo-devolucion-${prestamo.prestamoId}`,
      dbId: prestamo.prestamoId,
      fecha: prestamo.fechaDevolucion,
      tipo: "DEVOLUCION_PRESTAMO",
      descripcion: `Devolución de préstamo ${prestamo.reciboNumero}`,
      responsable:
        prestamo.usuarioRecibeDevolucionNombre ?? prestamo.usuarioEntregaNombre ?? null,
      estadoPrestamo: "DEVUELTO",
      equipos: prestamo.equipos.map((equipo) => ({
        nombre: equipo.nombre,
        cantidad: equipo.cantidad,
      })),
    };

    return [prestamoEntry, devolucionEntry];
  });

  return [...registrosTimeline, ...prestamosTimeline];
}
