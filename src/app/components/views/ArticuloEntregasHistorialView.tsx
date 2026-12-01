"use client";

import { useState } from "react";

import type { ArticuloEntregaHistorialEntry } from "@/lib/articulo-entregas-history";
import { ArticuloEntregaDeleteConfirm } from "./articulo-entregas/ArticuloEntregaDeleteConfirm";
import { EntregaDetailDialog } from "./articulo-entregas/EntregaDetailDialog";
import { EntregaHistoryFilters } from "./articulo-entregas/EntregaHistoryFilters";
import { EntregaHistoryHeader } from "./articulo-entregas/EntregaHistoryHeader";
import { EntregaHistoryList } from "./articulo-entregas/EntregaHistoryList";
import { EntregaHistorySummary } from "./articulo-entregas/EntregaHistorySummary";
import { useArticuloEntregaDelete } from "./articulo-entregas/useArticuloEntregaDelete";
import { useArticuloEntregasHistory } from "./articulo-entregas/useArticuloEntregasHistory";

interface ArticuloEntregasHistorialViewProps {
  isAdmin?: boolean;
  onBack?: () => void;
}

function openWindow(url: string) {
  window.open(url, "_blank", "noopener,noreferrer");
}

export function ArticuloEntregasHistorialView({
  isAdmin = false,
  onBack,
}: ArticuloEntregasHistorialViewProps) {
  const history = useArticuloEntregasHistory();
  const [selected, setSelected] = useState<ArticuloEntregaHistorialEntry | null>(null);
  const deletion = useArticuloEntregaDelete({
    isAdmin,
    onDeleted: async () => {
      await history.refresh();
      setSelected(null);
    },
  });

  const printReceipt = (entrega: ArticuloEntregaHistorialEntry) =>
    openWindow(
      `/api/articulos/entregas/${encodeURIComponent(entrega.articuloEntregaPersonalId)}/constancia`
    );

  const printList = () => {
    const params = new URLSearchParams({ autoprint: "1" });
    if (history.searchTerm.trim()) params.set("search", history.searchTerm.trim());
    if (history.startDate) params.set("startDate", history.startDate);
    if (history.endDate) params.set("endDate", history.endDate);
    openWindow(`/listado-entregas-articulos?${params.toString()}`);
  };

  return (
    <div className="space-y-6">
      <EntregaHistoryHeader
        loading={history.loading}
        onBack={onBack}
        onPrintList={printList}
        onRefresh={() => void history.refresh()}
      />
      {!history.loading && !history.error && history.entregas.length > 0 ? (
        <EntregaHistorySummary metrics={history.metrics} totalEntregas={history.entregas.length} />
      ) : null}
      <EntregaHistoryFilters
        searchTerm={history.searchTerm}
        startDate={history.startDate}
        endDate={history.endDate}
        onSearchTermChange={history.setSearchTerm}
        onStartDateChange={history.setStartDate}
        onEndDateChange={history.setEndDate}
      />
      <EntregaHistoryList
        entregas={history.filtered}
        totalEntregas={history.entregas.length}
        loading={history.loading}
        error={history.error}
        isAdmin={isAdmin}
        onView={setSelected}
        onPrint={printReceipt}
        onDelete={deletion.request}
      />
      {selected ? (
        <EntregaDetailDialog
          entrega={selected}
          isAdmin={isAdmin}
          busy={deletion.busy}
          onClose={() => setSelected(null)}
          onPrint={printReceipt}
          onDelete={deletion.request}
        />
      ) : null}
      <ArticuloEntregaDeleteConfirm
        entrega={deletion.target}
        error={deletion.error}
        busy={deletion.busy}
        onClose={deletion.cancel}
        onConfirm={() => void deletion.confirm()}
      />
    </div>
  );
}
