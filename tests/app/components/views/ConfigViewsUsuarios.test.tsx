// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import type { ComponentProps } from "react";
import { afterEach, expect, it, vi } from "vitest";
import { ConfigViews } from "@/app/components/views/ConfigViews";
import type { UsuarioAdmin } from "@/types/entities";

afterEach(cleanup);

const sistema: UsuarioAdmin = {
  usuarioId: "sistema-sintetico",
  rangoId: null,
  rango: null,
  grado: "Grado de prueba",
  nombre: "Cuenta",
  apellido: "Sintética",
  username: "sistema-sintetico",
  mailReferencia: "cuenta@example.invalid",
  mailVerificadaAt: null,
  rol: "ADMIN",
  activo: true,
  createdAt: "2026-01-01T00:00:00Z",
  updatedAt: "2026-01-01T00:00:00Z",
  accountType: "SISTEMA",
  personalCi: null,
};
const personal: UsuarioAdmin = {
  ...sistema,
  usuarioId: "persona-sintetica",
  username: "persona-sintetica",
  nombre: "Ana",
  apellido: "Pérez",
  accountType: "PERSONAL",
  rol: "READ_ONLY",
  personalCi: "12345672",
};
type Props = ComponentProps<typeof ConfigViews>;

function setup(isAdmin = true) {
  const onConfirmUserEmail = vi.fn();
  const onChangeUserPassword = vi.fn();
  const onDeleteUsuario = vi.fn();
  const onChangeUserRole = vi.fn();
  const onEditUsuario = vi.fn();
  const onToggleUserActive = vi.fn();
  const view = (activeView: Props["activeView"]) => {
    const props: Partial<Props> = {
      activeView,
      isAdmin,
      canWrite: isAdmin,
      usuarios: [sistema, personal],
      rangos: [],
      newUserRangoId: "",
      userRangoOptions: [],
      newNombre: "",
      newApellido: "",
      newUsername: "",
      newPassword: "",
      newPasswordConfirm: "",
      newMailReferencia: "",
      newRole: "READ_ONLY",
      roleLabel: (role) => role ?? "",
      roleDescription: () => "",
      roleScope: () => "",
      onConfirmUserEmail,
      onChangeUserPassword,
      onDeleteUsuario,
      onChangeUserRole,
      onEditUsuario,
      onToggleUserActive,
    };
    return <ConfigViews {...(props as Props)} />;
  };
  return {
    ...render(view("usuarios")),
    view,
    onConfirmUserEmail,
    onChangeUserPassword,
    onDeleteUsuario,
    onChangeUserRole,
    onEditUsuario,
    onToggleUserActive,
  };
}

it("conserva pestaña y búsqueda de personal al volver desde Grados", () => {
  const { rerender, view } = setup();
  expect(screen.getByText("Usuario: sistema-sintetico")).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: /Usuarios de personal/ }));
  const search = screen.getByRole<HTMLInputElement>("searchbox", { name: "Buscar personal" });
  fireEvent.change(search, { target: { value: " Perez " } });
  expect(screen.getByText("Usuario: persona-sintetica (acceso por cédula)")).toBeTruthy();
  expect(screen.queryByText("Usuario: sistema-sintetico")).toBeNull();
  rerender(view("grados"));
  expect(screen.getByRole("heading", { name: "Grados registrados" })).toBeTruthy();
  rerender(view("usuarios"));
  expect(screen.getByRole<HTMLInputElement>("searchbox", { name: "Buscar personal" }).value).toBe(
    " Perez "
  );
  expect(screen.getByText("Usuario: persona-sintetica (acceso por cédula)")).toBeTruthy();
});

