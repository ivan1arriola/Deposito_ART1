import type { ComponentType } from "react";
import { AlertTriangle, ClipboardList, Info, Layers } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { MainView } from "@/types/views";
import type { DashboardMetrics } from "./DashboardMetrics";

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
      <ul className="space-y-2 p-4 pt-0">
        {buildLedgerRows(metrics).map(({ key, label, value, tone, Icon, view }) => {
          const t = TONES[tone];
          return (
            <li key={key}>
              <Button
                variant="secondary"
                onClick={() => onNavigateView(view)}
                className={`w-full gap-4 border-l-4 ${t.border} text-left`}
              >
                <span className="w-14 shrink-0 text-right text-ui-h3 font-semibold tabular-nums">
                  {value}
                </span>
                <Icon aria-hidden size={20} className={`shrink-0 ${t.icon}`} />
                <span className="min-w-0 flex-1 text-left">{label}</span>
                <span className={`shrink-0 text-ui-aux ${t.icon}`}>{t.text}</span>
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
