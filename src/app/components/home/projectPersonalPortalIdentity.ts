import type { PersonalCurrentUser } from "@/app/types/home";
import { formatUruguayanCi } from "@/lib/ci";
import type { PersonaProfileState } from "../views/PersonaProfileView";

export function projectPersonalPortalIdentity(
  currentUser: PersonalCurrentUser,
  personalSelfProfile: PersonaProfileState | null
) {
  const fallbackCiDigits = currentUser.username.replace(/\D+/g, "");
  const fallbackCi = fallbackCiDigits !== "" ? Number.parseInt(fallbackCiDigits, 10) : null;
  const personalCi = currentUser.personalCi ?? (Number.isFinite(fallbackCi) ? fallbackCi : null);
  const personalCiText = personalCi !== null ? String(personalCi) : "";
  const personalCiLabel = personalCiText !== "" ? formatUruguayanCi(personalCiText) : "Sin CI";
  const personalFullName = `${currentUser.apellido}, ${currentUser.nombre}`
    .replace(/\s+/g, " ")
    .trim();
  const personalProfileState: PersonaProfileState = personalSelfProfile ?? {
    identity: {
      ci: personalCiText,
      tipo: "SUBALTERNO",
      apellido: currentUser.apellido,
      nombre: currentUser.nombre,
      gradoAbreviacion: currentUser.grado,
      gradoNombre: currentUser.grado,
      bateriaNombre: null,
      telefonoContacto: null,
      mailReferencia: currentUser.mailReferencia ?? null,
      esReingreso: null,
      fechaIngreso: null,
      fechaIngresoOriginal: null,
      tallas: [],
    },
    loading: true,
    error: null,
    registros: [],
    prestamos: [],
    observaciones: [],
    equipmentSummary: [],
    timeline: [],
  };
  return { personalCiLabel, personalFullName, personalProfileState };
}
