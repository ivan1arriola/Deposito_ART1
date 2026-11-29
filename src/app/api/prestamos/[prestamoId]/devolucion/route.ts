import { NextResponse } from "next/server";
import { TipoMovimiento } from "@/generated/prisma/client";
import { executeRegistrarDevolucion } from "@/lib/prestamos/registrar-devolucion";
import { createPrestamoDevolucionRepository } from "@/lib/prestamos/createPrestamoDevolucionRepository";
import type { DevolucionEquipoInput } from "@/lib/prestamos/DevolucionEquipoInput";
import { prisma } from "@/lib/prisma";
import { authorizeRequest } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { notificarMovimiento } from "@/lib/notificaciones/notificarMovimiento";
import { resolvePrestamoState } from "@/lib/prestamos/resolvePrestamoState";
import {
  dateInputToDate,
  formatDateOnlyForDisplay,
  formatDateOnlyFromDate,
  getTodayDateInput,
  isDateInputAfter,
  isDateInputAfterToday,
} from "@/lib/date-helpers";
import {
  prestamoInclude,
  serializePrestamoWithActuante,
  totalUnidadesPrestamo,
} from "@/lib/prestamos";
import {
  ensurePrestamoActuanteCompatibility,
  fetchPrestamoActuanteByMovimientoIds,
} from "@/lib/prestamo-actuante";

type DevolucionPrestamoPayload = {
  fechaDevolucion?: string;
  equipos?: Array<{
    equipoId: string | number;
    estadoDevolucion?: string;
    comentarioDevolucion?: string;
  }>;
};

function parsePrestamoId(raw: string) {
  try {
    return BigInt(raw);
  } catch {
    return null;
  }
}

function parseFechaDevolucion(value: unknown) {
  const raw = String(value ?? "").trim();
  if (!raw) return dateInputToDate(getTodayDateInput());
  return dateInputToDate(raw);
}

function parseBigIntId(value: unknown) {
  if (typeof value === "bigint") return value;
  const raw = String(value ?? "").trim();
  if (!/^\d+$/.test(raw)) return null;
  return BigInt(raw);
}

function parseEstadoEquipoPrestamo(value: unknown) {
  const raw = String(value ?? "")
    .trim()
    .toUpperCase();
  if (raw === "NUEVO") return "NUEVO";
  if (raw === "BUENO") return "BUENO";
  if (raw === "REGULAR") return "REGULAR";
  if (raw === "MALO") return "MALO";
  return null;
}

