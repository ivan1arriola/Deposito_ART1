import type {
  CatalogoSieExcelSheet,
  CatalogoSieExtension,
  CatalogoSieMetadata,
  CatalogoSieVistaPayload,
} from "@/types/catalogo-sie";
import { CatalogoSieApiError } from "./CatalogoSieApiError";

function isCatalogoSieExtension(value: unknown): value is CatalogoSieExtension {
  return value === "pdf" || value === "xls" || value === "xlsx" || value === "docx";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isCatalogoSieMetadata(value: unknown): value is CatalogoSieMetadata {
  return (
    isRecord(value) &&
    typeof value.revision === "number" &&
    Number.isInteger(value.revision) &&
    typeof value.nombreArchivo === "string" &&
    isCatalogoSieExtension(value.extension) &&
    typeof value.mimeType === "string" &&
    typeof value.tamanoBytes === "number" &&
    typeof value.sha256 === "string" &&
    typeof value.subidoAt === "string" &&
    (typeof value.subidoPor === "string" || value.subidoPor === null)
  );
}

function isExcelSheet(value: unknown): value is CatalogoSieExcelSheet {
  return (
    isRecord(value) &&
    typeof value.name === "string" &&
    Array.isArray(value.rows) &&
    value.rows.every(
      (row) => Array.isArray(row) && row.every((cell) => typeof cell === "string")
    ) &&
    typeof value.totalRowsOriginal === "number" &&
    typeof value.totalColsOriginal === "number" &&
    typeof value.truncated === "boolean"
  );
}

function isCatalogoSieVistaPayload(value: unknown): value is CatalogoSieVistaPayload {
  if (!isRecord(value) || !isCatalogoSieMetadata(value.metadata)) return false;

  if (value.kind === "pdf") return true;

  if (value.kind === "excel") {
    return (
      Array.isArray(value.sheets) &&
      value.sheets.every(isExcelSheet) &&
      typeof value.printTruncated === "boolean" &&
      (typeof value.printLimitReason === "string" || value.printLimitReason === null)
    );
  }

  return (
    value.kind === "word" &&
    typeof value.html === "string" &&
    typeof value.printTruncated === "boolean" &&
    (typeof value.printLimitReason === "string" || value.printLimitReason === null)
  );
}

async function readJson(response: Response): Promise<unknown> {
  try {
    return (await response.json()) as unknown;
  } catch {
    throw new CatalogoSieApiError("El servidor devolvió una respuesta inválida.", response.status);
  }
}

function responseError(payload: unknown, status: number): CatalogoSieApiError {
  const message =
    isRecord(payload) && typeof payload.error === "string"
      ? payload.error
      : `No se pudo completar la solicitud (HTTP ${status}).`;

  return new CatalogoSieApiError(message, status);
}

export const catalogoSieResponse = {
  isRecord,
  isCatalogoSieMetadata,
  isCatalogoSieVistaPayload,
  readJson,
  responseError,
};
