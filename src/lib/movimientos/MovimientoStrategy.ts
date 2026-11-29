export interface MovimientoStrategy {
  acceptsRecipient: (tipo: "PERSONAL" | "EXTERNO" | "RECINTO") => boolean;
  acceptsArticles: boolean;
  acceptsCreatePayload: (hasEquipos: boolean, hasArticulos: boolean) => boolean;
  acceptsUpdatePayload: (
    hasEquipos: boolean,
    hasEquipoArray: boolean,
    hasArticulos: boolean
  ) => boolean;
  acceptsItems: (equiposCount: number, articulosCount: number) => boolean;
}
