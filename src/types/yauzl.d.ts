declare module "yauzl" {
  import type { EventEmitter } from "node:events";
  import type { Readable } from "node:stream";

  export interface Entry {
    fileName: string;
    uncompressedSize: number;
    generalPurposeBitFlag: number;
  }

  export interface ZipFile extends EventEmitter {
    entryCount: number;
    readEntry(): void;
    close(): void;
    openReadStream(entry: Entry, callback: (error: Error | null, stream: Readable) => void): void;
  }

  export function fromBuffer(
    buffer: Buffer,
    options: {
      lazyEntries: boolean;
      validateEntrySizes: boolean;
      strictFileNames: boolean;
      autoClose: boolean;
    },
    callback: (error: Error | null, zip: ZipFile) => void
  ): void;
}
