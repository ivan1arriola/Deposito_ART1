import type { OficialSuboficial, Personal } from "@/types/entities";

export interface RegistroPersonalSelectorProps {
  personal: Personal[];
  mandos: OficialSuboficial[];
  selectedCis: string[];
  query: string;
  saving: boolean;
  onQueryChange: (value: string) => void;
  onToggle: (ci: string) => void;
  onSelectAll: () => void;
  onClear: () => void;
}
