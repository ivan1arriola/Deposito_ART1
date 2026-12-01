import * as XLSX from "xlsx";
import type { CatalogoSieExcelSheet, CatalogoSieInventarioFisico } from "@/types/catalogo-sie";
import { parseInventarioFisico } from "./parseInventarioFisico";

const EXCEL_MAX_SHEETS = 20;
const EXCEL_MAX_ROWS_PER_SHEET = 600;
const EXCEL_MAX_COLS_PER_SHEET = 30;
const EXCEL_MAX_TOTAL_CELLS = 18_000;

function formatCellDisplayValue(cell: XLSX.CellObject | undefined): string {
  if (!cell) return "";
  if (typeof cell.w === "string" && cell.w.length > 0) {
    return cell.w;
  }
  if (cell.v instanceof Date) {
    const day = String(cell.v.getUTCDate()).padStart(2, "0");
    const month = String(cell.v.getUTCMonth() + 1).padStart(2, "0");
    const year = cell.v.getUTCFullYear();
    return `${day}/${month}/${year}`;
  }
  if (cell.v === undefined || cell.v === null) return "";
  return String(cell.v);
}

function trimTrailingEmptyCells(rows: string[][]): string[][] {
  let lastNonEmptyRow = -1;
  let maxCol = 0;

  for (let r = 0; r < rows.length; r += 1) {
    const row = rows[r];
    let rowHasValue = false;
    for (let c = row.length - 1; c >= 0; c -= 1) {
      if (row[c].trim().length > 0) {
        rowHasValue = true;
        if (c + 1 > maxCol) maxCol = c + 1;
        break;
      }
    }
    if (rowHasValue) {
      lastNonEmptyRow = r;
    }
  }

  if (lastNonEmptyRow === -1) return [];

  return rows.slice(0, lastNonEmptyRow + 1).map((row) => row.slice(0, Math.max(1, maxCol)));
}

function readSheet(name: string, worksheet: XLSX.WorkSheet, remainingCells: number) {
  const ref = worksheet["!ref"];
  const reasons: string[] = [];
  if (!ref) {
    return {
      sheet: { name, rows: [], totalRowsOriginal: 0, totalColsOriginal: 0, truncated: false },
      usedCells: 0,
      reasons,
    };
  }

  const range = XLSX.utils.decode_range(ref);
  const totalRowsOriginal = Math.max(0, range.e.r - range.s.r + 1);
  const totalColsOriginal = Math.max(0, range.e.c - range.s.c + 1);
  const maxRowIndex = Math.min(range.e.r, range.s.r + EXCEL_MAX_ROWS_PER_SHEET - 1);
  const maxColIndex = Math.min(range.e.c, range.s.c + EXCEL_MAX_COLS_PER_SHEET - 1);
  if (totalRowsOriginal > EXCEL_MAX_ROWS_PER_SHEET) {
    reasons.push(`la hoja "${name}" supera ${EXCEL_MAX_ROWS_PER_SHEET} filas`);
  }
  if (totalColsOriginal > EXCEL_MAX_COLS_PER_SHEET) {
    reasons.push(`la hoja "${name}" supera ${EXCEL_MAX_COLS_PER_SHEET} columnas`);
  }

  const rawRows: string[][] = [];
  let usedCells = 0;
  const rowWidth = maxColIndex - range.s.c + 1;
  for (let r = range.s.r; r <= maxRowIndex; r += 1) {
    if (usedCells + rowWidth > remainingCells) {
      reasons.push(`se alcanzó el límite de ${EXCEL_MAX_TOTAL_CELLS} celdas`);
      break;
    }
    const row: string[] = [];
    for (let c = range.s.c; c <= maxColIndex; c += 1) {
      const address = XLSX.utils.encode_cell({ r, c });
      row.push(formatCellDisplayValue(worksheet[address] as XLSX.CellObject | undefined));
      usedCells += 1;
    }
    rawRows.push(row);
  }

  const sheet: CatalogoSieExcelSheet = {
    name,
    rows: trimTrailingEmptyCells(rawRows),
    totalRowsOriginal,
    totalColsOriginal,
    truncated: reasons.length > 0,
  };
  return { sheet, usedCells, reasons };
}

export function parseExcelWorkbook(bytes: Buffer): {
  sheets: CatalogoSieExcelSheet[];
  inventarioFisico: CatalogoSieInventarioFisico | null;
  printTruncated: boolean;
  printLimitReason: string | null;
} {
  const workbook = XLSX.read(bytes, {
    type: "buffer",
    cellFormula: false,
    cellHTML: false,
    cellStyles: false,
    cellNF: true,
    cellDates: true,
    bookVBA: false,
    sheetStubs: false,
  });

  const sheetNames = workbook.SheetNames ?? [];
  const sheetMetaList = workbook.Workbook?.Sheets ?? [];

  const visibleNames = sheetNames.filter((_, index) => {
    const meta = sheetMetaList[index];
    return !meta || meta.Hidden === 0 || meta.Hidden === undefined;
  });

  const targetNames = visibleNames;
  if (targetNames.length === 0) {
    throw new Error("El archivo Excel no contiene hojas legibles.");
  }

  const reasons: string[] = [];
  let totalCellsAccumulated = 0;
  const limitedSheetNames = targetNames.slice(0, EXCEL_MAX_SHEETS);
  if (targetNames.length > EXCEL_MAX_SHEETS) {
    reasons.push(`se muestran hasta ${EXCEL_MAX_SHEETS} hojas visibles`);
  }

  const sheets: CatalogoSieExcelSheet[] = [];
  let inventarioFisico: CatalogoSieInventarioFisico | null = null;
  for (const name of limitedSheetNames) {
    const worksheet = workbook.Sheets[name];
    if (!worksheet) continue;
    const remainingCells = EXCEL_MAX_TOTAL_CELLS - totalCellsAccumulated;
    const parsed = readSheet(name, worksheet, remainingCells);
    sheets.push(parsed.sheet);
    if (targetNames.length === 1) {
      try {
        inventarioFisico = parseInventarioFisico(worksheet, parsed.sheet);
      } catch {
        inventarioFisico = null; // ante cualquier error se conserva la grilla genérica
      }
    }
    totalCellsAccumulated += parsed.usedCells;
    reasons.push(...parsed.reasons);
  }

  const printTruncated = reasons.length > 0;
  return {
    sheets,
    inventarioFisico,
    printTruncated,
    printLimitReason: printTruncated
      ? `Contenido acotado para impresión (${Array.from(new Set(reasons)).join("; ")}). Usa "Descargar original" para imprimirlo completo desde Excel.`
      : null,
  };
}
