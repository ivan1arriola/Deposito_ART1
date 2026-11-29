import { Worker } from "node:worker_threads";
import type { SieWorkerRequest } from "./SieWorkerRequest";
import type { SieWorkerResponse } from "./SieWorkerResponse";

export function runSieDocumentWorker(
  filename: string,
  request: SieWorkerRequest,
  timeoutMs = 15_000
): Promise<SieWorkerResponse> {
  return new Promise((resolve, reject) => {
    const worker = new Worker(filename, {
      workerData: request,
      resourceLimits: {
        maxOldGenerationSizeMb: 96,
        maxYoungGenerationSizeMb: 16,
        stackSizeMb: 4,
      },
    });
    let settled = false;
    const timeout = setTimeout(() => {
      finish(() => reject(new Error("Tiempo máximo de procesamiento excedido.")));
    }, timeoutMs);

    function finish(complete: () => void) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      void worker.terminate().then(complete, reject);
    }

    worker.once("message", (message: SieWorkerResponse) => finish(() => resolve(message)));
    worker.once("error", (error) => finish(() => reject(error)));
    worker.once("exit", (code) => {
      finish(() => reject(new Error("El procesador terminó sin resultado (" + code + ").")));
    });
  });
}
