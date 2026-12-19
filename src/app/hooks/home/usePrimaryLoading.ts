import { useEffect, useState } from "react";

const primaryLoadSteps = [
  "Consultando base de datos de personal, rangos y baterías...",
  "Cargando tallas, catálogo de equipos y configuraciones base...",
  "Consolidando movimientos, préstamos, devoluciones y stock...",
  "Aplicando permisos de usuario y preparando la interfaz...",
] as const;

function usePrimaryLoadingLabel(loading: boolean) {
  const [cycle, setCycle] = useState({ loading, index: 0 });

  if (cycle.loading !== loading) {
    setCycle({ loading, index: 0 });
  }

  useEffect(() => {
    if (!loading) return;

    const intervalId = window.setInterval(() => {
      setCycle((previous) =>
        previous.loading
          ? { ...previous, index: (previous.index + 1) % primaryLoadSteps.length }
          : previous
      );
    }, 1550);

    return () => window.clearInterval(intervalId);
  }, [loading]);

  const index = cycle.loading === loading ? cycle.index : 0;
  return primaryLoadSteps[index] ?? primaryLoadSteps[0];
}

export function usePrimaryLoading() {
  const [loading, setLoading] = useState(true);
  const primaryLoadingLabel = usePrimaryLoadingLabel(loading);
  return { loading, setLoading, primaryLoadingLabel };
}
