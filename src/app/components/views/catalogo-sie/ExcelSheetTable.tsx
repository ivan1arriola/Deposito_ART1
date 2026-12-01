import type { CatalogoSieExcelSheet } from "@/types/catalogo-sie";

export function ExcelSheetTable({
  selected,
  visibleRows,
  visiblePage,
  tableId,
  pageSize,
}: {
  selected: CatalogoSieExcelSheet;
  visibleRows: string[][];
  visiblePage: number;
  tableId: string;
  pageSize: number;
}) {
  const columnCount = Math.max(0, ...selected.rows.map((row) => row.length));
  return (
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
                {(visiblePage - 1) * pageSize + rowIndex + 1}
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
  );
}
