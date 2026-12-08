import type { RankOptions } from "./types";
import { useRankCatalog } from "./useRankCatalog";
import { useRankDeletion } from "./useRankDeletion";
import { useRankForm } from "./useRankForm";
import { useRankMutations } from "./useRankMutations";

export function useRanks(options: RankOptions) {
  const form = useRankForm();
  const rangosConfigView = useRankCatalog(
    options.rangos,
    options.rangosOficiales,
    options.rangosSuboficiales
  );
  const mutations = useRankMutations(options, form);
  const deleteRango = useRankDeletion(options, rangosConfigView);
  return { ...form, ...mutations, rangosConfigView, deleteRango };
}
