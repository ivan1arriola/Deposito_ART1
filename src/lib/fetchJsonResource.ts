export async function fetchJsonResource<T>(url: string, fallback = "Error"): Promise<T> {
  const response = await fetch(url, { cache: "no-store" });
  const payload = (await response.json()) as T | { error?: string };
  if (!response.ok) {
    const detail =
      typeof payload === "object" && payload && "error" in payload ? payload.error : undefined;
    throw new Error(detail || fallback);
  }
  return payload as T;
}
