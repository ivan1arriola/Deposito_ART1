import { useCallback, useEffect, useRef } from "react";

export function useLatestRequest() {
  const current = useRef<{ id: number; controller: AbortController | null }>({
    id: 0,
    controller: null,
  });

  const cancel = useCallback(() => {
    current.current.controller?.abort();
    current.current = { id: current.current.id + 1, controller: null };
  }, []);

  const begin = useCallback(() => {
    cancel();
    const controller = new AbortController();
    const requestId = current.current.id;
    current.current.controller = controller;
    return { requestId, controller };
  }, [cancel]);

  const isCurrent = useCallback((requestId: number, signal: AbortSignal) => {
    return !signal.aborted && current.current.id === requestId;
  }, []);

  useEffect(() => cancel, [cancel]);

  return { begin, cancel, isCurrent };
}
