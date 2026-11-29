export function resolveRegistroReceiptMode(
  requestUrl: string,
  isAssignment: boolean,
  hasRecinto: boolean,
  hasExterno: boolean
) {
  const soloEquipos =
    isAssignment &&
    (hasRecinto || hasExterno) &&
    new URL(requestUrl).searchParams.get("soloEquipos") === "1";

  return {
    soloEquipos,
    subtitleSuffix: soloEquipos ? " - Solo equipos" : "",
    filenameSuffix: soloEquipos ? "_solo_equipos" : "",
  };
}
