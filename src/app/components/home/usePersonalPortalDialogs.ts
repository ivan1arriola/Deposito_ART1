"use client";

import { useRef, useState } from "react";
import { isValidUruguayanMobileNumber } from "@/lib/uruguayan-phone";
import { isValidEmailAddress } from "@/lib/email-address";

type Options = {
  onStatusChange: (message: string) => void;
  onSavePassword: (input: { currentPassword: string; newPassword: string }) => Promise<void>;
  onSaveContact: (input: {
    telefonoContacto: string | null;
    mailReferencia: string | null;
  }) => Promise<void>;
};

export function usePersonalPortalDialogs({
  onStatusChange,
  onSavePassword,
  onSaveContact,
}: Options) {
  const [showChangePassword, setShowChangePassword] = useState(false);
  const [changeCurrentPassword, setChangeCurrentPassword] = useState("");
  const [changeNewPassword, setChangeNewPassword] = useState("");
  const [changeConfirmPassword, setChangeConfirmPassword] = useState("");
  const [changeLoading, setChangeLoading] = useState(false);
  const [showPersonalContactModal, setShowPersonalContactModal] = useState(false);
  const [personalContactTelefono, setPersonalContactTelefono] = useState("");
  const [personalContactMail, setPersonalContactMail] = useState("");
  const [personalContactSaving, setPersonalContactSaving] = useState(false);
  const passwordPending = useRef(false);
  const contactPending = useRef(false);

  async function submitChangePassword() {
    if (passwordPending.current) return;
    if (changeNewPassword.trim() === "" || changeNewPassword !== changeConfirmPassword) {
      onStatusChange("La nueva contraseña no coincide.");
      return;
    }
    if (changeCurrentPassword.trim() === "") {
      onStatusChange("Ingresa la contraseña actual.");
      return;
    }
    passwordPending.current = true;
    setChangeLoading(true);
    try {
      await onSavePassword({
        currentPassword: changeCurrentPassword,
        newPassword: changeNewPassword,
      });
      setChangeCurrentPassword("");
      setChangeNewPassword("");
      setChangeConfirmPassword("");
      setShowChangePassword(false);
    } catch (error: unknown) {
      onStatusChange(error instanceof Error ? error.message : "No se pudo cambiar la contraseña.");
    } finally {
      passwordPending.current = false;
      setChangeLoading(false);
    }
  }

  async function submitPersonalContactUpdate() {
    if (contactPending.current) return;
    const telefonoContacto = personalContactTelefono.trim();
    const mailReferencia = personalContactMail.trim();
    if (telefonoContacto && !isValidUruguayanMobileNumber(telefonoContacto)) {
      onStatusChange("El celular debe ser un número uruguayo válido.");
      return;
    }
    if (mailReferencia && !isValidEmailAddress(mailReferencia)) {
      onStatusChange("El correo electrónico no es válido.");
      return;
    }
    contactPending.current = true;
    setPersonalContactSaving(true);
    try {
      await onSaveContact({
        telefonoContacto: telefonoContacto || null,
        mailReferencia: mailReferencia || null,
      });
      setShowPersonalContactModal(false);
    } catch (error: unknown) {
      onStatusChange(error instanceof Error ? error.message : "No se pudo actualizar el contacto.");
    } finally {
      contactPending.current = false;
      setPersonalContactSaving(false);
    }
  }
  return {
    showChangePassword,
    setShowChangePassword,
    changeCurrentPassword,
    setChangeCurrentPassword,
    changeNewPassword,
    setChangeNewPassword,
    changeConfirmPassword,
    setChangeConfirmPassword,
    changeLoading,
    showPersonalContactModal,
    setShowPersonalContactModal,
    personalContactTelefono,
    setPersonalContactTelefono,
    personalContactMail,
    setPersonalContactMail,
    personalContactSaving,
    submitChangePassword,
    submitPersonalContactUpdate,
  };
}
