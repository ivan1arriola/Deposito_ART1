import "server-only";
import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { CatalogoSieExtension, CatalogoSieMetadata } from "@/types/catalogo-sie";
import type { CatalogoSieBinaryResult } from "./CatalogoSieBinaryResult";
import type { CatalogoSieRepository } from "./CatalogoSieRepository";
import type { PublishCatalogoSieInput } from "./PublishCatalogoSieInput";
import type { PublishCatalogoSieResult } from "./PublishCatalogoSieResult";
import type { ValidatedCatalogoSieFile } from "./catalogo-sie-validation";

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
  const user = row.subidoPor;
  const subidoPorNombre = user ? `${user.nombre} ${user.apellido}`.trim() || user.username : null;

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

async function getMetadata(): Promise<CatalogoSieMetadata | null> {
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

async function getBinary(expectedRevision?: number | null): Promise<CatalogoSieBinaryResult> {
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

class RevisionConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "RevisionConflictError";
  }
}

function buildPublishData(input: PublishCatalogoSieInput, document: ValidatedCatalogoSieFile) {
  return {
    nombreArchivo: document.nombreArchivo,
    extension: document.extension,
    mimeType: document.mimeType,
    tamanoBytes: document.tamanoBytes,
    sha256: document.sha256,
    contenido: Uint8Array.from(input.bytes),
    subidoPorId: input.actorUserId,
    subidoAt: new Date(),
  };
}

type PublishData = ReturnType<typeof buildPublishData>;

const metadataSelect = {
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
} satisfies Prisma.CatalogoSieSelect;

async function createCatalogo(tx: Prisma.TransactionClient, data: PublishData) {
  const inserted = await tx.catalogoSie.createMany({
    data: { catalogoId: 1, revision: 1, ...data },
    skipDuplicates: true,
  });
  if (inserted.count !== 1) {
    throw new RevisionConflictError(
      "Otro administrador publicó el catálogo simultáneamente. Actualiza la pantalla."
    );
  }
  const created = await tx.catalogoSie.findUniqueOrThrow({
    where: { catalogoId: 1 },
    select: metadataSelect,
  });
  await tx.auditoria.create({
    data: {
      usuarioId: data.subidoPorId,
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

async function replaceCatalogo(
  tx: Prisma.TransactionClient,
  data: PublishData,
  existing: { revision: number; nombreArchivo: string }
) {
  const updateResult = await tx.catalogoSie.updateMany({
    where: { catalogoId: 1, revision: existing.revision },
    data: { revision: existing.revision + 1, ...data },
  });
  if (updateResult.count !== 1) {
    throw new RevisionConflictError(
      "Otro administrador publicó una nueva revisión simultáneamente. Actualiza la pantalla antes de reemplazarlo."
    );
  }
  const saved = await tx.catalogoSie.findUniqueOrThrow({
    where: { catalogoId: 1 },
    select: metadataSelect,
  });
  await tx.auditoria.create({
    data: {
      usuarioId: data.subidoPorId,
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
}

async function publish(
  input: PublishCatalogoSieInput,
  document: ValidatedCatalogoSieFile
): Promise<PublishCatalogoSieResult> {
  const data = buildPublishData(input, document);
  const revision = input.expectedRevision;
  const hasRevision = revision !== undefined && revision !== null;

  try {
    const updatedRow = await prisma.$transaction(async (tx) => {
      const existing = await tx.catalogoSie.findUnique({
        where: { catalogoId: 1 },
        select: { revision: true, nombreArchivo: true },
      });
      if (!existing) {
        if (hasRevision && revision !== 0) {
          throw new RevisionConflictError(
            "El estado del catálogo cambió. Actualiza la pantalla antes de continuar."
          );
        }
        return createCatalogo(tx, data);
      }
      if (!hasRevision || revision !== existing.revision) {
        throw new RevisionConflictError(
          "Otro administrador publicó una nueva revisión del catálogo. Actualiza la pantalla antes de reemplazarlo."
        );
      }
      return replaceCatalogo(tx, data, existing);
    });

    return { ok: true, metadata: mapMetadata(updatedRow) };
  } catch (error: unknown) {
    if (error instanceof RevisionConflictError) {
      return { ok: false, status: 409, error: error.message };
    }
    throw error;
  }
}

export const prismaCatalogoSieRepository: CatalogoSieRepository = {
  getMetadata,
  getBinary,
  publish,
};
