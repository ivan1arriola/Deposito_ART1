import { NextResponse } from "next/server";
import { Prisma, TipoMovimiento, TipoPersonal } from "@/generated/prisma/client";
import { authorizeRequest } from "@/lib/auth";
import { formatDateOnlyFromDate, formatDateTimeForDisplay } from "@/lib/date-helpers";
import { getHojaEntregaData } from "@/lib/hoja-entrega-data";
import { getPersonalSelfContact } from "@/lib/personal-auth";
import {
  ensurePrestamoActuanteCompatibility,
  fetchPrestamoActuanteByMovimientoIds,
} from "@/lib/prestamo-actuante";
import { prestamoInclude, serializePrestamoWithActuante } from "@/lib/prestamos";
import { prisma } from "@/lib/prisma";
import {
  buildEquipmentSummaryFromHoja,
  buildEquipmentSummaryFromPrestamos,
} from "@/lib/persona-profile/summary";
import { buildPersonaProfileTimeline } from "@/lib/persona-profile/timeline";
import {
  MOVIMIENTO_TIPO_DEVOLUCION,
  MOVIMIENTO_TIPO_ENTREGA,
  MOVIMIENTO_TIPOS_REGISTRO,
} from "@/lib/tipo-movimiento";

type PersonaProfileTipo = "SUBALTERNO" | "OFICIAL" | "SUBOFICIAL";
const PERSONAL_PROFILE_SELECT = {
  ci: true,
  apellido1: true,
  apellido2: true,
  nombre1: true,
  nombre2: true,
  telefonoContacto: true,
  esReingreso: true,
  fechaIngreso: true,
  fechaIngresoOriginal: true,
  rango: {
    select: {
      tipo: true,
      abreviacion: true,
      nombreCompleto: true,
    },
  },
  bateria: {
    select: {
      nombre: true,
    },
  },
  tallas: {
    include: {
      tallaTipo: {
        select: {
          nombre: true,
        },
      },
    },
    orderBy: {
      tallaTipoId: "asc",
    },
  },
} as const satisfies Prisma.PersonalSelect;

function mapPersonalTipo(tipo: TipoPersonal): PersonaProfileTipo {
  if (tipo === TipoPersonal.SUBALTERNO) return "SUBALTERNO";
  if (tipo === TipoPersonal.OFICIAL) return "OFICIAL";
  return "SUBOFICIAL";
}

function joinName(primary: string, secondary: string | null) {
  return `${primary} ${secondary ?? ""}`.replace(/\s+/g, " ").trim();
}

function formatUsuarioMovimientoLabel(usuario: {
  rango: { abreviacion: string } | null;
  apellido: string;
  nombre: string;
  username: string;
}) {
  const label = `${usuario.rango?.abreviacion ?? ""} ${usuario.apellido}, ${usuario.nombre}`
    .replace(/\s+/g, " ")
    .trim();
  return label || usuario.username;
}

