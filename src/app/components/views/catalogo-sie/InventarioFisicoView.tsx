"use client";

import { useId, useMemo, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { StateMessage } from "@/components/ui/StateMessage";
import type { CatalogoSieInventarioFisico } from "@/types/catalogo-sie";
import { formatCantidad } from "./formatCantidad";
import { NegativoSieBadge } from "./NegativoSieBadge";

const cellClass = "border-b border-military-border px-3 py-2 align-top";
const labelClass = "block text-ui-base font-semibold text-military-deep";

export function InventarioFisicoView({ inventario }: { inventario: CatalogoSieInventarioFisico }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [seccion, setSeccion] = useState("");
  const needle = query.trim().toLocaleLowerCase("es");

  const visibles = useMemo(
    () =>
      inventario.secciones
        .filter((s) => !seccion || s.titulo === seccion)
        .map((s) => ({
          ...s,
          items: needle
            ? s.items.filter((i) =>
                `${i.codigo} ${i.detalle}`.toLocaleLowerCase("es").includes(needle)
              )
            : s.items,
        }))
        .filter((s) => s.items.length > 0),
    [inventario.secciones, needle, seccion]
  );

  return (
    <section aria-labelledby={`${id}-titulo`} className="space-y-4">
      <header className="space-y-1">
        <p className="text-ui-aux text-military-muted">{inventario.organismo}</p>
        <h4 id={`${id}-titulo`} className="text-ui-h3 font-semibold text-military-deep">
          {inventario.titulo}
        </h4>
        <p className="text-ui-base font-semibold text-status-warning">
          Existencias SIE (referencia)
        </p>
        <p className="text-ui-aux text-military-muted">
          {inventario.fechaEmision} · Depósito {inventario.deposito}
        </p>
        {inventario.filtros.length > 0 ? (
          <dl className="text-ui-aux text-military-muted">
            {inventario.filtros.map((f) => (
              <div key={f.etiqueta} className="flex flex-wrap gap-x-2">
                <dt className="font-semibold">{f.etiqueta}:</dt>
                <dd>{f.valor}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </header>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-buscar`} className={labelClass}>
            Buscar por código o detalle
          </label>
          <Input
            id={`${id}-buscar`}
            type="search"
            value={query}
            onChange={(event) => setQuery(event.currentTarget.value)}
            className="mt-1 w-full"
          />
        </div>
        <div>
          <label htmlFor={`${id}-seccion`} className={labelClass}>
            Sección
          </label>
          <Select
            id={`${id}-seccion`}
            value={seccion}
            onChange={(event) => setSeccion(event.currentTarget.value)}
            className="mt-1 w-full"
          >
            <option value="">Todas las secciones</option>
            {inventario.secciones.map((s) => (
              <option key={s.titulo} value={s.titulo}>
                {s.titulo}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {visibles.length === 0 ? (
        <StateMessage>No hay artículos que coincidan con la búsqueda.</StateMessage>
      ) : (
        visibles.map((s) => (
          <details
            key={s.titulo}
            open
            className="rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface"
          >
            <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2 px-3 py-2 text-ui-base font-semibold text-military-deep focus-visible:outline-2 focus-visible:outline-military-focus">
              <span>{s.titulo}</span>
              <span className="tabular-nums">
                Subtotal {s.subtotal === null ? "sin dato" : formatCantidad(s.subtotal)}
              </span>
            </summary>
            <div className="max-w-full overflow-auto">
              <table className="w-full border-collapse text-left text-ui-base text-military-deep">
                <caption className="sr-only">Artículos de {s.titulo}</caption>
                <thead className="bg-military-subtle">
                  <tr>
                    <th scope="col" className={cellClass}>
                      Artículo
                    </th>
                    <th scope="col" className={cellClass}>
                      Presentación
                    </th>
                    <th scope="col" className={cellClass}>
                      Detalle
                    </th>
                    <th scope="col" className={`${cellClass} text-right`}>
                      Cantidad
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {s.items.map((i) => (
                    <tr key={i.codigo} className="odd:bg-military-canvas">
                      <th scope="row" className={`${cellClass} font-semibold tabular-nums`}>
                        {i.codigo}
                      </th>
                      <td className={cellClass}>{i.presentacion}</td>
                      <td className={cellClass}>{i.detalle}</td>
                      <td className={`${cellClass} text-right tabular-nums`}>
                        {i.cantidad < 0 ? <NegativoSieBadge /> : null} {formatCantidad(i.cantidad)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        ))
      )}

      {inventario.total !== null ? (
        <p className="text-right text-ui-base font-semibold tabular-nums text-military-deep">
          Total general {formatCantidad(inventario.total)}
        </p>
      ) : null}
    </section>
  );
}
