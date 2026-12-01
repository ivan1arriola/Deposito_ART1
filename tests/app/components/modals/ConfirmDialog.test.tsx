// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ConfirmDialogModal } from "@/app/components/modals/ConfirmDialog";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/Dialog";
import type { ConfirmDialogState } from "@/types/views";

afterEach(cleanup);

const dialog: ConfirmDialogState = {
  title: "Eliminar registro",
  message: "¿Confirmar la eliminación?",
  confirmText: "Eliminar",
  cancelText: "Cancelar",
  tone: "danger",
  onConfirm: vi.fn(),
};

function NestedHarness() {
  const [confirming, setConfirming] = useState(false);
  const onClose = () => setConfirming(false);
  return (
    <Dialog open>
      <DialogContent variant="operational">
        <DialogTitle>Editar registro</DialogTitle>
        <DialogDescription>Datos del registro</DialogDescription>
        <button type="button" onClick={() => setConfirming(true)}>
          Solicitar baja
        </button>
        <ConfirmDialogModal
          dialog={confirming ? dialog : null}
          busy={false}
          onClose={onClose}
          onConfirm={vi.fn()}
        />
      </DialogContent>
    </Dialog>
  );
}

describe("ConfirmDialogModal", () => {
  it("prioriza cancelar y conserva el diálogo anterior al cerrar con Escape", async () => {
    render(<NestedHarness />);
    const trigger = screen.getByRole("button", { name: "Solicitar baja" });
    trigger.focus();
    fireEvent.click(trigger);
    const confirmation = screen.getByRole("alertdialog", { name: dialog.title });
    expect(confirmation.className).toContain("z-[1350]");
    const cancel = screen.getByRole("button", { name: "Cancelar" });
    await waitFor(() => expect(document.activeElement).toBe(cancel));
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).toBeNull();
      expect(screen.getByRole("dialog", { name: "Editar registro" })).toBeTruthy();
      expect(document.activeElement).toBe(trigger);
    });
  });

  it("bloquea acciones y Escape durante la confirmación en curso", () => {
    const onClose = vi.fn();
    const onConfirm = vi.fn();
    render(<ConfirmDialogModal dialog={dialog} busy onClose={onClose} onConfirm={onConfirm} />);
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Procesando..." }));
    expect(onClose).not.toHaveBeenCalled();
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("conserva la acción de confirmar y la advertencia destructiva", () => {
    const onConfirm = vi.fn();
    render(
      <ConfirmDialogModal dialog={dialog} busy={false} onClose={vi.fn()} onConfirm={onConfirm} />
    );
    expect(screen.getByText(/esta acción es irreversible/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Eliminar" }));
    expect(onConfirm).toHaveBeenCalledOnce();
  });
});
