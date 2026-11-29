import { Button } from "@/components/ui/Button";
import { LoadingInline } from "./LoadingSpinner";

export function SummaryRefreshButton({
  loading,
  onReload,
  label = "Actualizar resumen",
}: {
  loading: boolean;
  onReload: () => Promise<void>;
  label?: string;
}) {
  return (
    <Button busy={loading} onClick={() => void onReload()}>
      {loading ? (
        <LoadingInline
          label="Actualizando..."
          size="xs"
          tone="light"
          textClassName="text-ui-base"
        />
      ) : (
        label
      )}
    </Button>
  );
}
