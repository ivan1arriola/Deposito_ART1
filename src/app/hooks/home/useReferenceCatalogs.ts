import type { BatteryOptions, RankOptions } from "./reference-catalogs/types";
import { useBatteries } from "./reference-catalogs/useBatteries";
import { useRanks } from "./reference-catalogs/useRanks";

export function useReferenceCatalogs(options: RankOptions & BatteryOptions) {
  const ranks = useRanks(options);
  const batteries = useBatteries(options);
  return { ...ranks, ...batteries };
}
