"use client";

import { useCallback, useEffect, useId, useRef, useState, type FormEvent } from "react";
import { Download, Printer, RefreshCw, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Pagination } from "@/components/ui/Pagination";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { StateMessage } from "@/components/ui/StateMessage";
import type {
  CatalogoSieExcelSheet,
  CatalogoSieMetadata,
  CatalogoSieVistaPayload,
} from "@/types/catalogo-sie";
import { formatDateTimeForDisplay } from "@/lib/date-helpers";
import {
  CATALOGO_SIE_MAX_BYTES,
  CatalogoSieApiError,
  fetchCatalogoSieMetadata,
  fetchCatalogoSieVista,
  publishCatalogoSie,
} from "./catalogo-sie/api";
import { createExcelPrintDocument, createWordPrintDocument } from "./catalogo-sie/print";

const PAGE_SIZE = 25;

function formatFileSize(bytes: number): string {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function downloadHref(revision: number): string {
  return `/api/catalogo-sie/archivo?revision=${revision}`;
}

function inlineHref(revision: number): string {
  return `/api/catalogo-sie/archivo?revision=${revision}&disposition=inline`;
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : "Ocurrió un error inesperado.";
}

function openPrintDocument(html: string): boolean {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return false;

  printWindow.opener = null;
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  printWindow.focus();
  printWindow.print();
  return true;
}

function printPdf(revision: number): boolean {
  const printWindow = window.open(inlineHref(revision), "_blank");
  if (!printWindow) return false;

  printWindow.opener = null;
  printWindow.addEventListener(
    "load",
    () => {
      printWindow.focus();
      printWindow.print();
    },
    { once: true }
  );
  return true;
}

function ExcelPreview({
  sheets,
  selectedSheet,
  onSelectSheet,
}: {
  sheets: CatalogoSieExcelSheet[];
  selectedSheet: string;
  onSelectSheet: (name: string) => void;
}) {
  const [page, setPage] = useState(1);
  const selected = sheets.find((sheet) => sheet.name === selectedSheet) ?? sheets[0];
  const pageCount = Math.max(1, Math.ceil((selected?.rows.length ?? 0) / PAGE_SIZE));
  const visiblePage = Math.min(page, pageCount);
  const visibleRows =
    selected?.rows.slice((visiblePage - 1) * PAGE_SIZE, visiblePage * PAGE_SIZE) ?? [];
  const tableId = useId();

  if (!selected) {
    return <StateMessage>No hay hojas visibles para mostrar.</StateMessage>;
  }
  const columnCount = Math.max(0, ...selected.rows.map((row) => row.length));

  return (
    <section className="space-y-3">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div className="w-full sm:max-w-sm">
          <label
            htmlFor={`${tableId}-sheet`}
            className="block text-ui-base font-semibold text-military-deep"
          >
            Hoja visible
          </label>
          <select
            id={`${tableId}-sheet`}
            value={selected.name}
            onChange={(event) => {
              setPage(1);
              onSelectSheet(event.currentTarget.value);
            }}
            className="mt-1 min-h-11 w-full rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface px-3 py-2 text-ui-base text-military-deep focus-visible:outline-2 focus-visible:outline-military-focus"
          >
            {sheets.map((sheet) => (
              <option key={sheet.name} value={sheet.name}>
                {sheet.name}
              </option>
            ))}
          </select>
        </div>
        <p className="text-ui-aux text-military-muted">
          {selected.totalRowsOriginal} filas · {selected.totalColsOriginal} columnas en el original
        </p>
      </div>

      <div
        role="region"
        aria-labelledby={`${tableId}-caption`}
        tabIndex={0}
        className="max-w-full overflow-auto rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface focus-visible:outline-2 focus-visible:outline-military-focus"
      >
        <table className="w-full border-collapse text-left text-ui-base text-military-deep">
          <caption id={`${tableId}-caption`} className="sr-only">
            Vista de la hoja {selected.name}
          </caption>
          <thead className="bg-military-subtle">
            <tr>
              <th scope="col" className="border-b border-military-control-border px-3 py-2">
                Fila
              </th>
              {Array.from({ length: columnCount }, (_, index) => (
                <th
                  key={index}
                  scope="col"
                  className="border-b border-military-control-border px-3 py-2"
                >
                  Columna {index + 1}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row, rowIndex) => (
              <tr key={`${visiblePage}-${rowIndex}`} className="odd:bg-military-canvas">
                <th scope="row" className="border-b border-military-border px-3 py-2 font-semibold">
                  {(visiblePage - 1) * PAGE_SIZE + rowIndex + 1}
                </th>
                {Array.from({ length: columnCount }, (_, colIndex) => (
                  <td
                    key={colIndex}
                    className="max-w-80 border-b border-military-border px-3 py-2 align-top"
                  >
                    {row[colIndex] ?? ""}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected.truncated ? (
        <p className="text-ui-aux text-status-warning">
          Esta hoja está limitada en la vista previa. Descarga el original para consultar todas las
          filas y columnas.
        </p>
      ) : null}

      <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
        <p aria-live="polite" className="text-ui-aux text-military-muted">
          Página {visiblePage} de {pageCount}
        </p>
        <Pagination
          page={visiblePage}
          count={pageCount}
          onChange={setPage}
          ariaLabel="Paginación de la hoja"
        />
      </div>
    </section>
  );
}

export function CatalogoSieView({ isAdmin }: { isAdmin: boolean }) {
  const [metadata, setMetadata] = useState<CatalogoSieMetadata | null>(null);
  const [vista, setVista] = useState<CatalogoSieVistaPayload | null>(null);
  const [selectedSheet, setSelectedSheet] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const refreshCatalog = useCallback(async (signal?: AbortSignal) => {
    setLoading(true);
    setError(null);

    try {
      const currentMetadata = await fetchCatalogoSieMetadata(signal);
      if (signal?.aborted) return;
      setHasLoaded(true);
      setMetadata(currentMetadata);
      setVista((previous) =>
        previous?.metadata.revision === currentMetadata?.revision ? previous : null
      );
      if (!currentMetadata) {
        setMetadata(null);
        setVista(null);
      } else {
        const currentVista = await fetchCatalogoSieVista(currentMetadata.revision, signal);
        if (signal?.aborted) return;
        setVista(currentVista);
      }
    } catch (reason) {
      if (!signal?.aborted) setError(errorMessage(reason));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    void refreshCatalog(controller.signal);
    return () => controller.abort();
  }, [refreshCatalog]);

  useEffect(() => {
    if (vista?.kind !== "excel") {
      setSelectedSheet("");
      return;
    }
    setSelectedSheet((current) =>
      vista.sheets.some((sheet) => sheet.name === current) ? current : (vista.sheets[0]?.name ?? "")
    );
  }, [vista]);

  async function handlePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading || uploading || !hasLoaded) return;
    setUploadError(null);
    setNotice(null);

    if (!file) {
      setUploadError("Selecciona un archivo antes de publicar.");
      return;
    }
    if (file.size > CATALOGO_SIE_MAX_BYTES) {
      setUploadError("El archivo supera el límite permitido de 4 MB.");
      return;
    }

    setUploading(true);
    try {
      const publishedMetadata = await publishCatalogoSie(file, metadata?.revision ?? 0);
      setError(null);
      setMetadata(publishedMetadata);
      setVista(null);
      setHasLoaded(true);
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      try {
        const publishedVista = await fetchCatalogoSieVista(publishedMetadata.revision);
        setVista(publishedVista);
        setNotice("Catálogo publicado y disponible para consulta.");
      } catch (reason) {
        setError(
          `El catálogo se publicó, pero no se pudo cargar su vista: ${errorMessage(reason)}`
        );
      }
    } catch (reason) {
      setUploadError(errorMessage(reason));
      if (reason instanceof CatalogoSieApiError && reason.status === 409) {
        void refreshCatalog();
      }
    } finally {
      setUploading(false);
    }
  }

  function handlePrint() {
    if (!metadata || !vista) return;

    let opened = false;
    if (vista.kind === "pdf") {
      opened = printPdf(metadata.revision);
    } else if (vista.kind === "excel" && !vista.printTruncated) {
      opened = openPrintDocument(createExcelPrintDocument(vista.sheets, metadata));
    } else if (vista.kind === "word" && !vista.printTruncated) {
      opened = openPrintDocument(createWordPrintDocument(vista.html, metadata));
    }

    if (!opened)
      setError(
        "El navegador bloqueó la ventana de impresión. Permite ventanas emergentes o descarga el original."
      );
  }

  const printTruncated =
    vista?.kind === "excel" || vista?.kind === "word" ? vista.printTruncated : false;
  const printLimitReason =
    vista?.kind === "excel" || vista?.kind === "word" ? vista.printLimitReason : null;

  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <ScreenHeader
        title="CATÁLOGO DEL SIE"
        description="Consulta el catálogo de referencia del depósito. Sus cantidades no se incorporan a las existencias ni modifican operaciones de inventario."
        actions={
          <Button
            variant="secondary"
            onClick={() => void refreshCatalog()}
            busy={loading}
            disabled={uploading}
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" />
            Actualizar
          </Button>
        }
      />

      {error ? (
        <div className="space-y-2">
          <StateMessage kind="error">{error}</StateMessage>
          {metadata && !vista ? (
            <p className="text-ui-aux text-military-muted">
              Puedes descargar el original aunque no se haya podido cargar la vista previa.
            </p>
          ) : null}
        </div>
      ) : null}

      {notice ? (
        <p
          role="status"
          className="rounded-[var(--radius-sm)] border border-status-success bg-status-success-soft px-3 py-2 text-ui-base text-status-success"
        >
          {notice}
        </p>
      ) : null}

      {isAdmin ? (
        <section
          aria-labelledby="catalogo-sie-upload-heading"
          className="rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4 sm:p-6"
        >
          <h3
            id="catalogo-sie-upload-heading"
            className="text-ui-h3 font-semibold text-military-deep"
          >
            Subir o reemplazar catálogo
          </h3>
          <p id="catalogo-sie-upload-help" className="mt-2 text-ui-base text-military-muted">
            Formatos PDF, XLS, XLSX o DOCX. Tamaño máximo: 4 MB. El original se conserva sin
            modificaciones.
          </p>
          <form onSubmit={(event) => void handlePublish(event)} className="mt-4 space-y-3">
            <div>
              <label
                htmlFor={fileInputId}
                className="block text-ui-base font-semibold text-military-deep"
              >
                Archivo del catálogo
              </label>
              <input
                ref={fileInputRef}
                id={fileInputId}
                name="file"
                type="file"
                disabled={loading || uploading || !hasLoaded}
                accept=".pdf,.xls,.xlsx,.docx,application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                aria-describedby={`${fileInputId}-description catalogo-sie-upload-help`}
                aria-invalid={uploadError ? true : undefined}
                onChange={(event) => {
                  setFile(event.currentTarget.files?.[0] ?? null);
                  setUploadError(null);
                }}
                className="mt-1 min-h-11 w-full rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface px-3 py-2 text-ui-base text-military-deep file:mr-3 file:min-h-9 file:rounded-[var(--radius-xs)] file:border-0 file:bg-military-action file:px-3 file:font-semibold file:text-military-on-action focus-visible:outline-2 focus-visible:outline-military-focus"
              />
              <p id={`${fileInputId}-description`} className="mt-1 text-ui-aux text-military-muted">
                {file
                  ? `${file.name} · ${formatFileSize(file.size)}`
                  : "No se ha seleccionado ningún archivo."}
              </p>
            </div>
            {uploadError ? <StateMessage kind="error">{uploadError}</StateMessage> : null}
            <Button type="submit" busy={uploading} disabled={loading || !hasLoaded}>
              <Upload aria-hidden="true" className="h-4 w-4" />
              {uploading ? "Publicando..." : "Publicar catálogo"}
            </Button>
          </form>
        </section>
      ) : null}

      {metadata ? (
        <section
          aria-labelledby="catalogo-sie-current-heading"
          className="space-y-4 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4 sm:p-6"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div className="min-w-0">
              <h3
                id="catalogo-sie-current-heading"
                className="text-ui-h3 font-semibold text-military-deep"
              >
                Catálogo vigente
              </h3>
              <p className="mt-1 break-words text-ui-base font-semibold text-military-deep">
                {metadata.nombreArchivo}
              </p>
              <p className="mt-1 text-ui-aux text-military-muted">
                Cargado {formatDateTimeForDisplay(metadata.subidoAt)} ·{" "}
                {formatFileSize(metadata.tamanoBytes)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Button onClick={handlePrint} disabled={!vista || printTruncated}>
                <Printer aria-hidden="true" className="h-4 w-4" />
                Imprimir catálogo
              </Button>
              <a
                href={downloadHref(metadata.revision)}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface px-4 py-2 text-ui-base font-semibold text-military-deep focus-visible:outline-2 focus-visible:outline-military-focus hover:bg-military-subtle"
              >
                <Download aria-hidden="true" className="h-4 w-4" />
                Descargar original
              </a>
            </div>
          </div>

          {printTruncated ? (
            <StateMessage>
              {printLimitReason ??
                "La vista de impresión está limitada. Descarga el original para imprimir el documento completo."}
            </StateMessage>
          ) : null}

          {vista?.kind === "pdf" ? (
            <iframe
              title={`Vista previa de ${metadata.nombreArchivo}`}
              src={inlineHref(metadata.revision)}
              className="h-[70vh] min-h-96 w-full rounded-[var(--radius-sm)] border border-military-control-border bg-white"
            />
          ) : null}

          {vista?.kind === "excel" ? (
            <ExcelPreview
              key={metadata.revision}
              sheets={vista.sheets}
              selectedSheet={selectedSheet}
              onSelectSheet={setSelectedSheet}
            />
          ) : null}

          {vista?.kind === "word" ? (
            <article
              aria-label="Vista previa del documento Word"
              className="max-h-[70vh] overflow-auto rounded-[var(--radius-sm)] border border-military-control-border bg-white p-4 text-military-deep sm:p-6 [&_h1]:my-4 [&_h1]:text-ui-h2 [&_h2]:my-3 [&_h2]:text-ui-h3 [&_p]:my-2 [&_table]:my-4 [&_table]:w-full [&_td]:border [&_td]:border-military-border [&_td]:p-2 [&_th]:border [&_th]:border-military-border [&_th]:p-2"
              dangerouslySetInnerHTML={{ __html: vista.html }}
            />
          ) : null}
        </section>
      ) : hasLoaded ? (
        <StateMessage>
          Todavía no hay un catálogo del SIE publicado.{" "}
          {isAdmin
            ? "Puedes subirlo desde el formulario anterior."
            : "Solicita a un administrador que lo publique."}
        </StateMessage>
      ) : loading ? (
        <p role="status" className="text-ui-base text-military-muted">
          Cargando catálogo del SIE...
        </p>
      ) : null}
    </div>
  );
}
