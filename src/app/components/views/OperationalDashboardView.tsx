"use client";

import { useMemo } from "react";
import { RefreshCw } from "lucide-react";
import { LoadingInline } from "@/app/components/shared";
import { Button } from "@/components/ui/Button";
import type { MainView, MovimientoRecintoViewRow, StockDashboardData } from "@/types/views";
import { DashboardQuickActions } from "./dashboard/DashboardQuickActions";
import { DashboardStatusLedger } from "./dashboard/DashboardStatusLedger";
import { RecentAssignments } from "./dashboard/RecentAssignments";
import { RecentStockActivity } from "./dashboard/RecentStockActivity";

type OperationalDashboardViewProps = {
  canWrite: boolean;
  isAdmin: boolean;
  loading: boolean;
  error: string | null;
  stockData: StockDashboardData | null;
  recintosRows: MovimientoRecintoViewRow[];
  reloadSummary: () => Promise<void>;
  onNavigateView: (view: MainView) => void;
  onOpenEntrega: () => void;
  onOpenAsignacion: () => void;
  onOpenPrestamo: () => void;
};

function calculateDashboardMetrics(
  stockData: StockDashboardData | null,
  recintosRows: MovimientoRecintoViewRow[]
) {
  const resumen = stockData?.resumen ?? [];
  const prestamos = stockData?.prestamos ?? [];

  return {
    asignacionesVigentes: recintosRows.filter((row) => !row.anulado).length,
    prestamosPendientes: prestamos.filter((prestamo) => prestamo.estado === "PENDIENTE").length,
    diferenciasSie: resumen.filter((item) => item.stockUnidad !== (item.existenciaSie ?? 0)).length,
    stockNegativo: resumen.filter((item) => item.stockDeposito < 0).length,
  };
}

const dateFormat = new Intl.DateTimeFormat("es-UY", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const timeFormat = new Intl.DateTimeFormat("es-UY", { hour: "2-digit", minute: "2-digit" });

export function OperationalDashboardView({
  canWrite,
  isAdmin,
  loading,
  error,
  stockData,
  recintosRows,
  reloadSummary,
  onNavigateView,
  onOpenEntrega,
  onOpenAsignacion,
  onOpenPrestamo,
}: OperationalDashboardViewProps) {
  const metrics = useMemo(
    () => calculateDashboardMetrics(stockData, recintosRows),
    [stockData, recintosRows]
  );

  const recentHistorial = useMemo(() => (stockData?.historial ?? []).slice(0, 5), [stockData]);
  const recentAsignaciones = useMemo(() => recintosRows.slice(0, 5), [recintosRows]);
  const generatedAt = stockData?.generatedAt ? new Date(stockData.generatedAt) : null;
  const updatedLabel =
    generatedAt && !Number.isNaN(generatedAt.getTime()) ? timeFormat.format(generatedAt) : null;

  return (
    <section aria-label="Resumen operativo" className="pb-28 lg:pb-24">
      {/* Encabezado operativo neutro; la identidad oscura queda en la navegación. */}
      <header className="flex items-center justify-between gap-3 border-b border-military-border bg-military-surface px-4 py-3 text-foreground sm:px-6 lg:px-8">
        <div className="min-w-0">
          <h1 className="text-ui-h3 font-semibold md:text-ui-h2 lg:text-ui-h1">Panel operativo</h1>
          <p className="text-ui-aux text-military-muted">
            <span className="first-letter:uppercase">{dateFormat.format(new Date())}</span>
            {updatedLabel ? <span className="block">Actualizado {updatedLabel}</span> : null}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void reloadSummary()}
          disabled={loading}
          aria-label="Actualizar resumen"
          className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-military-control-border px-3 text-ui-base font-semibold text-military-deep transition-colors hover:bg-military-subtle focus-visible:outline-2 focus-visible:outline-military-focus disabled:cursor-wait disabled:opacity-60 motion-reduce:transition-none"
        >
          <RefreshCw aria-hidden="true" size={18} className={loading ? "animate-spin" : ""} />
          <span className="hidden md:inline">Actualizar</span>
        </button>
      </header>

      <div className="mx-auto max-w-7xl space-y-4 px-4 py-4 sm:px-6 lg:px-8">
        {loading && !stockData ? (
          <LoadingInline
            label="Cargando resumen operativo..."
            textClassName="text-sm font-medium text-military-deep"
          />
        ) : null}

        {error ? (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-sm)] border border-status-error bg-status-error-soft p-4 text-ui-base text-status-error"
          >
            <span>{error}</span>
            <Button variant="secondary" onClick={() => void reloadSummary()}>
              Reintentar
            </Button>
          </div>
        ) : null}

        {/* Móvil: `contents` + order da estado, acciones, actividad, asignaciones. Escritorio: dos pilas. */}
        <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-12">
          <div className="contents lg:col-span-8 lg:flex lg:flex-col lg:gap-4">
            {stockData ? (
              <div className="order-1 lg:order-none">
                <DashboardStatusLedger metrics={metrics} onNavigateView={onNavigateView} />
              </div>
            ) : null}
            {stockData ? (
              <div className="order-3 lg:order-none">
                <RecentStockActivity
                  entries={recentHistorial}
                  onViewAll={() => onNavigateView("stock_historial")}
                />
              </div>
            ) : null}
          </div>
          <div className="contents lg:col-span-4 lg:flex lg:flex-col lg:gap-4">
            <div className="order-2 lg:order-none">
              <DashboardQuickActions
                canWrite={canWrite}
                isAdmin={isAdmin}
                onNavigateView={onNavigateView}
                onOpenEntrega={onOpenEntrega}
                onOpenAsignacion={onOpenAsignacion}
                onOpenPrestamo={onOpenPrestamo}
              />
            </div>
            {stockData ? (
              <div className="order-4 lg:order-none">
                <RecentAssignments
                  rows={recentAsignaciones}
                  onViewAll={() => onNavigateView("movimientos_recintos")}
                />
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
