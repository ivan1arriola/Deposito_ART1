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
import { Button } from "@/components/ui/Button";
import type { MainView } from "@/types/views";

const GRID = "mt-2 grid grid-cols-2 gap-2 md:grid-cols-3 lg:grid-cols-2";
const PRIMARY = "col-span-2 md:col-span-3 lg:col-span-2";

const icon = (Icon: typeof Boxes) => <Icon aria-hidden size={18} className="shrink-0" />;

function Item({
  icon: glyph,
  onClick,
  children,
}: {
  icon: ReactNode;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <Button variant="secondary" onClick={onClick}>
      {glyph}
      {children}
    </Button>
  );
}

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
      className="rounded-[var(--radius-sm)] border border-military-border bg-military-surface p-4"
    >
      {canWrite ? (
        <>
          <h2 className="text-ui-h4 font-semibold text-military-deep">Registrar</h2>
          <div className={GRID}>
            <Button onClick={onOpenEntrega} className={PRIMARY}>
              {icon(PackageCheck)}
              Nueva entrega
            </Button>
            <Item icon={icon(MapPin)} onClick={onOpenAsignacion}>
              Nueva asignación
            </Item>
            <Item icon={icon(ClipboardList)} onClick={onOpenPrestamo}>
              Registrar préstamo
            </Item>
          </div>
        </>
      ) : null}
      <h2 className={`text-ui-h4 font-semibold text-military-deep ${canWrite ? "mt-4" : ""}`}>
        Consultar
      </h2>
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
