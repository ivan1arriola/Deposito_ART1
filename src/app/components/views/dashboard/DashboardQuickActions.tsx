import type { ReactNode } from "react";
import {
  Boxes,
  ClipboardList,
  FileSearch,
  MapPin,
  PackageCheck,
  Printer,
  Truck,
} from "lucide-react";
import type { MainView } from "@/types/views";

const BASE =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border px-3 py-2 text-ui-base font-semibold transition-colors motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-military-accent";
const PRIMARY = `${BASE} col-span-2 border-military-surface bg-military-surface text-military-deep hover:bg-military-subtle md:col-span-3 lg:col-span-2`;
const ITEM = `${BASE} border-military-border bg-transparent text-white hover:bg-military-action`;
const GRID = "mt-2 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-2";

function Item({
  icon,
  onClick,
  children,
}: {
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" onClick={onClick} className={ITEM}>
      {icon}
      {children}
    </button>
  );
}

const icon = (Icon: typeof Boxes) => <Icon aria-hidden size={18} className="shrink-0" />;

export function DashboardQuickActions({
  canWrite,
  isAdmin,
  onNavigateView,
  onOpenEntrega,
  onOpenAsignacion,
  onOpenPrestamo,
}: {
  canWrite: boolean;
  isAdmin: boolean;
  onNavigateView: (view: MainView) => void;
  onOpenEntrega: () => void;
  onOpenAsignacion: () => void;
  onOpenPrestamo: () => void;
}) {
  return (
    <section
      aria-label="Acciones rápidas"
      className="rounded-[var(--radius-sm)] bg-military-nav p-4 text-white"
    >
      {canWrite ? (
        <>
          <h2 className="text-ui-h4 font-semibold">Registrar</h2>
          <div className={GRID}>
            <button type="button" onClick={onOpenEntrega} className={PRIMARY}>
              {icon(PackageCheck)}
              Nueva entrega
            </button>
            <Item icon={icon(MapPin)} onClick={onOpenAsignacion}>
              Nueva asignación
            </Item>
            <Item icon={icon(ClipboardList)} onClick={onOpenPrestamo}>
              Registrar préstamo
            </Item>
          </div>
        </>
      ) : null}
      <h2 className={`text-ui-h4 font-semibold ${canWrite ? "mt-4" : ""}`}>Consultar</h2>
      <div className={GRID}>
        <Item icon={icon(Boxes)} onClick={() => onNavigateView("stock_total")}>
          Stock de equipos
        </Item>
        <Item
          icon={icon(Printer)}
          onClick={() =>
            window.open("/listado-equipos-unidad?autoprint=1", "_blank", "noopener,noreferrer")
          }
        >
          Imprimir stock unidad
        </Item>
        <Item icon={icon(Truck)} onClick={() => onNavigateView("movimientos_recintos")}>
          Asignaciones a recintos
        </Item>
        {isAdmin ? (
          <Item icon={icon(FileSearch)} onClick={() => onNavigateView("auditoria")}>
            Auditoría detallada
          </Item>
        ) : null}
      </div>
    </section>
  );
}
