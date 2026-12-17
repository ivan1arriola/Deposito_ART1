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
import type { OficialSuboficial, Personal, Talla } from "@/types/entities";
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

export function normalizePersonalSearchFilters(
  searchCedula: string,
  searchNombres: string,
  searchApellidos: string,
  bateriaFilter: string
) {
  return {
    searchCedulaDigits: normalizeCi(searchCedula.trim()),
    searchNombresText: normalizeSearchTerm(searchNombres),
    searchApellidosText: normalizeSearchTerm(searchApellidos),
    hasPersonalFilters:
      searchCedula.trim() !== "" ||
      searchNombres.trim() !== "" ||
      searchApellidos.trim() !== "" ||
      bateriaFilter !== "ALL",
  };
}

export function paginatePersonalSearch(personas: Personal[], page: number, pageSize: number) {
  const totalPages = Math.max(1, Math.ceil(personas.length / pageSize));
  const start = (Math.min(page, totalPages) - 1) * pageSize;
  return { totalPages, rows: personas.slice(start, start + pageSize) };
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

function addTalla(values: Set<string>, key: TallaKey, value: string) {
  const normalized = normalizeTallaValue(key, value);
  if (normalized && isAllowedTallaValue(key, normalized)) values.add(normalized);
}

function addStoredTallas(values: Set<string>, key: TallaKey, personas: Array<{ tallas: Talla[] }>) {
  for (const persona of personas) {
    for (const talla of persona.tallas) {
      if (talla.tallaTipo.nombre === key) addTalla(values, key, talla.tallaValor);
    }
  }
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
    addStoredTallas(values, key, personal);
    addStoredTallas(values, key, oficialesSuboficiales);
    addTalla(values, key, newPersonal[key]);
    addTalla(values, key, newOficialSuboficial[key]);
    addTalla(values, key, editPersonal[key]);
    dynamic[key] = Array.from(values).sort((a, b) => compareTallaOptions(key, a, b));
  }

  return dynamic;
}
