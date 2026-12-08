import { useCallback, useEffect, type Dispatch, type RefObject, type SetStateAction } from "react";
import { api } from "@/lib/api";
import type { CurrentUser } from "@/types/entities";
import type { PersonaProfileState } from "../../components/views/PersonaProfileView";

type PersonalSelfProfileResponse = Omit<PersonaProfileState, "loading" | "error">;

function createProfileIdentity(user: CurrentUser): PersonaProfileState["identity"] {
  return {
    ci: user.personalCi ?? user.username,
    tipo: "SUBALTERNO",
    apellido: user.apellido,
    nombre: user.nombre,
    gradoAbreviacion: user.grado,
    gradoNombre: user.grado,
    bateriaNombre: null,
    telefonoContacto: null,
    mailReferencia: user.mailReferencia ?? null,
    esReingreso: null,
    fechaIngreso: null,
    fechaIngresoOriginal: null,
    tallas: [],
  };
}

function createEmptyProfile(user: CurrentUser, error: string | null): PersonaProfileState {
  return {
    identity: createProfileIdentity(user),
    loading: false,
    error,
    registros: [],
    prestamos: [],
    observaciones: [],
    equipmentSummary: [],
    timeline: [],
  };
}

export function usePersonalSelfProfile(
  currentUser: CurrentUser | null,
  setPersonalSelfProfile: Dispatch<SetStateAction<PersonaProfileState | null>>,
  personalSessionVersion: RefObject<number>
) {
  const loadPersonalSelfProfile = useCallback(async () => {
    if (!currentUser || currentUser.accountType !== "PERSONAL") return;
    const sessionVersion = personalSessionVersion.current;

    setPersonalSelfProfile((previous) => ({
      identity: previous?.identity ?? createProfileIdentity(currentUser),
      loading: true,
      error: null,
      registros: previous?.registros ?? [],
      prestamos: previous?.prestamos ?? [],
      observaciones: previous?.observaciones ?? [],
      equipmentSummary: previous?.equipmentSummary ?? [],
      timeline: previous?.timeline ?? [],
    }));

    try {
      const profile = await api<PersonalSelfProfileResponse>("/api/personal/self/profile");
      if (personalSessionVersion.current !== sessionVersion) return;
      setPersonalSelfProfile({ ...profile, loading: false, error: null });
    } catch (error: unknown) {
      if (personalSessionVersion.current !== sessionVersion) return;
      const message =
        error instanceof Error ? error.message : "No se pudo cargar tu ficha personal.";
      setPersonalSelfProfile((previous) =>
        previous
          ? { ...previous, loading: false, error: message }
          : createEmptyProfile(currentUser, message)
      );
    }
  }, [currentUser, setPersonalSelfProfile, personalSessionVersion]);

  useEffect(() => {
    if (!currentUser || currentUser.accountType !== "PERSONAL") {
      setPersonalSelfProfile(null);
      return;
    }
    void loadPersonalSelfProfile();
  }, [currentUser, loadPersonalSelfProfile, setPersonalSelfProfile]);

  return loadPersonalSelfProfile;
}
