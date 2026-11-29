"use client";

import { useState } from "react";
import { DateTextInput } from "@/app/components/shared/DateTextInput";
import { formatUruguayanCi } from "@/lib/ci";
import type { Equipo, OficialSuboficial, Personal } from "@/types/entities";
import type { RegistroDraft } from "@/types/forms";
import { OperationalDialogHeader } from "./OperationalDialogHeader";
import { OperationalDialog } from "./OperationalDialog";
import { RegistroEquipoFields } from "./RegistroEquipoFields";
import { RegistroRecintoFields } from "./RegistroRecintoFields";
import { RegistroExternoFields } from "./RegistroExternoFields";
import { RegistroPersonalSelector } from "./RegistroPersonalSelector";

type RegistroEditorModalProps = {
  draft: RegistroDraft | null;
  personaLabel: string | null;
  personalFiltrado: Personal[];
  oficialesSuboficiales: OficialSuboficial[];
  equiposOrdenados: Equipo[];
  maxFechaIngreso: string;
  saving: boolean;
  onClose: () => void;
  onDateChange: (value: string) => void;
  onComentariosChange: (value: string) => void;
  onDestinatarioTipoChange: (value: RegistroDraft["destinatarioTipo"]) => void;
  onRecintoClaseChange: (value: RegistroDraft["recintoClase"]) => void;
  onRecintoNombreChange: (value: string) => void;
  onRecintoResponsableGradoChange: (value: string) => void;
  onRecintoResponsableNombreChange: (value: string) => void;
  onRecintoResponsableApellidoChange: (value: string) => void;
  onRecintoResponsableCiChange: (value: string) => void;
  onDestinatarioExternoGradoChange: (value: string) => void;
  onDestinatarioExternoNombreChange: (value: string) => void;
  onDestinatarioExternoApellidoChange: (value: string) => void;
  onDestinatarioExternoCiChange: (value: string) => void;
  onDestinatarioExternoUnidadDestinoChange: (value: string) => void;
  onToggleIncluirFueraDeHoja: () => void;
  onToggleDestinatario: (ci: string) => void;
  onSelectAllDestinatarios: () => void;
  onClearDestinatarios: () => void;
  onItemChange: (index: number, field: "equipoId" | "cantidad", value: string) => void;
  onAddItem: () => void;
  onRemoveEquipo: (index: number) => void;
  onSubmit: () => void;
  onSubmitAndPrint: () => void;
};

