"use client";

import { useState } from "react";

export function useAuditUndo(reload?: (showSpinner?: boolean) => Promise<void>) {
  const [undoingId, setUndoingId] = useState<string | null>(null);
  const [undoError, setUndoError] = useState<string | null>(null);
  const [undoSuccess, setUndoSuccess] = useState<string | null>(null);
  const [undoConfirmId, setUndoConfirmId] = useState<string | null>(null);

  const performUndo = async (auditoriaId: string) => {
    setUndoingId(auditoriaId);
    setUndoError(null);
    setUndoSuccess(null);
    try {
      const response = await fetch(`/api/auditoria/${auditoriaId}/undo`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "No se pudo deshacer la acción de auditoría.");
      }
      setUndoSuccess(`¡Acción de auditoría #${auditoriaId} revertida con éxito!`);
      if (reload) await reload(true);
    } catch (err: unknown) {
      setUndoError(err instanceof Error ? err.message : "Error al intentar deshacer la acción.");
    } finally {
      setUndoingId(null);
      setUndoConfirmId(null);
    }
  };

  return { undoingId, undoError, undoSuccess, undoConfirmId, setUndoConfirmId, performUndo };
}
