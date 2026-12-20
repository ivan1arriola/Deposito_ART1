import { TALLA_KEYS, TALLA_LABELS, type TallaKey } from "@/lib/tallas";
import type { ResumenBateria } from "./types";

export function ResumenTallesPorPrenda({ resumen }: { resumen: ResumenBateria[] }) {
  return TALLA_KEYS.map((tallaKey) => {
    const showTotal = resumen.length > 1;
    const hasAnyData = resumen.some((bateria) => {
      const tallaData = bateria.tallas.find((t) => t.key === tallaKey);
      return (tallaData?.values.length ?? 0) > 0;
    });
    const columnLabels = Array.from(
      new Set(
        resumen.flatMap((bateria) => {
          const tallaData = bateria.tallas.find((t) => t.key === tallaKey);
          return tallaData?.values.map((value) => value.talla) ?? [];
        })
      )
    ).sort((a, b) => {
      if (a === "Sin dato") return 1;
      if (b === "Sin dato") return -1;
      return a.localeCompare(b, "es", { sensitivity: "base", numeric: true });
    });

    return (
      <article
        key={`talla-section-${tallaKey}`}
        className="rounded-xl border border-stone-200 bg-white p-3"
      >
        <EncabezadoPrenda tallaKey={tallaKey} hasAnyData={hasAnyData} />

        {hasAnyData ? (
          <>
            <div className="space-y-3 md:hidden">
              {resumen.map((bateria) => {
                const talla = bateria.tallas.find((t) => t.key === tallaKey);
                const tallaCounts = new Map(
                  talla?.values.map((value) => [value.talla, value.cantidad])
                );

                return (
                  <article
                    key={`card-${bateria.key}-${tallaKey}`}
                    className="rounded-xl border border-stone-200 bg-stone-50 p-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-ui-base font-semibold text-stone-900">
                        {bateria.nombre}
                      </h4>
                      {showTotal ? (
                        <span
                          className={`inline-flex min-w-[2.5rem] justify-center rounded-full px-2 py-0.5 text-ui-aux font-semibold ${
                            bateria.total > 0
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-stone-200 text-stone-600"
                          }`}
                        >
                          {bateria.total}
                        </span>
                      ) : null}
                    </div>
                    <div className="mt-3 grid grid-cols-2 gap-2 text-ui-aux text-stone-700">
                      {columnLabels.map((label) => {
                        const value = tallaCounts.get(label) ?? 0;
                        return (
                          <div
                            key={`mobile-${bateria.key}-${tallaKey}-${label}`}
                            className="rounded-lg border border-stone-200 bg-white px-2 py-2"
                          >
                            <p className="text-ui-aux font-semibold text-stone-500">{label}</p>
                            <p className="text-ui-base font-semibold text-stone-900">
                              {value > 0 ? value : "-"}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </article>
                );
              })}
            </div>
            <TablaTallesPorPrenda
              resumen={resumen}
              tallaKey={tallaKey}
              columnLabels={columnLabels}
            />
          </>
        ) : (
          <div className="flex items-center justify-center rounded-lg border border-stone-200 bg-stone-50/50 px-3 py-6">
            <p className="text-ui-aux text-stone-500">No hay datos para esta prenda</p>
          </div>
        )}
      </article>
    );
  });
}

function EncabezadoPrenda({ tallaKey, hasAnyData }: { tallaKey: TallaKey; hasAnyData: boolean }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <div>
        <h3 className="text-ui-base font-semibold text-stone-900">{TALLA_LABELS[tallaKey]}</h3>
        <p className="mt-1 text-ui-aux text-stone-600">Cantidades absolutas por talla</p>
      </div>
      {!hasAnyData ? (
        <span className="rounded-full border border-stone-300 bg-stone-100 px-2 py-1 text-ui-aux font-semibold text-stone-500">
          Sin datos
        </span>
      ) : null}
    </div>
  );
}

function TablaTallesPorPrenda({
  resumen,
  tallaKey,
  columnLabels,
}: {
  resumen: ResumenBateria[];
  tallaKey: TallaKey;
  columnLabels: string[];
}) {
  const showTotal = resumen.length > 1;
  return (
    <div className="hidden overflow-auto rounded-lg border border-stone-200 md:block">
      <table className="w-full border-collapse text-left text-ui-base">
        <thead>
          <tr className="bg-stone-100">
            <th className="border-b border-stone-200 px-3 py-2 text-ui-aux font-semibold uppercase tracking-wide text-stone-600">
              {resumen.length === 1 ? "Unidad" : "Bateria"}
            </th>
            {showTotal ? (
              <th className="border-b border-stone-200 px-3 py-2 text-ui-aux font-semibold uppercase tracking-wide text-stone-600">
                Total
              </th>
            ) : null}
            {columnLabels.map((label) => (
              <th
                key={`header-${tallaKey}-${label}`}
                className="border-b border-stone-200 px-3 py-2 text-ui-aux font-semibold uppercase tracking-wide text-stone-600"
              >
                {label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {resumen.map((bateria, rowIndex) => {
            const talla = bateria.tallas.find((t) => t.key === tallaKey);
            const tallaCounts = new Map(
              talla?.values.map((value) => [value.talla, value.cantidad])
            );

            return (
              <tr
                key={`row-${bateria.key}-${tallaKey}`}
                className={rowIndex % 2 === 0 ? "bg-white" : "bg-stone-50/70"}
              >
                <td className="border-b border-stone-200 px-3 py-3 text-ui-base font-semibold text-stone-900">
                  {bateria.nombre}
                </td>
                {showTotal ? (
                  <td className="border-b border-stone-200 px-3 py-3">
                    <span
                      className={`inline-flex min-w-[2.5rem] justify-center rounded-full px-2 py-0.5 text-ui-aux font-semibold ${
                        bateria.total > 0
                          ? "bg-emerald-100 text-emerald-800"
                          : "bg-stone-200 text-stone-600"
                      }`}
                    >
                      {bateria.total}
                    </span>
                  </td>
                ) : null}
                {columnLabels.map((label) => {
                  const value = tallaCounts.get(label) ?? 0;
                  return (
                    <td
                      key={`cell-${bateria.key}-${tallaKey}-${label}`}
                      className="border-b border-stone-200 px-3 py-3 text-ui-base font-semibold text-stone-900"
                    >
                      {value > 0 ? value : "-"}
                    </td>
                  );
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
