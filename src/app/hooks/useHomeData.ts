"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { checkDbInitHandler, initializeDatabaseHandler } from "@/lib/handlers-auth";
import { isAdminRole } from "@/lib/user-role";
import type {
  Articulo,
  AuditoriaRecord,
  Bateria,
  CurrentUser,
  DbStatus,
  Equipo,
  EquipoTipo,
  FirmaConfig,
  OficialSuboficial,
  Personal,
  Rango,
  UsuarioAdmin,
} from "@/types/entities";
import type { EquipoResumenData, HojaMatrixData, MainView } from "@/types/views";

type UseHomeDataOptions = {
  onStatusChange: (message: string) => void;
  activeView: MainView;
};

type RequestKey = "core" | "admin" | "hojaMatrix" | "equipoResumen";

const REQUEST_KEYS: RequestKey[] = ["core", "admin", "hojaMatrix", "equipoResumen"];
const ADMIN_VIEWS = new Set<MainView>([
  "firmas",
  "usuarios",
  "auditoria",
  "usuario_nuevo",
  "recordatorios",
  "papelera",
]);
function isAbortError(error: unknown): boolean {
  if (!error || typeof error !== "object") return false;
  if (error instanceof DOMException && error.name === "AbortError") return true;
  if (error instanceof Error && error.name === "AbortError") return true;
  const err = error as Record<string, unknown>;
  return (
    err.name === "AbortError" ||
    err.code === 20 ||
    (typeof err.message === "string" && err.message.toLowerCase().includes("aborted")) ||
    (typeof err.message === "string" && err.message === "signal is aborted without reason")
  );
}

function useScopedLoading(activeView: MainView, inScope: boolean) {
  const [previousView, setPreviousView] = useState(activeView);
  const [loading, setLoading] = useState(false);
  if (previousView !== activeView) {
    setPreviousView(activeView);
    if (!inScope) setLoading(false);
  }
  return [loading, setLoading] as const;
}

