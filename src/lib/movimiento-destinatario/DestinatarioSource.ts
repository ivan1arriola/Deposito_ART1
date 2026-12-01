import type { PersonalDestinatarioShape } from "./PersonalDestinatarioShape";
import type { PersonaExternaShape } from "./PersonaExternaShape";
import type { RecintoDestinatarioShape } from "./RecintoDestinatarioShape";

export type DestinatarioSource = {
  destinatarioPersonal?: { personal: PersonalDestinatarioShape } | null;
  destinatarioExterno?: { personaExterna: PersonaExternaShape } | null;
  destinatarioRecinto?: RecintoDestinatarioShape | null;
};
