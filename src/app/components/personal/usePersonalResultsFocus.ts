import { useRef } from "react";

export function usePersonalResultsFocus() {
  const resultsRef = useRef<HTMLHeadingElement>(null);
  const focusResults = () => {
    resultsRef.current?.focus({ preventScroll: true });
    resultsRef.current?.scrollIntoView({ block: "start", behavior: "instant" });
  };

  return { resultsRef, focusResults };
}
