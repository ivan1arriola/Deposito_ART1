import { useCallback } from "react";
import { deleteRangoHandler } from "@/lib/handlers-catalog";
import type { Rango } from "@/types/entities";
import type { CatalogOptions } from "./types";

export function useRankDeletion(
  { isAdmin, loadData, setStatus, openConfirmDialog }: CatalogOptions,
  rangosConfigView: Rango[]
) {
  return useCallback(
    (rangoId: number) => {
      if (!isAdmin) {
        setStatus("Solo el administrador puede modificar grados.");
        return;
      }
      const rango = rangosConfigView.find((entry) => entry.rangoId === rangoId);
      openConfirmDialog({
        title: "Eliminar grado",
        message: `Se eliminará ${rango?.nombreCompleto ?? "este grado del personal"}.`,
        confirmText: "Eliminar grado",
        tone: "danger",
        onConfirm: async () => {
          try {
            await deleteRangoHandler(rangoId, {
              onSuccess: async () => {
                setStatus("Grado del personal eliminado.");
                await loadData();
              },
              onError: (message) => setStatus(message),
            });
          } catch {
            return; // Error manejado en el handler
          }
        },
      });
    },
    [isAdmin, rangosConfigView, loadData, setStatus, openConfirmDialog]
  );
}
