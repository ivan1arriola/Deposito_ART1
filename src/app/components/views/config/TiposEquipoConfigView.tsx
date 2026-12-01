import { useMemo } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import type { Equipo, EquipoTipo } from "@/types/entities";
import { CatalogConfigRow } from "./CatalogConfigRow";

type TiposEquipoConfigViewProps = {
  canWrite: boolean;
  equipos: Equipo[];
  tiposEquipo: EquipoTipo[];
  newTipoEquipoNombre: string;
  newTipoEquipoOrden: string;
  editTipoEquipoId: number | null;
  editTipoEquipoNombre: string;
  editTipoEquipoOrden: string;
  onNewTipoEquipoNombreChange: (value: string) => void;
  onNewTipoEquipoOrdenChange: (value: string) => void;
  onEditTipoEquipoIdChange: (id: number | null) => void;
  onEditTipoEquipoNombreChange: (value: string) => void;
  onEditTipoEquipoOrdenChange: (value: string) => void;
  onCreateTipoEquipo: () => void;
  onUpdateTipoEquipo: (id: number) => void;
  onDeleteTipoEquipo: (id: number) => void;
  onOpenEquipos: () => void;
};

export function TiposEquipoConfigView(props: TiposEquipoConfigViewProps) {
  const equiposCountByTipo = useMemo(() => {
    const next = new Map<string, number>();

    for (const equipo of props.equipos) {
      next.set(equipo.tipo, (next.get(equipo.tipo) ?? 0) + 1);
    }

    return next;
  }, [props.equipos]);
  const startEdit = (tipo: EquipoTipo) => {
    props.onEditTipoEquipoIdChange(tipo.tipoEquipoId);
    props.onEditTipoEquipoNombreChange(tipo.nombre);
    props.onEditTipoEquipoOrdenChange(String(tipo.orden));
  };
  const cancelEdit = () => {
    props.onEditTipoEquipoIdChange(null);
    props.onEditTipoEquipoNombreChange("");
    props.onEditTipoEquipoOrdenChange("");
  };

  return (
    <section className="mt-6 grid grid-cols-1 gap-4">
      <article className="min-w-0 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4">
        <ScreenHeader
          title="Tipos de equipo"
          description="Administra las categorías del catálogo y define el orden en que aparecen en stock, hojas y listados."
          actions={
            <Button variant="secondary" onClick={props.onOpenEquipos}>
              Ir al catálogo de equipos
            </Button>
          }
        />
        {!props.canWrite ? (
          <p className="mt-3 rounded-[var(--radius-sm)] border border-military-border bg-military-subtle px-3 py-2 text-ui-base text-military-deep">
            Modo solo lectura: puedes consultar tipos, pero no modificarlos.
          </p>
        ) : null}
        <TipoEquipoCreateFields {...props} />
        <p className="mt-2 text-ui-aux text-military-muted">
          Los equipos sin tipo relacionado quedan automáticamente en General, y el orden que definas
          aquí se refleja en stock, hojas y listados. General siempre queda primero. Los demás tipos
          usan el orden numérico que indiques.
        </p>
        <div className="mt-4 space-y-2">
          {props.tiposEquipo.map((tipo) => (
            <CatalogConfigRow
              key={tipo.clave}
              editing={!tipo.esGeneral && props.editTipoEquipoId === tipo.tipoEquipoId}
              editor={<TipoEquipoEditFields {...props} />}
              showEditActions={props.canWrite}
              actions={
                props.canWrite && !tipo.esGeneral
                  ? {
                      onEdit: () => startEdit(tipo),
                      onDelete: () => props.onDeleteTipoEquipo(tipo.tipoEquipoId ?? 0),
                    }
                  : undefined
              }
              onSave={() => props.onUpdateTipoEquipo(tipo.tipoEquipoId ?? 0)}
              onCancel={cancelEdit}
            >
              <TipoEquipoSummary tipo={tipo} count={equiposCountByTipo.get(tipo.clave) ?? 0} />
            </CatalogConfigRow>
          ))}
        </div>
      </article>
    </section>
  );
}

function TipoEquipoCreateFields(props: TiposEquipoConfigViewProps) {
  return (
    <div className="mt-4 flex flex-wrap items-end gap-2">
      <label className="block min-w-0 flex-1 basis-48">
        <span className="text-ui-aux font-semibold text-military-deep">Nuevo tipo de equipo</span>
        <Input
          value={props.newTipoEquipoNombre}
          onChange={(event) => props.onNewTipoEquipoNombreChange(event.target.value)}
          placeholder="Nuevo tipo de equipo"
          disabled={!props.canWrite}
        />
      </label>
      <label className="block w-24">
        <span className="text-ui-aux font-semibold text-military-deep">Orden</span>
        <Input
          type="number"
          min="1"
          value={props.newTipoEquipoOrden}
          onChange={(event) => props.onNewTipoEquipoOrdenChange(event.target.value)}
          placeholder={String(props.tiposEquipo.filter((tipo) => !tipo.esGeneral).length + 1)}
          disabled={!props.canWrite}
        />
      </label>
      <Button onClick={props.onCreateTipoEquipo} disabled={!props.canWrite}>
        Crear tipo
      </Button>
    </div>
  );
}

function TipoEquipoEditFields(props: TiposEquipoConfigViewProps) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_96px]">
      <label className="block min-w-0">
        <span className="text-ui-aux font-semibold text-military-deep">Nombre del tipo</span>
        <Input
          value={props.editTipoEquipoNombre}
          onChange={(event) => props.onEditTipoEquipoNombreChange(event.target.value)}
        />
      </label>
      <label className="block min-w-0">
        <span className="text-ui-aux font-semibold text-military-deep">Orden del tipo</span>
        <Input
          type="number"
          min="1"
          value={props.editTipoEquipoOrden}
          onChange={(event) => props.onEditTipoEquipoOrdenChange(event.target.value)}
        />
      </label>
    </div>
  );
}

function TipoEquipoSummary({ tipo, count }: { tipo: EquipoTipo; count: number }) {
  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className="break-words text-ui-base font-semibold text-military-deep">
          {tipo.nombre}
        </span>
        <Badge>{tipo.esGeneral ? "Categoría por defecto" : tipo.clave}</Badge>
        <Badge>{`${count} equipo${count === 1 ? "" : "s"}`}</Badge>
      </div>
      <p className="mt-1 text-ui-aux text-military-muted">
        {tipo.esGeneral
          ? "Se aplica cuando un equipo no tiene tipo relacionado."
          : `Orden ${tipo.orden}. Si lo borras, sus equipos vuelven a General.`}
      </p>
    </>
  );
}
