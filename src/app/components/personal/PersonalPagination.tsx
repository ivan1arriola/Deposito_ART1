import { CompactPageNavigation } from "@/components/ui/CompactPageNavigation";
import { Pagination } from "@/components/ui/Pagination";
import { Select } from "@/components/ui/Select";

type PersonalPaginationProps = {
  total: number;
  page: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: number) => void;
  onNavigate: () => void;
};

export function PersonalPagination({
  total,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onNavigate,
}: PersonalPaginationProps) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  const from = total === 0 ? 0 : (current - 1) * pageSize + 1;
  const to = Math.min(current * pageSize, total);
  const sizes = [...new Set([10, 25, 50, pageSize])].sort((a, b) => a - b);

  const changePage = (next: number) => {
    onPageChange(next);
    onNavigate();
  };

  return (
    <footer className="grid gap-3 border-t border-military-border px-3 py-3 @min-[53rem]:flex @min-[53rem]:flex-wrap @min-[53rem]:items-center @min-[53rem]:justify-between">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p role="status" className="text-ui-aux text-military-muted">
          Mostrando {from} a {to} de {total} subalternos
        </p>
        <label className="flex flex-wrap items-center gap-2 text-ui-aux text-military-muted">
          <span>Por página</span>
          <Select
            value={String(pageSize)}
            onChange={(event) => {
              onPageSizeChange(Number(event.target.value));
              changePage(1);
            }}
            className="!mt-0 !w-auto"
          >
            {sizes.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </Select>
        </label>
      </div>
      {pages > 1 ? (
        <>
          <CompactPageNavigation
            ariaLabel="Paginación móvil de personal"
            page={current}
            count={pages}
            onChange={changePage}
            className="@min-[53rem]:hidden"
          />
          <Pagination
            ariaLabel="Páginas de personal subalterno"
            count={pages}
            page={current}
            onChange={changePage}
            siblingCount={0}
            variant="compact"
            className="hidden @min-[53rem]:block"
          />
        </>
      ) : null}
    </footer>
  );
}
