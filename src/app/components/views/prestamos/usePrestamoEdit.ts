"use client";

import { useState } from "react";
import type { FormulariosPrestamosViewProps } from "../formularios-prestamos/types";
import { buildPrestamoEditPayload } from "./buildPrestamoEditPayload";
import { createPrestamoEditDraft } from "./createPrestamoEditDraft";
import { validatePrestamoEditDraft } from "./validatePrestamoEditDraft";
import type { PrestamoEditDraft } from "./PrestamoEditDraft";

export function usePrestamoEdit(
  onEditPrestamo: FormulariosPrestamosViewProps["onEditPrestamo"],
  onEdited: (prestamoId: string) => void
) {
  const [editDialogError, setEditDialogError] = useState<string | null>(null);
  const [editDialog, setEditDialog] = useState<PrestamoEditDraft | null>(null);

  function openEditDialog(prestamo: PrestamoEditDraft["prestamo"]) {
    setEditDialogError(null);
    setEditDialog(createPrestamoEditDraft(prestamo));
  }

  async function submitEditDialog() {
    if (!editDialog) return;
    const errorMessage = validatePrestamoEditDraft(editDialog);
    if (errorMessage) {
      setEditDialogError(errorMessage);
      return;
    }
    setEditDialogError(null);
    try {
      await onEditPrestamo(editDialog.prestamo.prestamoId, buildPrestamoEditPayload(editDialog));
      setEditDialog(null);
      onEdited(editDialog.prestamo.prestamoId);
    } catch (error) {
      setEditDialogError(error instanceof Error ? error.message : "No se pudo editar el préstamo.");
    }
  }

  return { editDialog, editDialogError, setEditDialog, openEditDialog, submitEditDialog };
}
