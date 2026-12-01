export function catalogoSieFileUrl(revision: number, inline = false): string {
  const url = `/api/catalogo-sie/archivo?revision=${revision}`;
  return inline ? url + "&disposition=inline" : url;
}