export function useHomeData({ onStatusChange, activeView }: UseHomeDataOptions) {
  const [loading, setLoading] = useState(true);
  const [initMessage, setInitMessage] = useState<{ type: "info" | "success"; text: string } | null>(
    null
  );
  const [showInitCredentials, setShowInitCredentials] = useState(false);
  const [initCredentials, setInitCredentials] = useState<{
    username: string;
    password: string;
  } | null>(null);
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null);
  const [rangos, setRangos] = useState<Rango[]>([]);
  const [rangosOficiales, setRangosOficiales] = useState<Rango[]>([]);
  const [rangosSuboficiales, setRangosSuboficiales] = useState<Rango[]>([]);
  const [baterias, setBaterias] = useState<Bateria[]>([]);
  const [articulos, setArticulos] = useState<Articulo[]>([]);
  const [tiposEquipo, setTiposEquipo] = useState<EquipoTipo[]>([]);
  const [equipos, setEquipos] = useState<Equipo[]>([]);
  const [personal, setPersonal] = useState<Personal[]>([]);
  const [oficialesSuboficiales, setOficialesSuboficiales] = useState<OficialSuboficial[]>([]);
  const [usuarios, setUsuarios] = useState<UsuarioAdmin[]>([]);
  const [auditoria, setAuditoria] = useState<AuditoriaRecord[]>([]);
  const [firmaConfig, setFirmaConfig] = useState<FirmaConfig | null>(null);
  const [firmaConfigDraft, setFirmaConfigDraft] = useState({
    encargadoRango: "",
    encargadoNombre: "",
    oficialRango: "",
    oficialNombre: "",
  });
  const [firmaConfigLoading, setFirmaConfigLoading] = useScopedLoading(
    activeView,
    ADMIN_VIEWS.has(activeView)
  );
  const [firmaConfigSaving, setFirmaConfigSaving] = useState(false);
  const [firmaConfigError, setFirmaConfigError] = useState<string | null>(null);
  const [movimientosTotal, setMovimientosTotal] = useState(0);
  const [hojaMatrixData, setHojaMatrixData] = useState<HojaMatrixData | null>(null);
  const [hojaMatrixLoading, setHojaMatrixLoading] = useScopedLoading(
    activeView,
    activeView === "hoja_matrix"
  );
  const [hojaMatrixError, setHojaMatrixError] = useState<string | null>(null);
  const [equipoResumenData, setEquipoResumenData] = useState<EquipoResumenData | null>(null);
  const [equipoResumenLoading, setEquipoResumenLoading] = useScopedLoading(
    activeView,
    activeView === "equipo_resumen"
  );
  const [equipoResumenError, setEquipoResumenError] = useState<string | null>(null);
  const [coreDataLoaded, setCoreDataLoaded] = useState(false);
  const [coreDataError, setCoreDataError] = useState<string | null>(null);
  const [specializedDataInvalidationVersion, setSpecializedDataInvalidationVersion] = useState(0);

  const activeViewRef = useRef(activeView);
  const coreDataLoadedRef = useRef(false);
  const requestControllersRef = useRef<Partial<Record<RequestKey, AbortController>>>({});
  const requestIdsRef = useRef<Record<RequestKey, number>>({
    core: 0,
    admin: 0,
    hojaMatrix: 0,
    equipoResumen: 0,
  });

  const beginRequest = useCallback((key: RequestKey) => {
    requestControllersRef.current[key]?.abort();
    const controller = new AbortController();
    requestControllersRef.current[key] = controller;
    const requestId = requestIdsRef.current[key] + 1;
    requestIdsRef.current[key] = requestId;
    return { requestId, signal: controller.signal };
  }, []);

  const isCurrentRequest = useCallback((key: RequestKey, requestId: number) => {
    return requestIdsRef.current[key] === requestId;
  }, []);

  const abortRequest = useCallback((key: RequestKey) => {
    requestControllersRef.current[key]?.abort();
    requestControllersRef.current[key] = undefined;
    requestIdsRef.current[key] += 1;
  }, []);
  const abortAllRequests = useCallback(() => REQUEST_KEYS.forEach(abortRequest), [abortRequest]);

  const resetAdminData = useCallback(() => {
    setUsuarios([]);
    setAuditoria([]);
    setFirmaConfig(null);
    setFirmaConfigDraft({
      encargadoRango: "",
      encargadoNombre: "",
      oficialRango: "",
      oficialNombre: "",
    });
    setFirmaConfigLoading(false);
    setFirmaConfigSaving(false);
    setFirmaConfigError(null);
  }, [setFirmaConfigLoading]);

  const clearLoadedData = useCallback(() => {
    abortAllRequests();
    setLoading(false);
    coreDataLoadedRef.current = false;
    setCoreDataLoaded(false);
    setCoreDataError(null);
    setRangos([]);
    setRangosOficiales([]);
    setRangosSuboficiales([]);
    setBaterias([]);
    setArticulos([]);
    setTiposEquipo([]);
    setEquipos([]);
    setPersonal([]);
    setOficialesSuboficiales([]);
    resetAdminData();
    setMovimientosTotal(0);
    setHojaMatrixData(null);
    setHojaMatrixLoading(false);
    setHojaMatrixError(null);
    setEquipoResumenData(null);
    setEquipoResumenLoading(false);
    setEquipoResumenError(null);
  }, [abortAllRequests, resetAdminData, setEquipoResumenLoading, setHojaMatrixLoading]);

  const loadData = useCallback(
    async (showSpinner = false, includeCoreData = true) => {
      const refreshesExistingData = includeCoreData && coreDataLoadedRef.current;
      if (showSpinner) setLoading(true);
      if (includeCoreData) setCoreDataError(null);
      const { requestId, signal } = beginRequest("core");
      const requestInit: RequestInit = { signal };

      try {
        const me = await api<{ user: CurrentUser }>("/api/auth/me", requestInit);
        if (!isCurrentRequest("core", requestId)) return;
        setCurrentUser(me.user);

        if (me.user.accountType === "PERSONAL") {
          clearLoadedData();
          onStatusChange("Datos actualizados.");
          return;
        }

        await api<DbStatus>("/api/db-status", requestInit);
        if (!isCurrentRequest("core", requestId)) return;

        if (!includeCoreData) {
          onStatusChange("Datos actualizados.");
          return;
        }

        const [
          rangosData,
          rangosOficialesData,
          rangosSuboficialesData,
          bateriasData,
          articulosData,
          tiposEquipoData,
          equiposData,
          personalData,
          oficialesSuboficialesData,
          movimientosSummary,
        ] = await Promise.all([
          api<Rango[]>("/api/rangos", requestInit),
          api<Rango[]>("/api/rangos?tipo=OFICIAL", requestInit),
          api<Rango[]>("/api/rangos?tipo=SUBOFICIAL", requestInit),
          api<Bateria[]>("/api/baterias", requestInit),
          api<Articulo[]>("/api/articulos", requestInit).catch(() => [] as Articulo[]),
          api<EquipoTipo[]>("/api/equipos/tipos", requestInit).catch(() => [] as EquipoTipo[]),
          api<Equipo[]>("/api/equipos", requestInit),
          api<Personal[]>("/api/personal", requestInit),
          api<OficialSuboficial[]>("/api/oficiales-suboficiales", requestInit),
          api<{ total: number }>("/api/registros?summary=1", requestInit).catch(() => ({
            total: 0,
          })),
        ]);

        if (!isCurrentRequest("core", requestId)) return;

        setRangos(rangosData);
        setRangosOficiales(rangosOficialesData);
        setRangosSuboficiales(rangosSuboficialesData);
        setBaterias(bateriasData);
        setArticulos(articulosData);
        setTiposEquipo(tiposEquipoData);
        setEquipos(equiposData);
        setPersonal(personalData);
        setOficialesSuboficiales(oficialesSuboficialesData);
        setMovimientosTotal(movimientosSummary.total);
        coreDataLoadedRef.current = true;
        setCoreDataLoaded(true);

        if (!ADMIN_VIEWS.has(activeViewRef.current)) {
          resetAdminData();
        }

        if (refreshesExistingData) {
          setSpecializedDataInvalidationVersion((version) => version + 1);
          setHojaMatrixData(null);
          setHojaMatrixError(null);
          setEquipoResumenData(null);
          setEquipoResumenError(null);
        }
        onStatusChange("Datos actualizados.");
      } catch (error: unknown) {
        if (isAbortError(error)) return;
        const message =
          error instanceof Error ? error.message : "No se pudo cargar la información.";
        if (message === "No autenticado.") {
          setCurrentUser(null);
          clearLoadedData();
          onStatusChange("Ingresa tus credenciales.");
          return;
        }
        if (message.toLowerCase().includes("base de datos")) {
          clearLoadedData();
          setCoreDataError(message);
          onStatusChange(`Error de base de datos: ${message}`);
          return;
        }
        setCoreDataError(message);
        onStatusChange(message);
      } finally {
        if (isCurrentRequest("core", requestId)) {
          setLoading(false);
        }
      }
    },
    [beginRequest, clearLoadedData, isCurrentRequest, onStatusChange, resetAdminData]
  );

  const loadAdminData = useCallback(async () => {
    if (currentUser?.accountType !== "SISTEMA" || !isAdminRole(currentUser.rol)) {
      resetAdminData();
      return;
    }

    setFirmaConfigLoading(true);
    setFirmaConfigError(null);
    const { requestId, signal } = beginRequest("admin");
    const requestInit: RequestInit = { signal };

    try {
      const [usuariosData, auditoriaData, firmaConfigResult] = await Promise.all([
        api<UsuarioAdmin[]>("/api/usuarios", requestInit),
        api<AuditoriaRecord[]>("/api/auditoria?limit=200", requestInit),
        api<FirmaConfig>("/api/firma-config", requestInit)
          .then((config) => ({ config, error: null as string | null }))
          .catch((error: unknown) => ({
            config: null,
            error:
              error instanceof Error
                ? error.message
                : "No se pudo cargar la configuración de firmas.",
          })),
      ]);

      if (!isCurrentRequest("admin", requestId)) return;

      setUsuarios(usuariosData);
      setAuditoria(auditoriaData);
      setFirmaConfig(firmaConfigResult.config);
      setFirmaConfigDraft({
        encargadoRango: firmaConfigResult.config?.encargadoRango ?? "",
        encargadoNombre: firmaConfigResult.config?.encargadoNombre ?? "",
        oficialRango: firmaConfigResult.config?.oficialRango ?? "",
        oficialNombre: firmaConfigResult.config?.oficialNombre ?? "",
      });
      setFirmaConfigError(firmaConfigResult.error);
    } catch (error: unknown) {
      if (isAbortError(error)) return;
      const message =
        error instanceof Error ? error.message : "No se pudieron cargar los datos administrativos.";
      setFirmaConfigError(message);
    } finally {
      if (isCurrentRequest("admin", requestId)) {
        setFirmaConfigLoading(false);
      }
    }
  }, [
    beginRequest,
    currentUser?.accountType,
    currentUser?.rol,
    isCurrentRequest,
    resetAdminData,
    setFirmaConfigLoading,
  ]);

  const loadHojaMatrix = useCallback(async () => {
    setHojaMatrixLoading(true);
    setHojaMatrixError(null);
    const { requestId, signal } = beginRequest("hojaMatrix");
    const requestInit: RequestInit = { signal };

    try {
      const data = await api<HojaMatrixData>("/api/hoja-matrix", requestInit);
      if (!isCurrentRequest("hojaMatrix", requestId)) return;
      setHojaMatrixData(data);
    } catch (error: unknown) {
      if (isAbortError(error)) return;
      if (!isCurrentRequest("hojaMatrix", requestId)) return;
      setHojaMatrixError(
        error instanceof Error ? error.message : "No se pudo cargar la Hoja Matriz."
      );
    } finally {
      if (isCurrentRequest("hojaMatrix", requestId)) {
        setHojaMatrixLoading(false);
      }
    }
  }, [beginRequest, isCurrentRequest, setHojaMatrixLoading]);

  const loadEquipoResumen = useCallback(async () => {
    setEquipoResumenLoading(true);
    setEquipoResumenError(null);
    const { requestId, signal } = beginRequest("equipoResumen");
    const requestInit: RequestInit = { signal };

    try {
      const data = await api<EquipoResumenData>("/api/resumen-equipos", requestInit);
      if (!isCurrentRequest("equipoResumen", requestId)) return;
      setEquipoResumenData(data);
    } catch (error: unknown) {
      if (isAbortError(error)) return;
      if (!isCurrentRequest("equipoResumen", requestId)) return;
      setEquipoResumenError(
        error instanceof Error ? error.message : "No se pudo cargar el resumen de equipo."
      );
    } finally {
      if (isCurrentRequest("equipoResumen", requestId)) {
        setEquipoResumenLoading(false);
      }
    }
  }, [beginRequest, isCurrentRequest, setEquipoResumenLoading]);

  useEffect(() => {
    const initDb = async () => {
      try {
        const status = await checkDbInitHandler();
        if (status.needsInit) {
          setInitMessage({ type: "info", text: "Inicializando base de datos..." });
          await initializeDatabaseHandler({
            onSuccess: (result: unknown) => {
              const data = result as {
                initialized: boolean;
                message: string;
                credentials?: { username: string; password: string };
              };
              if (data.credentials) {
                setInitCredentials(data.credentials);
              }
              setInitMessage({ type: "success", text: data.message });
              setShowInitCredentials(true);
            },
            onError: (message) => {
              setInitMessage({ type: "info", text: `Error al inicializar: ${message}` });
            },
          });
        }
      } catch {
        // La base ya estaba inicializada o el chequeo no aplica.
      }
    };

    void initDb();
  }, []);

  useEffect(() => {
    activeViewRef.current = activeView;
  }, [activeView]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      void loadData(true, activeViewRef.current !== "dashboard");
    }, 0);
    return () => window.clearTimeout(timerId);
  }, [loadData]);

  useEffect(() => {
    if (activeView !== "hoja_matrix") abortRequest("hojaMatrix");
    if (activeView !== "equipo_resumen") abortRequest("equipoResumen");
    if (!ADMIN_VIEWS.has(activeView)) abortRequest("admin");
  }, [abortRequest, activeView]);

  useEffect(() => {
    return () => {
      abortAllRequests();
    };
  }, [abortAllRequests]);

  return {
    loading,
    setLoading,
    initMessage,
    showInitCredentials,
    setShowInitCredentials,
    initCredentials,
    currentUser,
    setCurrentUser,
    rangos,
    rangosOficiales,
    rangosSuboficiales,
    baterias,
    articulos,
    tiposEquipo,
    equipos,
    personal,
    oficialesSuboficiales,
    usuarios,
    auditoria,
    firmaConfig,
    firmaConfigDraft,
    setFirmaConfigDraft,
    firmaConfigLoading,
    firmaConfigSaving,
    setFirmaConfigSaving,
    firmaConfigError,
    setFirmaConfigError,
    movimientosTotal,
    hojaMatrixData,
    setHojaMatrixData,
    hojaMatrixLoading,
    hojaMatrixError,
    setHojaMatrixError,
    equipoResumenData,
    setEquipoResumenData,
    equipoResumenLoading,
    equipoResumenError,
    setEquipoResumenError,
    coreDataLoaded,
    coreDataError,
    specializedDataInvalidationVersion,
    loadData,
    loadAdminData,
    loadHojaMatrix,
    loadEquipoResumen,
    clearLoadedData,
    setRangos,
    setRangosOficiales,
    setRangosSuboficiales,
    setBaterias,
    setArticulos,
    setTiposEquipo,
    setEquipos,
    setPersonal,
    setOficialesSuboficiales,
    setUsuarios,
    setAuditoria,
    setFirmaConfig,
  };
}
