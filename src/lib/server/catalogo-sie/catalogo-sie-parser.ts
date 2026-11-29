import mammoth from "mammoth";
import { PDFDocument } from "pdf-lib";
import * as XLSX from "xlsx";
import type {
  CatalogoSieExcelSheet,
  CatalogoSieExtension,
  CatalogoSieMetadata,
  CatalogoSieVistaPayload,
} from "@/types/catalogo-sie";

export const EXCEL_MAX_SHEETS = 20;
export const EXCEL_MAX_ROWS_PER_SHEET = 600;
export const EXCEL_MAX_COLS_PER_SHEET = 30;
export const EXCEL_MAX_TOTAL_CELLS = 18_000;
export const WORD_MAX_HTML_CHARS = 350_000;

const ALLOWED_HTML_TAGS = new Set([
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "br",
  "hr",
  "strong",
  "b",
  "em",
  "i",
  "u",
  "s",
  "ul",
  "ol",
  "li",
  "table",
  "thead",
  "tbody",
  "tfoot",
  "tr",
  "th",
  "td",
  "blockquote",
  "pre",
  "code",
  "sup",
  "sub",
  "a",
]);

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

export function parseExcelWorkbook(bytes: Buffer): {
  sheets: CatalogoSieExcelSheet[];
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

  const targetNames = visibleNames.length > 0 ? visibleNames : sheetNames;
  if (targetNames.length === 0) {
    throw new Error("El archivo Excel no contiene hojas legibles.");
  }

  let printTruncated = false;
  const reasons: string[] = [];
  let totalCellsAccumulated = 0;

  const limitedSheetNames = targetNames.slice(0, EXCEL_MAX_SHEETS);
  if (targetNames.length > EXCEL_MAX_SHEETS) {
    printTruncated = true;
    reasons.push(`se muestran hasta ${EXCEL_MAX_SHEETS} hojas visibles`);
  }

  const sheets: CatalogoSieExcelSheet[] = [];

  for (const name of limitedSheetNames) {
    const worksheet = workbook.Sheets[name];
    if (!worksheet) continue;

    const ref = worksheet["!ref"];
    if (!ref) {
      sheets.push({
        name,
        rows: [],
        totalRowsOriginal: 0,
        totalColsOriginal: 0,
        truncated: false,
      });
      continue;
    }

    const range = XLSX.utils.decode_range(ref);
    const totalRowsOriginal = Math.max(0, range.e.r - range.s.r + 1);
    const totalColsOriginal = Math.max(0, range.e.c - range.s.c + 1);

    const maxRowIndex = Math.min(range.e.r, range.s.r + EXCEL_MAX_ROWS_PER_SHEET - 1);
    const maxColIndex = Math.min(range.e.c, range.s.c + EXCEL_MAX_COLS_PER_SHEET - 1);

    let sheetTruncated = false;
    if (totalRowsOriginal > EXCEL_MAX_ROWS_PER_SHEET) {
      sheetTruncated = true;
      printTruncated = true;
      reasons.push(`la hoja "${name}" supera ${EXCEL_MAX_ROWS_PER_SHEET} filas`);
    }
    if (totalColsOriginal > EXCEL_MAX_COLS_PER_SHEET) {
      sheetTruncated = true;
      printTruncated = true;
      reasons.push(`la hoja "${name}" supera ${EXCEL_MAX_COLS_PER_SHEET} columnas`);
    }

    const rawRows: string[][] = [];
    for (let r = range.s.r; r <= maxRowIndex; r += 1) {
      if (totalCellsAccumulated >= EXCEL_MAX_TOTAL_CELLS) {
        sheetTruncated = true;
        printTruncated = true;
        reasons.push(`se alcanzó el límite de ${EXCEL_MAX_TOTAL_CELLS} celdas`);
        break;
      }

      const row: string[] = [];
      for (let c = range.s.c; c <= maxColIndex; c += 1) {
        const address = XLSX.utils.encode_cell({ r, c });
        const cell = worksheet[address] as XLSX.CellObject | undefined;
        row.push(formatCellDisplayValue(cell));
        totalCellsAccumulated += 1;
      }
      rawRows.push(row);
    }

    sheets.push({
      name,
      rows: trimTrailingEmptyCells(rawRows),
      totalRowsOriginal,
      totalColsOriginal,
      truncated: sheetTruncated,
    });
  }

  return {
    sheets,
    printTruncated,
    printLimitReason: printTruncated
      ? `Contenido acotado para impresión (${Array.from(new Set(reasons)).join("; ")}). Usa "Descargar original" para imprimirlo completo desde Excel.`
      : null,
  };
}

