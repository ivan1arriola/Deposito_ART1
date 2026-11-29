// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { DialogTitle } from "@/components/ui/Dialog";
import { ModalFrame } from "@/app/components/modals/ModalFrame";

afterEach(cleanup);

function Harness({
  closeOnBackdrop = true,
  closeOnEscape = false,
}: {
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir detalle
      </button>
      {open ? (
        <ModalFrame
          onClose={() => setOpen(false)}
          size="lg"
          closeOnBackdrop={closeOnBackdrop}
          closeOnEscape={closeOnEscape}
        >
          <DialogTitle className="text-lg font-semibold text-military-deep">
            Detalle del movimiento
          </DialogTitle>
          <p>Contenido del detalle</p>
          <button type="button" onClick={() => setOpen(false)}>
            Cerrar
          </button>
        </ModalFrame>
      ) : null}
    </>
  );
}

describe("ModalFrame", () => {
  it("expone un diálogo modal con nombre accesible y restaura el foco", async () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Abrir detalle" });
    trigger.focus();
    fireEvent.click(trigger);

    const dialog = screen.getByRole("dialog", { name: "Detalle del movimiento" });
    expect(dialog.className).toContain("sm:max-w-2xl");
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));

    fireEvent.click(screen.getByRole("button", { name: "Cerrar" }));
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });
  });

  it("conserva el bloqueo de Escape por defecto", () => {
    render(<Harness />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir detalle" }));
    fireEvent.keyDown(document, { key: "Escape" });
    expect(screen.getByRole("dialog", { name: "Detalle del movimiento" })).toBeTruthy();
  });

  it("permite habilitar el cierre con Escape explícitamente", async () => {
    render(<Harness closeOnEscape />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir detalle" }));
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });

  it("conserva el bloqueo de cierre al hacer clic fuera cuando se solicita", () => {
    render(<Harness closeOnBackdrop={false} />);
    fireEvent.click(screen.getByRole("button", { name: "Abrir detalle" }));
    fireEvent.pointerDown(document.body);
    expect(screen.getByRole("dialog", { name: "Detalle del movimiento" })).toBeTruthy();
  });
});
