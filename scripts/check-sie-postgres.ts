import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { PDFDocument } from "pdf-lib";
import * as XLSX from "xlsx";
import type { CatalogoSieExtension } from "../src/types/catalogo-sie";
import { catalogoSieDocxBytes } from "../tests/fixtures/catalogoSieDocx";

const isolatedUrl = "postgresql://sie_ci:sie_ci@127.0.0.1:5432/sie_acceptance";
if (process.env.CI !== "true" || process.env.DATABASE_URL !== isolatedUrl) {
  throw new Error("La aceptación SIE requiere exclusivamente la base desechable de CI.");
}

async function main() {
  const { prisma } = await import("../src/lib/prisma.js");
  const {
    getCatalogoSieMetadata,
    getCatalogoSieBinary,
    publishCatalogoSie,
    renderPublishedCatalogoSie,
  } = await import("../src/lib/server/catalogo-sie/catalogo-sie-service.js");
  try {
    const actor = await prisma.usuario.create({
      data: {
        nombre: "Cuenta",
        apellido: "Sintética",
        username: "sie_ci",
        passwordHash: "no-es-una-credencial-valida",
        rol: "ADMIN",
      },
    });
    await prisma.equipo.create({
      data: { nombre: "Referencia sintética", ordenPdf: 1, existenciaSie: 17 },
    });
    const inventory = async () => ({
      equipos: await prisma.equipo.findMany(),
      articulos: await prisma.articulo.findMany(),
      movimientos: await prisma.movimiento.findMany(),
      stock: await prisma.stockOperacion.findMany(),
      prestamos: await prisma.prestamoActivo.findMany(),
    });
    const before = await inventory();
    assert.equal(await getCatalogoSieMetadata(), null);

    const pdf = await PDFDocument.create();
    pdf.addPage();
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.aoa_to_sheet([["Referencia sintética"]]),
      "Hoja"
    );
    const fixtures: Array<{ extension: CatalogoSieExtension; bytes: Buffer }> = [
      { extension: "pdf", bytes: Buffer.from(await pdf.save()) },
      { extension: "xls", bytes: XLSX.write(workbook, { type: "buffer", bookType: "biff8" }) },
      { extension: "xlsx", bytes: XLSX.write(workbook, { type: "buffer", bookType: "xlsx" }) },
      { extension: "docx", bytes: catalogoSieDocxBytes },
    ];

    let revision = 0;
    for (const flag of ["0", "1"]) {
      process.env.CATALOGO_SIE_ISOLATED_PROCESSING = flag;
      for (const fixture of fixtures) {
        const input = {
          fileName: `referencia.${fixture.extension}`,
          bytes: fixture.bytes,
          actorUserId: actor.usuarioId,
          expectedRevision: revision,
        };
        const result = await publishCatalogoSie(input);
        if (!result.ok) throw new Error(`Publicación rechazada: ${fixture.extension}`);
        revision += 1;
        assert.equal(result.metadata.revision, revision);
        assert.equal(
          result.metadata.sha256,
          createHash("sha256").update(fixture.bytes).digest("hex")
        );
        const binary = await getCatalogoSieBinary(revision);
        if (binary.status !== "ok") throw new Error("No se recuperó el original");
        assert.equal(binary.bytes.equals(fixture.bytes), true);
        const view = await renderPublishedCatalogoSie({
          extension: fixture.extension,
          bytes: binary.bytes,
          metadata: binary.metadata,
        });
        const expectedKind =
          fixture.extension === "pdf" ? "pdf" : fixture.extension === "docx" ? "word" : "excel";
        assert.equal(view.kind, expectedKind);
        assert.equal((await getCatalogoSieBinary(revision - 1)).status, "conflict");
        const rejected = await publishCatalogoSie({ ...input, bytes: Buffer.from("inválido") });
        assert.equal(rejected.ok, false);
        assert.equal((await getCatalogoSieMetadata())?.revision, revision);
        console.log(`SIE formato=${fixture.extension} aislado=${flag} revisión=${revision}: OK`);
      }
    }

    process.env.CATALOGO_SIE_ISOLATED_PROCESSING = "1";
    const candidates = await Promise.all(
      ["a", "b"].map((name) =>
        publishCatalogoSie({
          fileName: `${name}.pdf`,
          bytes: fixtures[0].bytes,
          actorUserId: actor.usuarioId,
          expectedRevision: revision,
        })
      )
    );
    assert.equal(candidates.filter((result) => result.ok).length, 1);
    assert.equal(candidates.filter((result) => !result.ok && result.status === 409).length, 1);
    revision += 1;
    assert.equal((await getCatalogoSieMetadata())?.revision, revision);
    assert.equal(await prisma.catalogoSie.count(), 1);
    assert.equal(await prisma.auditoria.count({ where: { entidad: "CATALOGO_SIE" } }), revision);
    assert.deepEqual(await inventory(), before);
    console.log("SIE concurrencia, auditoría e inventario: OK");
  } finally {
    await prisma.$disconnect();
  }
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Error de aceptación SIE");
  process.exitCode = 1;
});
