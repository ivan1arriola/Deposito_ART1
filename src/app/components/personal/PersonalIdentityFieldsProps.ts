import type { PersonalForm } from "@/types/forms";

export interface PersonalIdentityFieldsProps {
  values: Pick<
    PersonalForm,
    "ci" | "apellido1" | "apellido2" | "nombre1" | "nombre2" | "telefonoContacto"
  >;
  ciPlaceholder: string;
  ciHasError: boolean;
  phoneValid: boolean;
  duplicateMessage?: string;
  disableCi?: boolean;
  onChange: (key: keyof PersonalIdentityFieldsProps["values"], value: string) => void;
}
