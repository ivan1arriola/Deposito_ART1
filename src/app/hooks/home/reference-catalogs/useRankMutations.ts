import { useCallback } from "react";
import { createRangoHandler, updateRangoHandler } from "@/lib/handlers-catalog";
import type { CatalogOptions } from "./types";
import type { useRankForm } from "./useRankForm";

export function useRankMutations(
  { isAdmin, loadData, setStatus }: CatalogOptions,
  {
    newRangoAbreviacion,
    newRangoNombreCompleto,
    newRangoOrden,
    setNewRangoAbreviacion,
    setNewRangoNombreCompleto,
    setNewRangoOrden,
    editRangoAbreviacion,
    editRangoNombreCompleto,
    editRangoOrden,
    setEditRangoId,
    setEditRangoAbreviacion,
    setEditRangoNombreCompleto,
    setEditRangoOrden,
  }: ReturnType<typeof useRankForm>
) {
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
  }, [
    isAdmin,
    newRangoAbreviacion,
    newRangoNombreCompleto,
    newRangoOrden,
    loadData,
    setStatus,
    setNewRangoAbreviacion,
    setNewRangoNombreCompleto,
    setNewRangoOrden,
  ]);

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
    [
      isAdmin,
      editRangoAbreviacion,
      editRangoNombreCompleto,
      editRangoOrden,
      loadData,
      setStatus,
      setEditRangoId,
      setEditRangoAbreviacion,
      setEditRangoNombreCompleto,
      setEditRangoOrden,
    ]
  );

  return { createRango, updateRango };
}
