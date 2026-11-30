import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import type { Bateria } from "@/types/entities";
import { CatalogConfigRow } from "./CatalogConfigRow";

type BateriasConfigViewProps = {
  isAdmin: boolean;
  baterias: Bateria[];
  newBateria: string;
  newBateriaOrden: string;
  editBateriaId: number | null;
  editBateriaNombre: string;
  editBateriaOrden: string;
  onNewBateriaChange: (value: string) => void;
  onNewBateriaOrdenChange: (value: string) => void;
  onEditBateriaIdChange: (id: number | null) => void;
  onEditBateriaNombreChange: (value: string) => void;
  onEditBateriaOrdenChange: (value: string) => void;
  onCreateBateria: () => void;
  onUpdateBateria: (bateriaId: number) => void;
  onDeleteBateria: (bateriaId: number) => void;
};

export function BateriasConfigView(props: BateriasConfigViewProps) {
  const startEdit = (bateria: Bateria) => {
    props.onEditBateriaIdChange(bateria.bateriaId);
    props.onEditBateriaNombreChange(bateria.nombre);
    props.onEditBateriaOrdenChange(String(bateria.orden));
  };
  const cancelEdit = () => {
    props.onEditBateriaIdChange(null);
    props.onEditBateriaNombreChange("");
    props.onEditBateriaOrdenChange("");
  };

  return (
    <section className="mt-6 grid grid-cols-1 gap-4">
      <article className="min-w-0 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4">
        <ScreenHeader
          title="Baterías registradas"
          description="Desde esta vista puedes editar o eliminar baterías existentes."
        />
        {!props.isAdmin ? (
          <p className="mt-2 rounded-[var(--radius-sm)] border border-military-border bg-military-subtle px-3 py-2 text-ui-base text-military-deep">
            Modo solo lectura: solo el administrador puede editar o eliminar baterías.
          </p>
        ) : null}
        <BateriaCreateFields {...props} />
        <div className="mt-3 space-y-2">
          {props.baterias.map((bateria) => (
            <CatalogConfigRow
              key={bateria.bateriaId}
              editing={props.editBateriaId === bateria.bateriaId}
              editor={<BateriaEditFields {...props} />}
              actions={{
                onEdit: () => startEdit(bateria),
                onDelete: () => props.onDeleteBateria(bateria.bateriaId),
              }}
              onSave={() => props.onUpdateBateria(bateria.bateriaId)}
              onCancel={cancelEdit}
            >
              <span className="break-words text-ui-base font-semibold text-military-deep">
                {bateria.nombre}
              </span>
              <p className="mt-1 text-ui-aux text-military-muted">{`Orden ${bateria.orden}`}</p>
            </CatalogConfigRow>
          ))}
        </div>
      </article>
    </section>
  );
}

function BateriaCreateFields(props: BateriasConfigViewProps) {
  return (
    <div className="hidden mt-3 grid grid-cols-1 gap-2 sm:grid-cols-[1fr_96px_auto]">
      <Input
        aria-label="Nueva batería"
        value={props.newBateria}
        onChange={(event) => props.onNewBateriaChange(event.target.value)}
        placeholder="Nueva batería"
        disabled={!props.isAdmin}
      />
      <Input
        aria-label="Orden de nueva batería"
        type="number"
        min="1"
        value={props.newBateriaOrden}
        onChange={(event) => props.onNewBateriaOrdenChange(event.target.value)}
        placeholder={String(props.baterias.length + 1)}
        disabled={!props.isAdmin}
      />
      <Button onClick={props.onCreateBateria} disabled={!props.isAdmin}>
        Crear
      </Button>
    </div>
  );
}

function BateriaEditFields(props: BateriasConfigViewProps) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_96px]">
      <label className="block min-w-0">
        <span className="text-ui-aux font-semibold text-military-deep">Nombre</span>
        <Input
          value={props.editBateriaNombre}
          onChange={(event) => props.onEditBateriaNombreChange(event.target.value)}
        />
      </label>
      <label className="block min-w-0">
        <span className="text-ui-aux font-semibold text-military-deep">Orden</span>
        <Input
          type="number"
          min="1"
          value={props.editBateriaOrden}
          onChange={(event) => props.onEditBateriaOrdenChange(event.target.value)}
        />
      </label>
    </div>
  );
}
