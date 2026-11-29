// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { UsernameModal } from "@/app/components/modals/UsernameModal";
import { UserRoleModal } from "@/app/components/modals/UserRoleModal";
import type { UserRoleDialogState } from "@/app/types/home";

afterEach(cleanup);

const profile = {
  usuarioId: "1",
  rangoId: "",
  nombre: "Nombre",
  apellido: "Apellido",
  username: "operador",
  mailReferencia: "",
  title: "Editar usuario",
  description: "Datos del usuario",
};

const role: UserRoleDialogState = {
  usuarioId: "1",
  username: "operador",
  currentRole: "EDITOR",
  nextRole: "READ_ONLY",
};

describe("diálogos de administración de usuarios", () => {
  it("mantiene los valores, cambios y requisitos de guardado del perfil", () => {
    const onChange = vi.fn();
    const onSubmit = vi.fn();
    const props = {
      saving: false,
      rangoOptions: [],
      onChange,
      onSubmit,
      onClose: vi.fn(),
    };
    const { rerender } = render(<UsernameModal {...props} dialog={profile} />);
    expect(screen.getByRole("dialog", { name: profile.title })).toBeTruthy();
    fireEvent.change(screen.getByLabelText("Nombre"), { target: { value: "Nuevo" } });
    expect(onChange).toHaveBeenCalledWith("nombre", "Nuevo");
    fireEvent.click(screen.getByRole("button", { name: "Guardar usuario" }));
    expect(onSubmit).toHaveBeenCalledOnce();
    rerender(<UsernameModal {...props} dialog={{ ...profile, username: "" }} />);
    fireEvent.click(screen.getByRole("button", { name: "Guardar usuario" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it("mantiene los roles seleccionados y exige un cambio antes de guardar", () => {
    const onRoleChange = vi.fn();
    const onSubmit = vi.fn();
    const props = {
      saving: false,
      roleLabel: (value: string | null | undefined) => value || "",
      roleDescription: () => "Descripción",
      roleScope: () => "Alcance",
      onRoleChange,
      onSubmit,
      onClose: vi.fn(),
    };
    const { rerender } = render(<UserRoleModal {...props} dialog={role} />);
    const selected = screen.getByRole("button", { name: /READ_ONLY/ });
    expect(selected.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(screen.getByRole("button", { name: /ADMIN/ }));
    expect(onRoleChange).toHaveBeenCalledWith("ADMIN");
    fireEvent.click(screen.getByRole("button", { name: "Guardar rol" }));
    expect(onSubmit).toHaveBeenCalledOnce();
    rerender(<UserRoleModal {...props} dialog={{ ...role, nextRole: role.currentRole }} />);
    fireEvent.click(screen.getByRole("button", { name: "Guardar rol" }));
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});
