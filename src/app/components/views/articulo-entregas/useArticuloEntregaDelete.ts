"use client";

import { useState } from "react";

import type { ArticuloEntregaHistorialEntry } from "@/lib/articulo-entregas-history";

/** Eliminación reservada a administradores: el servidor borra la entrega y reintegra el stock. */
export function useArticuloEntregaDelete({
  isAdmin,
  onDeleted,
}: {
  isAdmin: boolean;
  onDeleted: () => Promise<void> | void;
}) {
  const [target, setTarget] = useState<ArticuloEntregaHistorialEntry | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const request = (entrega: ArticuloEntregaHistorialEntry) => {
    if (!isAdmin) return;
    setError(null);
    setTarget(entrega);
  };
  const cancel = () => {
    setTarget(null);
    setError(null);
  };
  const confirm = async () => {
    if (!isAdmin || !target) return;
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/articulos/entregas/${encodeURIComponent(target.articuloEntregaPersonalId)}`,
        { method: "DELETE" }
      );
      const data = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(data.error || "No se pudo eliminar el registro.");
      await onDeleted();
      setTarget(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Error al eliminar el registro.");
    } finally {
      setBusy(false);
    }
  };

  return { target, busy, error, request, cancel, confirm };
}
