import { Input } from "@/components/ui/Input";

export function CatalogOrdenField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="text-ui-aux font-semibold text-military-deep">Orden</span>
      <Input
        type="number"
        min="1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
