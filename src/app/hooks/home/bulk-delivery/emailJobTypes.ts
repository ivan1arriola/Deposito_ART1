import type { Dispatch, SetStateAction } from "react";
import type { HojasEntregaEmailJobSnapshot } from "@/lib/hojas-entrega-email-job";

export type JobContext = {
  setJob: Dispatch<SetStateAction<HojasEntregaEmailJobSnapshot | null>>;
  setStatus: (message: string) => void;
};

export type PollContext = JobContext & {
  onCancel: (jobId: string) => void;
};
