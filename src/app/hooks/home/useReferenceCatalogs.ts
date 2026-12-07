import { useCallback, useMemo, useState } from "react";
import {
  createRangoHandler,
  updateRangoHandler,
  deleteRangoHandler,
  createBateriaHandler,
} from "@/lib/handlers-catalog";
import type { Bateria, Rango } from "@/types/entities";
import type { ConfirmDialogState } from "@/types/views";
import { useBateriaActions } from "../useBateriaActions";

type Options = {
  isAdmin: boolean;
  rangos: Rango[];
  rangosOficiales: Rango[];
  rangosSuboficiales: Rango[];
  baterias: Bateria[];
  setStatus: (message: string) => void;
  loadData: () => Promise<unknown>;
  openConfirmDialog: (
    options: Pick<ConfirmDialogState, "title" | "message" | "confirmText" | "tone" | "onConfirm">
  ) => void;
};

export function useReferenceCatalogs({
  isAdmin,
  rangos,
  rangosOficiales,
  rangosSuboficiales,
  baterias,
  setStatus,
  loadData,
  openConfirmDialog,
}: Options) {
  const [newRangoAbreviacion, setNewRangoAbreviacion] = useState("");
  const [newRangoNombreCompleto, setNewRangoNombreCompleto] = useState("");
  const [newRangoOrden, setNewRangoOrden] = useState("");
  const [editRangoId, setEditRangoId] = useState<number | null>(null);
  const [editRangoAbreviacion, setEditRangoAbreviacion] = useState("");
  const [editRangoNombreCompleto, setEditRangoNombreCompleto] = useState("");
  const [editRangoOrden, setEditRangoOrden] = useState("");

  const [newBateria, setNewBateria] = useState("");
  const [newBateriaOrden, setNewBateriaOrden] = useState("");
  const [editBateriaId, setEditBateriaId] = useState<number | null>(null);
  const [editBateriaNombre, setEditBateriaNombre] = useState("");
  const [editBateriaOrden, setEditBateriaOrden] = useState("");

  const rangosConfigView = useMemo(
    () =>
      [
        ...rangosOficiales.map((rango) => ({ ...rango, tipo: "OFICIAL" as const })),
        ...rangosSuboficiales.map((rango) => ({ ...rango, tipo: "SUBOFICIAL" as const })),
        ...rangos.map((rango) => ({ ...rango, tipo: "SUBALTERNO" as const })),
      ].sort((a, b) => {
        const tipoOrder = { OFICIAL: 0, SUBOFICIAL: 1, SUBALTERNO: 2 } as const;
        if (tipoOrder[a.tipo] !== tipoOrder[b.tipo]) return tipoOrder[a.tipo] - tipoOrder[b.tipo];
        if (a.orden !== b.orden) return a.orden - b.orden;
        return a.rangoId - b.rangoId;
      }),
    [rangos, rangosOficiales, rangosSuboficiales]
  );

  const createRango = useCallback(async () => {
    if (!isAdmin) {
      setStatus("Solo el administrador puede modificar grados.");
      return;
    }
    try {
      await createRangoHandler(
        newRangoAbreviacion,
        newRangoNombreCompleto,
        newRangoOrden.trim() === "" ? undefined : Number(newRangoOrden),
        {
          onSuccess: async () => {
            setNewRangoAbreviacion("");
            setNewRangoNombreCompleto("");
            setNewRangoOrden("");
            setStatus("Grado del personal creado.");
            await loadData();
          },
          onError: (message) => setStatus(message),
        }
      );
    } catch {
      return; // Error manejado en el handler
    }
  }, [isAdmin, newRangoAbreviacion, newRangoNombreCompleto, newRangoOrden, loadData, setStatus]);

  const updateRango = useCallback(
    async (rangoId: number) => {
      if (!isAdmin) {
        setStatus("Solo el administrador puede modificar grados.");
        return;
      }
      try {
        await updateRangoHandler(
          rangoId,
          editRangoAbreviacion,
          editRangoNombreCompleto,
          editRangoOrden.trim() === "" ? undefined : Number(editRangoOrden),
          {
            onSuccess: async () => {
              setEditRangoId(null);
              setEditRangoAbreviacion("");
              setEditRangoNombreCompleto("");
              setEditRangoOrden("");
              setStatus("Grado del personal actualizado.");
              await loadData();
            },
            onError: (message) => setStatus(message),
          }
        );
      } catch {
        return; // Error manejado en el handler
      }
    },
    [isAdmin, editRangoAbreviacion, editRangoNombreCompleto, editRangoOrden, loadData, setStatus]
  );

  const deleteRango = useCallback(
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
    rangosConfigView,
    newRangoAbreviacion,
    setNewRangoAbreviacion,
    newRangoNombreCompleto,
    setNewRangoNombreCompleto,
    newRangoOrden,
    setNewRangoOrden,
    editRangoId,
    setEditRangoId,
    editRangoAbreviacion,
    setEditRangoAbreviacion,
    editRangoNombreCompleto,
    setEditRangoNombreCompleto,
    editRangoOrden,
    setEditRangoOrden,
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
    createRango,
    updateRango,
    deleteRango,
    createBateria,
    updateBateria,
    deleteBateria,
  };
}
