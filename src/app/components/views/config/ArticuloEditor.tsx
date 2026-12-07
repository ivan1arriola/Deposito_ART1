import { SmallActionButton } from "@/app/components/shared";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { TipoArticulo } from "@/types/entities";
import type { ArticuloEditingProps } from "./ArticuloEditingProps";
import { ARTICULO_TIPO_LABEL } from "./articuloTipoLabel";

type ArticuloEditorProps = ArticuloEditingProps & { articuloId: number };

export function ArticuloEditor(props: ArticuloEditorProps) {
  const cancel = () => {
    props.onEditArticuloIdChange(null);
    props.onEditArticuloNombreChange("");
    props.onEditArticuloTipoChange("OFICINA");
  };

  return (
    <div className="flex min-w-0 flex-col gap-2 lg:flex-row lg:items-end">
      <div className="grid min-w-0 flex-1 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_180px]">
        <Input
          aria-label="Nombre del artículo"
          value={props.editArticuloNombre}
          onChange={(event) => props.onEditArticuloNombreChange(event.target.value)}
        />
        <Select
          aria-label="Tipo de artículo"
          value={props.editArticuloTipo}
          onChange={(event) => props.onEditArticuloTipoChange(event.target.value as TipoArticulo)}
        >
          {Object.entries(ARTICULO_TIPO_LABEL).map(([tipo, label]) => (
            <option key={tipo} value={tipo}>
              {label}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex flex-wrap gap-2">
        <SmallActionButton
          text="Ok"
          tone="ok"
          onClick={() => props.onUpdateArticulo(props.articuloId)}
        />
        <SmallActionButton text="Cancelar" tone="neutral" onClick={cancel} />
      </div>
    </div>
  );
}
