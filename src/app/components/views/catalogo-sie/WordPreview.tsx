import { useEffect, useRef } from "react";
import type { CatalogoSieMetadata } from "@/types/catalogo-sie";
import { createWordPrintDocument } from "./createWordPrintDocument";

export function WordPreview({ html, metadata }: { html: string; metadata: CatalogoSieMetadata }) {
  const frameRef = useRef<HTMLIFrameElement>(null);
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    const documentHtml = createWordPrintDocument(html, metadata);
    if (frame.srcdoc !== documentHtml) frame.srcdoc = documentHtml;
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
