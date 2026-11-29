// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChangePasswordModal } from "@/app/components/modals/ChangePasswordModal";
import { PersonalContactModal } from "@/app/components/modals/PersonalContactModal";

afterEach(cleanup);

describe("diálogos de cuenta propia", () => {
  it("conserva los tres campos de contraseña y su envío", () => {
    const onCurrentPasswordChange = vi.fn();
    const onNewPasswordChange = vi.fn();
    const onConfirmPasswordChange = vi.fn();
    const onSubmit = vi.fn();
    const props = {
      isOpen: true,
      currentPassword: "",
      newPassword: "",
      confirmPassword: "",
      loading: false,
      onCurrentPasswordChange,
      onNewPasswordChange,
      onConfirmPasswordChange,
      onSubmit,
      onClose: vi.fn(),
    };
    render(<ChangePasswordModal {...props} />);
    const fields = [
      ["Contraseña actual", onCurrentPasswordChange],
      ["Nueva contraseña", onNewPasswordChange],
      ["Confirmar contraseña", onConfirmPasswordChange],
    ] as const;
    for (const [label, callback] of fields) {
      fireEvent.change(screen.getByLabelText(label), { target: { value: "prueba" } });
      expect(callback).toHaveBeenCalledWith("prueba");
    }
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("conserva los cambios de contacto y evita cerrar mientras guarda", () => {
    const onTelefonoContactoChange = vi.fn();
    const onMailReferenciaChange = vi.fn();
    const onSubmit = vi.fn();
    const onClose = vi.fn();
    const props = {
      isOpen: true,
      telefonoContacto: "",
      mailReferencia: "",
      saving: false,
      onTelefonoContactoChange,
      onMailReferenciaChange,
      onSubmit,
      onClose,
    };
    const { rerender } = render(<PersonalContactModal {...props} />);
    fireEvent.change(screen.getByLabelText("Celular"), { target: { value: "099123456" } });
    fireEvent.change(screen.getByLabelText("Correo electrónico"), {
      target: { value: "correo@example.com" },
    });
    expect(onTelefonoContactoChange).toHaveBeenCalledWith("099123456");
    expect(onMailReferenciaChange).toHaveBeenCalledWith("correo@example.com");
    fireEvent.click(screen.getByRole("button", { name: "Guardar" }));
    expect(onSubmit).toHaveBeenCalledOnce();
    rerender(<PersonalContactModal {...props} saving />);
    fireEvent.keyDown(document, { key: "Escape" });
    fireEvent.click(screen.getByRole("button", { name: "Cancelar" }));
    fireEvent.click(screen.getByRole("button", { name: "Guardando..." }));
    expect(onClose).not.toHaveBeenCalled();
    expect(onSubmit).toHaveBeenCalledOnce();
    rerender(<PersonalContactModal {...props} isOpen={false} />);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
