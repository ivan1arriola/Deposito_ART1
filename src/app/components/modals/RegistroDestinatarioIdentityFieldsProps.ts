export interface RegistroDestinatarioIdentityFieldsProps {
  grado: string;
  ci: string;
  nombres: string;
  apellidos: string;
  saving: boolean;
  optional?: boolean;
  onGradoChange: (value: string) => void;
  onCiChange: (value: string) => void;
  onNombresChange: (value: string) => void;
  onApellidosChange: (value: string) => void;
}
