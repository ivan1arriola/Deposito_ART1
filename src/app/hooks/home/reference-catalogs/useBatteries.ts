import { useCallback, useState } from "react";
import { createBateriaHandler } from "@/lib/handlers-catalog";
import { useBateriaActions } from "../../useBateriaActions";
import type { BatteryOptions } from "./types";

export function useBatteries({
  isAdmin,
  baterias,
  loadData,
  setStatus,
  openConfirmDialog,
}: BatteryOptions) {
  const [newBateria, setNewBateria] = useState("");
  const [newBateriaOrden, setNewBateriaOrden] = useState("");
  const [editBateriaId, setEditBateriaId] = useState<number | null>(null);
  const [editBateriaNombre, setEditBateriaNombre] = useState("");
  const [editBateriaOrden, setEditBateriaOrden] = useState("");

  const createBateria = useCallback(async () => {
    if (!isAdmin) {
      setStatus("Solo el administrador puede registrar baterías.");
      return;
    }
    try {
      await createBateriaHandler(
        newBateria,
        newBateriaOrden.trim() === "" ? undefined : Number(newBateriaOrden),
        {
          onSuccess: async () => {
            setNewBateria("");
            setNewBateriaOrden("");
            setStatus("Batería creada.");
            await loadData();
          },
          onError: (message) => setStatus(message),
        }
      );
    } catch {
      return; // Error manejado en el handler
    }
  }, [isAdmin, newBateria, newBateriaOrden, loadData, setStatus]);

  const { updateBateria, deleteBateria } = useBateriaActions({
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
  });

  return {
    newBateria,
    setNewBateria,
    newBateriaOrden,
    setNewBateriaOrden,
    editBateriaId,
    setEditBateriaId,
    editBateriaNombre,
    setEditBateriaNombre,
    editBateriaOrden,
    setEditBateriaOrden,
    createBateria,
    updateBateria,
    deleteBateria,
  };
}
