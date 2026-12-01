import { LoadingInline } from "@/app/components/shared";
import { StateMessage } from "@/components/ui/StateMessage";
import type { ArticuloEntregaHistorialEntry } from "@/lib/articulo-entregas-history";
import { EntregaDesktopTable } from "./EntregaDesktopTable";
import { EntregaMobileCard } from "./EntregaMobileCard";
import type { EntregaRowProps } from "./EntregaRowProps";

type EntregaHistoryListProps = Omit<EntregaRowProps, "entrega"> & {
  entregas: ArticuloEntregaHistorialEntry[];
  totalEntregas: number;
  loading: boolean;
  error: string | null;
};

export function EntregaHistoryList({
  entregas,
  totalEntregas,
  loading,
  error,
  ...actions
}: EntregaHistoryListProps) {
  if (loading) return <LoadingInline label="Cargando historial..." />;
  if (error) {
    return <StateMessage kind="error">No se pudo cargar el historial: {error}</StateMessage>;
  }
  if (entregas.length === 0) {
    return (
      <StateMessage>
        {totalEntregas === 0
          ? "Aún no se ha registrado ninguna entrega de artículos a personal."
          : "No se encontraron entregas que coincidan con los filtros."}
      </StateMessage>
    );
  }
  return (
    <>
      <ul className="space-y-3 lg:hidden" aria-label="Entregas a personal">
        {entregas.map((entrega) => (
          <EntregaMobileCard
            key={entrega.articuloEntregaPersonalId}
            entrega={entrega}
            {...actions}
          />
        ))}
      </ul>
      <div className="hidden lg:block">
        <EntregaDesktopTable entregas={entregas} {...actions} />
      </div>
    </>
  );
}
