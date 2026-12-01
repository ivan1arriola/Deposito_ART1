import type { RegistroDraft } from "@/types/forms";
import type { RegistroDestinatarioIdentityFieldsProps } from "./RegistroDestinatarioIdentityFieldsProps";

export interface RegistroRecintoFieldsProps extends Omit<
  RegistroDestinatarioIdentityFieldsProps,
  "optional"
> {
  clase: RegistroDraft["recintoClase"];
  nombre: string;
  onClaseChange: (value: RegistroDraft["recintoClase"]) => void;
  onNombreChange: (value: string) => void;
}
