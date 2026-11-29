// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DialogTitle } from "@/components/ui/Dialog";
import { OperationalDialog } from "@/app/components/modals/OperationalDialog";

afterEach(cleanup);

function MovementHarness() {
  const [viewer, setViewer] = useState(true);
  const [editor, setEditor] = useState(false);
  return (
    <>
      {viewer && (
        <OperationalDialog
          size="xl"
          description="Movimientos de prueba"
          onClose={() => setViewer(false)}
          closeOnBackdrop={false}
        >
          <DialogTitle>Visualizador</DialogTitle>
          <button type="button" onClick={() => setEditor(true)}>
            Rectificar
          </button>
        </OperationalDialog>
      )}
      {editor && (
        <OperationalDialog
          size="lg"
          description="Datos del movimiento"
          onClose={() => setEditor(false)}
          closeOnBackdrop={false}
          closeOnEscape={false}
        >
          <DialogTitle>Editor</DialogTitle>
          <button type="button" onClick={() => setEditor(false)}>
            Cerrar editor
          </button>
        </OperationalDialog>
      )}
    </>
  );
}

describe("OperationalDialog", () => {
  it("mantiene el visualizador bajo el editor y devuelve el foco al cerrar", async () => {
    render(<MovementHarness />);
    const trigger = screen.getByRole("button", { name: "Rectificar" });
    trigger.focus();
    fireEvent.click(trigger);
    const editor = screen.getByRole("dialog", { name: "Editor" });
    expect(editor.className).toContain("sm:max-w-2xl");
    await waitFor(() => expect(editor.contains(document.activeElement)).toBe(true));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("dialog", { name: "Editor" })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar editor" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog", { name: "Editor" })).toBeNull();
      expect(screen.getByRole("dialog", { name: "Visualizador" })).toBeTruthy();
      expect(document.activeElement).toBe(trigger);
    });
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.queryByRole("dialog", { name: "Visualizador" })).toBeNull();
  });

  it("bloquea Escape durante una operación en curso", () => {
    const onClose = vi.fn();
    render(
      <OperationalDialog description="Prueba" onClose={onClose} busy>
        <DialogTitle>Operación</DialogTitle>
      </OperationalDialog>
    );
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).not.toHaveBeenCalled();
  });
});
