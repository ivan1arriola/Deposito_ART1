"use client";

import { useState } from "react";
import { getTodayDateInput } from "@/lib/date-helpers";
import type { StockDashboardData } from "@/types/views";
import type { PrestamoReturnDraft } from "./PrestamoReturnDraft";
import type { PrestamoReturnHandler } from "./PrestamoReturnHandler";
import type { PrestamoReturnItemDraft } from "./PrestamoReturnItemDraft";

type Equipo = StockDashboardData["prestamos"][number]["equipos"][number];

export function usePrestamoReturn(maxDate: string, onReturnPrestamo: PrestamoReturnHandler) {
  const [dates, setDates] = useState<Record<string, string>>({});
  const [items, setItems] = useState<Record<string, Record<string, PrestamoReturnItemDraft>>>({});
  const [returnDialog, setReturnDialog] = useState<PrestamoReturnDraft | null>(null);

  function getReturnItemData(prestamoId: string, equipo: Equipo) {
    return (
      items[prestamoId]?.[equipo.equipoId] ?? {
        estadoDevolucion: equipo.estadoEntrega,
        comentarioDevolucion: "",
      }
    );
  }

  function changeReturnItem(
    prestamoId: string,
    equipo: Equipo,
    patch: Partial<PrestamoReturnItemDraft>
  ) {
    setItems((prev) => ({
      ...prev,
      [prestamoId]: {
        ...prev[prestamoId],
        [equipo.equipoId]: {
          ...(prev[prestamoId]?.[equipo.equipoId] ?? {
            estadoDevolucion: equipo.estadoEntrega,
            comentarioDevolucion: "",
          }),
          ...patch,
        },
      },
    }));
  }

  function openReturnDialog(prestamo: PrestamoReturnDraft["prestamo"]) {
    const saved = dates[prestamo.prestamoId];
    const date = saved !== undefined ? saved : maxDate;
    setReturnDialog({ prestamo, fechaDevolucion: date || getTodayDateInput() });
  }

  function closeReturnDialog() {
    setReturnDialog(null);
  }

  function changeReturnDate(value: string) {
    setReturnDialog((current) => (current ? { ...current, fechaDevolucion: value } : current));
  }

  function submitReturnDialog() {
    if (!returnDialog) return;
    const fecha = returnDialog.fechaDevolucion.trim() || getTodayDateInput();
    const { prestamo } = returnDialog;
    setDates((prev) => ({ ...prev, [prestamo.prestamoId]: fecha }));
    onReturnPrestamo(
      prestamo.prestamoId,
      fecha,
      prestamo.equipos.map((equipo) => {
        const itemData = getReturnItemData(prestamo.prestamoId, equipo);
        return {
          equipoId: equipo.equipoId,
          estadoDevolucion: itemData.estadoDevolucion,
          comentarioDevolucion: itemData.comentarioDevolucion.trim() || undefined,
        };
      })
    );
    closeReturnDialog();
  }

  return {
    returnDialog,
    openReturnDialog,
    closeReturnDialog,
    changeReturnDate,
    getReturnItemData,
    changeReturnItem,
    submitReturnDialog,
  };
}
