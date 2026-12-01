import { NextResponse } from "next/server";
import { authorizeRequest } from "@/lib/auth";
import { isAdminRole } from "@/lib/user-role";
import {
  getCatalogoSieMetadata,
  publishCatalogoSie,
} from "@/lib/server/catalogo-sie/catalogo-sie-service";
import { CATALOGO_SIE_MAX_BYTES } from "@/lib/server/catalogo-sie/catalogo-sie-validation";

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
    const error =
      "Solo los administradores o desarrolladores pueden publicar o reemplazar el catálogo del SIE.";
    return NextResponse.json({ error }, { status: 403 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    const error = "Solicitud inválida. Envía el archivo mediante multipart/form-data.";
    return NextResponse.json({ error }, { status: 400 });
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof File)) {
    const error = "Debes seleccionar un archivo válido para publicar.";
    return NextResponse.json({ error }, { status: 400 });
  }

  if (fileEntry.size > CATALOGO_SIE_MAX_BYTES) {
    const error = "El archivo supera el límite permitido de 4 MB.";
    return NextResponse.json({ error }, { status: 413 });
  }

  const revisionRaw = formData.get("expectedRevision");
  let expectedRevision: number | null = null;
  if (typeof revisionRaw === "string" && revisionRaw.trim().length > 0) {
    const parsed = Number(revisionRaw.trim());
    if (!Number.isInteger(parsed) || parsed < 0) {
      const error = "El parámetro de revisión es inválido.";
      return NextResponse.json({ error }, { status: 400 });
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
