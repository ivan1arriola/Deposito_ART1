import { type Dispatch, type RefObject, type SetStateAction, useCallback } from "react";
import type { PersonaProfileState } from "@/app/components/views/PersonaProfileView";
import { api } from "@/lib/api";
import type { CurrentUser } from "@/types/entities";

type Contact = Pick<PersonaProfileState["identity"], "telefonoContacto" | "mailReferencia">;

type PersonalContactSaveOptions = {
  currentUser: Pick<CurrentUser, "accountType"> | null;
  sessionVersion: RefObject<number>;
  setProfile: Dispatch<SetStateAction<PersonaProfileState | null>>;
  setStatus: (message: string) => void;
  reloadProfile: () => Promise<void>;
};

export function usePersonalContactSave({
  currentUser,
  sessionVersion,
  setProfile,
  setStatus,
  reloadProfile,
}: PersonalContactSaveOptions) {
  return useCallback(
    async (input: Contact) => {
      if (!currentUser || currentUser.accountType !== "PERSONAL") throw new Error("No autorizado.");
      const version = sessionVersion.current;
      const updated = await api<Contact>("/api/personal/self/contact", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(input),
      });
      if (version !== sessionVersion.current) return;
      setProfile((previous) =>
        previous
          ? {
              ...previous,
              identity: {
                ...previous.identity,
                telefonoContacto: updated.telefonoContacto,
                mailReferencia: updated.mailReferencia,
              },
            }
          : previous
      );
      setStatus("Datos de contacto actualizados.");
      await reloadProfile();
    },
    [currentUser, sessionVersion, setProfile, setStatus, reloadProfile]
  );
}
