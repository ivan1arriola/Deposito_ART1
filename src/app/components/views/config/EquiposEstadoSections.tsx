import { Badge } from "@/components/ui/Badge";
import { StateMessage } from "@/components/ui/StateMessage";
import type { EquiposConfigViewProps } from "./EquiposConfigViewProps";
import type { buildEquiposTipoSections } from "./buildEquiposTipoSections";

export function EquiposEstadoSections(props: {
  sections: ReturnType<typeof buildEquiposTipoSections>;
  hidden: boolean;
  renderEquipoCard: EquiposConfigViewProps["renderEquipoCard"];
}) {
  return (
    <div className="mt-4 space-y-6">
      {props.sections.map((section) => {
        const items = props.hidden ? section.inactiveItems : section.activeItems;
        const orderById = props.hidden ? section.inactiveOrderById : section.activeOrderById;
        return (
          <div key={section.key}>
            <h4 className="mb-2 flex items-center gap-2 text-ui-base font-semibold text-military-muted">
              {props.hidden ? `${section.label} (Ocultos)` : section.label}
              <Badge size="sm">{String(items.length)}</Badge>
            </h4>
            {items.length > 0 ? (
              <div className="grid grid-cols-1 gap-3 xl:grid-cols-2">
                {items.map((equipo) =>
                  props.renderEquipoCard(equipo, {
                    reorderableInActiveList: !props.hidden,
                    ...(props.hidden ? { reorderableInInactiveList: true } : {}),
                    orderGroupType: section.key,
                    orderIndex: orderById.get(equipo.equipoId) ?? -1,
                    orderCount: items.length,
                  })
                )}
              </div>
            ) : (
              <StateMessage>
                {props.hidden
                  ? "Ningún equipo oculto en esta categoría."
                  : "Ningún equipo activo en esta categoría."}
              </StateMessage>
            )}
          </div>
        );
      })}
    </div>
  );
}
