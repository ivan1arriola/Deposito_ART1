import * as XLSX from "xlsx";
import type {
  CatalogoSieExcelSheet,
  CatalogoSieInventarioFisico,
  CatalogoSieInventarioSeccion,
} from "@/types/catalogo-sie";

const HEADERS = ["articulo", "presentacion", "detalle", "cantidad"];
// Filas 4 a 7 (índices 3..6): filtros. La fila 8 (usuario emisor) se descarta a propósito.
const FILTER_ROWS = [3, 4, 5, 6];
const HEADER_ROW = 8;
const DEPOSITO_ROW = 9;

function normalize(value: string): string {
  return value
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .trim()
    .toLowerCase();
}

function parseFiltro(text: string) {
  const [etiqueta = "", ...rest] = text.split(/\s+/);
  return {
    etiqueta,
    valor: rest
      .join(" ")
      .replace(/\s*:\s*/g, " ")
      .trim(),
  };
}

/**
 * Reconoce el reporte "Inventario Físico" del SIE. Todo o nada: ante cualquier
 * desvío devuelve null y la vista cae en la grilla genérica.
 */
export function parseInventarioFisico(
  worksheet: XLSX.WorkSheet,
  sheet: CatalogoSieExcelSheet
): CatalogoSieInventarioFisico | null {
  if (sheet.truncated || sheet.totalColsOriginal !== 4 || !worksheet["!ref"]) return null;
  const { rows } = sheet;
  const range = XLSX.utils.decode_range(worksheet["!ref"]);
  const text = (r: number, c: number) => (rows[r]?.[c] ?? "").trim();
  const numero = (r: number): number | null => {
    const cell = worksheet[XLSX.utils.encode_cell({ r: range.s.r + r, c: range.s.c + 3 })] as
      XLSX.CellObject | undefined;
    return cell?.t === "n" && Number.isFinite(cell.v) ? (cell.v as number) : null;
  };

  const titulo = text(2, 0)
    .replace(/<[^>]*>/g, "")
    .trim();
  if (!/inventario\s+f[ií]sico/i.test(titulo)) return null;
  if (!HEADERS.every((header, c) => normalize(text(HEADER_ROW, c)) === header)) return null;
  const deposito = text(DEPOSITO_ROW, 0);
  if (!deposito) return null;

  const secciones: CatalogoSieInventarioSeccion[] = [];
  let actual: CatalogoSieInventarioSeccion | null = null;
  let subtotalGeneral: number | null = null;
  let total: number | null = null;

  for (let r = DEPOSITO_ROW + 1; r < rows.length; r += 1) {
    const [a, b, c] = [text(r, 0), text(r, 1), text(r, 2)];
    const d = numero(r);
    const hayD = text(r, 3) !== "";
    if (!a && !b && !c && !hayD) continue;
    if (total !== null) return null;

    if (a === "Subtotal" && !b && !c) {
      if (d === null || subtotalGeneral !== null) return null;
      subtotalGeneral = d;
    } else if (!a && !b && !c) {
      if (d === null || subtotalGeneral === null) return null;
      total = d;
    } else if (!a && b === "Subtotal" && !c) {
      if (!actual || d === null) return null;
      actual.subtotal = d;
      actual = null;
    } else if (!a && b && !c && !hayD) {
      actual = { titulo: b, items: [], subtotal: null };
      secciones.push(actual);
    } else if (/^\d{8}$/.test(a) && actual && d !== null && subtotalGeneral === null) {
      actual.items.push({ codigo: a, presentacion: b, detalle: c, cantidad: d });
    } else {
      return null;
    }
  }

  if (secciones.length === 0) return null;
  return {
    format: "inventarioFisico",
    organismo: text(0, 0),
    titulo,
    fechaEmision: text(1, 0).replace(/^Fecha de Emisi[oó]n\s*:\s*/i, ""),
    deposito,
    filtros: FILTER_ROWS.map((r) => text(r, 0))
      .filter(Boolean)
      .map(parseFiltro),
    secciones,
    subtotalGeneral,
    total,
  };
}
