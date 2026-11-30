"use client";

import { useMemo } from "react";
import { SummaryRefreshButton } from "@/app/components/shared/SummaryRefreshButton";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { OperationalTable } from "@/components/ui/OperationalTable";
import { tallasMap } from "@/lib/form-mappers";
import { TALLA_KEYS, TALLA_LABELS } from "@/lib/tallas";
import type { OficialSuboficial, TipoOficialSuboficial } from "@/types/entities";

type OficialesSuboficialesResumenViewProps = {
  oficialesSuboficiales: OficialSuboficial[];
  viewType: TipoOficialSuboficial;
  loading: boolean;
  onReload: () => Promise<void>;
};

export function OficialesSuboficialesResumenView({
  oficialesSuboficiales,
  viewType,
  loading,
  onReload,
}: OficialesSuboficialesResumenViewProps) {
  const registros = useMemo(
    () => oficialesSuboficiales.filter((registro) => registro.tipo === viewType),
    [oficialesSuboficiales, viewType]
  );

  const typeLabel = viewType === "OFICIAL" ? "oficiales" : "suboficiales";
  const typeColumnLabel = viewType === "OFICIAL" ? "Oficiales" : "Suboficiales";

  const tallasResumen = useMemo(
    () =>
      TALLA_KEYS.map((key) => {
        const counter = new Map<string, number>();

        for (const registro of registros) {
          const talles = tallasMap(registro.tallas);
          const value = talles[key] && talles[key] !== "-" ? talles[key] : "Sin dato";
          counter.set(value, (counter.get(value) ?? 0) + 1);
        }

        const tallas = Array.from(counter.keys()).sort((a, b) => {
          if (a === "Sin dato") return 1;
          if (b === "Sin dato") return -1;
          return a.localeCompare(b, "es", { sensitivity: "base", numeric: true });
        });

        return {
          key,
          label: TALLA_LABELS[key],
          rows: tallas.map((talla) => {
            return {
              talla,
              cantidad: counter.get(talla) ?? 0,
            };
          }),
        };
      }),
    [registros]
  );

  return (
    <section className="mt-6 space-y-4">
      <article className="rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4 sm:p-6">
        <ScreenHeader
          title={`Resumen de talles de ${typeLabel}`}
          description={`Tabla consolidada por prenda y talla para ${typeLabel}.`}
          actions={<SummaryRefreshButton loading={loading} onReload={onReload} />}
        />
      </article>

      <article className="border border-[var(--color-border-subtle)] bg-linear-to-b from-[rgb(248_246_238/96%)] to-[rgb(232_228_214/98%)] shadow-[var(--shadow-xs)] rounded-2xl p-4">
        <div className="space-y-4">
          {tallasResumen.map((section) => (
            <article
              key={`resumen-${section.key}`}
              className="rounded-xl border border-stone-200 bg-white p-3"
            >
              <h3 className="text-sm font-semibold text-stone-900">{section.label}</h3>
              {section.rows.length === 0 ? (
                <p className="mt-2 rounded-lg border border-stone-200 bg-stone-50 px-3 py-2 text-xs text-stone-500">
                  Sin datos.
                </p>
              ) : (
                <OperationalTable label={section.label} className="mt-2" tableClassName="table-fixed">
                  <colgroup>
                    <col className="w-2/3" />
                    <col className="w-1/3" />
                  </colgroup>
                  <thead>
                    <tr className="bg-military-nav text-military-on-action">
                      <th
                        scope="col"
                        className="border-b border-military-border px-3 py-2 text-ui-aux font-semibold"
                      >
                        Talla
                      </th>
                      <th
                        scope="col"
                        className="border-b border-military-border px-3 py-2 text-right text-ui-aux font-semibold"
                      >
                        {typeColumnLabel}
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {section.rows.map((row, index) => (
                      <tr
                        key={`${section.key}-${row.talla}`}
                        className={index % 2 === 0 ? "bg-military-surface" : "bg-military-subtle"}
                      >
                        <th
                          scope="row"
                          className="border-b border-military-border px-3 py-2 text-ui-base font-semibold text-military-deep"
                        >
                          {row.talla}
                        </th>
                        <td className="border-b border-military-border px-3 py-2 text-right text-ui-base font-semibold tabular-nums text-military-deep">
                          {row.cantidad}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  </OperationalTable>
              )}
            </article>
          ))}
        </div>
      </article>
    </section>
  );
}