export function sanitizeCatalogoHtml(rawHtml: string): string {
  let html = rawHtml
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/<(script|style|iframe|object|embed|svg|math|noscript)\b[^>]*\/?>/gi, "");

  const tagPattern = /<\/?([a-zA-Z0-9-]+)([^>]*)>/g;
  html = html.replace(tagPattern, (fullMatch, rawTag: string, attrs: string) => {
    const tag = rawTag.toLowerCase();
    if (!ALLOWED_HTML_TAGS.has(tag)) {
      return "";
    }
    if (fullMatch.startsWith("</")) {
      return `</${tag}>`;
    }
    if (tag === "br" || tag === "hr") {
      return `<${tag} />`;
    }

    const safeAttrs: string[] = [];
    if (tag === "td" || tag === "th") {
      const colspan = attrs.match(/\bcolspan\s*=\s*["']?(\d{1,2})["']?/i);
      const rowspan = attrs.match(/\browspan\s*=\s*["']?(\d{1,2})["']?/i);
      if (colspan) safeAttrs.push(`colspan="${colspan[1]}"`);
      if (rowspan) safeAttrs.push(`rowspan="${rowspan[1]}"`);
    } else if (tag === "a") {
      const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)')/i);
      const href = (hrefMatch?.[1] ?? hrefMatch?.[2] ?? "").trim();
      if (/^https?:\/\//i.test(href)) {
        const escapedHref = href.replace(/"/g, "&quot;");
        safeAttrs.push(`href="${escapedHref}"`, 'target="_blank"', 'rel="noopener noreferrer"');
      }
    }

    return safeAttrs.length > 0 ? `<${tag} ${safeAttrs.join(" ")}>` : `<${tag}>`;
  });

  return html;
}

export async function parseDocxDocument(bytes: Buffer): Promise<{
  html: string;
  printTruncated: boolean;
  printLimitReason: string | null;
}> {
  const result = await mammoth.convertToHtml({ buffer: bytes });
  const sanitized = sanitizeCatalogoHtml(result.value ?? "");

  if (sanitized.length <= WORD_MAX_HTML_CHARS) {
    return {
      html: sanitized,
      printTruncated: false,
      printLimitReason: null,
    };
  }

  const sliced = sanitized.slice(0, WORD_MAX_HTML_CHARS);
  const lastClose = Math.max(sliced.lastIndexOf("</p>"), sliced.lastIndexOf("</table>"));
  const safeSlice = lastClose > 0 ? sliced.slice(0, lastClose + 4) : sliced;

  return {
    html: safeSlice,
    printTruncated: true,
    printLimitReason:
      'El documento supera el límite de impresión del visor. Usa "Descargar original" para imprimirlo completo desde Word.',
  };
}

export async function renderCatalogoSieVista(input: {
  extension: CatalogoSieExtension;
  bytes: Buffer;
  metadata: CatalogoSieMetadata;
}): Promise<CatalogoSieVistaPayload> {
  if (input.extension === "pdf") {
    return {
      kind: "pdf",
      metadata: input.metadata,
    };
  }

  if (input.extension === "xls" || input.extension === "xlsx") {
    const excel = parseExcelWorkbook(input.bytes);
    return {
      kind: "excel",
      metadata: input.metadata,
      sheets: excel.sheets,
      printTruncated: excel.printTruncated,
      printLimitReason: excel.printLimitReason,
    };
  }

  const word = await parseDocxDocument(input.bytes);
  return {
    kind: "word",
    metadata: input.metadata,
    html: word.html,
    printTruncated: word.printTruncated,
    printLimitReason: word.printLimitReason,
  };
}

export async function probeCatalogoSieParsable(
  extension: CatalogoSieExtension,
  bytes: Buffer
): Promise<void> {
  if (extension === "pdf") {
    const tail = bytes.subarray(Math.max(0, bytes.length - 1024)).toString("latin1");
    if (!tail.includes("%%EOF")) {
      throw new Error("El PDF está incompleto.");
    }
    const pdf = await PDFDocument.load(bytes);
    if (pdf.getPageCount() === 0) {
      throw new Error("El PDF no contiene páginas.");
    }
    return;
  }
  if (extension === "xls" || extension === "xlsx") {
    parseExcelWorkbook(bytes);
    return;
  }
  await parseDocxDocument(bytes);
}
