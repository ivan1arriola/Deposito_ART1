import { NextResponse } from "next/server";
import { authorizeRequest } from "@/lib/auth";
import { getCatalogoSieMetadata } from "@/lib/server/catalogo-sie/catalogo-sie-service";
import { publishCatalogoSie } from "@/lib/server/catalogo-sie/catalogo-sie-service";
import { CATALOGO_SIE_MAX_BYTES } from "@/lib/server/catalogo-sie/catalogo-sie-validation";
import { isAdminRole } from "@/lib/user-role";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await authorizeRequest(request, "read_data");
  if (!auth.ok) return auth.response;

  const catalogo = await getCatalogoSieMetadata();
  return NextResponse.json({ catalogo });
}

export async function POST(request: Request) {
  const auth = await authorizeRequest(request, "read_data");
  if (!auth.ok) return auth.response;

  if (!isAdminRole(auth.user.rol)) {
    return NextResponse.json(
      { error: "Solo los administradores pueden publicar o reemplazar el catálogo del SIE." },
      { status: 403 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Solicitud inválida. Envía el archivo mediante multipart/form-data." },
      { status: 400 }
    );
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    return NextResponse.json(
      { error: "Debes seleccionar un archivo válido para publicar." },
      { status: 400 }
    );
  }

  if (fileEntry.size > CATALOGO_SIE_MAX_BYTES) {
    return NextResponse.json(
      { error: "El archivo supera el límite permitido de 4 MB." },
      { status: 413 }
    );
  }

  const revisionRaw = formData.get("expectedRevision");
  let expectedRevision: number | null = null;
  if (typeof revisionRaw === "string" && revisionRaw.trim().length > 0) {
    const parsed = Number(revisionRaw.trim());
    if (!Number.isInteger(parsed) || parsed < 0) {
      return NextResponse.json(
        { error: "El parámetro de revisión es inválido." },
        { status: 400 }
      );
    }
    expectedRevision = parsed;
  }

  const arrayBuffer = await fileEntry.arrayBuffer();
  const bytes = Buffer.from(arrayBuffer);

  const result = await publishCatalogoSie({
    fileName: fileEntry.name,
    bytes,
    actorUserId: auth.user.usuarioId,
    expectedRevision,
  });

  if (!result.ok) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  return NextResponse.json({ catalogo: result.metadata });
}
