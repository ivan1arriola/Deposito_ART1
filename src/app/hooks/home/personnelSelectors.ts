import { normalizeCi } from "@/lib/ci";
import { comparePersonalByHierarchy } from "@/lib/rank-order";
import { normalizeSearchTerm } from "@/lib/search";
import { compareTallaOptions } from "@/lib/array-utils";
import {
  TALLA_KEYS,
  TALLA_OPTIONS,
  type TallaKey,
  isAllowedTallaValue,
  normalizeTallaValue,
} from "@/lib/tallas";
import type { OficialSuboficial, Personal } from "@/types/entities";
import type { OficialSuboficialForm, PersonalForm } from "@/types/forms";

export function orderPersonal(personal: Personal[]) {
  return [...personal].sort(comparePersonalByHierarchy);
}

export function buildPersonalSearchIndex(personalOrdenado: Personal[]) {
  type PersonalSearchEntry = {
    persona: Personal;
    ciDigits: string;
    nombresText: string;
    apellidosText: string;
  };

  const allEntries: PersonalSearchEntry[] = [];
  const byBatteryFilter = new Map<string, PersonalSearchEntry[]>();
  byBatteryFilter.set("ALL", allEntries);

  for (const persona of personalOrdenado) {
    const entry: PersonalSearchEntry = {
      persona,
      ciDigits: normalizeCi(persona.ci),
      nombresText: normalizeSearchTerm(`${persona.nombre1} ${persona.nombre2 ?? ""}`),
      apellidosText: normalizeSearchTerm(`${persona.apellido1} ${persona.apellido2 ?? ""}`),
    };
    allEntries.push(entry);

    const batteryKey =
      persona.bateriaId === null || persona.bateriaId === undefined
        ? "NONE"
        : String(persona.bateriaId);
    const batteryEntries = byBatteryFilter.get(batteryKey);
    if (batteryEntries) {
      batteryEntries.push(entry);
    } else {
      byBatteryFilter.set(batteryKey, [entry]);
    }
  }

  return { allEntries, byBatteryFilter };
}

export function filterPersonalSearch(
  personalSearchIndex: ReturnType<typeof buildPersonalSearchIndex>,
  bateriaFilter: string,
  searchCedulaDigits: string,
  searchNombresText: string,
  searchApellidosText: string
) {
  const baseEntries = personalSearchIndex.byBatteryFilter.get(bateriaFilter) ?? [];
  return baseEntries
    .filter((entry) => {
      if (searchCedulaDigits !== "" && !entry.ciDigits.includes(searchCedulaDigits)) {
        return false;
      }

      if (searchNombresText !== "" && !entry.nombresText.includes(searchNombresText)) {
        return false;
      }

      if (searchApellidosText !== "" && !entry.apellidosText.includes(searchApellidosText)) {
        return false;
      }

      return true;
    })
    .map((entry) => entry.persona);
}

export function buildTallaOptions(
  personal: Personal[],
  oficialesSuboficiales: OficialSuboficial[],
  newPersonal: PersonalForm,
  newOficialSuboficial: OficialSuboficialForm,
  editPersonal: PersonalForm
) {
  const dynamic = {} as Record<TallaKey, string[]>;

  for (const key of TALLA_KEYS) {
    const values = new Set<string>(TALLA_OPTIONS[key]);

    for (const persona of personal) {
      for (const talla of persona.tallas) {
        if (talla.tallaTipo.nombre !== key) continue;
        const normalized = normalizeTallaValue(key, talla.tallaValor);
        if (normalized && isAllowedTallaValue(key, normalized)) values.add(normalized);
      }
    }

    for (const registro of oficialesSuboficiales) {
      for (const talla of registro.tallas) {
        if (talla.tallaTipo.nombre !== key) continue;
        const normalized = normalizeTallaValue(key, talla.tallaValor);
        if (normalized && isAllowedTallaValue(key, normalized)) values.add(normalized);
      }
    }

    const newValue = normalizeTallaValue(key, newPersonal[key]);
    const newOficialSuboficialValue = normalizeTallaValue(key, newOficialSuboficial[key]);
    const editValue = normalizeTallaValue(key, editPersonal[key]);
    if (newValue && isAllowedTallaValue(key, newValue)) values.add(newValue);
    if (newOficialSuboficialValue && isAllowedTallaValue(key, newOficialSuboficialValue))
      values.add(newOficialSuboficialValue);
    if (editValue && isAllowedTallaValue(key, editValue)) values.add(editValue);

    dynamic[key] = Array.from(values).sort((a, b) => compareTallaOptions(key, a, b));
  }

  return dynamic;
}
