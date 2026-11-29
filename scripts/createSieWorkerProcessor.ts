import type {
  CatalogoSieExtension,
  CatalogoSieMetadata,
  CatalogoSieVistaPayload,
} from "@/types/catalogo-sie";
import { CatalogoSieProcessingError } from "@/lib/server/catalogo-sie/CatalogoSieProcessingError";
import {
  runSieDocumentWorker,
  SieWorkerCapacityError,
  SieWorkerTimeoutError,
} from "./runSieDocumentWorker";
import type { SieWorkerRequest } from "./SieWorkerRequest";

export function createSieWorkerProcessor(
  filename: string,
  run: typeof runSieDocumentWorker = runSieDocumentWorker
) {
  async function process(request: SieWorkerRequest) {
    let response: Awaited<ReturnType<typeof runSieDocumentWorker>>;
    try {
      response = await run(filename, request);
    } catch (error) {
      if (error instanceof SieWorkerCapacityError) {
        throw new CatalogoSieProcessingError("capacity");
      }
      if (error instanceof SieWorkerTimeoutError) {
        throw new CatalogoSieProcessingError("timeout");
      }
      throw new CatalogoSieProcessingError("internal");
    }
    if (!response || typeof response.ok !== "boolean") {
      throw new CatalogoSieProcessingError("internal");
    }
    if (!response.ok) {
      throw new CatalogoSieProcessingError(request.mode === "probe" ? "invalid" : "internal");
    }
    return response.preview;
  }

  return {
    async probe(extension: CatalogoSieExtension, bytes: Buffer): Promise<void> {
      const preview = await process({ mode: "probe", extension, bytes });
      if (preview !== null) throw new CatalogoSieProcessingError("internal");
    },
    async preview(input: {
      extension: CatalogoSieExtension;
      bytes: Buffer;
      metadata: CatalogoSieMetadata;
    }): Promise<CatalogoSieVistaPayload> {
      const preview = await process({ mode: "preview", ...input });
      const expected =
        input.extension === "pdf" ? "pdf" : input.extension === "docx" ? "word" : "excel";
      if (!preview || preview.kind !== expected) {
        throw new CatalogoSieProcessingError("internal");
      }
      return preview;
    },
  };
}
