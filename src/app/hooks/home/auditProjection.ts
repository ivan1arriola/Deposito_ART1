import { useMemo } from "react";
import { roleLabel } from "@/lib/formatters";
import type { AuditoriaRecord } from "@/types/entities";
import type { AuditFilter } from "@/types/views";

export { auditActionLabel, auditEntityLabel, renderAuditDetalle } from "@/lib/audit-helpers";

export const AUDIT_USER_FILTER_ALL = "__ALL__";
const AUDIT_USER_FILTER_SYSTEM = "__SYSTEM__";

const MOVEMENT_ENTITIES = new Set(["REGISTRO", "ARTICULO_STOCK", "ARTICULO_ENTREGA_PERSONAL"]);

function matchesEntity(log: AuditoriaRecord, filter: AuditFilter) {
  if (filter === "MOVIMIENTOS") return MOVEMENT_ENTITIES.has(log.entidad);
  if (filter === "AUTENTICACION") return log.entidad === "AUTH";
  return true;
}

function personalDetail(log: AuditoriaRecord): Record<string, unknown> | null {
  const detail = log.detalle;
  if (!detail || typeof detail !== "object" || Array.isArray(detail)) return null;
  const value = detail as Record<string, unknown>;
  return value.accountType === "PERSONAL" || value.ci ? value : null;
}

function matchesSystemUser(log: AuditoriaRecord, query: string) {
  const user = log.usuario;
  if (!user) return false;
  const fields = [
    `${user.nombre} ${user.apellido}`,
    user.username,
    user.rango?.abreviacion || "",
    roleLabel(user.rol),
  ];
  return fields.some((value) => value.toLowerCase().includes(query));
}

function matchesPersonalUser(log: AuditoriaRecord, query: string) {
  const detail = personalDetail(log);
  if (!detail) return false;
  const fields = [
    String(detail.ci || detail.username || log.entidadId || ""),
    `${detail.nombre || ""} ${detail.apellido || ""}`,
    String(detail.grado || detail.gradoAbreviacion || ""),
  ];
  return fields.some((value) => value.toLowerCase().includes(query));
}

function matchesUser(log: AuditoriaRecord, filter: string) {
  if (!filter || filter === AUDIT_USER_FILTER_ALL) return true;
  if (filter === AUDIT_USER_FILTER_SYSTEM) return !log.usuario?.usuarioId && !personalDetail(log);
  const query = filter.toLowerCase().trim();
  return (
    matchesSystemUser(log, query) ||
    matchesPersonalUser(log, query) ||
    (!log.usuario && query === "sistema" && !personalDetail(log))
  );
}

export function filterAuditRecords(
  records: AuditoriaRecord[],
  filter: AuditFilter,
  userFilter: string
) {
  if (filter === "TODOS" && (!userFilter || userFilter === AUDIT_USER_FILTER_ALL)) return records;
  return records.filter((log) => matchesEntity(log, filter) && matchesUser(log, userFilter));
}

export function useAuditProjection(
  auditoria: AuditoriaRecord[],
  auditFilter: AuditFilter,
  auditUserFilter: string,
  auditPage: number,
  auditPageSize: number
) {
  const auditUserOptions: { value: string; label: string }[] = [];
  const auditoriaFiltrada = useMemo(
    () => filterAuditRecords(auditoria, auditFilter, auditUserFilter),
    [auditoria, auditFilter, auditUserFilter]
  );
  const auditTotalPages = Math.max(1, Math.ceil(auditoriaFiltrada.length / auditPageSize));
  const auditPageSafe = Math.min(auditPage, auditTotalPages);
  const auditoriaFiltradaPaginada = useMemo(() => {
    const start = (auditPageSafe - 1) * auditPageSize;
    return auditoriaFiltrada.slice(start, start + auditPageSize);
  }, [auditoriaFiltrada, auditPageSafe, auditPageSize]);
  return { auditUserOptions, auditoriaFiltrada, auditTotalPages, auditoriaFiltradaPaginada };
}
