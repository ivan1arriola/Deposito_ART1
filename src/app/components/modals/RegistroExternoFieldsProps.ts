import type { RegistroDestinatarioIdentityFieldsProps } from "./RegistroDestinatarioIdentityFieldsProps";

export interface RegistroExternoFieldsProps extends Omit<
  RegistroDestinatarioIdentityFieldsProps,
  "optional"
> {
  unidad: string;
  onUnidadChange: (value: string) => void;
}