export function RegistroEditorModal({
  draft,
  personaLabel,
  personalFiltrado,
  oficialesSuboficiales,
  equiposOrdenados,
  maxFechaIngreso,
  saving,
  onClose,
  onDateChange,
  onComentariosChange,
  onDestinatarioTipoChange,
  onRecintoClaseChange,
  onRecintoNombreChange,
  onRecintoResponsableGradoChange,
  onRecintoResponsableNombreChange,
  onRecintoResponsableApellidoChange,
  onRecintoResponsableCiChange,
  onDestinatarioExternoGradoChange,
  onDestinatarioExternoNombreChange,
  onDestinatarioExternoApellidoChange,
  onDestinatarioExternoCiChange,
  onDestinatarioExternoUnidadDestinoChange,
  onToggleIncluirFueraDeHoja,
  onToggleDestinatario,
  onSelectAllDestinatarios,
  onClearDestinatarios,
  onItemChange,
  onAddItem,
  onRemoveEquipo,
  onSubmit,
  onSubmitAndPrint,
}: RegistroEditorModalProps) {
  const [destinatarioSearch, setDestinatarioSearch] = useState("");

  if (!draft) return null;
  const isRectificacion = draft.modo === "rectificar";
  const movementLabel =
    draft.tipo === "ENTREGA"
      ? "Entrega"
      : draft.tipo === "DEVOLUCION"
        ? "Devolución"
        : "Asignación";
  const selectedCis =
    draft.ciList.length > 0
      ? Array.from(new Set(draft.ciList))
      : draft.ci.trim() !== ""
        ? [draft.ci.trim()]
        : [];
  const canIncludeFueraDeHoja =
    draft.tipo === "ASIGNACION" || (draft.modo === "crear" && draft.tipo === "ENTREGA");
  const includeInactiveItems =
    draft.tipo === "ASIGNACION" || (canIncludeFueraDeHoja && draft.incluirFueraDeHoja);
  const showPersonalDestinatarios = !isRectificacion && draft.destinatarioTipo === "PERSONAL";
  const showRecintoFields = draft.destinatarioTipo === "RECINTO";
  const showExternoFields = draft.destinatarioTipo === "EXTERNO";
  const canPrintReceipt =
    draft.destinatarioTipo === "RECINTO" ||
    draft.destinatarioTipo === "EXTERNO" ||
    (draft.modo === "crear" &&
      draft.tipo === "ASIGNACION" &&
      draft.destinatarioTipo === "PERSONAL" &&
      selectedCis.length === 1);

  return (
    <OperationalDialog
      description="Datos y equipos del movimiento"
      onClose={onClose}
      size="lg"
      busy={saving}
      closeOnBackdrop={false}
      closeOnEscape={false}
    >
      <OperationalDialogHeader
        title={`${isRectificacion ? "Rectificar" : "Registrar"} ${movementLabel}`}
        onClose={onClose}
        busy={saving}
      >
        {isRectificacion ? (
          <p className="text-xs text-stone-600">{`CI: ${formatUruguayanCi(draft.ci)}`}</p>
        ) : null}
        {!isRectificacion && draft.destinatarioTipo === "PERSONAL" ? (
          <p className="text-xs text-stone-600">{`Destinatarios seleccionados: ${selectedCis.length}`}</p>
        ) : null}
        {!isRectificacion && draft.destinatarioTipo === "RECINTO" ? (
          <p className="text-xs text-stone-600">Destino: recinto</p>
        ) : null}
        {!isRectificacion && draft.destinatarioTipo === "EXTERNO" ? (
          <p className="text-xs text-stone-600">Destino: externo</p>
        ) : null}
        {draft.modo === "rectificar" && draft.registroId ? (
          <p className="text-xs text-stone-600">{`Registro #${draft.registroId}`}</p>
        ) : null}
        {personaLabel ? (
          <p className="text-xs font-medium text-stone-700">{`Subalterno: ${personaLabel}`}</p>
        ) : null}
      </OperationalDialogHeader>

      {saving ? (
        <p className="mt-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800">
          Actualizando movimiento...
        </p>
      ) : null}

      <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {!isRectificacion ? (
          <label className="text-xs text-stone-700 sm:col-span-2">
            Tipo de destinatario
            <select
              value={draft.destinatarioTipo}
              disabled={saving}
              onChange={(event) =>
                onDestinatarioTipoChange(event.target.value as RegistroDraft["destinatarioTipo"])
              }
              className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
            >
              <option value="PERSONAL">Personal</option>
              {draft.tipo === "ASIGNACION" ? <option value="RECINTO">Recinto</option> : null}
              {draft.tipo === "ASIGNACION" ? <option value="EXTERNO">Externo</option> : null}
            </select>
          </label>
        ) : null}
        <label className="text-xs text-stone-700">
          Fecha
          <DateTextInput
            value={draft.fecha}
            disabled={saving}
            onChange={onDateChange}
            ariaLabel={`Fecha del movimiento. Maximo ${maxFechaIngreso}`}
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
        </label>
        <label className="text-xs text-stone-700">
          Comentarios (opcional)
          <input
            value={draft.comentarios}
            disabled={saving}
            onChange={(event) => onComentariosChange(event.target.value)}
            placeholder="Detalle breve"
            className="mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
          />
        </label>
      </div>

      {showRecintoFields ? (
        <RegistroRecintoFields
          clase={draft.recintoClase}
          nombre={draft.recintoNombre}
          grado={draft.recintoResponsableGrado}
          ci={draft.recintoResponsableCi}
          nombres={draft.recintoResponsableNombre}
          apellidos={draft.recintoResponsableApellido}
          saving={saving}
          onClaseChange={onRecintoClaseChange}
          onNombreChange={onRecintoNombreChange}
          onGradoChange={onRecintoResponsableGradoChange}
          onCiChange={onRecintoResponsableCiChange}
          onNombresChange={onRecintoResponsableNombreChange}
          onApellidosChange={onRecintoResponsableApellidoChange}
        />
      ) : null}

      {showExternoFields ? (
        <RegistroExternoFields
          grado={draft.destinatarioExternoGrado}
          ci={draft.destinatarioExternoCi}
          nombres={draft.destinatarioExternoNombre}
          apellidos={draft.destinatarioExternoApellido}
          unidad={draft.destinatarioExternoUnidadDestino}
          saving={saving}
          onGradoChange={onDestinatarioExternoGradoChange}
          onCiChange={onDestinatarioExternoCiChange}
          onNombresChange={onDestinatarioExternoNombreChange}
          onApellidosChange={onDestinatarioExternoApellidoChange}
          onUnidadChange={onDestinatarioExternoUnidadDestinoChange}
        />
      ) : null}

      {canIncludeFueraDeHoja ? (
        <label className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <input
            type="checkbox"
            checked={draft.incluirFueraDeHoja}
            disabled={saving}
            onChange={onToggleIncluirFueraDeHoja}
            className="mt-0.5"
          />
          <span>Incluir equipos fuera de hoja de entrega (no visibles en la hoja estándar).</span>
        </label>
      ) : null}

      {showPersonalDestinatarios ? (
        <RegistroPersonalSelector
          personal={personalFiltrado}
          mandos={oficialesSuboficiales}
          selectedCis={selectedCis}
          query={destinatarioSearch}
          saving={saving}
          onQueryChange={setDestinatarioSearch}
          onToggle={onToggleDestinatario}
          onSelectAll={onSelectAllDestinatarios}
          onClear={onClearDestinatarios}
        />
      ) : null}

      <RegistroEquipoFields
        items={draft.equipos}
        catalog={equiposOrdenados}
        includeInactiveItems={includeInactiveItems}
        saving={saving}
        onItemChange={onItemChange}
        onRemoveEquipo={onRemoveEquipo}
      />

      <div className="mt-3 flex flex-wrap justify-between gap-2">
        <div>
          <button
            type="button"
            onClick={onAddItem}
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-stone-800 text-xs font-bold text-white">
              +
            </span>
            Equipo
          </button>
        </div>
        <div className="flex flex-wrap gap-2">
          {canPrintReceipt ? (
            <button
              type="button"
              onClick={onSubmitAndPrint}
              disabled={saving}
              className="rounded border border-indigo-300 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-800 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? "Preparando..." : "Guardar e imprimir recibo"}
            </button>
          ) : null}
          <button
            type="button"
            onClick={onSubmit}
            disabled={saving}
            className="rounded bg-emerald-700 px-3 py-2 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving
              ? draft.modo === "rectificar"
                ? "Guardando rectificación..."
                : "Guardando movimiento..."
              : draft.modo === "rectificar"
                ? "Guardar rectificación"
                : "Guardar movimiento"}
          </button>
        </div>
      </div>
    </OperationalDialog>
  );
}
