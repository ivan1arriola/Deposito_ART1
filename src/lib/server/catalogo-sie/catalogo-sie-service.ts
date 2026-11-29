import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { CatalogoSieExtension, CatalogoSieMetadata } from "@/types/catalogo-sie";
import { probeCatalogoSieParsable } from "./catalogo-sie-parser";
import { validateCatalogoSieFile } from "./catalogo-sie-validation";

type CatalogoRowMetadata = {
  revision: number;
  nombreArchivo: string;
  extension: string;
  mimeType: string;
  tamanoBytes: number;
  sha256: string;
  subidoAt: Date;
  subidoPor: {
    nombre: string;
    apellido: string;
    username: string;
  } | null;
};

function mapMetadata(row: CatalogoRowMetadata): CatalogoSieMetadata {
  const subidoPorNombre = row.subidoPor
    ? `${row.subidoPor.nombre} ${row.subidoPor.apellido}`.trim() || row.subidoPor.username
    : null;

  return {
    revision: row.revision,
    nombreArchivo: row.nombreArchivo,
    extension: row.extension as CatalogoSieExtension,
    mimeType: row.mimeType,
    tamanoBytes: row.tamanoBytes,
    sha256: row.sha256,
    subidoAt: row.subidoAt.toISOString(),
    subidoPor: subidoPorNombre,
  };
}

export async function getCatalogoSieMetadata(): Promise<CatalogoSieMetadata | null> {
  const row = await prisma.catalogoSie.findUnique({
    where: { catalogoId: 1 },
    select: {
      revision: true,
      nombreArchivo: true,
      extension: true,
      mimeType: true,
      tamanoBytes: true,
      sha256: true,
      subidoAt: true,
      subidoPor: {
        select: {
          nombre: true,
          apellido: true,
          username: true,
        },
      },
    },
  });

  return row ? mapMetadata(row) : null;
}

type CatalogoBinaryResult =
  | { status: "not_found" }
  | { status: "conflict"; currentRevision: number }
  | { status: "ok"; metadata: CatalogoSieMetadata; bytes: Buffer };

export async function getCatalogoSieBinary(
  expectedRevision?: number | null
): Promise<CatalogoBinaryResult> {
  const row = await prisma.catalogoSie.findUnique({
    where: { catalogoId: 1 },
    select: {
      revision: true,
      nombreArchivo: true,
      extension: true,
      mimeType: true,
      tamanoBytes: true,
      sha256: true,
      subidoAt: true,
      contenido: true,
      subidoPor: {
        select: {
          nombre: true,
          apellido: true,
          username: true,
        },
      },
    },
  });

  if (!row) {
    return { status: "not_found" };
  }

  const hasExpectedRevision = expectedRevision !== undefined && expectedRevision !== null;
  if (hasExpectedRevision && row.revision !== expectedRevision) {
    return { status: "conflict", currentRevision: row.revision };
  }

  return {
    status: "ok",
    metadata: mapMetadata(row),
    bytes: Buffer.from(row.contenido),
  };
}

export class RevisionConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RevisionConflictError";
  }
}

type PublishCatalogoInput = {
  fileName: string;
  bytes: Buffer;
  actorUserId: string;
  expectedRevision?: number | null;
};

type PublishCatalogoResult =
  | { ok: true; metadata: CatalogoSieMetadata }
  | { ok: false; status: 400 | 409; error: string };

