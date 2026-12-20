import type { ResumenBateria } from "./types";

export function ResumenTallesPorGrupo({ resumen }: { resumen: ResumenBateria[] }) {
  return resumen.map((bateria) => (
    <article
      key={`bateria-${bateria.key}`}
      className="rounded-xl border border-stone-200 bg-white p-3"
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <div>
          <h3 className="text-ui-base font-semibold text-stone-900">{bateria.nombre}</h3>
          <p className="mt-1 text-ui-aux text-stone-600">
            Total de subalternos considerados en este grupo
          </p>
        </div>
        <span
          className={`inline-flex min-w-[2.5rem] justify-center rounded-full px-2 py-0.5 text-ui-aux font-semibold ${
            bateria.total > 0 ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-600"
          }`}
        >
          {bateria.total}
        </span>
      </div>

      <div className="space-y-3">
        {bateria.tallas.map((talla) => {
          const hasAnyData = talla.values.length > 0;

          return (
            <article
              key={`bateria-${bateria.key}-talla-${talla.key}`}
              className="rounded-xl border border-stone-200 bg-stone-50 p-3"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-ui-base font-semibold text-stone-900">{talla.label}</h4>
                  <p className="mt-1 text-ui-aux text-stone-600">Cantidades absolutas por talla</p>
                </div>
                {!hasAnyData ? (
                  <span className="rounded-full border border-stone-300 bg-stone-100 px-2 py-1 text-ui-aux font-semibold text-stone-500">
                    Sin datos
                  </span>
                ) : null}
              </div>

              {hasAnyData ? (
                <>
                  <div className="grid grid-cols-2 gap-2 md:hidden">
                    {talla.values.map((value) => (
                      <div
                        key={`mobile-${bateria.key}-${talla.key}-${value.talla}`}
                        className="rounded-lg border border-stone-200 bg-white px-2 py-2"
                      >
                        <p className="text-ui-aux font-semibold text-stone-500">{value.talla}</p>
                        <p className="text-ui-base font-semibold text-stone-900">
                          {value.cantidad}
                        </p>
                      </div>
                    ))}
                  </div>
                  <div className="hidden overflow-auto rounded-lg border border-stone-200 md:block">
                    <table className="w-full border-collapse text-left text-ui-base">
                      <thead>
                        <tr className="bg-stone-100">
                          <th className="border-b border-stone-200 px-3 py-2 text-ui-aux font-semibold uppercase tracking-wide text-stone-600">
                            Talla
                          </th>
                          <th className="border-b border-stone-200 px-3 py-2 text-ui-aux font-semibold uppercase tracking-wide text-stone-600">
                            Cantidad
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {talla.values.map((value, index) => (
                          <tr
                            key={`row-${bateria.key}-${talla.key}-${value.talla}`}
                            className={index % 2 === 0 ? "bg-white" : "bg-stone-50/70"}
                          >
                            <td className="border-b border-stone-200 px-3 py-3 text-ui-base font-semibold text-stone-900">
                              {value.talla}
                            </td>
                            <td className="border-b border-stone-200 px-3 py-3 text-ui-base font-semibold text-stone-900">
                              {value.cantidad}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-center rounded-lg border border-stone-200 bg-stone-50/50 px-3 py-6">
                  <p className="text-ui-aux text-stone-500">No hay datos para esta prenda</p>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </article>
  ));
}
