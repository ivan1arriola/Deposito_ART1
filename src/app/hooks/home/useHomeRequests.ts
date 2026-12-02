import { useCallback, useEffect, useRef, useState } from "react";
import type { MainView } from "@/types/views";

type RequestKey = "core" | "admin" | "hojaMatrix" | "equipoResumen";
const REQUEST_KEYS: RequestKey[] = ["core", "admin", "hojaMatrix", "equipoResumen"];

export function useHomeRequests(activeView: MainView, isAdminView: boolean) {
  const [firmaConfigLoading, setFirmaConfigLoading] = useState(false);
  const [hojaMatrixLoading, setHojaMatrixLoading] = useState(false);
  const [equipoResumenLoading, setEquipoResumenLoading] = useState(false);
  const [previousView, setPreviousView] = useState(activeView);
  const controllers = useRef<Partial<Record<RequestKey, AbortController>>>({});
  const requestIds = useRef<Record<RequestKey, number>>({
    core: 0,
    admin: 0,
    hojaMatrix: 0,
    equipoResumen: 0,
  });

  if (previousView !== activeView) {
    setPreviousView(activeView);
    if (activeView !== "hoja_matrix") setHojaMatrixLoading(false);
    if (activeView !== "equipo_resumen") setEquipoResumenLoading(false);
    if (!isAdminView) setFirmaConfigLoading(false);
  }

  const beginRequest = useCallback((key: RequestKey) => {
    controllers.current[key]?.abort();
    const controller = new AbortController();
    controllers.current[key] = controller;
    const requestId = ++requestIds.current[key];
    return { requestId, signal: controller.signal };
  }, []);

  const isCurrentRequest = useCallback((key: RequestKey, requestId: number) => {
    return requestIds.current[key] === requestId;
  }, []);

  const abortRequest = useCallback((key: RequestKey) => {
    controllers.current[key]?.abort();
    controllers.current[key] = undefined;
    requestIds.current[key] += 1;
  }, []);

  const abortAllRequests = useCallback(() => {
    REQUEST_KEYS.forEach(abortRequest);
  }, [abortRequest]);

  useEffect(() => {
    if (activeView !== "hoja_matrix") abortRequest("hojaMatrix");
    if (activeView !== "equipo_resumen") abortRequest("equipoResumen");
    if (!isAdminView) abortRequest("admin");
  }, [activeView, isAdminView, abortRequest]);

  useEffect(() => () => abortAllRequests(), [abortAllRequests]);

  return {
    beginRequest,
    isCurrentRequest,
    abortAllRequests,
    firmaConfigLoading,
    setFirmaConfigLoading,
    hojaMatrixLoading,
    setHojaMatrixLoading,
    equipoResumenLoading,
    setEquipoResumenLoading,
  };
}
