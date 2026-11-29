export function parseOptionalRevision(urlString: string): number | null | "invalid" {
  const { searchParams } = new URL(urlString);
  const raw = searchParams.get("revision");
  if (!raw || raw.trim().length === 0) return null;
  const parsed = Number(raw.trim());
  if (!Number.isInteger(parsed) || parsed < 1) return "invalid";
  return parsed;
}
