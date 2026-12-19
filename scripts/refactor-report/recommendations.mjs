import path from "node:path";
import { toPosixPath } from "./metric-primitives.mjs";

function buildTargetStructure(filePath, role) {
  const normalized = toPosixPath(filePath);
  const dir = path.posix.dirname(normalized);
  const ext = path.posix.extname(normalized);
  const name = path.posix.basename(normalized, ext);

  if (role === "REACT_COMPONENT") {
    return {
      style: "feature-folder",
      suggestedPaths: [
        `${dir}/${name}/${name}${ext}`,
        `${dir}/${name}/${name}.types.ts`,
        `${dir}/${name}/${name}.utils.ts`,
        `${dir}/${name}/components/`,
        `${dir}/${name}/hooks/`,
      ],
    };
  }

  if (role === "HOOK") {
    return {
      style: "hook-split",
      suggestedPaths: [
        `${dir}/${name}${ext}`,
        `${dir}/${name}.types.ts`,
        `${dir}/${name}.utils.ts`,
      ],
    };
  }

  if (role === "SERVICE") {
    return {
      style: "service-split",
      suggestedPaths: [
        `${dir}/${name}${ext}`,
        `${dir}/${name}.types.ts`,
        `${dir}/${name}.mapper.ts`,
      ],
    };
  }

  return {
    style: "module-split",
    suggestedPaths: [`${dir}/${name}${ext}`, `${dir}/${name}.types.ts`, `${dir}/${name}.utils.ts`],
  };
}

