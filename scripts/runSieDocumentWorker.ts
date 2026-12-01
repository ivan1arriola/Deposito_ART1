import { Worker } from "node:worker_threads";
import type { SieWorkerRequest } from "./SieWorkerRequest";
import type { SieWorkerResponse } from "./SieWorkerResponse";

const MAX_ACTIVE_WORKERS = 2;
let activeWorkers = 0;

export class SieWorkerCapacityError extends Error {
  constructor() {
    super("Capacidad de procesamiento documental agotada.");
    this.name = "SieWorkerCapacityError";
  }
}

export class SieWorkerTimeoutError extends Error {
  constructor() {
    super("Tiempo máximo de procesamiento excedido.");
    this.name = "SieWorkerTimeoutError";
  }
}

export async function runSieDocumentWorker(
  filename: string,
  request: SieWorkerRequest,
  timeoutMs = 15_000
): Promise<SieWorkerResponse> {
  if (activeWorkers >= MAX_ACTIVE_WORKERS) throw new SieWorkerCapacityError();
  activeWorkers += 1;
  try {
    return await startWorker(filename, request, timeoutMs);
  } finally {
    activeWorkers -= 1;
  }
}

function startWorker(
  filename: string,
  request: SieWorkerRequest,
  timeoutMs: number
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
      finish(() => reject(new SieWorkerTimeoutError()));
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
