import { useState } from "react";

export function useRankForm() {
  const [newRangoAbreviacion, setNewRangoAbreviacion] = useState("");
  const [newRangoNombreCompleto, setNewRangoNombreCompleto] = useState("");
  const [newRangoOrden, setNewRangoOrden] = useState("");
  const [editRangoId, setEditRangoId] = useState<number | null>(null);
  const [editRangoAbreviacion, setEditRangoAbreviacion] = useState("");
  const [editRangoNombreCompleto, setEditRangoNombreCompleto] = useState("");
  const [editRangoOrden, setEditRangoOrden] = useState("");

  return {
    newRangoAbreviacion,
    setNewRangoAbreviacion,
    newRangoNombreCompleto,
    setNewRangoNombreCompleto,
    newRangoOrden,
    setNewRangoOrden,
    editRangoId,
    setEditRangoId,
    editRangoAbreviacion,
    setEditRangoAbreviacion,
    editRangoNombreCompleto,
    setEditRangoNombreCompleto,
    editRangoOrden,
    setEditRangoOrden,
  };
}
