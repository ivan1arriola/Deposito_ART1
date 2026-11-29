import { NextResponse } from "next/server";
import { authorizeRequest } from "@/lib/auth";
import { parseOptionalRevision } from "@/lib/server/catalogo-sie/parseOptionalRevision";
import { getCatalogoSieBinary } from "@/lib/server/catalogo-sie/catalogo-sie-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await authorizeRequest(request, "read_data");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const inline = searchParams.get("disposition") === "inline";
  const dispositionParam = inline ? "inline" : "attachment";
  const expectedRevision = parseOptionalRevision(request.url);
  if (expectedRevision === "invalid") {
    return NextResponse.json({ error: "Revisión inválida." }, { status: 400 });
  }

  const binary = await getCatalogoSieBinary(expectedRevision);
  if (binary.status === "not_found") {
    const error = "No hay ningún catálogo del SIE publicado todavía.";
    return NextResponse.json({ error }, { status: 404 });
  }
  if (binary.status === "conflict") {
    const error =
      "El catálogo vigente fue actualizado. Recarga la pantalla para acceder a la última revisión.";
    return NextResponse.json({ error, currentRevision: binary.currentRevision }, { status: 409 });
  }

  const filename = binary.metadata.nombreArchivo;
  const asciiFallback = filename.replace(/[^\x20-\x7E]+/g, "_").replace(/"/g, "");
  const encodedFilename = encodeURIComponent(filename);
  const disposition = `${dispositionParam}; filename="${asciiFallback}";`;
  const encoded = `filename*=UTF-8''${encodedFilename}`;

  return new NextResponse(new Uint8Array(binary.bytes), {
    status: 200,
    headers: {
      "Content-Type": binary.metadata.mimeType,
      "Content-Length": String(binary.bytes.length),
      "Content-Disposition": `${disposition} ${encoded}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
