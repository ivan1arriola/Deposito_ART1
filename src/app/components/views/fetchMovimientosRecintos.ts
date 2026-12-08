import type { MovimientoRecintoViewRow } from "@/types/views";

type MovimientosRecintosResponse = {
  generatedAt: string;
  total: number;
  rows: MovimientoRecintoViewRow[];
};

export async function fetchMovimientosRecintos(): Promise<MovimientosRecintosResponse> {
  const response = await fetch(`/api/movimientos/recintos?ts=${Date.now()}`, { cache: "no-store" });
  const payload = (await response.json()) as MovimientosRecintosResponse | { error?: string };
  if (!response.ok) {
    throw new Error(
      typeof payload === "object" && payload && "error" in payload
        ? payload.error || "Error"
        : "Error"
    );
  }
  return payload as MovimientosRecintosResponse;
}
