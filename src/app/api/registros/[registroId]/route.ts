import { NextResponse } from "next/server";
import { Prisma, TipoMovimiento } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { getMovimientoStrategy } from "@/lib/movimientos/movimiento-strategy";
import { authorizeRequest } from "@/lib/auth";
import { logAudit } from "@/lib/audit";
import { isValidUruguayanCi } from "@/lib/ci";
import { sendPersonalMovementEmailNotification } from "@/lib/personal-email-notifications";
import { resolveDestinatarioMovimiento } from "@/lib/movimiento-destinatario";
import { ensureMovimientoDestinatarioRecintoCompatibility } from "@/lib/movimiento-destinatario-recinto-compat";
import { applyMovimientoArticulosDelta, parseArticulosPayload } from "@/lib/movimiento-articulos";
import { lockArticulosForUpdate } from "@/lib/stock-calc";
import { isAdminRole } from "@/lib/user-role";
import {
  MOVIMIENTO_TIPO_ASIGNACION,
  MOVIMIENTO_TIPO_DEVOLUCION,
  MOVIMIENTO_TIPO_ENTREGA,
} from "@/lib/tipo-movimiento";
import {
  dateInputToDate,
  formatDateOnlyForDisplay,
  formatDateOnlyFromDate,
  formatDateTimeForDisplay,
  getTodayDateInput,
  isDateInputAfterToday,
} from "@/lib/date-helpers";

type MovimientoItemPayload = {
  equipoId: string | number;
  cantidad: number | string;
};

type UpdateMovimientoPayload = {
  ci?: string;
  ciList?: string[];
  destinatarioTipo?: string;
  recintoClase?: string;
  recintoNombre?: string;
  destinatarioRecinto?: {
    grado?: string;
    nombre?: string;
    apellido?: string;
    ci?: string;
  };
  destinatarioExterno?: {
    grado?: string;
    nombre?: string;
    apellido?: string;
    ci?: string;
    unidadDestino?: string;
  };
  fecha?: string;
  tipo: TipoMovimiento | string;
  comentarios?: string;
  equipos?: MovimientoItemPayload[];
  articulos?: Array<{ articuloId: number | string; cantidad: number | string }>;
};

type MovimientoRecintoClase = "INTERNO" | "EXTERNO";

type ParsedDestinatarioPayload =
  | {
      destinatarioTipo: "PERSONAL";
      targetCis: string[];
    }
  | {
      destinatarioTipo: "EXTERNO";
      externo: {
        grado: string;
        nombre: string;
        apellido: string;
        ci: string;
        unidadDestino: string;
      };
    }
  | {
      destinatarioTipo: "RECINTO";
      recintoClase: MovimientoRecintoClase;
      recintoNombre: string;
      recintoResponsable: {
        grado: string;
        nombre: string;
        apellido: string;
        ci: string;
      } | null;
    };

function parseMovimientoId(raw: string) {
  try {
    return BigInt(raw);
  } catch {
    return null;
  }
}

function parseBigIntId(value: unknown) {
  if (typeof value === "bigint") return value;
  const raw = String(value ?? "").trim();
  if (!/^\d+$/.test(raw)) return null;
  return BigInt(raw);
}

function parseCantidad(value: unknown) {
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed <= 0) return null;
  return parsed;
}

function parseTipoMovimiento(value: unknown) {
  const raw = String(value ?? "")
    .trim()
    .toUpperCase();
  if (raw === "ENTREGA") return MOVIMIENTO_TIPO_ENTREGA;
  if (raw === "DEVOLUCION") return MOVIMIENTO_TIPO_DEVOLUCION;
  if (raw === "ASIGNACION") return MOVIMIENTO_TIPO_ASIGNACION;
  return null;
}

function parseFecha(value: unknown) {
  const raw = String(value ?? "").trim();
  if (!raw) return null;
  return dateInputToDate(raw);
}

function parseTargetCiList(ciValue: unknown, ciListValue: unknown) {
  const candidates: string[] = [];
  if (typeof ciValue === "string" && ciValue.trim() !== "") {
    candidates.push(ciValue.trim());
  }
  if (Array.isArray(ciListValue)) {
    for (const value of ciListValue) {
      if (typeof value === "string" && value.trim() !== "") {
        candidates.push(value.trim());
      }
    }
  }

  const deduped = Array.from(new Set(candidates));
  if (deduped.length === 0) return null;
  return deduped;
}

function parseDestinatarioTipo(value: unknown) {
  const raw = String(value ?? "")
    .trim()
    .toUpperCase();
  if (raw === "" || raw === "PERSONAL") return "PERSONAL" as const;
  if (raw === "RECINTO") return "RECINTO" as const;
  if (raw === "EXTERNO") return "EXTERNO" as const;
  return null;
}

function parseRecintoClase(value: unknown) {
  const raw = String(value ?? "")
    .trim()
    .toUpperCase();
  if (raw === "" || raw === "INTERNO") return "INTERNO" as const;
  if (raw === "EXTERNO") return "EXTERNO" as const;
  return null;
}

function parseRecintoNombre(value: unknown) {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed === "" ? null : trimmed;
}

function sanitizeExternalPayload(
  value: UpdateMovimientoPayload["destinatarioExterno"] | undefined
) {
  const hasCi = value?.ci !== undefined;
  let ci = String(value?.ci ?? "").trim();
  if (ci && !ci.toUpperCase().startsWith("SD-")) {
    ci = ci.replace(/\D/g, "");
  } else if (ci) {
    ci = ci.toUpperCase();
  }
  return {
    hasGrado: value?.grado !== undefined,
    hasNombre: value?.nombre !== undefined,
    hasApellido: value?.apellido !== undefined,
    hasCi,
    hasUnidadDestino: value?.unidadDestino !== undefined,
    grado: String(value?.grado ?? "").trim(),
    nombre: String(value?.nombre ?? "").trim(),
    apellido: String(value?.apellido ?? "").trim(),
    ci,
    unidadDestino: String(value?.unidadDestino ?? "").trim(),
  };
}

