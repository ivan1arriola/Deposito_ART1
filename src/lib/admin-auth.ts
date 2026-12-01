import { NextResponse } from "next/server";
import { authorizeRequest } from "@/lib/auth";
import { isAdminRole } from "@/lib/user-role";

export async function authorizeAdminRequest(
  request: Request,
  permission: Parameters<typeof authorizeRequest>[1],
  message: string
): ReturnType<typeof authorizeRequest> {
  const auth = await authorizeRequest(request, permission);
  if (!auth.ok || isAdminRole(auth.user.rol)) return auth;
  return { ok: false, response: NextResponse.json({ error: message }, { status: 403 }) };
}
