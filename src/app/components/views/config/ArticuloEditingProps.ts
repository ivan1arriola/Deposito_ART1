import type { TipoArticulo } from "@/types/entities";
import type { MainView } from "@/types/views";

export type ArticuloEditingProps = {
  editArticuloId: number | null;
  editArticuloNombre: string;
  editArticuloTipo: TipoArticulo;
  onEditArticuloIdChange: (id: number | null) => void;
  onEditArticuloNombreChange: (value: string) => void;
  onEditArticuloTipoChange: (value: TipoArticulo) => void;
  onUpdateArticulo: (articuloId: number) => void;
  onDeleteArticulo: (articuloId: number) => void;
  onSumarStock?: (articuloId: number) => void;
  onEntregarArticulo?: (articuloId: number) => void;
  onNavigateView: (view: MainView) => void;
  isAdmin: boolean;
  canWrite: boolean;
};
