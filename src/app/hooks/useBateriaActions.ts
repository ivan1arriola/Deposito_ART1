import { useCallback } from "react";
import { deleteBateriaHandler, updateBateriaHandler } from "@/lib/handlers-catalog";
import type { Bateria } from "@/types/entities";
import type { ConfirmDialogState } from "@/types/views/ConfirmDialogState";

type UseBateriaActionsParams = {
  isAdmin: boolean;
  baterias: Bateria[];
  editBateriaNombre: string;
  editBateriaOrden: string;
  setEditBateriaId: (id: number | null) => void;
  setEditBateriaNombre: (value: string) => void;
  setEditBateriaOrden: (value: string) => void;
  setStatus: (message: string) => void;
  loadData: () => Promise<unknown>;
  openConfirmDialog: (
    options: Pick<ConfirmDialogState, "title" | "message" | "confirmText" | "tone" | "onConfirm">
  ) => void;
};

export function useBateriaActions({
  isAdmin,
  baterias,
  editBateriaNombre,
  editBateriaOrden,
  setEditBateriaId,
  setEditBateriaNombre,
  setEditBateriaOrden,
  setStatus,
  loadData,
  openConfirmDialog,
}: UseBateriaActionsParams) {
  const updateBateria = useCallback(
    async (bateriaId: number) => {
      if (!isAdmin) {
        setStatus("No tienes permisos para editar.");
        return;
      }
      try {
        await updateBateriaHandler(
          bateriaId,
          editBateriaNombre,
          editBateriaOrden.trim() === "" ? undefined : Number(editBateriaOrden),
          {
            onSuccess: async () => {
              setEditBateriaId(null);
              setEditBateriaNombre("");
              setEditBateriaOrden("");
              setStatus("Batería actualizada.");
              await loadData();
            },
            onError: (message) => setStatus(message),
          }
        );
      } catch {
        return; // Error manejado en el handler
      }
    },
    [
      isAdmin,
      editBateriaNombre,
      editBateriaOrden,
      setEditBateriaId,
      setEditBateriaNombre,
      setEditBateriaOrden,
      setStatus,
      loadData,
    ]
  );

  const deleteBateria = useCallback(
    (bateriaId: number) => {
      if (!isAdmin) {
        setStatus("No tienes permisos para eliminar.");
        return;
      }
      const bateria = baterias.find((entry) => entry.bateriaId === bateriaId);
      openConfirmDialog({
        title: "Eliminar batería",
        message: `Se eliminará ${bateria?.nombre ?? "esta batería"}.`,
        confirmText: "Eliminar batería",
        tone: "danger",
        onConfirm: async () => {
          try {
            await deleteBateriaHandler(bateriaId, {
              onSuccess: async () => {
                setStatus("Batería eliminada.");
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
    [isAdmin, baterias, setStatus, loadData, openConfirmDialog]
  );

  return { updateBateria, deleteBateria };
}
