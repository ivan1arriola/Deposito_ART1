import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { request, type APIRequestContext } from "@playwright/test";
import { PDFDocument } from "pdf-lib";
import * as XLSX from "xlsx";
import { catalogoSieDocxBytes } from "../tests/fixtures/catalogoSieDocx";

const origin = "http://127.0.0.1:3219";
const base = "/api/catalogo-sie";

if (
  process.env.CI !== "true" ||
  process.env.DATABASE_URL !== "postgresql://sie_ci:sie_ci@127.0.0.1:5432/sie_http_acceptance"
) {
  throw new Error("Se requiere exclusivamente PostgreSQL desechable de CI.");
}

async function login(context: APIRequestContext, username: string, password: string, role: string) {
  const csrf = await context.get("/api/auth/csrf");
  assert.equal(csrf.status(), 200);
  const { csrfToken } = await csrf.json();
  const response = await context.post("/api/auth/callback/credentials", {
    form: { csrfToken, username, password, callbackUrl: origin, json: "true" },
  });
  assert.equal(response.status(), 200);
  const session = await context.get("/api/auth/session");
  assert.equal(session.status(), 200);
  assert.equal((await session.json()).user?.role, role);
}

async function fixtures() {
  const pdf = await PDFDocument.create();
  pdf.addPage([595, 842]);
  pdf.addPage([842, 595]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["Sintético"]]), "Hoja");
  return [
    { extension: "pdf", kind: "pdf", bytes: Buffer.from(await pdf.save()) },
    {
      extension: "xls",
      kind: "excel",
      bytes: Buffer.from(XLSX.write(workbook, { type: "buffer", bookType: "biff8" })),
    },
    {
      extension: "xlsx",
      kind: "excel",
      bytes: Buffer.from(XLSX.write(workbook, { type: "buffer", bookType: "xlsx" })),
    },
    { extension: "docx", kind: "word", bytes: catalogoSieDocxBytes },
  ];
}

function upload(context: APIRequestContext, revision: number, name: string, bytes: Buffer) {
  return context.post(base, {
    multipart: {
      expectedRevision: String(revision),
      file: { name, mimeType: "application/octet-stream", buffer: bytes },
    },
  });
}

async function verifyCatalog(admin: APIRequestContext, reader: APIRequestContext) {
  assert.equal((await admin.get(base)).status(), 200);
  assert.equal((await (await admin.get(base)).json()).catalogo, null);
  assert.equal((await reader.get(base + "/archivo")).status(), 404);
  let revision = 0;
  for (const fixture of await fixtures()) {
    const name = `catalogo.${fixture.extension}`;
    assert.equal((await upload(reader, revision, name, fixture.bytes)).status(), 403);
    const saved = await upload(admin, revision, name, fixture.bytes);
    assert.equal(saved.status(), 200);
    revision += 1;
    const { catalogo } = await saved.json();
    assert.equal(catalogo.revision, revision);
    assert.equal(catalogo.sha256, createHash("sha256").update(fixture.bytes).digest("hex"));
    const preview = await reader.get(`${base}/vista?revision=${revision}`);
    assert.equal(preview.status(), 200);
    assert.match(preview.headers()["cache-control"], /no-store/);
    assert.equal((await preview.json()).kind, fixture.kind);
    const original = await reader.get(`${base}/archivo?revision=${revision}`);
    assert.equal(original.status(), 200);
    assert.match(original.headers()["content-disposition"], /^attachment/);
    assert.equal((await original.body()).equals(fixture.bytes), true);
    assert.equal(
      (await reader.get(`${base}/archivo?revision=0`)).status(),
      400,
      "La revisión cero no es una revisión publicada"
    );
    if (revision > 1) {
      for (const endpoint of ["archivo", "vista"]) {
        assert.equal(
          (await reader.get(`${base}/${endpoint}?revision=${revision - 1}`)).status(),
          409,
          `Conflicto de revisión en ${endpoint}`
        );
      }
    }
    assert.equal((await upload(admin, revision - 1, name, fixture.bytes)).status(), 409);
    assert.equal((await upload(admin, revision, name, Buffer.from("inválido"))).status(), 400);
    assert.equal((await (await reader.get(base)).json()).catalogo.revision, revision);
    console.log(`HTTP SIE ${fixture.extension}: OK`);
  }
}

async function main() {
  const { prisma } = await import("../src/lib/prisma.js");
  const { hashPassword } = await import("../src/lib/password.js");
  const password = randomBytes(32).toString("hex");
  const passwordHash = await hashPassword(password);
  const admin = await request.newContext({ baseURL: origin });
  const reader = await request.newContext({ baseURL: origin });
  const anonymous = await request.newContext({ baseURL: origin });
  try {
    await prisma.usuario.createMany({
      data: [
        { nombre: "Prueba", apellido: "Admin", username: "sie_admin", passwordHash, rol: "ADMIN" },
        {
          nombre: "Prueba",
          apellido: "Lectura",
          username: "sie_reader",
          passwordHash,
          rol: "READ_ONLY",
        },
      ],
    });
    for (const path of [base, base + "/vista", base + "/archivo"]) {
      assert.equal((await anonymous.get(path)).status(), 401);
    }
    assert.equal((await upload(anonymous, 0, "test.pdf", Buffer.from("x"))).status(), 401);
    await login(admin, "sie_admin", password, "ADMIN");
    await login(reader, "sie_reader", password, "READ_ONLY");
    await verifyCatalog(admin, reader);
    assert.equal(await prisma.catalogoSie.count(), 1);
    assert.equal(await prisma.auditoria.count({ where: { entidad: "CATALOGO_SIE" } }), 4);
    console.log("HTTP SIE autorización, original, revisión y auditoría: OK");
  } finally {
    await Promise.all([
      admin.dispose(),
      reader.dispose(),
      anonymous.dispose(),
      prisma.$disconnect(),
    ]);
  }
}

void main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : "Error de aceptación HTTP");
  process.exitCode = 1;
});
