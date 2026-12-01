export interface ArticuloStockRepository {
  bloquear(articuloIds: number[]): Promise<void>;
  obtener(articuloId: number): Promise<number>;
}
