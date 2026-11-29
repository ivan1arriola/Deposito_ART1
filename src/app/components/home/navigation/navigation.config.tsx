import {
  Archive,
  BarChart3,
  Bell,
  ClipboardCheck,
  FileText,
  History,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  Medal,
  Minus,
  Package,
  PlusCircle,
  Printer,
  QrCode,
  Rows3,
  Search,
  Settings,
  Tag,
  Trash2,
  Users,
  UsersRound,
} from "lucide-react";
import type { MainView } from "@/types/views";
import type {
  ArticuloView,
  ConfigView,
  CreateView,
  EtiquetadoView,
  NavOption,
  PrestamosView,
  StockView,
  TallasResumenView,
} from "./navigation.types";

const iconProps = { className: "h-5 w-5 shrink-0", "aria-hidden": true as const };

export const icons = {
  dashboard: <LayoutDashboard {...iconProps} />,
  personal: <UsersRound {...iconProps} />,
  oficiales: <Medal {...iconProps} />,
  stock: <Package {...iconProps} />,
  etiquetado: <Tag {...iconProps} />,
  resumen: <BarChart3 {...iconProps} />,
  altas: <PlusCircle {...iconProps} />,
  prestamos: <FileText {...iconProps} />,
  config: <Settings {...iconProps} />,
  matrix: <LayoutGrid {...iconProps} />,
  resumenEquipo: <Rows3 {...iconProps} />,
  codigo: <QrCode {...iconProps} />,
  cajas: <Archive {...iconProps} />,
  imprimir: <Printer {...iconProps} />,
  bell: <Bell {...iconProps} />,
  lock: <Lock {...iconProps} />,
  users: <Users {...iconProps} />,
  audit: <ClipboardCheck {...iconProps} />,
  minus: <Minus {...iconProps} />,
  history: <History {...iconProps} />,
  trash: <Trash2 {...iconProps} />,
  search: <Search {...iconProps} />,
};

export const configViews: Array<NavOption<ConfigView>> = [
  { view: "grados", label: "Grados registrados", icon: icons.resumen },
  { view: "baterias", label: "Baterías registradas", icon: icons.cajas },
  { view: "firmas", label: "Firmas institucionales", icon: icons.lock, adminOnly: true },
  { view: "recordatorios", label: "Recordatorios", icon: icons.bell },
  { view: "usuarios", label: "Usuarios registrados", icon: icons.users, adminOnly: true },
  { view: "usuario_nuevo", label: "Alta de usuario", icon: icons.altas, adminOnly: true },
  { view: "auditoria", label: "Auditoría detallada", icon: icons.audit, adminOnly: true },
  { view: "papelera", label: "Papelera de reciclaje", icon: icons.trash, adminOnly: true },
];

export const articuloViews: Array<NavOption<ArticuloView>> = [
  { view: "articulos", label: "Catálogo de Artículos", icon: icons.stock },
  {
    view: "articulo_entrega_personal",
    label: "Entrega a personal",
    icon: icons.prestamos,
    writeOnly: true,
  },
  { view: "articulo_entregas_historial", label: "Historial de entregas", icon: icons.history },
  { view: "articulo_stock_ingreso", label: "Ingreso de stock", icon: icons.altas, writeOnly: true },
  { view: "articulo_nuevo", label: "Alta de artículo", icon: icons.altas, adminOnly: true },
];

export const createViews: Array<NavOption<CreateView>> = [
  {
    view: "personal_nuevo",
    label: "Alta de subalterno",
    shortLabel: "Subalterno",
    icon: icons.altas,
  },
  { view: "oficial_nuevo", label: "Alta de oficial", shortLabel: "Oficial", icon: icons.altas },
  {
    view: "suboficial_nuevo",
    label: "Alta de suboficial",
    shortLabel: "Suboficial",
    icon: icons.altas,
  },
];

