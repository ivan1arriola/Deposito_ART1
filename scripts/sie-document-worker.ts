import { parentPort, workerData } from "node:worker_threads";
import {
  probeCatalogoSieParsable,
  renderCatalogoSieVista,
} from "@/lib/server/catalogo-sie/catalogo-sie-parser";
import type { SieWorkerRequest } from "./SieWorkerRequest";
import type { SieWorkerResponse } from "./SieWorkerResponse";

async function processDocument(request: SieWorkerRequest): Promise<SieWorkerResponse> {
  const bytes = Buffer.from(request.bytes);
  try {
    if (request.mode === "probe") {
      await probeCatalogoSieParsable(request.extension, bytes);
      return { ok: true, preview: null };
    }
    const preview = await renderCatalogoSieVista({ ...request, bytes });
    return { ok: true, preview };
  } catch (error: unknown) {
    const detail = error instanceof Error ? error.message : "Documento inválido.";
    return { ok: false, error: detail };
  }
}

const port = parentPort;
if (!port) throw new Error("El procesador requiere un worker.");
void processDocument(workerData as SieWorkerRequest).then((result) => port.postMessage(result));
