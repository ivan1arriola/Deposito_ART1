import { Save } from "lucide-react";
import { Button } from "@/components/ui/Button";

export function EquiposOrderDraftActions(props: {
  saveLabel: string;
  onSave: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <Button variant="secondary" onClick={props.onReset}>
        Deshacer
      </Button>
      <Button onClick={props.onSave}>
        <Save className="h-4 w-4 shrink-0" aria-hidden="true" />
        {props.saveLabel}
      </Button>
    </div>
  );
}
