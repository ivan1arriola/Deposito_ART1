import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "./Button";
import { Select } from "./Select";

type CompactPageNavigationProps = {
  page: number;
  count: number;
  onChange: (page: number) => void;
  ariaLabel: string;
  className?: string;
};

export function CompactPageNavigation({
  page,
  count,
  onChange,
  ariaLabel,
  className,
}: CompactPageNavigationProps) {
  const safeCount = Math.max(1, count);
  const safePage = Math.min(Math.max(1, page), safeCount);

  return (
    <nav aria-label={ariaLabel} className={className}>
      <div className="grid grid-cols-2 gap-2">
        <Button
          variant="secondary"
          disabled={safePage === 1}
          onClick={() => onChange(safePage - 1)}
          className="min-w-0 px-2"
        >
          <ChevronLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          Anterior
        </Button>
        <Button
          disabled={safePage === safeCount}
          onClick={() => onChange(safePage + 1)}
          className="min-w-0 px-2"
        >
          Siguiente
          <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Button>
      </div>
      <label className="mt-2 flex flex-wrap items-center gap-2 text-ui-base text-military-muted">
        <span>Ir a página</span>
        <Select
          value={String(safePage)}
          onChange={(event) => onChange(Number(event.target.value))}
          className="!mt-0 !w-auto"
        >
          {Array.from({ length: safeCount }, (_, index) => index + 1).map((value) => (
            <option key={value} value={value}>
              {value} de {safeCount}
            </option>
          ))}
        </Select>
      </label>
    </nav>
  );
}
