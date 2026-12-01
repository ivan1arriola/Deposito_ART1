import { Badge } from "@/components/ui/Badge";
import { StateMessage } from "@/components/ui/StateMessage";
import type { EquiposConfigViewProps } from "./EquiposConfigViewProps";
import type { buildEquiposTipoSections } from "./buildEquiposTipoSections";

export function EquiposAlfabeticoList(props: {
  sections: ReturnType<typeof buildEquiposTipoSections>;
  renderEquipoCard: EquiposConfigViewProps["renderEquipoCard"];
}) {
  return (
    <div className="space-y-6">
      {props.sections.map((section) => (
        <div key={section.key}>
          <h3 className="mb-2 flex flex-wrap items-center gap-2 border-b border-military-border pb-2 text-ui-h4 font-semibold text-military-deep">
            {section.alphabeticLabel}
            <Badge>{String(section.alphabeticItems.length)}</Badge>
          </h3>
          {section.alphabeticItems.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
              {section.alphabeticItems.map((equipo) =>
                props.renderEquipoCard(equipo, { reorderableInActiveList: false })
              )}
            </div>
          ) : (
            <StateMessage>Sin equipos registrados</StateMessage>
          )}
        </div>
      ))}
    </div>
  );
}
