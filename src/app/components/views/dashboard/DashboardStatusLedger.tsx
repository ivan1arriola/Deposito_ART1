import type { ComponentType } from "react";
import { AlertTriangle, ClipboardList, Info, Layers } from "lucide-react";
import type { MainView } from "@/types/views";

export type DashboardMetrics = {
  stockNegativo: number;
  prestamosPendientes: number;
  diferenciasSie: number;
  asignacionesVigentes: number;
};

type Tone = "error" | "warning" | "info" | "neutral";

const TONES: Record<Tone, { border: string; icon: string; text: string }> = {
  error: { border: "border-l-status-error", icon: "text-status-error", text: "Crítico" },
  warning: { border: "border-l-status-warning", icon: "text-status-warning", text: "Atención" },
  info: { border: "border-l-status-info", icon: "text-status-info", text: "Informativo" },
  neutral: { border: "border-l-military-action", icon: "text-military-action", text: "Vigente" },
};

type LedgerRow = {
  key: string;
  label: string;
  value: number;
  tone: Tone;
  Icon: ComponentType<{ "aria-hidden"?: boolean; size?: number; className?: string }>;
  view: MainView;
};

// Orden fijo por severidad: lo que requiere atención va primero.
function buildLedgerRows(metrics: DashboardMetrics): LedgerRow[] {
  return [
    {
      key: "stock-negativo",
      label: "Stock negativo en depósito",
      value: metrics.stockNegativo,
      tone: "error",
      Icon: AlertTriangle,
      view: "stock_total",
    },
    {
      key: "prestamos",
      label: "Préstamos pendientes",
      value: metrics.prestamosPendientes,
      tone: "warning",
      Icon: ClipboardList,
      view: "prestamos_vigentes",
    },
    {
      key: "sie",
      label: "Diferencias SIE",
      value: metrics.diferenciasSie,
      tone: "info",
      Icon: Info,
      view: "stock_total",
    },
    {
      key: "asignaciones",
      label: "Asignaciones vigentes",
      value: metrics.asignacionesVigentes,
      tone: "neutral",
      Icon: Layers,
      view: "movimientos_recintos",
    },
  ];
}

export function DashboardStatusLedger({
  metrics,
  onNavigateView,
}: {
  metrics: DashboardMetrics;
  onNavigateView: (view: MainView) => void;
}) {
  return (
    <section
      aria-labelledby="dashboard-ledger-title"
      className="rounded-[var(--radius-sm)] border border-military-border bg-military-surface"
    >
      <h2
        id="dashboard-ledger-title"
        className="px-4 pt-4 pb-2 text-ui-h4 font-semibold text-military-deep"
      >
        Requiere atención
      </h2>
      <ul className="divide-y divide-military-border">
        {buildLedgerRows(metrics).map(({ key, label, value, tone, Icon, view }) => {
          const t = TONES[tone];
          return (
            <li key={key}>
              <button
                type="button"
                onClick={() => onNavigateView(view)}
                className={`flex min-h-14 w-full items-center gap-4 border-l-4 ${t.border} px-4 py-3 text-left transition-colors hover:bg-military-subtle focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-military-focus motion-reduce:transition-none`}
              >
                <span className="w-16 shrink-0 text-right text-ui-h3 font-semibold tabular-nums text-military-deep">
                  {value}
                </span>
                <Icon aria-hidden size={20} className={`shrink-0 ${t.icon}`} />
                <span className="min-w-0 flex-1 text-ui-base font-semibold text-military-deep">
                  {label}
                </span>
                <span className={`shrink-0 text-ui-aux ${t.icon}`}>{t.text}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
