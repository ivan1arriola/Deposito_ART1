import { NextResponse } from "next/server";
import { authorizeRequest } from "@/lib/auth";
import { parseOptionalRevision } from "@/lib/server/catalogo-sie/parseOptionalRevision";
import { describeCatalogoSieProcessingFailure } from "@/lib/server/catalogo-sie/describeCatalogoSieProcessingFailure";
import {
  getCatalogoSieBinary,
  renderPublishedCatalogoSie,
} from "@/lib/server/catalogo-sie/catalogo-sie-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await authorizeRequest(request, "read_data");
  if (!auth.ok) return auth.response;

  const expectedRevision = parseOptionalRevision(request.url);
  if (expectedRevision === "invalid") {
    return NextResponse.json({ error: "Revisión inválida." }, { status: 400 });
  }

  const binary = await getCatalogoSieBinary(expectedRevision);
  if (binary.status === "not_found") {
    return NextResponse.json(
      { error: "No hay ningún catálogo del SIE publicado todavía." },
      { status: 404 }
    );
  }
  if (binary.status === "conflict") {
    return NextResponse.json(
      {
        error: "El catálogo vigente fue actualizado por otro administrador. Recarga la vista.",
        currentRevision: binary.currentRevision,
      },
      { status: 409 }
    );
  }

  try {
    const vista = await renderPublishedCatalogoSie({
      extension: binary.metadata.extension,
      bytes: binary.bytes,
      metadata: binary.metadata,
    });

    return NextResponse.json(vista, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    const failure = describeCatalogoSieProcessingFailure(error);
    return NextResponse.json(
      { error: failure.error },
      { status: failure.status, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