function hasAnyResponsableField(responsable: {
  grado?: string | null;
  nombre?: string | null;
  apellido?: string | null;
  ci?: string | null;
}) {
  return Boolean(
    responsable.grado?.trim() ||
    responsable.nombre?.trim() ||
    responsable.apellido?.trim() ||
    responsable.ci?.trim()
  );
}

function parseDestinatarioPayload(
  candidate: Record<string, unknown>,
  fallback: ParsedDestinatarioPayload | null = null
): ParsedDestinatarioPayload | null {
  const destinatarioTipo =
    candidate.destinatarioTipo !== undefined
      ? parseDestinatarioTipo(candidate.destinatarioTipo)
      : (fallback?.destinatarioTipo ?? parseDestinatarioTipo(candidate.destinatarioTipo));
  if (!destinatarioTipo) return fallback;

  if (destinatarioTipo === "RECINTO") {
    const fallbackRecinto = fallback?.destinatarioTipo === "RECINTO" ? fallback : null;
    const recintoClase =
      candidate.recintoClase !== undefined
        ? (parseRecintoClase(candidate.recintoClase) ?? fallbackRecinto?.recintoClase ?? null)
        : (fallbackRecinto?.recintoClase ?? parseRecintoClase(candidate.recintoClase));
    const recintoNombre =
      parseRecintoNombre(candidate.recintoNombre) ?? fallbackRecinto?.recintoNombre ?? null;
    if (!recintoClase || !recintoNombre) return null;

    let recintoResponsable: Extract<
      ParsedDestinatarioPayload,
      { destinatarioTipo: "RECINTO" }
    >["recintoResponsable"] = fallbackRecinto?.recintoResponsable ?? null;

    if (candidate.destinatarioRecinto !== undefined) {
      if (candidate.destinatarioRecinto === null) {
        recintoResponsable = null;
      } else if (typeof candidate.destinatarioRecinto === "object") {
        const raw = candidate.destinatarioRecinto as Record<string, unknown>;
        const prev = fallbackRecinto?.recintoResponsable ?? null;
        const merged = {
          grado: raw.grado !== undefined ? String(raw.grado ?? "").trim() : (prev?.grado ?? ""),
          nombre: raw.nombre !== undefined ? String(raw.nombre ?? "").trim() : (prev?.nombre ?? ""),
          apellido:
            raw.apellido !== undefined ? String(raw.apellido ?? "").trim() : (prev?.apellido ?? ""),
          ci: raw.ci !== undefined ? String(raw.ci ?? "").trim() : (prev?.ci ?? ""),
        };
        recintoResponsable = hasAnyResponsableField(merged) ? merged : null;
      }
    }

    return {
      destinatarioTipo,
      recintoClase,
      recintoNombre,
      recintoResponsable,
    };
  }

  if (destinatarioTipo === "EXTERNO") {
    const fallbackExterno = fallback?.destinatarioTipo === "EXTERNO" ? fallback : null;
    const externoBase = sanitizeExternalPayload(
      candidate.destinatarioExterno as UpdateMovimientoPayload["destinatarioExterno"]
    );
    const prev = fallbackExterno?.externo;
    const externo = {
      grado: externoBase.hasGrado ? externoBase.grado : (prev?.grado ?? ""),
      nombre: externoBase.hasNombre ? externoBase.nombre : (prev?.nombre ?? ""),
      apellido: externoBase.hasApellido ? externoBase.apellido : (prev?.apellido ?? ""),
      ci: externoBase.hasCi ? externoBase.ci : (prev?.ci ?? ""),
      unidadDestino: externoBase.hasUnidadDestino
        ? externoBase.unidadDestino
        : (prev?.unidadDestino ?? ""),
    };
    const isHistoricalUnchangedCi = prev !== undefined && externo.ci === prev.ci;
    const isSdIdentifier = externo.ci.toUpperCase().startsWith("SD-");
    if (
      !externo.grado ||
      !externo.nombre ||
      !externo.apellido ||
      !externo.unidadDestino ||
      (!isSdIdentifier && !isHistoricalUnchangedCi && !isValidUruguayanCi(externo.ci))
    ) {
      return null;
    }
    return {
      destinatarioTipo,
      externo,
    };
  }

  const targetCis =
    parseTargetCiList(candidate.ci, candidate.ciList) ??
    (fallback?.destinatarioTipo === "PERSONAL" ? fallback.targetCis : null);
  if (!targetCis || targetCis.length === 0) return null;
  return {
    destinatarioTipo,
    targetCis: [targetCis[0]],
  };
}

function validateDestinatarioTipoForMovimiento(
  tipo: TipoMovimiento,
  destinatarioPayload: ParsedDestinatarioPayload
) {
  const strategy = getMovimientoStrategy(tipo);
  return strategy?.acceptsRecipient(destinatarioPayload.destinatarioTipo) ?? false;
}

function isValidPayload(body: unknown): body is UpdateMovimientoPayload {
  if (!body || typeof body !== "object") return false;
  const candidate = body as Record<string, unknown>;
  const tipo = parseTipoMovimiento(candidate.tipo);
  if (!tipo) return false;
  if (
    candidate.destinatarioTipo !== undefined &&
    parseDestinatarioTipo(candidate.destinatarioTipo) === null
  ) {
    return false;
  }
  const hasEquipos = Array.isArray(candidate.equipos) && candidate.equipos.length > 0;
  const hasArticulos = Array.isArray(candidate.articulos) && candidate.articulos.length > 0;
  const strategy = getMovimientoStrategy(tipo);
  return (
    strategy?.acceptsUpdatePayload(hasEquipos, Array.isArray(candidate.equipos), hasArticulos) ??
    false
  );
}

