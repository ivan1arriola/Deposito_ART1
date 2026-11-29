// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UserPasswordModal } from "@/app/components/modals/UserPasswordModal";

afterEach(cleanup);

const dialog = {
  usuarioId: "usuario",
  username: "operador",
  newPassword: "ejemplo",
  confirmPassword: "ejemplo",
};

function Harness() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Abrir
      </button>
      <UserPasswordModal
        dialog={open ? dialog : null}
        saving={false}
        onNewPasswordChange={vi.fn()}
        onConfirmPasswordChange={vi.fn()}
        onClose={() => setOpen(false)}
        onSubmit={vi.fn()}
      />
    </>
  );
}

describe("UserPasswordModal", () => {
  it("contiene el foco y lo devuelve al abrir y cerrar con Escape", async () => {
    render(<Harness />);
    const trigger = screen.getByRole("button", { name: "Abrir" });
    trigger.focus();
    fireEvent.click(trigger);
    const modal = screen.getByRole("dialog", { name: "Cambiar contraseña de usuario" });
    await waitFor(() => expect(modal.contains(document.activeElement)).toBe(true));
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => {
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(document.activeElement).toBe(trigger);
    });
  });

  it("conserva los cambios y la acción de guardado", () => {
    const onNewPasswordChange = vi.fn();
    const onConfirmPasswordChange = vi.fn();
    const onSubmit = vi.fn();
    render(
      <UserPasswordModal
        dialog={dialog}
        saving={false}
        onNewPasswordChange={onNewPasswordChange}
        onConfirmPasswordChange={onConfirmPasswordChange}
        onClose={vi.fn()}
        onSubmit={onSubmit}
      />
    );
    fireEvent.change(screen.getByLabelText("Nueva contraseña"), { target: { value: "nueva" } });
    fireEvent.change(screen.getByLabelText("Confirmar nueva contraseña"), {
      target: { value: "confirmación" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Guardar contraseña" }));
    expect(onNewPasswordChange).toHaveBeenCalledWith("nueva");
    expect(onConfirmPasswordChange).toHaveBeenCalledWith("confirmación");
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("impide cerrar o enviar de nuevo mientras guarda", () => {
    const onClose = vi.fn();
    const onSubmit = vi.fn();
    render(
      <UserPasswordModal
        dialog={dialog}
        saving
        onNewPasswordChange={vi.fn()}
        onConfirmPasswordChange={vi.fn()}
        onClose={onClose}
        onSubmit={onSubmit}
      />
    );
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardando..." }));
    expect(onClose).not.toHaveBeenCalled();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
