import { createHash } from "node:crypto";
import path from "node:path";
import type { CatalogoSieExtension } from "@/types/catalogo-sie";

export const CATALOGO_SIE_MAX_BYTES = 4 * 1024 * 1024; // 4 MB exactos

const ALLOWED_EXTENSIONS = new Set<CatalogoSieExtension>(["pdf", "xls", "xlsx", "docx"]);

const CANONICAL_MIME: Record<CatalogoSieExtension, string> = {
  pdf: "application/pdf",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
};

const OLE2_MAGIC = Buffer.from([0xd0, 0xcf, 0x11, 0xe0, 0xa1, 0xb1, 0x1a, 0xe1]);
const ZIP_MAGIC = Buffer.from([0x50, 0x4b, 0x03, 0x04]);

export type ValidatedCatalogoSieFile = {
  nombreArchivo: string;
  extension: CatalogoSieExtension;
  mimeType: string;
  tamanoBytes: number;
  sha256: string;
};

export function sanitizeCatalogoFileName(rawName: string): string {
  const base = path.basename(rawName.replace(/\\/g, "/")).trim();
  const cleaned = base.replace(/[\u0000-\u001f<>:"/\\|?*]+/g, "_").trim();
  return cleaned || "catalogo-sie";
}

function hasPdfSignature(bytes: Buffer): boolean {
  const head = bytes.subarray(0, Math.min(bytes.length, 1024)).toString("latin1");
  return head.includes("%PDF-");
}

function hasOle2Signature(bytes: Buffer): boolean {
  return bytes.length >= OLE2_MAGIC.length && bytes.subarray(0, 8).equals(OLE2_MAGIC);
}

function hasOoxmlPart(bytes: Buffer, partMarker: string): boolean {
  if (bytes.length < ZIP_MAGIC.length || !bytes.subarray(0, 4).equals(ZIP_MAGIC)) {
    return false;
  }
  return bytes.includes(Buffer.from(partMarker, "ascii"));
}

export function validateCatalogoSieFile(input: {
  fileName: string;
  bytes: Buffer;
}): { ok: true; data: ValidatedCatalogoSieFile } | { ok: false; error: string } {
  if (/[\\/]/.test(input.fileName)) {
    return { ok: false, error: "El nombre debe corresponder a un archivo, no a una ruta." };
  }

  const nombreArchivo = sanitizeCatalogoFileName(input.fileName);
  const extRaw = path.extname(nombreArchivo).replace(/^\./, "").toLowerCase();

  if (!ALLOWED_EXTENSIONS.has(extRaw as CatalogoSieExtension)) {
    return {
      ok: false,
      error: "Formato no permitido. Usa archivos PDF (.pdf), Excel (.xls, .xlsx) o Word (.docx).",
    };
  }

  const extension = extRaw as CatalogoSieExtension;
  const tamanoBytes = input.bytes.length;

  if (tamanoBytes === 0) {
    return { ok: false, error: "El archivo está vacío." };
  }

  if (tamanoBytes > CATALOGO_SIE_MAX_BYTES) {
    return {
      ok: false,
      error: "El archivo supera el límite permitido de 4 MB.",
    };
  }

  if (extension === "pdf" && !hasPdfSignature(input.bytes)) {
    return {
      ok: false,
      error: "El contenido del archivo no corresponde a un PDF válido.",
    };
  }

  if (extension === "xls" && !hasOle2Signature(input.bytes)) {
    return {
      ok: false,
      error: "El contenido del archivo no corresponde a un libro Excel .xls válido.",
    };
  }

  if (
    extension === "xlsx" &&
    (!hasOoxmlPart(input.bytes, "[Content_Types].xml") || !hasOoxmlPart(input.bytes, "xl/"))
  ) {
    return {
      ok: false,
      error: "El contenido del archivo no corresponde a un libro Excel .xlsx válido.",
    };
  }

  if (
    extension === "docx" &&
    (!hasOoxmlPart(input.bytes, "[Content_Types].xml") || !hasOoxmlPart(input.bytes, "word/"))
  ) {
    return {
      ok: false,
      error: "El contenido del archivo no corresponde a un documento Word .docx válido.",
    };
  }

  const sha256 = createHash("sha256").update(input.bytes).digest("hex");

  return {
    ok: true,
    data: {
      nombreArchivo,
      extension,
      mimeType: CANONICAL_MIME[extension],
      tamanoBytes,
      sha256,
    },
  };
}
