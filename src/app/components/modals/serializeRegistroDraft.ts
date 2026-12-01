import type { RegistroDraft } from "@/types/forms";

export function serializeRegistroDraft(draft: RegistroDraft): string {
  const keys = [...Object.keys(draft), "equipoId", "cantidad"].sort();
  return JSON.stringify(draft, keys);
}
