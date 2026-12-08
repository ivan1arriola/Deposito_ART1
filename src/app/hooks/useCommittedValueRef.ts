"use client";

import { useLayoutEffect, useRef } from "react";

/** Expone el último valor confirmado a callbacks asíncronos, sin mutar la referencia al renderizar. */
export function useCommittedValueRef<T>(value: T): Readonly<{ current: T }> {
  const ref = useRef(value);
  useLayoutEffect(() => {
    ref.current = value;
  }, [value]);
  return ref;
}