function readRequestMeta(request: Request) {
  const forwardedFor = request.headers.get("x-forwarded-for");
  const realIp = request.headers.get("x-real-ip");
  const ip = forwardedFor?.split(",")[0]?.trim() || realIp || null;
  const userAgent = request.headers.get("user-agent") || null;
  return { ip, userAgent };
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

function buildPersonalAuditDetail(personal: {
  ci: string;
  apellido1: string;
  apellido2: string | null;
  nombre1: string;
  nombre2: string | null;
  rango: { nombreCompleto: string; abreviacion: string };
  bateria: { nombre: string } | null;
}) {
  return {
    ci: personal.ci,
    nombre: [personal.nombre1, personal.nombre2, personal.apellido1, personal.apellido2]
      .filter(Boolean)
      .join(" "),
    grado: personal.rango.nombreCompleto,
    gradoAbreviacion: personal.rango.abreviacion,
    bateria: personal.bateria?.nombre ?? null,
  };
}

function buildRecintoAuditDetail(recinto: {
  clase: MovimientoRecintoClase;
  nombre: string;
  responsable?: Extract<
    ParsedDestinatarioPayload,
    { destinatarioTipo: "RECINTO" }
  >["recintoResponsable"];
}) {
  return {
    clase: recinto.clase,
    nombre: recinto.nombre,
    scopeLabel: recinto.clase === "EXTERNO" ? "FUERA_UNIDAD" : "DENTRO_UNIDAD",
    responsable: recinto.responsable,
  };
}

function buildExternoAuditDetail(
  externo: ParsedDestinatarioPayload & { destinatarioTipo: "EXTERNO" }
) {
  return {
    ci: externo.externo.ci,
    grado: externo.externo.grado,
    nombre: externo.externo.nombre,
    apellido: externo.externo.apellido,
    unidadDestino: externo.externo.unidadDestino,
  };
}

const registroInclude = {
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
          apellido1: true,
          apellido2: true,
          nombre1: true,
          nombre2: true,
          rango: {
            select: {
              abreviacion: true,
              nombreCompleto: true,
              tipo: true,
            },
          },
          bateria: {
            select: {
              nombre: true,
            },
          },
        },
      },
    },
  },
  destinatarioExterno: {
    select: {
      personaExterna: {
        select: {
          ci: true,
          grado: true,
          nombre: true,
          apellido: true,
          unidadDestino: true,
        },
      },
    },
  },
  destinatarioRecinto: {
    select: {
      clase: true,
      nombre: true,
      responsableGrado: true,
      responsableNombre: true,
      responsableApellido: true,
      responsableCi: true,
    },
  },
  equipos: {
    include: {
      equipo: {
        select: {
          equipoId: true,
          nombre: true,
          ordenPdf: true,
        },
      },
    },
    orderBy: { equipo: { ordenPdf: "asc" } },
  },
  articulos: {
    include: {
      articulo: {
        select: {
          articuloId: true,
          nombre: true,
          tipo: true,
        },
      },
    },
    orderBy: { articulo: { nombre: "asc" } },
  },
} satisfies Prisma.MovimientoInclude;

type RegistroWithRelations = Prisma.MovimientoGetPayload<{
  include: typeof registroInclude;
}>;

function buildExistingDestinatarioPayload(
  existing: RegistroWithRelations
): ParsedDestinatarioPayload | null {
  if (existing.destinatarioRecinto) {
    const hasResponsable = hasAnyResponsableField({
      grado: existing.destinatarioRecinto.responsableGrado,
      nombre: existing.destinatarioRecinto.responsableNombre,
      apellido: existing.destinatarioRecinto.responsableApellido,
      ci: existing.destinatarioRecinto.responsableCi,
    });
    return {
      destinatarioTipo: "RECINTO",
      recintoClase: existing.destinatarioRecinto.clase === "EXTERNO" ? "EXTERNO" : "INTERNO",
      recintoNombre: existing.destinatarioRecinto.nombre,
      recintoResponsable: hasResponsable
        ? {
            grado: existing.destinatarioRecinto.responsableGrado ?? "",
            nombre: existing.destinatarioRecinto.responsableNombre ?? "",
            apellido: existing.destinatarioRecinto.responsableApellido ?? "",
            ci: existing.destinatarioRecinto.responsableCi ?? "",
          }
        : null,
    };
  }

  if (existing.destinatarioExterno?.personaExterna) {
    return {
      destinatarioTipo: "EXTERNO",
      externo: {
        grado: existing.destinatarioExterno.personaExterna.grado,
        nombre: existing.destinatarioExterno.personaExterna.nombre,
        apellido: existing.destinatarioExterno.personaExterna.apellido,
        ci: existing.destinatarioExterno.personaExterna.ci,
        unidadDestino: existing.destinatarioExterno.personaExterna.unidadDestino,
      },
    };
  }

  if (existing.destinatarioPersonal?.personal) {
    return {
      destinatarioTipo: "PERSONAL",
      targetCis: [existing.destinatarioPersonal.personal.ci],
    };
  }

  return null;
}

