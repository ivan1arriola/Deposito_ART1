export interface PersonalCiFieldProps {
  value: string;
  placeholder: string;
  invalid: boolean;
  duplicateMessage?: string;
  disabled: boolean;
  onChange: (value: string) => void;
}
