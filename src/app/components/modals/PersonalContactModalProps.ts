export interface PersonalContactModalProps {
  isOpen: boolean;
  telefonoContacto: string;
  mailReferencia: string;
  saving: boolean;
  onTelefonoContactoChange: (value: string) => void;
  onMailReferenciaChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
}
