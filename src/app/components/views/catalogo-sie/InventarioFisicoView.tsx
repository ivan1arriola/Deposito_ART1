"use client";

import { useId, useMemo, useState } from "react";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { StateMessage } from "@/components/ui/StateMessage";
import type { CatalogoSieInventarioFisico } from "@/types/catalogo-sie";
import { formatCantidad } from "./formatCantidad";
import { InventarioSeccion } from "./InventarioSeccion";

const labelClass = "block text-ui-base font-semibold text-military-deep";

export function InventarioFisicoView({ inventario }: { inventario: CatalogoSieInventarioFisico }) {
  const id = useId();
  const [query, setQuery] = useState("");
  const [seccion, setSeccion] = useState("");
  const needle = query.trim().toLocaleLowerCase("es");

  const visibles = useMemo(
    () =>
      inventario.secciones
        .map((s, index) => ({ s, index }))
        .filter(({ index }) => !seccion || String(index) === seccion)
        .map(({ s, index }) => ({
          ...s,
          index,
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
          Existencias del Servicio de Intendencia del Ejército (SIE) — referencia
        </p>
        <p className="text-ui-aux text-military-muted">
          {inventario.fechaEmision} · Depósito {inventario.deposito}
        </p>
        {inventario.filtros.length > 0 ? (
          <dl className="text-ui-aux text-military-muted">
            {inventario.filtros.map((f) => (
              <div key={`${f.etiqueta}-${f.valor}`} className="flex flex-wrap gap-x-2">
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
            {inventario.secciones.map((s, index) => (
              <option key={index} value={String(index)}>
                {s.titulo}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {visibles.length === 0 ? (
        <StateMessage>No hay artículos que coincidan con la búsqueda.</StateMessage>
      ) : (
        visibles.map((s) => <InventarioSeccion key={s.index} s={s} />)
      )}

      <div className="text-right text-ui-base font-semibold tabular-nums text-military-deep">
        {inventario.subtotalGeneral !== null ? (
          <p>Subtotal general {formatCantidad(inventario.subtotalGeneral)}</p>
        ) : null}
        {inventario.total !== null ? <p>Total general {formatCantidad(inventario.total)}</p> : null}
      </div>
    </section>
  );
}
