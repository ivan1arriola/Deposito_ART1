import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StateMessage } from "@/components/ui/StateMessage";
import type { CatalogoSieMetadata, CatalogoSieVistaPayload } from "@/types/catalogo-sie";
import { formatDateTimeForDisplay } from "@/lib/date-helpers";
import { formatFileSize } from "./formatFileSize";
import { catalogoSieFileUrl } from "./catalogoSieFileUrl";
import { InventarioFisicoView } from "./InventarioFisicoView";
import { ExcelPreview } from "./ExcelPreview";
import { WordPreview } from "./WordPreview";
import { printCatalogoSie } from "./printCatalogoSie";

export function CatalogoSieCurrent({
  metadata,
  vista,
  onError,
}: {
  metadata: CatalogoSieMetadata;
  vista: CatalogoSieVistaPayload | null;
  onError: (message: string) => void;
}) {
  const printTruncated =
    vista?.kind === "excel" || vista?.kind === "word" ? vista.printTruncated : false;
  const printLimitReason =
    vista?.kind === "excel" || vista?.kind === "word" ? vista.printLimitReason : null;
  function handlePrint() {
    if (!vista || printTruncated) return;
    if (!printCatalogoSie(vista)) {
      onError(
        "El navegador bloqueó la ventana de impresión. Permite ventanas emergentes o descarga el original."
      );
    }
  }

  return (
    <section
      aria-labelledby="catalogo-sie-current-heading"
      className="space-y-4 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4 sm:p-6"
    >
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div className="min-w-0">
          <h3
            id="catalogo-sie-current-heading"
            className="text-ui-h3 font-semibold text-military-deep"
          >
            Catálogo vigente
          </h3>
          <p className="mt-1 break-words text-ui-base font-semibold text-military-deep">
            {metadata.nombreArchivo}
          </p>
          <p className="mt-1 text-ui-aux text-military-muted">
            Cargado {formatDateTimeForDisplay(metadata.subidoAt)} ·{" "}
            {formatFileSize(metadata.tamanoBytes)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button onClick={handlePrint} disabled={!vista || printTruncated}>
            <Printer aria-hidden="true" className="h-4 w-4" />
            Imprimir catálogo
          </Button>
          <a
            href={catalogoSieFileUrl(metadata.revision)}
            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface px-4 py-2 text-ui-base font-semibold text-military-deep focus-visible:outline-2 focus-visible:outline-military-focus hover:bg-military-subtle"
          >
            <Download aria-hidden="true" className="h-4 w-4" />
            Descargar original
          </a>
        </div>
      </div>

      {printTruncated ? (
        <StateMessage>
          {printLimitReason ??
            "La vista de impresión está limitada. Descarga el original para imprimir el documento completo."}
        </StateMessage>
      ) : null}

      {vista?.kind === "pdf" ? (
        <iframe
          title={`Vista previa de ${metadata.nombreArchivo}`}
          src={catalogoSieFileUrl(metadata.revision, true)}
          className="h-[70vh] min-h-96 w-full rounded-[var(--radius-sm)] border border-military-control-border bg-white"
        />
      ) : null}

      {vista?.kind === "excel" && vista.inventarioFisico ? (
        <InventarioFisicoView key={metadata.revision} inventario={vista.inventarioFisico} />
      ) : null}

      {vista?.kind === "excel" && !vista.inventarioFisico ? (
        <ExcelPreview key={metadata.revision} sheets={vista.sheets} />
      ) : null}

      {vista?.kind === "word" ? (
        <WordPreview key={metadata.revision} html={vista.html} metadata={metadata} />
      ) : null}
    </section>
  );
}
