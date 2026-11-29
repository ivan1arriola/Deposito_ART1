"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Boxes, ClipboardList, PackageCheck, RefreshCw, Truck } from "lucide-react";
import { LoadingInline } from "@/app/components/shared";
import { api } from "@/lib/api";
import { formatDateOnlyForDisplay } from "@/lib/date-helpers";
import type { MainView, MovimientoRecintoViewRow, StockDashboardData } from "@/types/views";

type OperationalDashboardViewProps = {
  canWrite: boolean;
  isAdmin: boolean;
  onNavigateView: (view: MainView) => void;
  onOpenEntrega: () => void;
  onOpenAsignacion: () => void;
  onOpenPrestamo: () => void;
};

type RecintosApiResponse = {
  generatedAt?: string;
  total?: number;
  rows?: MovimientoRecintoViewRow[];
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

export function OperationalDashboardView({
  canWrite,
  isAdmin,
  onNavigateView,
  onOpenEntrega,
  onOpenAsignacion,
  onOpenPrestamo,
}: OperationalDashboardViewProps) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [stockData, setStockData] = useState<StockDashboardData | null>(null);
  const [recintosRows, setRecintosRows] = useState<MovimientoRecintoViewRow[]>([]);

  const loadSummary = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [stockPayload, recintosPayload] = await Promise.all([
        api<StockDashboardData>("/api/stock"),
        api<RecintosApiResponse>("/api/movimientos/recintos"),
      ]);
      setStockData(stockPayload);
      setRecintosRows(Array.isArray(recintosPayload?.rows) ? recintosPayload.rows : []);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "No se pudo cargar el resumen operativo del depósito."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  const metrics = useMemo(
    () => calculateDashboardMetrics(stockData, recintosRows),
    [stockData, recintosRows]
  );

  const recentHistorial = useMemo(() => (stockData?.historial ?? []).slice(0, 5), [stockData]);
  const recentAsignaciones = useMemo(() => recintosRows.slice(0, 5), [recintosRows]);

  return (
    <section
      className="mx-auto max-w-7xl px-4 py-5 sm:px-6 sm:py-7 lg:px-8"
      aria-label="Resumen operativo"
    >
      <div className="overflow-hidden rounded-lg border border-military-border bg-military-surface p-5 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4 border-l-4 border-military-accent bg-military-deep px-5 py-6 text-white sm:px-8">
          <div>
            <p className="text-sm font-semibold text-military-accent">Operación del Depósito</p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Panel Operativo Principal
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-white/80 sm:text-base">
              Accesos rápidos, estado vigente del inventario y actividad reciente de movimientos.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadSummary()}
            disabled={loading}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-military-border bg-military-surface px-4 py-2.5 text-sm font-semibold text-military-deep transition hover:bg-military-subtle disabled:cursor-wait disabled:opacity-60"
          >
            <RefreshCw aria-hidden="true" size={16} className={loading ? "animate-spin" : ""} />
            {loading ? "Actualizando..." : "Actualizar resumen"}
          </button>
        </div>

        <div
          className="-mx-5 mb-5 flex flex-wrap gap-2.5 border-y border-military-border bg-military-subtle px-5 py-4 sm:-mx-8 sm:px-8"
          role="group"
          aria-label="Acciones rápidas"
        >
          {canWrite ? (
            <>
              <button
                type="button"
                onClick={onOpenEntrega}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md bg-military-action px-4 py-2 text-sm font-semibold text-white transition hover:bg-military-nav"
              >
                <PackageCheck aria-hidden="true" size={17} />
                Nueva entrega
              </button>
              <button
                type="button"
                onClick={onOpenAsignacion}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-military-muted bg-military-surface px-4 py-2 text-sm font-semibold text-military-action transition hover:bg-military-canvas"
              >
                Nueva asignación
              </button>
              <button
                type="button"
                onClick={onOpenPrestamo}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-military-muted bg-military-surface px-4 py-2 text-sm font-semibold text-military-action transition hover:bg-military-canvas"
              >
                <ClipboardList aria-hidden="true" size={17} />
                Registrar préstamo
              </button>
            </>
          ) : null}
          <button
            type="button"
            onClick={() =>
              window.open("/listado-equipos-unidad?autoprint=1", "_blank", "noopener,noreferrer")
            }
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-military-muted bg-military-surface px-4 py-2 text-sm font-semibold text-military-action transition hover:bg-military-canvas"
          >
            <Truck aria-hidden="true" size={17} />
            Imprimir stock unidad
          </button>
          <button
            type="button"
            onClick={() => onNavigateView("stock_total")}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-military-border bg-military-surface px-4 py-2 text-sm font-semibold text-military-action transition hover:bg-military-canvas"
          >
            <Boxes aria-hidden="true" size={17} />
            Stock de equipos
          </button>
          <button
            type="button"
            onClick={() => onNavigateView("movimientos_recintos")}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-military-border bg-military-surface px-4 py-2 text-sm font-semibold text-military-action transition hover:bg-military-canvas"
          >
            Asignaciones a recintos
          </button>
          {isAdmin ? (
            <button
              type="button"
              onClick={() => onNavigateView("auditoria")}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-md border border-military-border bg-military-surface px-4 py-2 text-sm font-semibold text-military-action transition hover:bg-military-canvas"
            >
              Auditoría detallada
            </button>
          ) : null}
        </div>

        {loading && !stockData ? (
          <div className="mt-6">
            <LoadingInline
              label="Cargando resumen operativo..."
              textClassName="text-sm font-medium text-stone-700"
            />
          </div>
        ) : null}

        {error ? (
          <div
            role="alert"
            className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-md border border-status-error bg-status-error-soft p-4 text-sm text-status-error"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => void loadSummary()}
              className="min-h-[44px] rounded-md border border-status-error bg-military-surface px-3 py-1.5 text-sm font-semibold text-status-error hover:bg-status-error-soft"
            >
              Reintentar
            </button>
          </div>
        ) : null}

        {!loading || stockData ? (
          <>
            <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <article className="rounded-lg border border-military-border bg-military-surface p-4 shadow-sm sm:p-5">
                <p className="text-sm font-semibold text-military-muted">Asignaciones vigentes</p>
                <p className="mt-2 text-3xl font-semibold tabular-nums text-military-deep">
                  {metrics.asignacionesVigentes}
                </p>
              </article>
              <article className="rounded-lg border border-military-border bg-military-surface p-4 shadow-sm sm:p-5">
                <p className="text-sm font-semibold text-military-muted">Préstamos pendientes</p>
                <p className="mt-2 text-3xl font-semibold tabular-nums text-status-warning">
                  {metrics.prestamosPendientes}
                </p>
              </article>
              <article className="rounded-lg border border-military-border bg-military-surface p-4 shadow-sm sm:p-5">
                <p className="text-sm font-semibold text-military-muted">Diferencias SIE</p>
                <p className="mt-2 text-3xl font-semibold tabular-nums text-status-info">
                  {metrics.diferenciasSie}
                </p>
              </article>
              <article
                className={`rounded-md border p-4 ${
                  metrics.stockNegativo > 0
                    ? "border-status-error bg-status-error-soft"
                    : "border-military-border bg-military-surface"
                }`}
              >
                <p className="text-sm font-semibold text-military-muted">
                  Stock negativo en depósito
                </p>
                <p
                  className={`mt-2 flex items-center gap-2 text-3xl font-semibold tabular-nums ${
                    metrics.stockNegativo > 0 ? "text-status-error" : "text-military-deep"
                  }`}
                >
                  {metrics.stockNegativo > 0 ? (
                    <span
                      aria-hidden="true"
                      className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-status-error text-sm font-semibold text-white"
                    >
                      !
                    </span>
                  ) : null}
                  <span>{metrics.stockNegativo}</span>
                </p>
              </article>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
              <section className="rounded-lg border border-military-border bg-military-surface p-4 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-military-deep">
                    Actividad reciente de stock
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigateView("stock_historial")}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-md px-2 text-sm font-semibold text-status-info transition hover:bg-status-info-soft hover:underline"
                  >
                    Ver historial
                  </button>
                </div>
                {recentHistorial.length === 0 ? (
                  <p className="mt-3 text-sm text-military-muted">
                    No hay movimientos recientes registrados en el historial de stock.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-military-subtle">
                    {recentHistorial.map((entry) => (
                      <li
                        key={entry.id}
                        className="flex items-center justify-between gap-3 rounded-lg px-2 py-3 text-sm transition hover:bg-military-subtle"
                      >
                        <div>
                          <p className="font-semibold text-military-deep">
                            {entry.tipo} · {entry.persona ?? "Sin destinatario"}
                          </p>
                          <p className="text-military-muted">
                            {formatDateOnlyForDisplay(entry.fecha)}
                          </p>
                        </div>
                        <span className="font-semibold tabular-nums text-military-deep">
                          {entry.totalUnidades} u.
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              <section className="rounded-lg border border-military-border bg-military-surface p-4 shadow-sm sm:p-6">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-sm font-semibold text-military-deep">
                    Asignaciones recientes
                  </h3>
                  <button
                    type="button"
                    onClick={() => onNavigateView("movimientos_recintos")}
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-md px-2 text-sm font-semibold text-status-info transition hover:bg-status-info-soft hover:underline"
                  >
                    Ver todas
                  </button>
                </div>
                {recentAsignaciones.length === 0 ? (
                  <p className="mt-3 text-sm text-military-muted">
                    No hay asignaciones registradas hasta el momento.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-military-subtle">
                    {recentAsignaciones.map((row) => (
                      <li
                        key={row.movimientoId}
                        className="flex items-center justify-between gap-3 rounded-lg px-2 py-3 text-sm transition hover:bg-military-subtle"
                      >
                        <div>
                          <p className="font-semibold text-military-deep">
                            {row.nombre}
                            {row.anulado ? (
                              <span className="ml-2 rounded-full bg-status-error-soft px-2 py-0.5 text-sm font-semibold text-status-error">
                                Anulada
                              </span>
                            ) : null}
                          </p>
                          <p className="text-military-muted">
                            {row.clase} · {row.fecha}
                          </p>
                        </div>
                        <span className="font-semibold tabular-nums text-military-deep">
                          {row.equipos.length} eq. / {row.articulos?.length ?? 0} art.
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            </div>
          </>
        ) : null}
      </div>
    </section>
  );
}
