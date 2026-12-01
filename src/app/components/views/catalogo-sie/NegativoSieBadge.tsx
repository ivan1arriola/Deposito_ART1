import { TriangleAlert } from "lucide-react";
import { Badge } from "@/components/ui/Badge";

export function NegativoSieBadge() {
  return (
    <Badge variant="warning" size="sm">
      <span className="inline-flex items-center gap-1">
        <TriangleAlert aria-hidden="true" className="h-3.5 w-3.5 shrink-0" />
        Negativo en SIE
      </span>
    </Badge>
  );
}