function buildExistingDestinatarioAuditDetail(existing: RegistroWithRelations) {
  if (existing.destinatarioRecinto) {
    const hasResponsable = hasAnyResponsableField({
      grado: existing.destinatarioRecinto.responsableGrado,
      nombre: existing.destinatarioRecinto.responsableNombre,
      apellido: existing.destinatarioRecinto.responsableApellido,
      ci: existing.destinatarioRecinto.responsableCi,
    });
    return {
      destinatarioTipo: "RECINTO",
      recinto: buildRecintoAuditDetail({
        clase: existing.destinatarioRecinto.clase === "EXTERNO" ? "EXTERNO" : "INTERNO",
        nombre: existing.destinatarioRecinto.nombre,
        responsable: hasResponsable
          ? {
              grado: existing.destinatarioRecinto.responsableGrado ?? "",
              nombre: existing.destinatarioRecinto.responsableNombre ?? "",
              apellido: existing.destinatarioRecinto.responsableApellido ?? "",
              ci: existing.destinatarioRecinto.responsableCi ?? "",
            }
          : null,
      }),
    };
  }

  if (existing.destinatarioExterno?.personaExterna) {
    return {
      destinatarioTipo: "EXTERNO",
      externo: buildExternoAuditDetail({
        destinatarioTipo: "EXTERNO",
        externo: {
          grado: existing.destinatarioExterno.personaExterna.grado,
          nombre: existing.destinatarioExterno.personaExterna.nombre,
          apellido: existing.destinatarioExterno.personaExterna.apellido,
          ci: existing.destinatarioExterno.personaExterna.ci,
          unidadDestino: existing.destinatarioExterno.personaExterna.unidadDestino,
        },
      }),
    };
  }

  if (existing.destinatarioPersonal?.personal) {
    return {
      destinatarioTipo: "PERSONAL",
      ci: existing.destinatarioPersonal.personal.ci,
      personal: buildPersonalAuditDetail(existing.destinatarioPersonal.personal),
    };
  }

  return null;
}

export async function GET(req: Request, context: { params: Promise<{ registroId: string }> }) {
  const auth = await authorizeRequest(req, "read_data");
  if (!auth.ok) return auth.response;

  const { registroId: movimientoIdParam } = await context.params;
  const movimientoId = parseMovimientoId(movimientoIdParam);
  if (!movimientoId) {
    return NextResponse.json({ error: "registroId invalido." }, { status: 400 });
  }

  await ensureMovimientoDestinatarioRecintoCompatibility();

  const movimiento = await prisma.movimiento.findUnique({
    where: { movimientoId },
    include: registroInclude,
  });

  if (
    !movimiento ||
    (movimiento.tipo !== MOVIMIENTO_TIPO_ENTREGA &&
      movimiento.tipo !== MOVIMIENTO_TIPO_DEVOLUCION &&
      movimiento.tipo !== MOVIMIENTO_TIPO_ASIGNACION)
  ) {
    return NextResponse.json({ error: "Registro no encontrado." }, { status: 404 });
  }

  const destinatario = resolveDestinatarioMovimiento(movimiento);
  if (!destinatario) {
    return NextResponse.json(
      { error: "El registro no tiene destinatario asociado." },
      { status: 409 }
    );
  }

  const recintoResponsableInfo =
    movimiento.destinatarioRecinto &&
    hasAnyResponsableField({
      grado: movimiento.destinatarioRecinto.responsableGrado,
      nombre: movimiento.destinatarioRecinto.responsableNombre,
      apellido: movimiento.destinatarioRecinto.responsableApellido,
      ci: movimiento.destinatarioRecinto.responsableCi,
    })
      ? {
          grado: movimiento.destinatarioRecinto.responsableGrado ?? "",
          nombre: movimiento.destinatarioRecinto.responsableNombre ?? "",
          apellido: movimiento.destinatarioRecinto.responsableApellido ?? "",
          ci: movimiento.destinatarioRecinto.responsableCi ?? "",
        }
      : null;

  const destinatarioExternoInfo = movimiento.destinatarioExterno?.personaExterna
    ? {
        grado: movimiento.destinatarioExterno.personaExterna.grado,
        nombre: movimiento.destinatarioExterno.personaExterna.nombre,
        apellido: movimiento.destinatarioExterno.personaExterna.apellido,
        ci: movimiento.destinatarioExterno.personaExterna.ci,
        unidadDestino: movimiento.destinatarioExterno.personaExterna.unidadDestino,
      }
    : null;

  return NextResponse.json({
    registroId: movimiento.movimientoId.toString(),
    fecha: formatDateOnlyFromDate(movimiento.fecha) ?? "",
    tipo: movimiento.tipo,
    anulado: Boolean(movimiento.anulado),
    anuladoAt: movimiento.anuladoAt ? formatDateTimeForDisplay(movimiento.anuladoAt) : null,
    comentarios: movimiento.observaciones,
    destinatarioTipo: movimiento.destinatarioRecinto
      ? "RECINTO"
      : movimiento.destinatarioExterno
        ? "EXTERNO"
        : "PERSONAL",
    recintoClase: movimiento.destinatarioRecinto?.clase ?? null,
    recintoNombre: movimiento.destinatarioRecinto?.nombre ?? null,
    recintoResponsableInfo,
    destinatarioExternoInfo,
    ci: destinatario.ci,
    perfilCi: destinatario.perfilCi,
    persona: destinatario.etiqueta,
    bateria: movimiento.destinatarioPersonal?.personal.bateria?.nombre ?? null,
    usuarioEntregaId: movimiento.usuarioEntregaId,
    usuarioEntregaNombre: formatUsuarioMovimientoLabel(movimiento.usuarioEntrega),
    equipos: movimiento.equipos.map((detail) => ({
      equipoId: detail.equipo.equipoId.toString(),
      nombre: detail.equipo.nombre,
      cantidad: detail.cantidad,
    })),
    articulos: (movimiento.articulos ?? []).map((detail) => ({
      articuloId: detail.articuloId,
      nombre: detail.articulo.nombre,
      tipo: detail.articulo.tipo,
      cantidad: detail.cantidad,
    })),
  });
}

