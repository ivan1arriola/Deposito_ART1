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

  const receiveMetadata = useCallback(
    async (current: CatalogoSieMetadata | null, signal?: AbortSignal) => {
      if (signal?.aborted) return;
      setHasLoaded(true);
      setMetadata(current);
      setVista((previous) => (previous?.metadata.revision === current?.revision ? previous : null));
      if (!current) return;
      const preview = await fetchCatalogoSieVista(current.revision, signal);
      if (!signal?.aborted) setVista(preview);
    },
    []
  );

  const receiveError = useCallback((reason: unknown, signal?: AbortSignal) => {
    if (!signal?.aborted) setError(errorMessage(reason));
  }, []);

  const finish = useCallback((signal?: AbortSignal) => {
    if (!signal?.aborted) setLoading(false);
  }, []);

  const refresh = useCallback(
    async (signal?: AbortSignal) => {
      setLoading(true);
      setError(null);
      await fetchCatalogoSieMetadata(signal)
        .then((current) => receiveMetadata(current, signal))
        .catch((reason: unknown) => receiveError(reason, signal))
        .finally(() => finish(signal));
    },
    [receiveMetadata, receiveError, finish]
  );

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    void fetchCatalogoSieMetadata(signal)
      .then((current) => receiveMetadata(current, signal))
      .catch((reason: unknown) => receiveError(reason, signal))
      .finally(() => finish(signal));
    return () => controller.abort();
  }, [receiveMetadata, receiveError, finish]);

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
