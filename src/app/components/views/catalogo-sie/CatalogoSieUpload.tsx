import { useId, useRef, useState, type FormEvent } from "react";
import { Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { StateMessage } from "@/components/ui/StateMessage";
import { errorMessage } from "./errorMessage";
import { formatFileSize } from "./formatFileSize";

const MAX_BYTES = 4 * 1024 * 1024;

export function CatalogoSieUpload({
  disabled,
  uploading,
  publish,
}: {
  disabled: boolean;
  uploading: boolean;
  publish: (file: File) => Promise<boolean>;
}) {
  const [file, setFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);

  async function handlePublish(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (disabled || uploading) return;
    setUploadError(null);
    if (!file) {
      setUploadError("Selecciona un archivo antes de publicar.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("El archivo supera el límite permitido de 4 MB.");
      return;
    }
    try {
      if (await publish(file)) {
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
      }
    } catch (reason) {
      setUploadError(errorMessage(reason));
    }
  }

  return (
    <>
      <details className="rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4 sm:p-6">
        <summary className="min-h-11 cursor-pointer rounded-[var(--radius-sm)] py-2 focus-visible:outline-2 focus-visible:outline-military-focus">
          <h3 className="inline text-ui-h3 font-semibold text-military-deep">
            Subir o reemplazar catálogo
          </h3>
        </summary>
        <p id="catalogo-sie-upload-help" className="mt-2 text-ui-base text-military-muted">
          Formatos PDF, XLS, XLSX o DOCX. Tamaño máximo: 4 MB. El original se conserva sin
          modificaciones.
        </p>
        <form onSubmit={(event) => void handlePublish(event)} className="mt-4 space-y-3">
          <div>
            <label
              htmlFor={fileInputId}
              className="block text-ui-base font-semibold text-military-deep"
            >
              Archivo del catálogo
            </label>
            <input
              ref={fileInputRef}
              id={fileInputId}
              name="file"
              type="file"
              disabled={disabled || uploading}
              accept=".pdf,.xls,.xlsx,.docx,application/pdf,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
              aria-describedby={[
                `${fileInputId}-description`,
                "catalogo-sie-upload-help",
                uploadError ? `${fileInputId}-error` : null,
              ]
                .filter(Boolean)
                .join(" ")}
              aria-invalid={uploadError ? true : undefined}
              onChange={(event) => {
                setFile(event.currentTarget.files?.[0] ?? null);
                setUploadError(null);
              }}
              className="mt-1 min-h-11 w-full rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface px-3 py-2 text-ui-base text-military-deep file:mr-3 file:min-h-9 file:rounded-[var(--radius-xs)] file:border-0 file:bg-military-action file:px-3 file:font-semibold file:text-military-on-action focus-visible:outline-2 focus-visible:outline-military-focus"
            />
            <p id={`${fileInputId}-description`} className="mt-1 text-ui-aux text-military-muted">
              {file
                ? `${file.name} · ${formatFileSize(file.size)}`
                : "No se ha seleccionado ningún archivo."}
            </p>
          </div>
          <Button type="submit" busy={uploading} disabled={disabled}>
            <Upload aria-hidden="true" className="h-4 w-4" />
            {uploading ? "Publicando..." : "Publicar catálogo"}
          </Button>
        </form>
      </details>
      {uploadError ? (
        <StateMessage id={`${fileInputId}-error`} kind="error">
          {uploadError}
        </StateMessage>
      ) : null}
    </>
  );
}