export async function publishCatalogoSie(input: PublishCatalogoInput): Promise<PublishCatalogoResult> {
  const validated = validateCatalogoSieFile({
    fileName: input.fileName,
    bytes: input.bytes,
  });

  if (!validated.ok) {
    return { ok: false, status: 400, error: validated.error };
  }

  try {
    await probeCatalogoSieParsable(validated.data.extension, input.bytes);
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : "";
    const detail = message || "No se pudo leer el contenido del archivo.";
    return {
      ok: false,
      status: 400,
      error: `Archivo inválido o dañado: ${detail}`,
    };
  }

  const now = new Date();
  const payloadBytes = Uint8Array.from(input.bytes);

  try {
    const updatedRow = await prisma.$transaction(async (tx) => {
      const existing = await tx.catalogoSie.findUnique({
        where: { catalogoId: 1 },
        select: {
          revision: true,
          nombreArchivo: true,
          extension: true,
          tamanoBytes: true,
        },
      });

      if (!existing) {
        if (
          input.expectedRevision !== undefined &&
          input.expectedRevision !== null &&
          input.expectedRevision !== 0
        ) {
          throw new RevisionConflictError(
            "El estado del catálogo cambió. Actualiza la pantalla antes de continuar."
          );
        }

        const created = await tx.catalogoSie.create({
          data: {
            catalogoId: 1,
            revision: 1,
            nombreArchivo: validated.data.nombreArchivo,
            extension: validated.data.extension,
            mimeType: validated.data.mimeType,
            tamanoBytes: validated.data.tamanoBytes,
            sha256: validated.data.sha256,
            contenido: payloadBytes,
            subidoPorId: input.actorUserId,
            subidoAt: now,
          },
          select: {
            revision: true,
            nombreArchivo: true,
            extension: true,
            mimeType: true,
            tamanoBytes: true,
            sha256: true,
            subidoAt: true,
            subidoPor: {
              select: {
                nombre: true,
                apellido: true,
                username: true,
              },
            },
          },
        });

        await tx.auditoria.create({
          data: {
            usuarioId: input.actorUserId,
            accion: "CATALOGO_SIE_PUBLICAR",
            entidad: "CATALOGO_SIE",
            entidadId: "1",
            detalle: {
              revision: created.revision,
              nombreArchivo: created.nombreArchivo,
              extension: created.extension,
              tamanoBytes: created.tamanoBytes,
              sha256: created.sha256,
            } as Prisma.InputJsonValue,
          },
        });

        return created;
      }

      if (
        input.expectedRevision === undefined ||
        input.expectedRevision === null ||
        input.expectedRevision !== existing.revision
      ) {
        throw new RevisionConflictError(
          "Otro administrador publicó una nueva revisión del catálogo. Actualiza la pantalla antes de reemplazarlo."
        );
      }

      const nextRevision = existing.revision + 1;
      const updateResult = await tx.catalogoSie.updateMany({
        where: {
          catalogoId: 1,
          revision: existing.revision,
        },
        data: {
          revision: nextRevision,
          nombreArchivo: validated.data.nombreArchivo,
          extension: validated.data.extension,
          mimeType: validated.data.mimeType,
          tamanoBytes: validated.data.tamanoBytes,
          sha256: validated.data.sha256,
          contenido: payloadBytes,
          subidoPorId: input.actorUserId,
          subidoAt: now,
        },
      });

      if (updateResult.count !== 1) {
        throw new RevisionConflictError(
          "Otro administrador publicó una nueva revisión simultáneamente. Actualiza la pantalla antes de reemplazarlo."
        );
      }

      const saved = await tx.catalogoSie.findUniqueOrThrow({
        where: { catalogoId: 1 },
        select: {
          revision: true,
          nombreArchivo: true,
          extension: true,
          mimeType: true,
          tamanoBytes: true,
          sha256: true,
          subidoAt: true,
          subidoPor: {
            select: {
              nombre: true,
              apellido: true,
              username: true,
            },
          },
        },
      });

      await tx.auditoria.create({
        data: {
          usuarioId: input.actorUserId,
          accion: "CATALOGO_SIE_REEMPLAZAR",
          entidad: "CATALOGO_SIE",
          entidadId: "1",
          detalle: {
            revisionAnterior: existing.revision,
            revisionNueva: saved.revision,
            archivoAnterior: existing.nombreArchivo,
            nombreArchivo: saved.nombreArchivo,
            extension: saved.extension,
            tamanoBytes: saved.tamanoBytes,
            sha256: saved.sha256,
          } as Prisma.InputJsonValue,
        },
      });

      return saved;
    });

    return { ok: true, metadata: mapMetadata(updatedRow) };
  } catch (error: unknown) {
    if (error instanceof RevisionConflictError) {
      return { ok: false, status: 409, error: error.message };
    }
    throw error;
  }
}
