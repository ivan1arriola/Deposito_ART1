import { round, uniqueStrings } from "./metric-primitives.mjs";

export function calculateRiskScore(shared, roleMetrics) {
  let score = 0;
  const reasons = [];
  const suggestions = [];

  function add(points, reason, suggestion) {
    if (points <= 0) {
      return;
    }
    score += points;
    reasons.push({ points, reason });
    if (suggestion) {
      suggestions.push(suggestion);
    }
  }

  if (shared.loc > 280) {
    add(
      Math.min(24, Math.ceil((shared.loc - 280) / 12)),
      `Archivo demasiado grande (${shared.loc} LOC).`,
      "Partir por responsabilidad y dejar un punto de entrada pequeno por archivo."
    );
  }

  if (shared.complexityEstimate > 24) {
    add(
      Math.min(20, shared.complexityEstimate - 24),
      `Complejidad estimada alta (${shared.complexityEstimate}).`,
      "Reducir ramas condicionales y mover logica compleja a funciones puras o hooks."
    );
  }

  if (shared.maxDepth >= 6) {
    add(
      Math.min(12, (shared.maxDepth - 5) * 2),
      `Anidamiento alto (profundidad ${shared.maxDepth}).`,
      "Usar guard clauses y retornos tempranos para bajar la profundidad."
    );
  }

  if (shared.duplicationRatio > 0.15) {
    add(
      Math.min(12, Math.ceil((shared.duplicationRatio - 0.15) * 60)),
      `Duplicacion perceptible (${round(shared.duplicationRatio * 100, 1)}%).`,
      "Extraer repeticion a utilidades compartidas o subcomponentes reutilizables."
    );
  }

  if (shared.anyCount > 0) {
    add(
      Math.min(10, shared.anyCount),
      `Uso de any (${shared.anyCount}).`,
      "Reemplazar any por tipos explicitos para preservar contratos y refactors seguros."
    );
  }

  if (shared.todoCount > 0) {
    add(
      Math.min(8, shared.todoCount * 2),
      `Pendientes tecnicos detectados (${shared.todoCount} TODO/FIXME/HACK).`,
      "Convertir deuda tecnica en tickets o resolverla antes de seguir agregando capas."
    );
  }

  if (shared.maxLineLength > 150) {
    add(
      4,
      `Lineas demasiado largas (maximo ${shared.maxLineLength}).`,
      "Partir expresiones largas para mejorar lectura y revision."
    );
  }

  if (shared.internalImports > 18) {
    add(
      Math.min(10, Math.ceil((shared.internalImports - 18) / 2)),
      `Acoplamiento interno alto (${shared.internalImports} imports internos).`,
      "Agrupar dependencias por dominio y exponer una API mas chica por modulo."
    );
  }

  if (roleMetrics.role === "REACT_COMPONENT") {
    if (roleMetrics.compositionHealth < 80) {
      add(
        Math.min(20, Math.ceil((80 - roleMetrics.compositionHealth) / 4)),
        `Salud de composicion baja (${roleMetrics.compositionHealth}/100).`,
        "Usar patron ensamblador: componente orquestador + subcomponentes + hooks + types."
      );
    }

    if (roleMetrics.maxProps > 8) {
      add(
        Math.min(12, (roleMetrics.maxProps - 8) * 2),
        `Demasiadas props en el contrato principal (${roleMetrics.maxProps}).`,
        "Reducir props, agruparlas por dominio o mover parte del contrato a subcomponentes/contexto local."
      );
    }

    if (roleMetrics.maxBooleanProps >= 3) {
      add(
        Math.min(10, (roleMetrics.maxBooleanProps - 2) * 3),
        `Demasiadas boolean props (${roleMetrics.maxBooleanProps}).`,
        "Reemplazar matrices de booleans por variants, slots o subcomponentes."
      );
    }

    if (roleMetrics.hookCalls > 8 || roleMetrics.stateHooks > 4) {
      add(
        8,
        `Demasiados hooks en un mismo componente (hooks=${roleMetrics.hookCalls}, state=${roleMetrics.stateHooks}).`,
        "Extraer estado derivado y logica de interaccion a hooks de dominio."
      );
    }

    if (roleMetrics.fetchCalls > 0) {
      add(
        Math.min(10, roleMetrics.fetchCalls * 4),
        `Acceso a datos dentro del componente (${roleMetrics.fetchCalls} senales).`,
        "Mover fetch/axios/prisma a services o hooks de datos."
      );
    }

    if (roleMetrics.customElements < 4 && shared.loc > 180) {
      add(
        8,
        `Poca composicion visual para el tamano del archivo (subcomponentes usados=${roleMetrics.customElements}).`,
        "Extraer bloques de UI a componentes hoja o secciones con responsabilidad unica."
      );
    }

    if (roleMetrics.helperFunctions > 8) {
      add(
        Math.min(8, roleMetrics.helperFunctions - 8),
        `Mucha logica auxiliar local (${roleMetrics.helperFunctions} helpers).`,
        "Mover helpers puros a utils.ts y dejar el componente enfocado en ensamblar UI."
      );
    }

    if (shared.exportCount > 3) {
      add(
        4,
        `Demasiadas exportaciones en archivo de componente (${shared.exportCount}).`,
        "Dejar un componente principal por archivo y mover lo demas a modulos vecinos si crece."
      );
    }
  }

  if (roleMetrics.role === "HOOK") {
    if (roleMetrics.modularityHealth < 80) {
      add(
        Math.min(18, Math.ceil((80 - roleMetrics.modularityHealth) / 4)),
        `Hook demasiado grande o cargado (${roleMetrics.modularityHealth}/100).`,
        "Separar fetch, estado derivado y acciones en hooks o helpers mas pequenos."
      );
    }

    if (roleMetrics.returnedFieldCount > 8) {
      add(
        Math.min(8, roleMetrics.returnedFieldCount - 8),
        `El hook devuelve demasiados campos (${roleMetrics.returnedFieldCount}).`,
        "Reducir el contrato del hook o dividirlo por casos de uso."
      );
    }
  }

  if (roleMetrics.role === "SERVICE") {
    if (roleMetrics.hasJsx) {
      add(
        18,
        "JSX dentro de un service.",
        "Sacar UI del service y dejar solo IO / acceso a datos / adaptadores."
      );
    }

    if (roleMetrics.hasHookCalls) {
      add(
        16,
        "Hooks dentro de un service.",
        "Mover hooks a la capa de UI y dejar el service como modulo puro."
      );
    }
  }

  if (roleMetrics.role === "UTILITY") {
    if (roleMetrics.hasJsx) {
      add(
        18,
        "JSX dentro de un util.",
        "Mover UI a componentes y dejar utils para logica pura reutilizable."
      );
    }

    if (roleMetrics.hasFetch) {
      add(
        10,
        "Llamadas de red dentro de utilidades.",
        "Mover IO a services y dejar utils libres de efectos secundarios."
      );
    }
  }

  if (roleMetrics.role === "TYPE" && roleMetrics.hasJsx) {
    add(
      24,
      "JSX dentro de archivo de tipos/modelos.",
      "Separar tipos del render para mantener fronteras claras de responsabilidad."
    );
  }

  const bounded = Math.min(100, Math.max(0, score));

  let level = "BAJO";
  if (bounded >= 65) {
    level = "CRITICO";
  } else if (bounded >= 45) {
    level = "ALTO";
  } else if (bounded >= 25) {
    level = "MEDIO";
  }

  return {
    score: bounded,
    level,
    reasons: reasons.sort((a, b) => b.points - a.points).slice(0, 6),
    suggestions: uniqueStrings(suggestions).slice(0, 6),
  };
}