export async function PUT(request: Request, context: { params: Promise<{ prestamoId: string }> }) {
  const auth = await authorizeRequest(request, "write_data");
  if (!auth.ok) return auth.response;
  await ensurePrestamoActuanteCompatibility();

  const { prestamoId: prestamoIdParam } = await context.params;
  const prestamoId = parsePrestamoId(prestamoIdParam);
  if (!prestamoId) {
    return NextResponse.json({ error: "prestamoId inválido." }, { status: 400 });
  }

  const body = (await request.json()) as DevolucionPrestamoPayload;
  const fechaDevolucionInput = body.fechaDevolucion?.trim() || getTodayDateInput();
  const fechaDevolucion = parseFechaDevolucion(body.fechaDevolucion);
  if (!fechaDevolucion) {
    return NextResponse.json({ error: "fechaDevolucion inválida." }, { status: 400 });
  }
  if (isDateInputAfterToday(fechaDevolucionInput)) {
    return NextResponse.json(
      { error: "La fecha de devolución no puede ser futura." },
      { status: 400 }
    );
  }

  const existing = await prisma.movimiento.findUnique({
    where: { movimientoId: prestamoId },
    include: prestamoInclude,
  });

  if (!existing || existing.tipo !== TipoMovimiento.PRESTAMO) {
    return NextResponse.json({ error: "Préstamo no encontrado." }, { status: 404 });
  }

  const state = resolvePrestamoState(existing.prestamoActivo, existing.prestamoHistorial);
  if (state.kind !== "ACTIVO") {
    return NextResponse.json({ error: state.errorDevolucion }, { status: 409 });
  }
  const activo = state.activo;

  const fechaPrestamoDisplay = formatDateOnlyFromDate(existing.fecha);
  if (fechaPrestamoDisplay && isDateInputAfter(fechaPrestamoDisplay, fechaDevolucionInput)) {
    return NextResponse.json(
      { error: "La fecha de devolución no puede ser anterior a la fecha del préstamo." },
      { status: 400 }
    );
  }

  const devolucionInputByEquipoId = new Map<string, DevolucionEquipoInput>();
  if (Array.isArray(body.equipos)) {
    for (const equipo of body.equipos) {
      const equipoId = parseBigIntId(equipo.equipoId);
      const estadoDevolucion = parseEstadoEquipoPrestamo(equipo.estadoDevolucion) ?? "NUEVO";
      const comentarioDevolucion = String(equipo.comentarioDevolucion ?? "").trim();
      if (!equipoId) {
        return NextResponse.json({ error: "equipos: equipoId inválido." }, { status: 400 });
      }
      const key = equipoId.toString();
      devolucionInputByEquipoId.set(key, { estadoDevolucion, comentarioDevolucion });
    }
  }

  try {
    await prisma.$transaction(
      async (tx) => {
        await executeRegistrarDevolucion(createPrestamoDevolucionRepository(tx), {
          existing,
          devolucionInputByEquipoId,
          fechaDevolucion,
          usuarioId: auth.user.usuarioId,
        });
      },
      { timeout: 15_000 }
    );

    const updated = await prisma.movimiento.findUniqueOrThrow({
      where: { movimientoId: existing.movimientoId },
      include: prestamoInclude,
    });

    await logAudit({
      usuarioId: auth.user.usuarioId,
      accion: "UPDATE",
      entidad: "PRESTAMO",
      entidadId: updated.movimientoId.toString(),
      detalle: {
        evento: "PRESTAMO_DEVUELTO",
        reciboNumero: updated.prestamoHistorial?.reciboNumero ?? activo.reciboNumero,
        fechaPrestamo: formatDateOnlyFromDate(updated.fecha),
        fechaEstimadaDevolucionTexto:
          updated.prestamoHistorial?.fechaEstimadaDevolucionTexto ??
          activo.fechaEstimadaDevolucionTexto ??
          null,
        fechaDevolucion: formatDateOnlyForDisplay(fechaDevolucionInput),
        totalEquipos: updated.equipos.length,
        totalUnidades: totalUnidadesPrestamo(updated),
        usuarioRecibeDevolucionId: auth.user.usuarioId,
        equipos: updated.equipos.map((equipo) => ({
          equipoId: equipo.equipo.equipoId.toString(),
          nombre: equipo.equipo.nombre,
          cantidad: equipo.cantidad,
          estadoEntrega: equipo.estadoEntrega,
          comentarioEntrega: equipo.comentarioEntrega,
          estadoDevolucion: equipo.estadoDevolucion,
          comentarioDevolucion: equipo.comentarioDevolucion,
        })),
      },
    });

    const actorLabel = `${auth.user.grado} ${auth.user.apellido}, ${auth.user.nombre}`
      .replace(/\s+/g, " ")
      .trim();
    const resumenItems = updated.equipos
      .slice(0, 4)
      .map((equipo) => `${equipo.equipo.nombre} x${equipo.cantidad}`)
      .join(", ");
    const resumenItemsLine = updated.equipos.length > 4 ? `${resumenItems}, ...` : resumenItems;

    const destinatarioPersonalCi = updated.destinatarioPersonal?.personal.ci ?? null;

    await notificarMovimiento({
      push: [
        {
          usuarioId: auth.user.usuarioId,
          username: auth.user.username,
          nombre: auth.user.nombre,
          apellido: auth.user.apellido,
          rol: auth.user.rol,
        },
        `Devolución de préstamo ${updated.movimientoId.toString()}.`,
        `/api/prestamos/${encodeURIComponent(updated.movimientoId.toString())}/recibo`,
      ],
      email: destinatarioPersonalCi
        ? {
            request,
            ci: destinatarioPersonalCi,
            subject: "Notificación de devolución - Sistema de Depósito General - Artillería 1",
            headline: "Se registró la devolución de un préstamo en tu ficha.",
            detailLines: [
              `Recibo: ${updated.prestamoHistorial?.reciboNumero ?? activo.reciboNumero}`,
              `Fecha de devolución: ${formatDateOnlyForDisplay(fechaDevolucionInput)}`,
              `Total de unidades: ${totalUnidadesPrestamo(updated)}`,
              `Equipos: ${resumenItemsLine}`,
            ],
            actorLabel,
            portalPath: "/",
          }
        : null,
    });

    const actuanteByMovimientoId = await fetchPrestamoActuanteByMovimientoIds([
      updated.movimientoId,
    ]);
    return NextResponse.json(serializePrestamoWithActuante(updated, actuanteByMovimientoId));
  } catch {
    return NextResponse.json(
      { error: "No se pudo registrar la devolución del préstamo." },
      { status: 500 }
    );
  }
}
