import type { JSX, RefObject } from "react";
import type { MainView } from "@/types/views";

export type ConfigView = Extract<
  MainView,
  | "grados"
  | "baterias"
  | "equipos"
  | "recordatorios"
  | "firmas"
  | "usuarios"
  | "auditoria"
  | "usuario_nuevo"
  | "papelera"
>;
export type ArticuloView = Extract<
  MainView,
  | "articulos"
  | "articulo_nuevo"
  | "articulo_stock_ingreso"
  | "articulo_entrega_personal"
  | "articulo_entregas_historial"
>;
export type CreateView = Extract<MainView, "personal_nuevo" | "oficial_nuevo" | "suboficial_nuevo">;
export type StockView = Extract<
  MainView,
  | "stock"
  | "stock_total"
  | "stock_actual"
  | "stock_alta"
  | "stock_baja"
  | "stock_historial"
  | "stock_prestamos"
  | "equipos"
  | "tipos_equipo"
  | "equipo_nuevo"
  | "movimientos_por_equipo"
  | "equipos_unificar"
>;
export type PrestamosView = Extract<
  MainView,
  | "prestamos_registrar"
  | "prestamos_vigentes"
  | "prestamos_historial"
  | "movimientos_recintos"
  | "formularios"
>;
export type TallasResumenView = Extract<
  MainView,
  | "tallas_resumen"
  | "tallas_resumen_subalternos_unidad"
  | "tallas_resumen_subalternos_bateria"
  | "tallas_resumen_oficiales_suboficiales"
>;
export type EtiquetadoView = Extract<
  MainView,
  "etiquetado_codigos_sie" | "etiquetado_listado_cajas" | "etiquetado_imprimir_todas"
>;

export type MainNavigationProps = {
  activeView: MainView;
  canWrite: boolean;
  isAdmin: boolean;
  showConfigViews: boolean;
  isConfigView: boolean;
  configMenuRef: RefObject<HTMLDivElement | null>;
  onSelectView: (view: MainView) => void;
  onSetConfigViews: (open: boolean) => void;
  embedded?: boolean;
  expandSubmenus?: boolean;
  hideContainerChrome?: boolean;
  onOpenSearch?: () => void;
  collapsed?: boolean;
  onToggleCollapsed?: () => void;
};

export type NavOption<T extends MainView> = {
  view: T;
  label: string;
  shortLabel?: string;
  icon: JSX.Element;
  adminOnly?: boolean;
  writeOnly?: boolean;
};

type NavigationBase = {
  id: string;
  label: string;
  icon: JSX.Element;
  adminOnly?: boolean;
  writeOnly?: boolean;
};

export type NavigationNode = NavigationBase &
  (
    | { kind: "view"; view: MainView }
    | { kind: "document"; href: string }
    | { kind: "group"; children: readonly NavigationNode[]; highlighted?: boolean }
  );
