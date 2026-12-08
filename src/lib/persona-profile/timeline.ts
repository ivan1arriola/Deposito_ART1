import type { PrestamoStockEntry, RegistroView } from "@/types/views";

type TimelineEntry = {
  id: string;
  dbId?: string;
  fecha: string;
  tipo: "ENTREGA" | "DEVOLUCION" | "ASIGNACION" | "PRESTAMO" | "DEVOLUCION_PRESTAMO";
  descripcion: string;
  responsable: string | null;
  estadoPrestamo: "PENDIENTE" | "DEVUELTO" | null;
  equipos: Array<{ nombre: string; cantidad: number }>;
};

type TimelineAudience = "staff" | "self";

function recordType(tipo: RegistroView["tipo"]): TimelineEntry["tipo"] {
  if (tipo === "ENTREGA" || tipo === "DEVOLUCION") return tipo;
  return "ASIGNACION";
}

function recordResponsible(registro: RegistroView, audience: TimelineAudience) {
  const name = registro.usuarioEntregaNombre?.trim();
  if (name) return name;
  if (audience === "self") return null;
  return (
    registro.auditoria?.usuario?.username ||
    (registro.usuarioEntregaId ? "Usuario eliminado" : null)
  );
}

function databaseId(audience: TimelineAudience, dbId: string) {
  return audience === "staff" ? { dbId } : {};
}

function equipmentRows(equipos: Array<{ nombre: string; cantidad: number }>) {
  return equipos.map(({ nombre, cantidad }) => ({ nombre, cantidad }));
}

function recordEntry(registro: RegistroView, audience: TimelineAudience): TimelineEntry {
  return {
    id: `registro-${registro.registroId}`,
    ...databaseId(audience, registro.registroId),
    fecha: registro.fecha,
    tipo: recordType(registro.tipo),
    descripcion: `Registro ${registro.tipo.toLowerCase()} · ${registro.equipos.reduce((acc, equipo) => acc + equipo.cantidad, 0)} unidades`,
    responsable: recordResponsible(registro, audience),
    estadoPrestamo: null,
    equipos: equipmentRows(registro.equipos),
  };
}

function loanEntries(prestamo: PrestamoStockEntry, audience: TimelineAudience): TimelineEntry[] {
  const common = databaseId(audience, prestamo.prestamoId);
  const entry: TimelineEntry = {
    id: `prestamo-${prestamo.prestamoId}`,
    ...common,
    fecha: prestamo.fechaPrestamo,
    tipo: "PRESTAMO",
    descripcion: `Préstamo ${prestamo.reciboNumero} · ${prestamo.estado.toLowerCase()}`,
    responsable: prestamo.usuarioEntregaNombre ?? null,
    estadoPrestamo: prestamo.estado,
    equipos: equipmentRows(prestamo.equipos),
  };

  if (!prestamo.fechaDevolucion) return [entry];

  return [
    entry,
    {
      id: `prestamo-devolucion-${prestamo.prestamoId}`,
      ...common,
      fecha: prestamo.fechaDevolucion,
      tipo: "DEVOLUCION_PRESTAMO",
      descripcion: `Devolución de préstamo ${prestamo.reciboNumero}`,
      responsable: prestamo.usuarioRecibeDevolucionNombre ?? prestamo.usuarioEntregaNombre ?? null,
      estadoPrestamo: "DEVUELTO",
      equipos: equipmentRows(prestamo.equipos),
    },
  ];
}

export function buildPersonaProfileTimeline(
  registros: RegistroView[],
  prestamos: PrestamoStockEntry[],
  audience: TimelineAudience = "staff"
): TimelineEntry[] {
  return [
    ...registros.map((registro) => recordEntry(registro, audience)),
    ...prestamos.flatMap((prestamo) => loanEntries(prestamo, audience)),
  ];
}
