"use client";

import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";

export { toast } from "sonner";
export { ActionMenu } from "./ActionMenu";
export { Card } from "@/components/ui/Card";
export { Badge } from "@/components/ui/Badge";
export { LoadingInline, LoadingOverlay } from "./LoadingSpinner";

export { SmallActionButton } from "./SmallActionButton";

export function PaginationControls(props: {
  page: number;
  pageSize: number;
  totalItems: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (size: number) => void;
  pageSizeOptions?: number[];
  className?: string;
}) {
  const totalPages = Math.max(1, Math.ceil(props.totalItems / props.pageSize));
  const safePage = Math.max(1, Math.min(props.page, totalPages));
  const from = props.totalItems === 0 ? 0 : (safePage - 1) * props.pageSize + 1;
  const to = props.totalItems === 0 ? 0 : Math.min(safePage * props.pageSize, props.totalItems);

  return (
    <div
      className={`flex flex-col items-stretch justify-between gap-4 rounded-[var(--radius-sm)] border border-military-border bg-military-surface p-3 lg:flex-row lg:items-center ${props.className ?? ""}`}
    >
      <p className="text-ui-base text-military-muted">
        Mostrando {from} a {to} de {props.totalItems} {props.itemLabel}
        {props.totalItems !== 1 ? "s" : ""}
      </p>

      <div className="flex min-w-0 flex-col items-center gap-3 sm:flex-row sm:flex-wrap">
        {props.onPageSizeChange && props.pageSizeOptions ? (
          <Select
            aria-label={`Elementos por página (${props.itemLabel})`}
            value={props.pageSize}
            onChange={(event) => props.onPageSizeChange?.(Number(event.target.value))}
            className="w-full sm:w-auto sm:min-w-[120px]"
          >
            {props.pageSizeOptions.map((size) => (
              <option key={size} value={size}>
                {size}/página
              </option>
            ))}
          </Select>
        ) : null}

        <Pagination
          page={safePage}
          count={totalPages}
          onChange={props.onPageChange}
          showFirstButton
          showLastButton
          variant="institutional"
          ariaLabel={`Paginación de ${props.itemLabel}`}
        />
      </div>
    </div>
  );
}
