import { NextResponse } from "next/server";
import { authorizeRequest } from "@/lib/auth";
import { getCatalogoSieBinary } from "@/lib/server/catalogo-sie/catalogo-sie-service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function parseOptionalRevision(urlString: string): number | null | "invalid" {
  const { searchParams } = new URL(urlString);
  const raw = searchParams.get("revision");
  if (!raw || raw.trim().length === 0) return null;
  const parsed = Number(raw.trim());
  if (!Number.isInteger(parsed) || parsed < 1) return "invalid";
  return parsed;
}

export async function GET(request: Request) {
  const auth = await authorizeRequest(request, "read_data");
  if (!auth.ok) return auth.response;

  const { searchParams } = new URL(request.url);
  const dispositionParam = searchParams.get("disposition") === "inline" ? "inline" : "attachment";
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
        error:
          "El catálogo vigente fue actualizado. Recarga la pantalla para acceder a la última revisión.",
        currentRevision: binary.currentRevision,
      },
      { status: 409 }
    );
  }

  const asciiFallback = binary.metadata.nombreArchivo
    .replace(/[^\x20-\x7E]+/g, "_")
    .replace(/"/g, "");
  const encodedFilename = encodeURIComponent(binary.metadata.nombreArchivo);

  return new NextResponse(new Uint8Array(binary.bytes), {
    status: 200,
    headers: {
      "Content-Type": binary.metadata.mimeType,
      "Content-Length": String(binary.bytes.length),
      "Content-Disposition": `${dispositionParam}; filename="${asciiFallback}"; filename*=UTF-8''${encodedFilename}`,
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
    },
  });
}
