import { Badge } from "@/components/ui/Badge";
import { Input } from "@/components/ui/Input";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import type { Rango } from "@/types/entities";
import { CatalogConfigRow } from "./CatalogConfigRow";

type RangoTipo = "SUBALTERNO" | "OFICIAL" | "SUBOFICIAL";
type RangoConfig = Rango & { tipo?: RangoTipo };

type GradosConfigViewProps = {
  isAdmin: boolean;
  rangos: RangoConfig[];
  editRangoId: number | null;
  editRangoAbreviacion: string;
  editRangoNombreCompleto: string;
  editRangoOrden: string;
  onEditRangoIdChange: (id: number | null) => void;
  onEditRangoAbreviacionChange: (value: string) => void;
  onEditRangoNombreCompletoChange: (value: string) => void;
  onEditRangoOrdenChange: (value: string) => void;
  onUpdateRango: (rangoId: number) => void;
  onDeleteRango: (rangoId: number) => void;
  rangoLabel: (rango: RangoConfig) => string;
};

const RANGO_TIPO_LABEL: Record<RangoTipo, string> = {
  SUBALTERNO: "Personal Subalterno",
  OFICIAL: "Senores Oficiales",
  SUBOFICIAL: "Suboficiales",
};

export function GradosConfigView(props: GradosConfigViewProps) {
  const startEdit = (rango: RangoConfig) => {
    props.onEditRangoIdChange(rango.rangoId);
    props.onEditRangoAbreviacionChange(rango.abreviacion);
    props.onEditRangoNombreCompletoChange(rango.nombreCompleto);
    props.onEditRangoOrdenChange(String(rango.orden));
  };
  const cancelEdit = () => {
    props.onEditRangoIdChange(null);
    props.onEditRangoAbreviacionChange("");
    props.onEditRangoNombreCompletoChange("");
    props.onEditRangoOrdenChange("");
  };

  return (
    <section className="mt-6 grid grid-cols-1 gap-4">
      <article className="min-w-0 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4">
        <ScreenHeader
          title="Grados registrados"
          description="Desde esta vista se muestran los grados de oficiales, suboficiales y subalternos con su orden actual."
        />
        <p className="mt-2 text-ui-base text-military-muted">
          El administrador puede editar o eliminar cualquier grado desde esta pantalla.
        </p>
        {!props.isAdmin ? (
          <p className="mt-2 rounded-[var(--radius-sm)] border border-military-border bg-military-subtle px-3 py-2 text-ui-base text-military-deep">
            Modo solo lectura: solo el administrador puede editar o eliminar grados.
          </p>
        ) : null}
        <div className="mt-3 space-y-2">
          {props.rangos.map((rango) => (
            <CatalogConfigRow
              key={rango.rangoId}
              editing={props.isAdmin && props.editRangoId === rango.rangoId}
              editor={<GradoEditFields {...props} />}
              actions={
                props.isAdmin
                  ? {
                      onEdit: () => startEdit(rango),
                      onDelete: () => props.onDeleteRango(rango.rangoId),
                    }
                  : undefined
              }
              onSave={() => props.onUpdateRango(rango.rangoId)}
              onCancel={cancelEdit}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="break-words text-ui-base font-semibold text-military-deep">
                  {props.rangoLabel(rango)}
                </span>
                {rango.tipo ? <Badge>{RANGO_TIPO_LABEL[rango.tipo]}</Badge> : null}
              </div>
              <p className="mt-1 text-ui-aux text-military-muted">{`Orden ${rango.orden}`}</p>
            </CatalogConfigRow>
          ))}
        </div>
      </article>
    </section>
  );
}

function GradoEditFields(props: GradosConfigViewProps) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,140px)_minmax(0,1fr)_96px]">
      <label className="block min-w-0">
        <span className="text-ui-aux font-semibold text-military-deep">Abreviación</span>
        <Input
          value={props.editRangoAbreviacion}
          onChange={(event) => props.onEditRangoAbreviacionChange(event.target.value)}
        />
      </label>
      <label className="block min-w-0">
        <span className="text-ui-aux font-semibold text-military-deep">Nombre completo</span>
        <Input
          value={props.editRangoNombreCompleto}
          onChange={(event) => props.onEditRangoNombreCompletoChange(event.target.value)}
        />
      </label>
      <label className="block min-w-0">
        <span className="text-ui-aux font-semibold text-military-deep">Orden</span>
        <Input
          type="number"
          min="1"
          value={props.editRangoOrden}
          onChange={(event) => props.onEditRangoOrdenChange(event.target.value)}
        />
      </label>
    </div>
  );
}
