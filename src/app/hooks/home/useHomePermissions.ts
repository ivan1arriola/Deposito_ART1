import { useMemo } from "react";
import { canWriteRole, isAdminRole } from "@/lib/user-role";
import type { CurrentUser } from "@/types/entities";

export type HomePermissions = {
  isPersonalAccount: boolean;
  isSystemAccount: boolean;
  isAdmin: boolean;
  canWrite: boolean;
  canDelete: boolean;
  canDeleteRegistros: boolean;
  canManageOwnAccount: boolean;
  canPublishCatalogoSie: boolean;
};

export function useHomePermissions(currentUser: CurrentUser | null | undefined): HomePermissions {
  return useMemo(() => {
    const isPersonalAccount = currentUser?.accountType === "PERSONAL";
    const isSystemAccount = currentUser?.accountType === "SISTEMA";
    const isAdmin = isSystemAccount && isAdminRole(currentUser?.rol);
    const canWrite = isSystemAccount && canWriteRole(currentUser?.rol);

    return {
      isPersonalAccount,
      isSystemAccount,
      isAdmin,
      canWrite,
      canDelete: canWrite,
      canDeleteRegistros: isAdmin,
      canManageOwnAccount: canWrite || isPersonalAccount,
      // Mismo criterio que la API (ADMIN o DESARROLLADOR); las cuentas de personal no tienen rol de sistema.
      canPublishCatalogoSie: isAdmin,
    };
  }, [currentUser]);
}