export async function PUT(req: Request, context: { params: Promise<{ registroId: string }> }) {
  const auth = await authorizeRequest(req, "write_data");
  if (!auth.ok) return auth.response;

  const { registroId: movimientoIdParam } = await context.params;
  const movimientoId = parseMovimientoId(movimientoIdParam);
  if (!movimientoId) {
    return NextResponse.json({ error: "registroId invalido." }, { status: 400 });
  }

  await ensureMovimientoDestinatarioRecintoCompatibility();

  const body = await req.json();
  if (!isValidPayload(body)) {
    return NextResponse.json(
      { error: "Payload invalido. Revisa tipo, fecha y equipos." },
      { status: 400 }
    );
  }

  const tipo = parseTipoMovimiento(body.tipo);
  const fecha = parseFecha(body.fecha);
  if (!tipo || !fecha) {
    return NextResponse.json({ error: "tipo o fecha invalidos." }, { status: 400 });
  }

  if (body.fecha && isDateInputAfterToday(body.fecha)) {
    return NextResponse.json({ error: "La fecha no puede ser futura." }, { status: 400 });
  }

  const rawEquipos = Array.isArray(body.equipos) ? body.equipos : [];
  const parsedEquipos = rawEquipos
    .map((equipo) => ({
      equipoId: parseBigIntId(equipo.equipoId),
      cantidad: parseCantidad(equipo.cantidad),
    }))
    .filter((equipo) => equipo.equipoId !== null && equipo.cantidad !== null) as Array<{
    equipoId: bigint;
    cantidad: number;
  }>;

  const hasExplicitArticulos = body.articulos !== undefined;
  const parsedArticulosResult = parseArticulosPayload(body.articulos);
  if (!parsedArticulosResult.ok) {
    return NextResponse.json({ error: parsedArticulosResult.error }, { status: 400 });
  }
  const parsedArticulos = parsedArticulosResult.items;

  const strategy = getMovimientoStrategy(tipo);
  if (hasExplicitArticulos && parsedArticulos.length > 0 && !strategy?.acceptsArticles) {
    return NextResponse.json(
      { error: "Solo las asignaciones permiten incluir artículos." },
      { status: 400 }
    );
  }

  const dedupedEquipos = new Map<string, number>();
  for (const equipo of parsedEquipos) {
    const key = equipo.equipoId.toString();
    dedupedEquipos.set(key, (dedupedEquipos.get(key) ?? 0) + equipo.cantidad);
  }

  const existing = await prisma.movimiento.findUnique({
    where: { movimientoId },
    include: registroInclude,
  });

  if (
    !existing ||
    (existing.tipo !== MOVIMIENTO_TIPO_ENTREGA &&
      existing.tipo !== MOVIMIENTO_TIPO_DEVOLUCION &&
      existing.tipo !== MOVIMIENTO_TIPO_ASIGNACION)
  ) {
    return NextResponse.json({ error: "Registro no encontrado." }, { status: 404 });
  }

  if (existing.anulado) {
    return NextResponse.json(
      { error: "No se puede rectificar una asignación anulada." },
      { status: 409 }
    );
  }

  const existingArticulos = existing.articulos ?? [];
  const effectiveArticulosCount = hasExplicitArticulos
    ? parsedArticulos.length
    : existingArticulos.length;

  if (!strategy?.acceptsItems(parsedEquipos.length, effectiveArticulosCount)) {
    return NextResponse.json({ error: "Debes enviar al menos un equipo valido." }, { status: 400 });
  }

  const currentDestinatarioPayload = buildExistingDestinatarioPayload(existing);
  if (!currentDestinatarioPayload) {
    return NextResponse.json(
      { error: "El registro no tiene destinatario asociado." },
      { status: 409 }
    );
  }

  const nextDestinatarioPayload = parseDestinatarioPayload(
    body as Record<string, unknown>,
    currentDestinatarioPayload
  );
  if (!nextDestinatarioPayload) {
    return NextResponse.json({ error: "Destinatario invalido." }, { status: 400 });
  }
  if (!validateDestinatarioTipoForMovimiento(tipo, nextDestinatarioPayload)) {
    return NextResponse.json(
      { error: "El tipo de destinatario no es valido para este movimiento." },
      { status: 400 }
    );
  }

  const equipoIds = Array.from(dedupedEquipos.keys()).map((equipoId) => BigInt(equipoId));
  const equiposFound =
    equipoIds.length > 0
      ? await prisma.equipo.findMany({
          where: { equipoId: { in: equipoIds } },
          select: { equipoId: true, nombre: true },
        })
      : [];
  if (equiposFound.length !== equipoIds.length) {
    return NextResponse.json({ error: "Uno o mas equipos no existen." }, { status: 400 });
  }

  const comentarios = body.comentarios?.trim() || null;
  const afectaStock = true;
  const itemNombrePorId = new Map(
    equiposFound.map((equipo) => [equipo.equipoId.toString(), equipo.nombre])
  );
  const itemsNuevos = Array.from(dedupedEquipos.entries()).map(([equipoId, cantidad]) => ({
    equipoId,
    nombre: itemNombrePorId.get(equipoId) ?? "Equipo sin nombre",
    cantidad,
  }));
  const itemsAnteriores = existing.equipos.map((detail) => ({
    equipoId: detail.equipoId.toString(),
    nombre: detail.equipo.nombre,
    cantidad: detail.cantidad,
  }));
  const totalUnidadesAnterior = itemsAnteriores.reduce((acc, equipo) => acc + equipo.cantidad, 0);
  const totalUnidadesNuevo = itemsNuevos.reduce((acc, equipo) => acc + equipo.cantidad, 0);
  const requestMeta = readRequestMeta(req);

  let nextPersonalRecord: {
    ci: string;
    apellido1: string;
    apellido2: string | null;
    nombre1: string;
    nombre2: string | null;
    rango: { nombreCompleto: string; abreviacion: string };
    bateria: { nombre: string } | null;
  } | null = null;

  if (nextDestinatarioPayload.destinatarioTipo === "PERSONAL") {
    const personal = await prisma.personal.findUnique({
      where: { ci: nextDestinatarioPayload.targetCis[0] },
      select: {
        ci: true,
        apellido1: true,
        apellido2: true,
        nombre1: true,
        nombre2: true,
        rango: {
          select: { nombreCompleto: true, abreviacion: true, tipo: true },
        },
        bateria: {
          select: { nombre: true },
        },
      },
    });

    if (
      !personal ||
      ((tipo === MOVIMIENTO_TIPO_ENTREGA || tipo === MOVIMIENTO_TIPO_DEVOLUCION) &&
        personal.rango.tipo !== "SUBALTERNO")
    ) {
      return NextResponse.json(
        {
          error:
            tipo === MOVIMIENTO_TIPO_ENTREGA || tipo === MOVIMIENTO_TIPO_DEVOLUCION
              ? "El destinatario interno debe ser un subalterno valido."
              : "El destinatario interno debe existir en personal.",
        },
        { status: 404 }
      );
    }

    nextPersonalRecord = {
      ci: personal.ci,
      apellido1: personal.apellido1,
      apellido2: personal.apellido2,
      nombre1: personal.nombre1,
      nombre2: personal.nombre2,
      rango: {
        nombreCompleto: personal.rango.nombreCompleto,
        abreviacion: personal.rango.abreviacion,
      },
      bateria: personal.bateria,
    };
  }

  try {
    const articulosPreviosAudit = existingArticulos.map((detail) => ({
      articuloId: detail.articuloId,
      nombre: detail.articulo.nombre,
      tipo: detail.articulo.tipo,
      cantidad: detail.cantidad,
    }));

    const buildAuditDetail = (
      articulosNuevosAudit: Array<{
        articuloId: number;
        nombre: string;
        tipo: string;
        cantidad: number;
      }>
    ) => ({
      evento:
        tipo === MOVIMIENTO_TIPO_ASIGNACION
          ? "MOVIMIENTO_ASIGNACION_RECTIFICADO"
          : "MOVIMIENTO_VESTUARIO_RECTIFICADO",
      destinatarioAnterior: buildExistingDestinatarioAuditDetail(existing),
      destinatarioNuevo:
        nextDestinatarioPayload.destinatarioTipo === "RECINTO"
          ? {
              destinatarioTipo: "RECINTO",
              recinto: buildRecintoAuditDetail({
                clase: nextDestinatarioPayload.recintoClase,
                nombre: nextDestinatarioPayload.recintoNombre,
                responsable: nextDestinatarioPayload.recintoResponsable,
              }),
            }
          : nextDestinatarioPayload.destinatarioTipo === "EXTERNO"
            ? {
                destinatarioTipo: "EXTERNO",
                externo: buildExternoAuditDetail(nextDestinatarioPayload),
              }
            : {
                destinatarioTipo: "PERSONAL",
                ci: nextDestinatarioPayload.targetCis[0],
                personal: nextPersonalRecord ? buildPersonalAuditDetail(nextPersonalRecord) : null,
              },
      tipoAnterior: existing.tipo,
      tipoNuevo: tipo,
      afectaStockAnterior: existing.afectaStock,
      afectaStockNuevo: afectaStock,
      fechaAnterior: formatDateOnlyFromDate(existing.fecha),
      fechaNueva: formatDateOnlyForDisplay(body.fecha || getTodayDateInput()),
      comentariosAnterior: existing.observaciones,
      comentariosNuevo: comentarios,
      totalEquiposAnterior: itemsAnteriores.length,
      totalUnidadesAnterior,
      totalEquiposNuevo: itemsNuevos.length,
      totalUnidadesNuevo,
      itemsAnteriores,
      itemsNuevos,
      articulosAnteriores: articulosPreviosAudit,
      articulosNuevos: articulosNuevosAudit,
      ip: requestMeta.ip,
      userAgent: requestMeta.userAgent,
    });

    const usesArticulosTransaction = hasExplicitArticulos || existingArticulos.length > 0;
    let articulosFinalesAudit = articulosPreviosAudit;

    await prisma.$transaction(async (tx) => {
      await tx.movimiento.update({
        where: { movimientoId: existing.movimientoId },
        data: {
          tipo,
          fecha,
          afectaStock,
          observaciones: comentarios,
        },
      });

      await tx.movimientoDestinatarioPersonal.deleteMany({
        where: { movimientoId: existing.movimientoId },
      });
      await tx.movimientoDestinatarioExterno.deleteMany({
        where: { movimientoId: existing.movimientoId },
      });
      await tx.movimientoDestinatarioRecinto.deleteMany({
        where: { movimientoId: existing.movimientoId },
      });

      if (nextDestinatarioPayload.destinatarioTipo === "RECINTO") {
        await tx.movimientoDestinatarioRecinto.create({
          data: {
            movimientoId: existing.movimientoId,
            clase: nextDestinatarioPayload.recintoClase,
            nombre: nextDestinatarioPayload.recintoNombre,
            responsableGrado: nextDestinatarioPayload.recintoResponsable?.grado || null,
            responsableNombre: nextDestinatarioPayload.recintoResponsable?.nombre || null,
            responsableApellido: nextDestinatarioPayload.recintoResponsable?.apellido || null,
            responsableCi: nextDestinatarioPayload.recintoResponsable?.ci || null,
          },
        });
      } else if (nextDestinatarioPayload.destinatarioTipo === "EXTERNO") {
        await tx.personaExterna.upsert({
          where: { ci: nextDestinatarioPayload.externo.ci },
          create: {
            ci: nextDestinatarioPayload.externo.ci,
            grado: nextDestinatarioPayload.externo.grado,
            nombre: nextDestinatarioPayload.externo.nombre,
            apellido: nextDestinatarioPayload.externo.apellido,
            unidadDestino: nextDestinatarioPayload.externo.unidadDestino,
          },
          update: {
            grado: nextDestinatarioPayload.externo.grado,
            nombre: nextDestinatarioPayload.externo.nombre,
            apellido: nextDestinatarioPayload.externo.apellido,
            unidadDestino: nextDestinatarioPayload.externo.unidadDestino,
          },
        });

        await tx.movimientoDestinatarioExterno.create({
          data: {
            movimientoId: existing.movimientoId,
            personaExternaCi: nextDestinatarioPayload.externo.ci,
          },
        });
      } else {
        await tx.movimientoDestinatarioPersonal.create({
          data: {
            movimientoId: existing.movimientoId,
            ci: nextDestinatarioPayload.targetCis[0],
          },
        });
      }

      await tx.movimientoEquipo.deleteMany({
        where: { movimientoId: existing.movimientoId },
      });

      if (dedupedEquipos.size > 0) {
        await tx.movimientoEquipo.createMany({
          data: Array.from(dedupedEquipos.entries()).map(([equipoId, cantidad]) => ({
            movimientoId: existing.movimientoId,
            equipoId: BigInt(equipoId),
            cantidad,
          })),
        });
      }

      if (hasExplicitArticulos) {
        articulosFinalesAudit = await applyMovimientoArticulosDelta(
          tx,
          existing.movimientoId,
          existingArticulos.map((a) => ({ articuloId: a.articuloId, cantidad: a.cantidad })),
          parsedArticulos,
          comentarios ? `Rectificación asignación: ${comentarios}` : "Rectificación asignación"
        );
      }

      if (usesArticulosTransaction) {
        await tx.auditoria.create({
          data: {
            usuarioId: auth.user.usuarioId,
            accion: "UPDATE",
            entidad: "REGISTRO",
            entidadId: existing.movimientoId.toString(),
            detalle: buildAuditDetail(articulosFinalesAudit),
          },
        });
      }
    });

    if (!usesArticulosTransaction) {
      await logAudit({
        usuarioId: auth.user.usuarioId,
        accion: "UPDATE",
        entidad: "REGISTRO",
        entidadId: existing.movimientoId.toString(),
        detalle: buildAuditDetail(articulosFinalesAudit),
      });
    }

    const existingPersonal = existing.destinatarioPersonal?.personal ?? null;
    const actorLabel = `${auth.user.grado} ${auth.user.apellido}, ${auth.user.nombre}`
      .replace(/\s+/g, " ")
      .trim();
    if (
      nextDestinatarioPayload.destinatarioTipo === "PERSONAL" &&
      nextPersonalRecord &&
      existingPersonal &&
      existingPersonal.ci === nextPersonalRecord.ci
    ) {
      await Promise.allSettled([
        sendPersonalMovementEmailNotification({
          request: req,
          ci: existingPersonal.ci,
          subject: "Notificacion de movimiento - Sistema de Depósito General - Artilleria 1",
          headline:
            tipo === MOVIMIENTO_TIPO_ASIGNACION
              ? "Se actualizo una asignacion de equipo en tu ficha."
              : "Se actualizo un movimiento en tu ficha de vestuario.",
          detailLines: [
            `Tipo anterior: ${existing.tipo}`,
            `Tipo nuevo: ${tipo}`,
            `Fecha nueva: ${formatDateOnlyForDisplay(body.fecha || getTodayDateInput())}`,
            `Total unidades nuevo: ${totalUnidadesNuevo}`,
            comentarios ? `Comentarios: ${comentarios}` : "",
          ],
          actorLabel,
          portalPath: "/",
        }),
      ]);
    }

    return NextResponse.json({
      ok: true,
      registroId: existing.movimientoId.toString(),
      destinatarioTipo: nextDestinatarioPayload.destinatarioTipo,
      ci:
        nextDestinatarioPayload.destinatarioTipo === "PERSONAL"
          ? nextDestinatarioPayload.targetCis[0]
          : "",
      fecha: formatDateOnlyForDisplay(body.fecha || getTodayDateInput()),
    });
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === "ARTICULO_NOT_FOUND") {
        return NextResponse.json({ error: "Uno o más artículos no existen." }, { status: 400 });
      }
      if (error.message.startsWith("INSUFFICIENT_STOCK:")) {
        const nombre = error.message.replace("INSUFFICIENT_STOCK:", "");
        return NextResponse.json(
          { error: `Stock insuficiente para el artículo "${nombre}".` },
          { status: 409 }
        );
      }
    }
    return NextResponse.json({ error: "No se pudo rectificar el movimiento." }, { status: 500 });
  }
}

