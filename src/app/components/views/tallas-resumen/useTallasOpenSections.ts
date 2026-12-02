import { useState } from "react";
import type { SectionId, TallasResumenSubView } from "./types";

function buildOpenSectionsForSubView(subView: TallasResumenSubView): Record<SectionId, boolean> {
  if (subView === "general") {
    return {
      subalternos_unidad: false,
      subalternos_bateria: false,
      oficiales_suboficiales: false,
    };
  }

  return {
    subalternos_unidad: subView === "subalternos_unidad",
    subalternos_bateria: subView === "subalternos_bateria",
    oficiales_suboficiales: subView === "oficiales_suboficiales",
  };
}

export function useTallasOpenSections(subView: TallasResumenSubView) {
  const [sectionState, setSectionState] = useState(() => ({
    subView,
    sections: buildOpenSectionsForSubView(subView),
  }));
  const openSections =
    sectionState.subView === subView ? sectionState.sections : buildOpenSectionsForSubView(subView);
  if (sectionState.subView !== subView) {
    setSectionState({ subView, sections: openSections });
  }
  const toggleSection = (section: SectionId) => {
    setSectionState((prev) => ({
      ...prev,
      sections: { ...prev.sections, [section]: !prev.sections[section] },
    }));
  };

  return { openSections, toggleSection };
}
