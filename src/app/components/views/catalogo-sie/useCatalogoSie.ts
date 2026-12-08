import { useCallback, useEffect, useState } from "react";
import type { CatalogoSieMetadata, CatalogoSieVistaPayload } from "@/types/catalogo-sie";
import { CatalogoSieApiError } from "./CatalogoSieApiError";
import { errorMessage } from "./errorMessage";
import { fetchCatalogoSieMetadata } from "./fetchCatalogoSieMetadata";
import { fetchCatalogoSieVista } from "./fetchCatalogoSieVista";
import { publishCatalogoSie } from "./publishCatalogoSie";

export function useCatalogoSie() {
  const [metadata, setMetadata] = useState<CatalogoSieMetadata | null>(null);
  const [vista, setVista] = useState<CatalogoSieVistaPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadCatalogo = useCallback(
    (signal?: AbortSignal) =>
      fetchCatalogoSieMetadata(signal)
        .then(async (current) => {
          if (signal?.aborted) return;
          setHasLoaded(true);
          setMetadata(current);
          setVista((previous) =>
            previous?.metadata.revision === current?.revision ? previous : null
          );
          if (!current) return;
          const preview = await fetchCatalogoSieVista(current.revision, signal);
          if (!signal?.aborted) setVista(preview);
        })
        .catch((reason: unknown) => {
          if (!signal?.aborted) setError(errorMessage(reason));
        })
        .finally(() => {
          if (!signal?.aborted) setLoading(false);
        }),
    []
  );

  const refresh = useCallback(
    (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      return loadCatalogo(signal);
    },
    [loadCatalogo]
  );

  useEffect(() => {
    const controller = new AbortController();
    void loadCatalogo(controller.signal);
    return () => controller.abort();
  }, [loadCatalogo]);

  async function publish(file: File) {
    if (loading || uploading || !hasLoaded) return false;
    setUploading(true);
    setNotice(null);
    try {
      const published = await publishCatalogoSie(file, metadata?.revision ?? 0);
      setError(null);
      setMetadata(published);
      setVista(null);
      setHasLoaded(true);
      try {
        setVista(await fetchCatalogoSieVista(published.revision));
        setNotice("Catálogo publicado y disponible para consulta.");
      } catch (reason) {
        setError(
          `El catálogo se publicó, pero no se pudo cargar su vista: ${errorMessage(reason)}`
        );
      }
      return true;
    } catch (reason) {
      if (reason instanceof CatalogoSieApiError && reason.status === 409) await refresh();
      throw reason;
    } finally {
      setUploading(false);
    }
  }

  return {
    metadata,
    vista,
    loading,
    uploading,
    hasLoaded,
    error,
    notice,
    setError,
    refresh,
    publish,
  };
}
