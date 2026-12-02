"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useRemoteResource<T>(request: () => Promise<T>, fallback: string) {
  const [data, setData] = useState<T>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const generation = useRef(0);

  const read = useCallback(() => {
    const id = ++generation.current;
    return request().then(
      (value) => {
        if (generation.current !== id) return;
        setData(value);
        setLoading(false);
      },
      (reason: unknown) => {
        if (generation.current !== id) return;
        setError(reason instanceof Error ? reason.message : fallback);
        setLoading(false);
      }
    );
  }, [request, fallback]);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    await read();
  }, [read]);

  useEffect(() => {
    void read();
    return () => {
      generation.current += 1;
    };
  }, [read]);

  return { data, loading, error, refresh, setError };
}
