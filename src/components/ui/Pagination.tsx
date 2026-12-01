"use client";

import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from "lucide-react";

type PaginationItem = number | "ellipsis-start" | "ellipsis-end";

function buildPaginationItems(page: number, count: number, siblingCount: number): PaginationItem[] {
  if (count <= 0) return [];
  const boundaryCount = 1;
  const totalSlots = boundaryCount * 2 + siblingCount * 2 + 3;

  if (count <= totalSlots) {
    return Array.from({ length: count }, (_, idx) => idx + 1);
  }

  const startPages = [1];
  const endPages = [count];
  const siblingsStart = Math.max(
    Math.min(page - siblingCount, count - boundaryCount - siblingCount * 2 - 1),
    boundaryCount + 2
  );
  const siblingsEnd = Math.min(
    Math.max(page + siblingCount, boundaryCount + siblingCount * 2 + 2),
    count - boundaryCount - 1
  );

  const items: PaginationItem[] = [...startPages];

  if (siblingsStart > boundaryCount + 2) {
    items.push("ellipsis-start");
  } else if (boundaryCount + 1 < count - boundaryCount) {
    items.push(boundaryCount + 1);
  }

  for (let i = siblingsStart; i <= siblingsEnd; i += 1) {
    items.push(i);
  }

  if (siblingsEnd < count - boundaryCount - 1) {
    items.push("ellipsis-end");
  } else if (count - boundaryCount > boundaryCount) {
    items.push(count - boundaryCount);
  }

  items.push(...endPages);
  return items;
}

export type PaginationProps = {
  page: number;
  count: number;
  onChange: (page: number) => void;
  siblingCount?: number;
  showFirstButton?: boolean;
  showLastButton?: boolean;
  ariaLabel?: string;
  variant?: "institutional" | "compact";
  className?: string;
};

export function Pagination({
  page,
  count,
  onChange,
  siblingCount = 1,
  showFirstButton = false,
  showLastButton = false,
  ariaLabel = "Paginación",
  variant = "compact",
  className = "",
}: PaginationProps) {
  const safeCount = Math.max(1, count);
  const safePage = Math.max(1, Math.min(page, safeCount));
  const items = buildPaginationItems(safePage, safeCount, siblingCount);

  const baseButtonClass =
    "inline-flex min-h-11 min-w-11 items-center justify-center rounded-[var(--radius-sm)] border px-2 text-ui-base font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-military-focus motion-reduce:transition-none disabled:cursor-not-allowed disabled:opacity-50";

  const idleButtonClass =
    "border-military-control-border bg-military-surface text-military-deep hover:bg-military-subtle";

  const selectedButtonClass =
    variant === "institutional"
      ? "border-military-deep bg-military-accent text-military-deep"
      : "border-military-action bg-military-action text-military-on-action";

  return (
    <nav aria-label={ariaLabel} className={className}>
      <ul className="flex flex-wrap items-center justify-center gap-1">
        {showFirstButton ? (
          <li>
            <button
              type="button"
              onClick={() => onChange(1)}
              disabled={safePage <= 1}
              aria-label="Primera página"
              className={`${baseButtonClass} ${idleButtonClass}`}
            >
              <ChevronFirst className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </li>
        ) : null}

        <li>
          <button
            type="button"
            onClick={() => onChange(Math.max(1, safePage - 1))}
            disabled={safePage <= 1}
            aria-label="Página anterior"
            className={`${baseButtonClass} ${idleButtonClass}`}
          >
            <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </li>

        {items.map((item) => {
          if (item === "ellipsis-start" || item === "ellipsis-end") {
            return (
              <li key={item} aria-hidden="true">
                <span className="inline-flex min-h-11 min-w-6 select-none items-center justify-center text-ui-aux text-military-muted">
                  …
                </span>
              </li>
            );
          }

          const selected = item === safePage;
          return (
            <li key={item}>
              <button
                type="button"
                onClick={() => onChange(item)}
                aria-current={selected ? "page" : undefined}
                aria-label={`Página ${item}${selected ? ", actual" : ""}`}
                className={`${baseButtonClass} ${selected ? selectedButtonClass : idleButtonClass}`}
              >
                {item}
              </button>
            </li>
          );
        })}

        <li>
          <button
            type="button"
            onClick={() => onChange(Math.min(safeCount, safePage + 1))}
            disabled={safePage >= safeCount}
            aria-label="Página siguiente"
            className={`${baseButtonClass} ${idleButtonClass}`}
          >
            <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </li>

        {showLastButton ? (
          <li>
            <button
              type="button"
              onClick={() => onChange(safeCount)}
              disabled={safePage >= safeCount}
              aria-label="Última página"
              className={`${baseButtonClass} ${idleButtonClass}`}
            >
              <ChevronLast className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </li>
        ) : null}
      </ul>
    </nav>
  );
}