export const stockViews: Array<NavOption<StockView>> = [
  {
    view: "equipo_nuevo",
    label: "Alta de equipo",
    shortLabel: "Alta Eq.",
    icon: icons.altas,
    writeOnly: true,
  },
  { view: "equipos", label: "Catálogo de Equipos", shortLabel: "Equipos", icon: icons.stock },
  { view: "tipos_equipo", label: "Tipos de equipo", shortLabel: "Tipos", icon: icons.resumen },
  {
    view: "equipos_unificar",
    label: "Unificar Equipos",
    shortLabel: "Unificar",
    icon: icons.stock,
    writeOnly: true,
  },
  { view: "stock_total", label: "Stock de Equipos", shortLabel: "Total", icon: icons.resumen },
  {
    view: "stock_actual",
    label: "Stock de Equipos en Depósito",
    shortLabel: "Depósito",
    icon: icons.stock,
  },
  { view: "stock_alta", label: "Alta de stock", shortLabel: "Alta", icon: icons.altas },
  { view: "stock_baja", label: "Baja de stock", shortLabel: "Baja", icon: icons.minus },
  {
    view: "stock_historial",
    label: "Historial de Stock",
    shortLabel: "Historial",
    icon: icons.history,
  },
  {
    view: "movimientos_por_equipo",
    label: "Movimientos por equipo",
    shortLabel: "Movimientos",
    icon: icons.history,
  },
];

export const prestamosViews: Array<NavOption<PrestamosView>> = [
  {
    view: "prestamos_registrar",
    label: "Registrar préstamo",
    shortLabel: "Registrar",
    icon: icons.altas,
    writeOnly: true,
  },
  {
    view: "prestamos_vigentes",
    label: "Préstamos vigentes",
    shortLabel: "Vigentes",
    icon: icons.prestamos,
  },
  {
    view: "prestamos_historial",
    label: "Historial de Préstamos",
    shortLabel: "Historial",
    icon: icons.history,
  },
  {
    view: "movimientos_recintos",
    label: "Asignaciones a Recintos",
    shortLabel: "Recintos",
    icon: icons.history,
  },
];

export const etiquetadoViews: Array<NavOption<EtiquetadoView>> = [
  {
    view: "etiquetado_codigos_sie",
    label: "Códigos SIE",
    shortLabel: "Códigos",
    icon: icons.codigo,
  },
  {
    view: "etiquetado_listado_cajas",
    label: "Listado de cajas",
    shortLabel: "Cajas",
    icon: icons.cajas,
  },
  {
    view: "etiquetado_imprimir_todas",
    label: "Imprimir todas",
    shortLabel: "Imprimir",
    icon: icons.imprimir,
  },
];

export const personalViews: Array<
  NavOption<
    Extract<
      MainView,
      "personal" | "hoja_matrix" | "equipo_resumen" | "movimientos_fuera_hoja" | "personal_bajas"
    >
  >
> = [
  { view: "personal", label: "Personal subalterno", icon: icons.personal },
  { view: "hoja_matrix", label: "Hoja matriz", icon: icons.matrix },
  { view: "equipo_resumen", label: "Resumen de equipo en baterías", icon: icons.resumenEquipo },
  { view: "movimientos_fuera_hoja", label: "Movimientos fuera de hoja", icon: icons.history },
  { view: "personal_bajas", label: "Bajas y devoluciones", icon: icons.trash },
];

export const oficialesViews: Array<
  NavOption<
    Extract<MainView, "oficiales" | "suboficiales" | "oficiales_resumen" | "suboficiales_resumen">
  >
> = [
  { view: "oficiales", label: "Oficiales", icon: icons.oficiales },
  { view: "suboficiales", label: "Suboficiales", icon: icons.oficiales },
  { view: "oficiales_resumen", label: "Resumen de talles (oficiales)", icon: icons.resumen },
  { view: "suboficiales_resumen", label: "Resumen de talles (suboficiales)", icon: icons.resumen },
];

export const tallasResumenViews: Array<NavOption<TallasResumenView>> = [
  { view: "tallas_resumen", label: "Panel general", icon: icons.resumen },
  { view: "tallas_resumen_subalternos_unidad", label: "Subalternos (unidad)", icon: icons.resumen },
  {
    view: "tallas_resumen_subalternos_bateria",
    label: "Subalternos por batería",
    icon: icons.resumen,
  },
  {
    view: "tallas_resumen_oficiales_suboficiales",
    label: "Oficiales y suboficiales",
    icon: icons.resumen,
  },
];