export function createRefactorPlan(filePath, role, shared, architecture, risk) {
  const actions = [];
  const notes = [];
  const targetStructure = buildTargetStructure(filePath, role);

  function addAction(kind, priority, reason, destination = null, detail = null) {
    actions.push({ kind, priority, reason, destination, detail });
  }

  if (role === "REACT_COMPONENT") {
    if (shared.loc > 220 || architecture.jsxLines > 80 || architecture.customElements < 4) {
      addAction(
        "extract_subcomponents",
        architecture.compositionHealth < 60 ? "high" : "medium",
        "El componente esta demasiado grande para la poca composicion visual detectada.",
        `${path.posix.dirname(filePath)}/${path.posix.basename(filePath, path.posix.extname(filePath))}/components/`,
        {
          suggestedNames: ["Header", "Body", "Actions", "Toolbar", "List", "Item"],
        }
      );
    }

    if (architecture.hookCalls > 8 || architecture.stateHooks > 4 || architecture.effectHooks > 2) {
      addAction(
        "extract_hook",
        "high",
        "Hay demasiada logica de estado/efectos dentro del componente.",
        `${path.posix.dirname(filePath)}/${path.posix.basename(filePath, path.posix.extname(filePath))}/hooks/`,
        {
          suggestedNames: [
            `use${path.posix.basename(filePath, path.posix.extname(filePath))}State`,
            `use${path.posix.basename(filePath, path.posix.extname(filePath))}Actions`,
            `use${path.posix.basename(filePath, path.posix.extname(filePath))}ViewModel`,
          ],
        }
      );
    }

    if (architecture.fetchCalls > 0) {
      addAction(
        "extract_service",
        "high",
        "Se detecto acceso a datos directo dentro del componente.",
        `${path.posix.dirname(filePath)}/services/`,
        {
          suggestedNames: [
            `${path.posix.basename(filePath, path.posix.extname(filePath))}.service.ts`,
          ],
        }
      );
    }

    if (architecture.helperFunctions > 6 || architecture.heavyLogicSignals > 10) {
      addAction(
        "extract_utils",
        "medium",
        "Hay bastante logica derivada o helpers puros dentro del componente.",
        `${path.posix.dirname(filePath)}/${path.posix.basename(filePath, path.posix.extname(filePath))}/${path.posix.basename(filePath, path.posix.extname(filePath))}.utils.ts`
      );
    }

    if (architecture.maxProps > 8 || architecture.maxBooleanProps >= 3) {
      addAction(
        "reduce_props_api",
        "high",
        "El contrato de props es demasiado ancho o esta dominado por booleans.",
        `${path.posix.dirname(filePath)}/${path.posix.basename(filePath, path.posix.extname(filePath))}/${path.posix.basename(filePath, path.posix.extname(filePath))}.types.ts`,
        {
          strategy:
            "agrupar props por dominio, reemplazar booleans por variant o dividir componente",
        }
      );
    }

    if (shared.anyCount > 0 || architecture.propContracts.length > 0) {
      addAction(
        "create_types_module",
        shared.anyCount > 0 ? "high" : "medium",
        "Conviene formalizar contratos de props y tipos auxiliares en un modulo aparte.",
        `${path.posix.dirname(filePath)}/${path.posix.basename(filePath, path.posix.extname(filePath))}/${path.posix.basename(filePath, path.posix.extname(filePath))}.types.ts`
      );
    }

    notes.push(
      "Patron recomendado: orquestador + secciones + hojas + hook de dominio + types + utils."
    );
  }

  if (role === "HOOK") {
    if (shared.loc > 180 || architecture.effectHooks > 3 || architecture.returnedFieldCount > 8) {
      addAction(
        "split_hook",
        architecture.modularityHealth < 60 ? "high" : "medium",
        "El hook concentra demasiadas responsabilidades o devuelve un contrato demasiado ancho.",
        path.posix.dirname(filePath),
        {
          suggestedNames: [
            `${path.posix.basename(filePath, path.posix.extname(filePath))}.utils.ts`,
            `${path.posix.basename(filePath, path.posix.extname(filePath))}.types.ts`,
            `${path.posix.basename(filePath, path.posix.extname(filePath))}.effects.ts`,
          ],
        }
      );
    }

    if (architecture.fetchCalls > 0) {
      addAction(
        "move_io_to_service",
        "high",
        "El hook mezcla orquestacion con acceso a datos.",
        `${path.posix.dirname(filePath)}/../services/`
      );
    }

    notes.push(
      "Patron recomendado: hook orquestador pequeno + service + utils + type contract reducido."
    );
  }

  if (role === "SERVICE") {
    if (architecture.hasJsx) {
      addAction(
        "remove_ui_from_service",
        "high",
        "Un service no deberia renderizar UI.",
        `${path.posix.dirname(filePath)}/../components/`
      );
    }

    if (architecture.hasHookCalls) {
      addAction(
        "remove_hooks_from_service",
        "high",
        "Un service no deberia depender de hooks de React.",
        `${path.posix.dirname(filePath)}/../hooks/`
      );
    }

    if (shared.loc > 220 || shared.complexityEstimate > 22) {
      addAction(
        "split_service_by_use_case",
        architecture.modularityHealth < 60 ? "high" : "medium",
        "El service parece concentrar demasiados casos de uso.",
        path.posix.dirname(filePath),
        {
          strategy: "partir por recurso, caso de uso o adapter/mapper",
        }
      );
    }

    notes.push("Patron recomendado: service puro + mapper + types, sin JSX ni hooks.");
  }

  if (role === "UTILITY") {
    if (architecture.hasJsx) {
      addAction(
        "move_ui_out_of_utils",
        "high",
        "Las utilidades no deberian contener JSX.",
        `${path.posix.dirname(filePath)}/../components/`
      );
    }

    if (architecture.hasFetch) {
      addAction(
        "move_io_out_of_utils",
        "medium",
        "Las utilidades estan mezcladas con efectos secundarios o IO.",
        `${path.posix.dirname(filePath)}/../services/`
      );
    }
  }

  if (role === "TYPE" && architecture.hasJsx) {
    addAction(
      "separate_types_and_render",
      "high",
      "El archivo de tipos esta mezclado con render.",
      `${path.posix.dirname(filePath)}/../components/`
    );
  }

  if (shared.duplicationRatio > 0.15) {
    addAction(
      "deduplicate",
      shared.duplicationRatio > 0.25 ? "high" : "medium",
      "Hay repeticion suficiente como para justificar extraccion.",
      `${path.posix.dirname(filePath)}/${path.posix.basename(filePath, path.posix.extname(filePath))}.utils.ts`
    );
  }

  if (shared.anyCount > 0) {
    addAction(
      "replace_any",
      "high",
      "Hay deuda de tipado que dificulta refactors seguros.",
      `${path.posix.dirname(filePath)}/${path.posix.basename(filePath, path.posix.extname(filePath))}.types.ts`
    );
  }

  if (shared.internalImports > 18) {
    addAction(
      "reduce_coupling",
      "medium",
      "El archivo depende de demasiados modulos internos.",
      null,
      {
        strategy: "introducir fachada local, barrel por dominio o partir responsabilidades",
      }
    );
  }

  actions.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return (priorityOrder[a.priority] ?? 3) - (priorityOrder[b.priority] ?? 3);
  });

  let firstStep = "Revisar el archivo y partir por responsabilidad.";
  if (actions[0]?.kind === "extract_subcomponents") {
    firstStep = "Primero separar bloques visuales en subcomponentes antes de tocar la logica.";
  } else if (actions[0]?.kind === "extract_hook") {
    firstStep = "Primero sacar estado y efectos a un hook de dominio.";
  } else if (actions[0]?.kind === "extract_service" || actions[0]?.kind === "move_io_to_service") {
    firstStep = "Primero mover IO/acceso a datos fuera de la UI.";
  } else if (actions[0]?.kind === "reduce_props_api") {
    firstStep = "Primero adelgazar la API de props para facilitar el resto del refactor.";
  }

  return {
    targetStructure,
    firstStep,
    notes,
    actions: actions.slice(0, 8),
    estimatedRefactorSize: risk.score >= 65 ? "large" : risk.score >= 45 ? "medium" : "small",
  };
}