it("conserva las acciones de cada tipo de cuenta", () => {
  const x = setup();
  expect(screen.getByRole("button", { name: "Editar rol" })).toBeTruthy();
  fireEvent.click(screen.getByRole("button", { name: "Borrar" }));
  expect(x.onDeleteUsuario).toHaveBeenCalledExactlyOnceWith(sistema);
  fireEvent.click(screen.getByRole("button", { name: "Datos" }));
  expect(x.onEditUsuario).toHaveBeenCalledExactlyOnceWith(sistema);
  fireEvent.click(screen.getByRole("button", { name: "Editar rol" }));
  expect(x.onChangeUserRole).toHaveBeenCalledExactlyOnceWith(sistema);
  fireEvent.click(screen.getByRole("button", { name: "Confirmar correo" }));
  expect(x.onConfirmUserEmail).toHaveBeenCalledExactlyOnceWith(sistema);
  fireEvent.click(screen.getByRole("button", { name: /Usuarios de personal/ }));
  for (const name of ["Datos", "Editar rol", "Confirmar correo", "Borrar"]) {
    expect(screen.queryByRole("button", { name })).toBeNull();
  }
  fireEvent.click(screen.getByRole("button", { name: "Contraseña" }));
  expect(x.onChangeUserPassword).toHaveBeenCalledExactlyOnceWith(personal);
  fireEvent.click(screen.getByRole("button", { name: "Desactivar" }));
  expect(x.onToggleUserActive).toHaveBeenCalledExactlyOnceWith(personal);
  expect(x.onDeleteUsuario).toHaveBeenCalledTimes(1);
});

it("no muestra usuarios ni acciones administrativas sin permiso", () => {
  setup(false);
  expect(screen.queryByRole("heading", { name: "Usuarios registrados" })).toBeNull();
  expect(screen.queryByText("Usuario: sistema-sintetico")).toBeNull();
  expect(screen.queryByRole("button", { name: "Editar rol" })).toBeNull();
});

it("mantiene oculto el formulario legado y conserva su contrato sin red", () => {
  const changes = {
    onNewUserRangoIdChange: vi.fn(),
    onNewNombreChange: vi.fn(),
    onNewApellidoChange: vi.fn(),
    onNewUsernameChange: vi.fn(),
    onNewPasswordChange: vi.fn(),
    onNewPasswordConfirmChange: vi.fn(),
    onNewMailReferenciaChange: vi.fn(),
    onNewRoleChange: vi.fn(),
  };
  const onCreateUsuario = vi.fn<Props["onCreateUsuario"]>((event) => event.preventDefault());
  const props: Partial<Props> = {
    activeView: "usuarios",
    isAdmin: true,
    usuarios: [],
    newUserRangoId: "",
    userRangoOptions: [{ rangoId: 1, abreviacion: "Sdo.", nombreCompleto: "Soldado", orden: 1 }],
    newNombre: "",
    newApellido: "",
    newUsername: "",
    newPassword: "",
    newPasswordConfirm: "",
    newMailReferencia: "",
    newRole: "READ_ONLY",
    roleLabel: (rol) => rol ?? "",
    roleDescription: () => "",
    roleScope: () => "",
    ...changes,
    onCreateUsuario,
  };
  const { container } = render(<ConfigViews {...(props as Props)} />);
  const form = container.querySelector("form");
  if (!form) throw new Error("No se encontró el formulario legado.");
  expect(form.classList.contains("hidden")).toBe(true);

  fireEvent.change(within(form).getByRole("combobox"), { target: { value: "1" } });
  expect(changes.onNewUserRangoIdChange).toHaveBeenCalledExactlyOnceWith("1");
  for (const [label, value, change] of [
    ["Nombre", "Ana", changes.onNewNombreChange],
    ["Apellido", "Prueba", changes.onNewApellidoChange],
    ["Usuario", "sintetico", changes.onNewUsernameChange],
    ["Contraseña (mín. 8)", "dato-sintetico", changes.onNewPasswordChange],
    ["Repetir contraseña", "dato-sintetico", changes.onNewPasswordConfirmChange],
    ["Mail de referencia (opcional)", "cuenta@example.invalid", changes.onNewMailReferenciaChange],
  ] as const) {
    fireEvent.change(within(form).getByPlaceholderText(label), { target: { value } });
    expect(change).toHaveBeenCalledExactlyOnceWith(value);
  }
  fireEvent.click(within(form).getByRole("button", { name: "EDITOR" }));
  expect(changes.onNewRoleChange).toHaveBeenCalledExactlyOnceWith("EDITOR");
  fireEvent.submit(form);
  expect(onCreateUsuario).toHaveBeenCalledTimes(1);
});
