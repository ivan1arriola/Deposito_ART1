import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type {
  UserPasswordDialogState,
  UserProfileDialogState,
  UserRoleDialogState,
} from "@/app/types/home";
import {
  changeUserPasswordHandler,
  changeUserRoleHandler,
  updateUsuarioProfileHandler,
} from "@/lib/handlers-usuarios";
import { ROLE_OPTIONS, type CurrentUser, type UsuarioAdmin } from "@/types/entities";

type Options = {
  currentUser: CurrentUser | null;
  isAdmin: boolean;
  canManageOwnAccount: boolean;
  onStatusChange: (message: string) => void;
  loadAdminData: () => Promise<void>;
  loadData: (showSpinner?: boolean, includeCoreData?: boolean) => Promise<void>;
  personalSessionVersion?: RefObject<number>;
};

export function useUserAdminDialogs({
  currentUser,
  isAdmin,
  canManageOwnAccount,
  onStatusChange,
  loadAdminData,
  loadData,
  personalSessionVersion,
}: Options) {
  const [userRoleDialog, setUserRoleDialog] = useState<UserRoleDialogState | null>(null);
  const [userRoleSaving, setUserRoleSaving] = useState(false);
  const [userPasswordDialog, setUserPasswordDialog] = useState<UserPasswordDialogState | null>(
    null
  );
  const [userPasswordSaving, setUserPasswordSaving] = useState(false);
  const [usernameDialog, setUsernameDialog] = useState<UserProfileDialogState | null>(null);
  const [usernameSaving, setUsernameSaving] = useState(false);
  const generation = useRef(0);
  const locks = useRef({ role: false, password: false, profile: false });

  const resetUserAdminDialogs = useCallback(() => {
    generation.current += 1;
    locks.current = { role: false, password: false, profile: false };
    setUserRoleDialog(null);
    setUserPasswordDialog(null);
    setUsernameDialog(null);
    setUserRoleSaving(false);
    setUserPasswordSaving(false);
    setUsernameSaving(false);
  }, []);

  useEffect(() => {
    return () => {
      if (personalSessionVersion) personalSessionVersion.current += 1;
      resetUserAdminDialogs();
    };
  }, [
    currentUser?.usuarioId,
    currentUser?.accountType,
    personalSessionVersion,
    resetUserAdminDialogs,
  ]);

  const changeUserRole = useCallback(
    (usuario: UsuarioAdmin) => {
      if (!isAdmin) return onStatusChange("Solo el administrador puede cambiar roles.");
      if (usuario.accountType === "PERSONAL")
        return onStatusChange("Las cuentas de personal no admiten cambio de rol.");
      setUserRoleDialog({
        usuarioId: usuario.usuarioId,
        username: usuario.username,
        currentRole: usuario.rol,
        nextRole: usuario.rol,
      });
    },
    [isAdmin, onStatusChange]
  );

  const changeUserPassword = useCallback(
    (usuario: UsuarioAdmin) => {
      if (!isAdmin) return onStatusChange("Solo el administrador puede cambiar contraseñas.");
      setUserPasswordDialog({
        usuarioId: usuario.usuarioId,
        username: usuario.username,
        newPassword: "",
        confirmPassword: "",
      });
    },
    [isAdmin, onStatusChange]
  );

  const editUsuario = useCallback(
    (usuario: UsuarioAdmin) => {
      if (!isAdmin) return onStatusChange("Solo el administrador puede editar usuarios ajenos.");
      if (usuario.accountType === "PERSONAL")
        return onStatusChange("Las cuentas de personal no admiten edición de datos de usuario.");
      setUsernameDialog({
        usuarioId: usuario.usuarioId,
        rangoId: usuario.rangoId ? String(usuario.rangoId) : "",
        nombre: usuario.nombre ?? "",
        apellido: usuario.apellido ?? "",
        username: usuario.username,
        mailReferencia: usuario.mailReferencia ?? "",
        title: "Editar usuario",
        description: `Actualiza los datos de ${usuario.username}.`,
      });
    },
    [isAdmin, onStatusChange]
  );

  const closeUserRoleDialog = useCallback(() => {
    if (!userRoleSaving) setUserRoleDialog(null);
  }, [userRoleSaving]);
  const closeUserPasswordDialog = useCallback(() => {
    if (!userPasswordSaving) setUserPasswordDialog(null);
  }, [userPasswordSaving]);
  const closeUsernameDialog = useCallback(() => {
    if (!usernameSaving) setUsernameDialog(null);
  }, [usernameSaving]);

  const submitUserRoleChange = useCallback(async () => {
    if (!userRoleDialog || locks.current.role || !isAdmin) return;
    if (!ROLE_OPTIONS.includes(userRoleDialog.nextRole)) return onStatusChange("Rol inválido.");
    locks.current.role = true;
    const version = generation.current;
    setUserRoleSaving(true);
    try {
      await changeUserRoleHandler(userRoleDialog.usuarioId, userRoleDialog.nextRole, {
        onError: (message) => {
          if (generation.current === version) onStatusChange(message);
        },
      });
      if (generation.current !== version) return;
      onStatusChange("Rol actualizado.");
      setUserRoleDialog(null);
      await loadAdminData();
    } catch {
      // El handler informa el fallo de escritura.
    } finally {
      if (generation.current === version) {
        locks.current.role = false;
        setUserRoleSaving(false);
      }
    }
  }, [userRoleDialog, isAdmin, onStatusChange, loadAdminData]);

  const submitUserPasswordChange = useCallback(async () => {
    if (!userPasswordDialog || locks.current.password || !isAdmin) return;
    if (userPasswordDialog.newPassword.trim().length < 8)
      return onStatusChange("La nueva contraseña debe tener al menos 8 caracteres.");
    if (userPasswordDialog.newPassword !== userPasswordDialog.confirmPassword)
      return onStatusChange("La nueva contraseña no coincide.");
    locks.current.password = true;
    const version = generation.current;
    setUserPasswordSaving(true);
    try {
      await changeUserPasswordHandler(
        userPasswordDialog.usuarioId,
        userPasswordDialog.newPassword,
        {
          onError: (message) => {
            if (generation.current === version) onStatusChange(message);
          },
        }
      );
      if (generation.current !== version) return;
      onStatusChange("Contraseña de usuario actualizada.");
      setUserPasswordDialog(null);
      await loadAdminData();
    } catch {
      // El handler informa el fallo de escritura.
    } finally {
      if (generation.current === version) {
        locks.current.password = false;
        setUserPasswordSaving(false);
      }
    }
  }, [userPasswordDialog, isAdmin, onStatusChange, loadAdminData]);

  const submitUsernameChange = useCallback(async () => {
    if (!usernameDialog || locks.current.profile) return;
    if (usernameDialog.usuarioId.startsWith("personal:"))
      return onStatusChange("Las cuentas de personal no admiten edición de datos.");
    if (!canManageOwnAccount)
      return onStatusChange("El rol Solo Lectura no puede cambiar credenciales ni datos.");
    const parsedRangoId = Number(usernameDialog.rangoId);
    const rangoId = Number.isInteger(parsedRangoId) && parsedRangoId > 0 ? parsedRangoId : null;
    const nombre = usernameDialog.nombre.trim();
    const apellido = usernameDialog.apellido.trim();
    const usuario = usernameDialog.username.trim();
    const mailReferencia = usernameDialog.mailReferencia.trim();
    if (!nombre || !apellido || !usuario)
      return onStatusChange("Nombre, apellido y usuario son obligatorios.");
    locks.current.profile = true;
    const version = generation.current;
    setUsernameSaving(true);
    try {
      await updateUsuarioProfileHandler(
        usernameDialog.usuarioId,
        { rangoId, nombre, apellido, usuario, mailReferencia },
        {
          onError: (message) => {
            if (generation.current === version) onStatusChange(message);
          },
        }
      );
      if (generation.current !== version) return;
      const self = currentUser?.usuarioId === usernameDialog.usuarioId;
      onStatusChange(
        self ? `Tu usuario ahora es ${usuario}.` : `Usuario actualizado a ${usuario}.`
      );
      setUsernameDialog(null);
      if (self && isAdmin) await Promise.all([loadData(true), loadAdminData()]);
      else if (self) await loadData(true);
      else if (isAdmin) await loadAdminData();
      else await loadData(false);
    } catch {
      // El handler informa el fallo de escritura.
    } finally {
      if (generation.current === version) {
        locks.current.profile = false;
        setUsernameSaving(false);
      }
    }
  }, [
    usernameDialog,
    canManageOwnAccount,
    currentUser,
    isAdmin,
    onStatusChange,
    loadAdminData,
    loadData,
  ]);

  return {
    userRoleDialog,
    setUserRoleDialog,
    userRoleSaving,
    userPasswordDialog,
    setUserPasswordDialog,
    userPasswordSaving,
    usernameDialog,
    setUsernameDialog,
    usernameSaving,
    changeUserRole,
    changeUserPassword,
    editUsuario,
    closeUserRoleDialog,
    closeUserPasswordDialog,
    closeUsernameDialog,
    submitUserRoleChange,
    submitUserPasswordChange,
    submitUsernameChange,
    resetUserAdminDialogs,
  };
}