export async function GET(request: Request) {
  const auth = await authorizeRequest(request, "read_own_data");
  if (!auth.ok) return auth.response;

  if (auth.user.accountType !== "PERSONAL" || !auth.user.personalCi) {
    return NextResponse.json({ error: "No autorizado para esta consulta." }, { status: 403 });
  }

  await ensurePrestamoActuanteCompatibility();

  const ci = auth.user.personalCi;

  const persona = await prisma.personal.findUnique({
    where: { ci },
    select: PERSONAL_PROFILE_SELECT,
  });

  if (!persona) {
    return NextResponse.json(
      { error: "No se encontró información personal para esta cuenta." },
      { status: 404 }
    );
  }

  const contacto = await getPersonalSelfContact(ci);

  const [registrosRaw, prestamosRaw, observacionesRaw, hojaSnapshot] = await Promise.all([
    prisma.movimiento.findMany({
      where: {
        destinatarioPersonal: { is: { ci } },
        tipo: { in: MOVIMIENTO_TIPOS_REGISTRO },
      },
      include: {
        usuarioEntrega: {
          select: {
            usuarioId: true,
            username: true,
            nombre: true,
            apellido: true,
            rango: {
              select: {
                abreviacion: true,
              },
            },
          },
        },
        destinatarioPersonal: {
          select: {
            personal: {
              select: {
                ci: true,
              },
            },
          },
        },
        equipos: {
          include: { equipo: true },
          orderBy: { equipo: { ordenPdf: "asc" } },
        },
      },
      orderBy: [{ fecha: "desc" }, { createdAt: "desc" }],
      take: 300,
    }),
    prisma.movimiento.findMany({
      where: {
        destinatarioPersonal: { is: { ci } },
        tipo: TipoMovimiento.PRESTAMO,
      },
      include: prestamoInclude,
      orderBy: [{ fecha: "desc" }, { createdAt: "desc" }],
      take: 300,
    }),
    persona.rango.tipo === TipoPersonal.SUBALTERNO
      ? prisma.observacion.findMany({
          where: { ci },
          orderBy: [{ fecha: "desc" }, { createdAt: "desc" }],
        })
      : Promise.resolve([]),
    persona.rango.tipo === TipoPersonal.SUBALTERNO ? getHojaEntregaData(ci) : Promise.resolve(null),
  ]);

  const actuanteByMovimientoId = await fetchPrestamoActuanteByMovimientoIds(
    prestamosRaw.map((prestamo) => prestamo.movimientoId)
  );

  const prestamos = prestamosRaw.map((prestamo) =>
    serializePrestamoWithActuante(prestamo, actuanteByMovimientoId)
  );

  const registros = registrosRaw.map((movimiento) => {
    const registroTipo: "ENTREGA" | "DEVOLUCION" | "ASIGNACION" =
      movimiento.tipo === MOVIMIENTO_TIPO_ENTREGA
        ? "ENTREGA"
        : movimiento.tipo === MOVIMIENTO_TIPO_DEVOLUCION
          ? "DEVOLUCION"
          : "ASIGNACION";

    return {
      registroId: movimiento.movimientoId.toString(),
      auditoria: null,
      ci: movimiento.destinatarioPersonal?.personal.ci ?? ci,
      usuarioEntregaId: movimiento.usuarioEntregaId,
      usuarioEntregaNombre: formatUsuarioMovimientoLabel(movimiento.usuarioEntrega),
      fecha: formatDateOnlyFromDate(movimiento.fecha) ?? "",
      tipo: registroTipo,
      afectaStock: true,
      comentarios: movimiento.observaciones,
      createdAt: formatDateTimeForDisplay(movimiento.createdAt),
      equipos: movimiento.equipos.map((equipo) => ({
        equipoId: equipo.equipoId.toString(),
        nombre: equipo.equipo.nombre,
        cantidad: equipo.cantidad,
      })),
    };
  });

  const observaciones = observacionesRaw.map((observacion) => ({
    observacionId: observacion.observacionId.toString(),
    ci: observacion.ci,
    fecha: formatDateOnlyFromDate(observacion.fecha) ?? "",
    texto: observacion.texto,
    createdAt: formatDateTimeForDisplay(observacion.createdAt),
  }));

  const equipmentSummary =
    persona.rango.tipo === TipoPersonal.SUBALTERNO
      ? buildEquipmentSummaryFromHoja(
          hojaSnapshot
            ? {
                matrix: hojaSnapshot.matrix.map((row) => ({
                  equipo: row.equipo,
                  entregaTotal: row.entregaTotal,
                  devolucionTotal: row.devolucionTotal,
                })),
              }
            : null
        )
      : buildEquipmentSummaryFromPrestamos(prestamos);

  const timeline = buildPersonaProfileTimeline(registros, prestamos, "self");

  return NextResponse.json({
    identity: {
      ci: persona.ci,
      tipo: mapPersonalTipo(persona.rango.tipo),
      apellido: joinName(persona.apellido1, persona.apellido2),
      nombre: joinName(persona.nombre1, persona.nombre2),
      gradoAbreviacion: persona.rango.abreviacion,
      gradoNombre: persona.rango.nombreCompleto,
      bateriaNombre: persona.bateria?.nombre ?? null,
      telefonoContacto: contacto?.telefonoContacto ?? persona.telefonoContacto,
      mailReferencia: contacto?.mailReferencia ?? null,
      esReingreso:
        persona.rango.tipo === TipoPersonal.SUBALTERNO ? (persona.esReingreso ?? false) : null,
      fechaIngreso:
        persona.rango.tipo === TipoPersonal.SUBALTERNO
          ? formatDateOnlyFromDate(persona.fechaIngreso ?? null)
          : null,
      fechaIngresoOriginal:
        persona.rango.tipo === TipoPersonal.SUBALTERNO
          ? formatDateOnlyFromDate(persona.fechaIngresoOriginal ?? null)
          : null,
      tallas: persona.tallas.map((talla) => ({
        tallaTipo: { nombre: talla.tallaTipo.nombre },
        tallaValor: talla.tallaValor,
      })),
    },
    registros,
    prestamos,
    observaciones,
    equipmentSummary,
    timeline,
  });
}
