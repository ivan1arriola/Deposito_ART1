import type { TallaKey } from "@/lib/tallas";

export interface PersonalTallasFieldsProps {
  values: Record<TallaKey, string>;
  options: Record<TallaKey, readonly string[]>;
  onChange: (key: TallaKey, value: string) => void;
}
