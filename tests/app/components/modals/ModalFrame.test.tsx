// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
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
          <ModalFrame.Title>Detalle del movimiento</ModalFrame.Title>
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

  it.each([false, true])(
    "respeta closeOnBackdrop=%s al interactuar fuera",
    async (closeOnBackdrop) => {
      render(<Harness closeOnBackdrop={closeOnBackdrop} />);
      fireEvent.click(screen.getByRole("button", { name: "Abrir detalle" }));
      const overlay = document.querySelector<HTMLElement>('[data-state="open"].fixed.inset-0');
      if (!overlay) throw new Error("No se encontró la capa exterior del diálogo.");

      // Radix registra el listener exterior en el siguiente turno del event loop.
      await new Promise<void>((resolve) => setTimeout(resolve, 0));
      fireEvent.pointerDown(overlay, { button: 0, pointerType: "mouse" });
      fireEvent.pointerUp(overlay, { button: 0, pointerType: "mouse" });
      fireEvent.click(overlay);
      if (closeOnBackdrop) {
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
      } else {
        expect(screen.getByRole("dialog", { name: "Detalle del movimiento" })).toBeTruthy();
      }
    }
  );
});
