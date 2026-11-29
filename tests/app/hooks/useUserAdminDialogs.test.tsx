// @vitest-environment jsdom
import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useUserAdminDialogs } from "@/app/hooks/home/useUserAdminDialogs";
import type { CurrentUser, Role, UsuarioAdmin } from "@/types/entities";

const { changeUserPasswordHandler, changeUserRoleHandler, updateUsuarioProfileHandler } =
  vi.hoisted(() => ({
    changeUserPasswordHandler: vi.fn(),
    changeUserRoleHandler: vi.fn(),
    updateUsuarioProfileHandler: vi.fn(),
  }));
vi.mock("@/lib/handlers-usuarios", () => ({
  changeUserPasswordHandler,
  changeUserRoleHandler,
  updateUsuarioProfileHandler,
}));

const usuario = {
  usuarioId: "personal:1",
  username: "personal",
  accountType: "PERSONAL",
} as UsuarioAdmin;

describe("useUserAdminDialogs", () => {
  beforeEach(() => vi.resetAllMocks());

  it("exige permisos de administrador y restringe datos y rol para cuentas de personal", () => {
    const status = vi.fn();
    const options = {
      currentUser: null,
      isAdmin: false,
      canManageOwnAccount: false,
      onStatusChange: status,
      loadAdminData: vi.fn(async () => {}),
      loadData: vi.fn(async () => {}),
    };
    const { result, rerender } = renderHook((props) => useUserAdminDialogs(props), {
      initialProps: options,
    });
    act(() => {
      result.current.changeUserPassword(usuario);
      result.current.changeUserRole(usuario);
      result.current.editUsuario(usuario);
    });
    expect(result.current.userPasswordDialog).toBeNull();
    expect(result.current.userRoleDialog).toBeNull();
    expect(result.current.usernameDialog).toBeNull();
    expect(status).toHaveBeenCalledTimes(3);
    rerender({ ...options, isAdmin: true, canManageOwnAccount: true });
    act(() => {
      result.current.changeUserRole(usuario);
      result.current.editUsuario(usuario);
    });
    expect(result.current.userRoleDialog).toBeNull();
    expect(result.current.usernameDialog).toBeNull();
    expect(status).toHaveBeenCalledWith("Las cuentas de personal no admiten cambio de rol.");
    expect(status).toHaveBeenCalledWith(
      "Las cuentas de personal no admiten edición de datos de usuario."
    );
    expect(changeUserRoleHandler).not.toHaveBeenCalled();
    expect(updateUsuarioProfileHandler).not.toHaveBeenCalled();
  });

  it("rechaza roles inválidos antes de llamar al servidor", async () => {
    const status = vi.fn();
    const { result } = renderHook(() =>
      useUserAdminDialogs({
        currentUser: null,
        isAdmin: true,
        canManageOwnAccount: true,
        onStatusChange: status,
        loadAdminData: vi.fn(async () => {}),
        loadData: vi.fn(async () => {}),
      })
    );
    act(() =>
      result.current.setUserRoleDialog({
        usuarioId: "user-1",
        username: "user",
        currentRole: "EDITOR",
        nextRole: "INVALIDO" as Role,
      })
    );
    await act(async () => result.current.submitUserRoleChange());
    expect(status).toHaveBeenCalledWith("Rol inválido.");
    expect(changeUserRoleHandler).not.toHaveBeenCalled();
    expect(result.current.userRoleDialog).not.toBeNull();
  });

  it("actualiza los datos propios y espera las dos recargas antes de terminar", async () => {
    let finishReload!: () => void;
    const loadAdminData = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishReload = resolve;
        })
    );
    const loadData = vi.fn(async () => {});
    const status = vi.fn();
    updateUsuarioProfileHandler.mockResolvedValueOnce(undefined);
    const systemUser = {
      ...usuario,
      usuarioId: "user-1",
      accountType: "SISTEMA",
      rangoId: 2,
      nombre: "Ana",
      apellido: "Pérez",
      mailReferencia: "a@example.com",
    } as UsuarioAdmin;
    const { result } = renderHook(() =>
      useUserAdminDialogs({
        currentUser: { usuarioId: "user-1" } as CurrentUser,
        isAdmin: true,
        canManageOwnAccount: true,
        onStatusChange: status,
        loadAdminData,
        loadData,
      })
    );
    act(() => result.current.editUsuario(systemUser));
    act(() =>
      result.current.setUsernameDialog(
        (previous) => previous && { ...previous, username: " nueva " }
      )
    );
    let submission!: Promise<void>;
    act(() => {
      submission = result.current.submitUsernameChange();
    });
    await waitFor(() => expect(loadAdminData).toHaveBeenCalledOnce());
    expect(updateUsuarioProfileHandler).toHaveBeenCalledWith(
      "user-1",
      {
        rangoId: 2,
        nombre: "Ana",
        apellido: "Pérez",
        usuario: "nueva",
        mailReferencia: "a@example.com",
      },
      expect.any(Object)
    );
    expect(loadData).toHaveBeenCalledWith(true);
    expect(result.current.usernameSaving).toBe(true);
    await act(async () => {
      finishReload();
      await submission;
    });
    expect(result.current.usernameSaving).toBe(false);
    expect(result.current.usernameDialog).toBeNull();
    expect(status).toHaveBeenCalledWith("Tu usuario ahora es nueva.");
  });

  it("permite contraseña de personal al administrador y espera la recarga", async () => {
    let finishReload!: () => void;
    const reload = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishReload = resolve;
        })
    );
    changeUserPasswordHandler.mockResolvedValueOnce(undefined);
    const { result } = renderHook(() =>
      useUserAdminDialogs({
        currentUser: null,
        isAdmin: true,
        canManageOwnAccount: true,
        onStatusChange: vi.fn(),
        loadAdminData: reload,
        loadData: vi.fn(async () => {}),
      })
    );
    act(() => result.current.changeUserPassword(usuario));
    act(() =>
      result.current.setUserPasswordDialog(
        (previous) =>
          previous && { ...previous, newPassword: "12345678", confirmPassword: "12345678" }
      )
    );
    let submission!: Promise<void>;
    act(() => {
      submission = result.current.submitUserPasswordChange();
    });
    await waitFor(() => expect(reload).toHaveBeenCalledOnce());
    expect(result.current.userPasswordSaving).toBe(true);
    await act(async () => {
      finishReload();
      await submission;
    });
    expect(result.current.userPasswordSaving).toBe(false);
    expect(result.current.userPasswordDialog).toBeNull();
  });

  it("descarta el resultado pendiente después de cerrar sesión", async () => {
    let finishRequest!: () => void;
    changeUserPasswordHandler.mockImplementationOnce(
      () =>
        new Promise<void>((resolve) => {
          finishRequest = resolve;
        })
    );
    const status = vi.fn();
    const reload = vi.fn(async () => {});
    const { result } = renderHook(() =>
      useUserAdminDialogs({
        currentUser: null,
        isAdmin: true,
        canManageOwnAccount: true,
        onStatusChange: status,
        loadAdminData: reload,
        loadData: vi.fn(async () => {}),
      })
    );
    act(() => result.current.changeUserPassword(usuario));
    act(() =>
      result.current.setUserPasswordDialog(
        (previous) =>
          previous && { ...previous, newPassword: "12345678", confirmPassword: "12345678" }
      )
    );
    let submission!: Promise<void>;
    act(() => {
      submission = result.current.submitUserPasswordChange();
      result.current.resetUserAdminDialogs();
    });
    await act(async () => {
      finishRequest();
      await submission;
    });
    expect(reload).not.toHaveBeenCalled();
    expect(status).not.toHaveBeenCalled();
    expect(result.current.userPasswordDialog).toBeNull();
  });
});