export async function DELETE(req: Request, context: { params: Promise<{ registroId: string }> }) {
  const auth = await authorizeRequest(req, "delete_data");
  if (!auth.ok) return auth.response;
  if (!isAdminRole(auth.user.rol)) {
    return NextResponse.json(
      { error: "Solo el administrador puede eliminar registros." },
      { status: 403 }
    );
  }

  const { registroId: movimientoIdParam } = await context.params;
  const movimientoId = parseMovimientoId(movimientoIdParam);
  if (!movimientoId) {
    return NextResponse.json({ error: "registroId invalido." }, { status: 400 });
  }

  await ensureMovimientoDestinatarioRecintoCompatibility();

  const existing = await prisma.movimiento.findUnique({
    where: { movimientoId },
    include: registroInclude,
  });

  if (
    !existing ||
    (existing.tipo !== MOVIMIENTO_TIPO_ENTREGA &&
      existing.tipo !== MOVIMIENTO_TIPO_DEVOLUCION &&
      existing.tipo !== MOVIMIENTO_TIPO_ASIGNACION)
  ) {
    return NextResponse.json({ error: "Registro no encontrado." }, { status: 404 });
  }

  const existingPersonal = existing.destinatarioPersonal?.personal ?? null;
  const existingExterno = existing.destinatarioExterno?.personaExterna ?? null;
  const existingRecinto = existing.destinatarioRecinto ?? null;
  if (!existingPersonal && !existingRecinto && !existingExterno) {
    return NextResponse.json(
      { error: "El registro no tiene destinatario asociado." },
      { status: 409 }
    );
  }

  const itemsEliminados = existing.equipos.map((detail) => ({
    equipoId: detail.equipoId.toString(),
    nombre: detail.equipo.nombre,
    cantidad: detail.cantidad,
  }));
  const totalUnidadesEliminadas = itemsEliminados.reduce((acc, equipo) => acc + equipo.cantidad, 0);
  const requestMeta = readRequestMeta(req);

  try {
    if (existing.tipo === MOVIMIENTO_TIPO_ASIGNACION) {
      const anulacionResult = await prisma.$transaction(async (tx) => {
        const current = await tx.movimiento.findUnique({
          where: { movimientoId: existing.movimientoId },
          select: {
            movimientoId: true,
            anulado: true,
            articulos: {
              select: {
                articuloId: true,
                cantidad: true,
              },
            },
          },
        });

        if (!current) {
          return { kind: "not_found" as const };
        }
        if (current.anulado) {
          return { kind: "already_anulado" as const };
        }

        const updated = await tx.movimiento.updateMany({
          where: { movimientoId: existing.movimientoId, anulado: false },
          data: {
            anulado: true,
            anuladoAt: new Date(),
            anuladoPorUsuarioId: auth.user.usuarioId,
          },
        });
        if (updated.count === 0) {
          return { kind: "already_anulado" as const };
        }

        if (current.articulos.length > 0) {
          await lockArticulosForUpdate(
            tx,
            current.articulos.map((a) => a.articuloId)
          );
          await tx.articuloStockMovimiento.createMany({
            data: current.articulos.map((art) => ({
              articuloId: art.articuloId,
              tipo: "INGRESO",
              cantidad: art.cantidad,
              comentario: `Anulación de asignación #${existing.movimientoId.toString()}`,
              movimientoId: existing.movimientoId,
            })),
          });
        }

        await tx.auditoria.create({
          data: {
            usuarioId: auth.user.usuarioId,
            accion: "DELETE",
            entidad: "REGISTRO",
            entidadId: existing.movimientoId.toString(),
            detalle: {
              evento: "MOVIMIENTO_ASIGNACION_ANULADO",
              destinatario: buildExistingDestinatarioAuditDetail(existing),
              ci: existingPersonal?.ci ?? null,
              tipo: existing.tipo,
              fecha: formatDateOnlyFromDate(existing.fecha),
              comentarios: existing.observaciones,
              totalEquiposEliminados: itemsEliminados.length,
              totalUnidadesEliminadas,
              itemsEliminados,
              articulosCompensados: current.articulos,
              ip: requestMeta.ip,
              userAgent: requestMeta.userAgent,
            },
          },
        });

        return { kind: "anulado" as const };
      });

      if (anulacionResult.kind === "not_found") {
        return NextResponse.json({ error: "Registro no encontrado." }, { status: 404 });
      }

      return NextResponse.json({
        ok: true,
        anulado: true,
        alreadyAnulado: anulacionResult.kind === "already_anulado",
        registroId: existing.movimientoId.toString(),
        destinatarioTipo: existingRecinto ? "RECINTO" : existingExterno ? "EXTERNO" : "PERSONAL",
        ci: existingPersonal?.ci ?? "",
      });
    }

    await prisma.movimiento.delete({
      where: { movimientoId: existing.movimientoId },
    });

    await logAudit({
      usuarioId: auth.user.usuarioId,
      accion: "DELETE",
      entidad: "REGISTRO",
      entidadId: existing.movimientoId.toString(),
      detalle: {
        evento:
          existing.tipo === MOVIMIENTO_TIPO_ASIGNACION
            ? "MOVIMIENTO_ASIGNACION_ELIMINADO"
            : "MOVIMIENTO_VESTUARIO_ELIMINADO",
        destinatario: buildExistingDestinatarioAuditDetail(existing),
        ci: existingPersonal?.ci ?? null,
        personal: existingPersonal ? buildPersonalAuditDetail(existingPersonal) : null,
        tipo: existing.tipo,
        afectaStock: existing.afectaStock,
        fecha: formatDateOnlyFromDate(existing.fecha),
        comentarios: existing.observaciones,
        totalEquiposEliminados: itemsEliminados.length,
        totalUnidadesEliminadas,
        itemsEliminados,
        ip: requestMeta.ip,
        userAgent: requestMeta.userAgent,
      },
    });

    if (existingPersonal) {
      const actorLabel = `${auth.user.grado} ${auth.user.apellido}, ${auth.user.nombre}`
        .replace(/\s+/g, " ")
        .trim();
      await Promise.allSettled([
        sendPersonalMovementEmailNotification({
          request: req,
          ci: existingPersonal.ci,
          subject: "Notificacion de movimiento - Sistema de Depósito General - Artilleria 1",
          headline:
            existing.tipo === MOVIMIENTO_TIPO_ASIGNACION
              ? "Se elimino una asignacion de equipo de tu ficha."
              : "Se elimino un movimiento de tu ficha de vestuario.",
          detailLines: [
            `Tipo eliminado: ${existing.tipo}`,
            `Fecha del registro: ${formatDateOnlyFromDate(existing.fecha) ?? "-"}`,
            `Total unidades eliminadas: ${totalUnidadesEliminadas}`,
            existing.observaciones ? `Comentarios: ${existing.observaciones}` : "",
          ],
          actorLabel,
          portalPath: "/",
        }),
      ]);
    }

    return NextResponse.json({
      ok: true,
      registroId: existing.movimientoId.toString(),
      destinatarioTipo: existingRecinto ? "RECINTO" : existingExterno ? "EXTERNO" : "PERSONAL",
      ci: existingPersonal?.ci ?? "",
    });
  } catch {
    return NextResponse.json({ error: "No se pudo eliminar el movimiento." }, { status: 500 });
  }
}
