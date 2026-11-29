import type { CatalogoSieExtension } from "@/types/catalogo-sie";
import type { CatalogoSieRepository } from "./CatalogoSieRepository";
import type { PublishCatalogoSieInput } from "./PublishCatalogoSieInput";
import type { PublishCatalogoSieResult } from "./PublishCatalogoSieResult";
import { validateCatalogoSieFile } from "./catalogo-sie-validation";

export function createPublishCatalogoSie(
  repository: CatalogoSieRepository,
  probeCatalogoSieParsable: (extension: CatalogoSieExtension, bytes: Buffer) => Promise<void>
) {
  return async (input: PublishCatalogoSieInput): Promise<PublishCatalogoSieResult> => {
    const validated = validateCatalogoSieFile({
      fileName: input.fileName,
      bytes: input.bytes,
    });

    if (!validated.ok) {
      return { ok: false, status: 400, error: validated.error };
    }

    try {
      await probeCatalogoSieParsable(validated.data.extension, input.bytes);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "";
      const detail = message || "No se pudo leer el contenido del archivo.";
      return {
        ok: false,
        status: 400,
        error: `Archivo inválido o dañado: ${detail}`,
      };
    }

    return repository.publish(input, validated.data);
  };
}
