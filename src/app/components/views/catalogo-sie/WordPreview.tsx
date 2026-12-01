import { useEffect, useRef } from "react";
import type { CatalogoSieMetadata } from "@/types/catalogo-sie";
import { createWordPrintDocument } from "./createWordPrintDocument";

export function WordPreview({ html, metadata }: { html: string; metadata: CatalogoSieMetadata }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    if (frameRef.current) {
      frameRef.current.srcdoc = createWordPrintDocument(html, metadata);
    }
  }, [html, metadata]);
  return (
    <iframe
      title="Vista previa del documento Word"
      sandbox=""
      ref={frameRef}
      className="h-[70vh] min-h-96 w-full rounded-[var(--radius-sm)] border border-military-control-border bg-white"
    />
  );
}
