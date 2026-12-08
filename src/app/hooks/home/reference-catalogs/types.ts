import type { Bateria, Rango } from "@/types/entities";
import type { ConfirmDialogState } from "@/types/views";

export type CatalogOptions = {
  isAdmin: boolean;
  setStatus: (message: string) => void;
  loadData: () => Promise<unknown>;
  openConfirmDialog: (
    options: Pick<ConfirmDialogState, "title" | "message" | "confirmText" | "tone" | "onConfirm">
  ) => void;
};

export type RankOptions = CatalogOptions & {
  rangos: Rango[];
  rangosOficiales: Rango[];
  rangosSuboficiales: Rango[];
};

export type BatteryOptions = CatalogOptions & {
  baterias: Bateria[];
};
