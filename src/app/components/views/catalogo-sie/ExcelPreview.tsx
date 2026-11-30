"use client";

import { useId, useState } from "react";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";
import { StateMessage } from "@/components/ui/StateMessage";
import type { CatalogoSieExcelSheet } from "@/types/catalogo-sie";
import { ExcelSheetTable } from "./ExcelSheetTable";

const PAGE_SIZE = 25;

export function ExcelPreview({ sheets }: { sheets: CatalogoSieExcelSheet[] }) {
  const [page, setPage] = useState(1);
  const [selectedSheet, setSelectedSheet] = useState("");
  const selected = sheets.find((sheet) => sheet.name === selectedSheet) ?? sheets[0];
  const pageCount = Math.max(1, Math.ceil((selected?.rows.length ?? 0) / PAGE_SIZE));
  const visiblePage = Math.min(page, pageCount);
  const visibleRows =
    selected?.rows.slice((visiblePage - 1) * PAGE_SIZE, visiblePage * PAGE_SIZE) ?? [];
  const tableId = useId();

  if (!selected) {
    return <StateMessage>No hay hojas visibles para mostrar.</StateMessage>;
  }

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
          <Select
            id={`${tableId}-sheet`}
            value={selected.name}
            onChange={(event) => {
              setPage(1);
              setSelectedSheet(event.currentTarget.value);
            }}
            className="mt-1 w-full"
          >
            {sheets.map((sheet) => (
              <option key={sheet.name} value={sheet.name}>
                {sheet.name}
              </option>
            ))}
          </Select>
        </div>
        <p className="text-ui-aux text-military-muted">
          {selected.totalRowsOriginal} filas · {selected.totalColsOriginal} columnas en el original
        </p>
      </div>

      <ExcelSheetTable
        selected={selected}
        visibleRows={visibleRows}
        visiblePage={visiblePage}
        tableId={tableId}
        pageSize={PAGE_SIZE}
      />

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
