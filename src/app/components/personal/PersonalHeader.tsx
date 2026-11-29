"use client";

import { ChevronDown, ClipboardCheck, Mail, Plus, Printer, Rows3 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/DropdownMenu";

type PersonalHeaderProps = {
  canWrite: boolean;
  loading: boolean;
  total: number;
  totalPersonal: number;
  hasFilters: boolean;
  emailBusy: boolean;
  emailDisabledReason: string | null;
  onCreate: () => void;
  onMassDelivery: () => void;
  onPrintSheets: () => void;
  onEmailSheets: () => void;
  onCancelEmail: () => void;
  onPrintList: () => void;
};

const secondary =
  "inline-flex min-h-11 items-center justify-center gap-2 rounded-[var(--radius-sm)] border border-[var(--military-600)] bg-military-surface px-3 py-2 text-[1rem] font-semibold text-military-action hover:bg-military-subtle focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-military-deep disabled:cursor-not-allowed disabled:opacity-60";

export function PersonalHeader({
  canWrite,
  loading,
  total,
  totalPersonal,
  hasFilters,
  emailBusy,
  emailDisabledReason,
  onCreate,
  onMassDelivery,
  onPrintSheets,
  onEmailSheets,
  onCancelEmail,
  onPrintList,
}: PersonalHeaderProps) {
  const documentsDisabled = loading || totalPersonal === 0;
  return (
    <>
      <header className="flex flex-wrap items-center justify-between gap-3 px-4 py-4">
        <h2
          id="personal-title"
          className="text-[1.953125rem] leading-[1.15] font-semibold text-military-deep"
        >
          Personal subalterno
        </h2>
        {canWrite ? (
          <button
            type="button"
            onClick={onCreate}
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-sm)] bg-military-action px-4 py-2 text-[1rem] font-semibold text-white hover:bg-military-nav focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-military-deep sm:w-auto"
          >
            <Plus className="h-5 w-5 shrink-0" aria-hidden="true" />
            Registrar subalterno
          </button>
        ) : null}
      </header>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-military-border px-4 pb-4">
        <p role="status" className="text-[1rem] text-military-muted">
          {loading && totalPersonal === 0
            ? "Cargando personal…"
            : `${total} subalterno${total === 1 ? "" : "s"}${hasFilters ? " de " + totalPersonal : ""}`}
        </p>
        <div role="group" aria-label="Operaciones de personal" className="flex flex-wrap gap-2">
          {canWrite ? (
            <button
              type="button"
              onClick={onMassDelivery}
              disabled={loading || total === 0}
              className={secondary}
            >
              <ClipboardCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              Entrega masiva
            </button>
          ) : null}
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button type="button" className={secondary}>
                <Printer className="h-5 w-5 shrink-0" aria-hidden="true" />
                Documentos
                <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="border-military-border bg-military-surface">
              <DropdownMenuItem disabled={documentsDisabled} onSelect={onPrintSheets}>
                <Printer className="h-4 w-4" aria-hidden="true" />
                Imprimir hojas de entrega
              </DropdownMenuItem>
              <DropdownMenuItem
                disabled={documentsDisabled || Boolean(emailDisabledReason) || emailBusy}
                onSelect={onEmailSheets}
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                Enviar hojas por correo
              </DropdownMenuItem>
              <DropdownMenuItem disabled={documentsDisabled} onSelect={onPrintList}>
                <Rows3 className="h-4 w-4" aria-hidden="true" />
                Imprimir lista por batería
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          {emailBusy ? (
            <button type="button" onClick={onCancelEmail} className={secondary}>
              Cancelar envío de hojas
            </button>
          ) : null}
        </div>
        {emailBusy || emailDisabledReason ? (
          <p role="status" className="w-full text-[0.8rem] text-military-muted">
            {emailBusy ? "Envío de hojas en curso." : emailDisabledReason}
          </p>
        ) : null}
      </div>
    </>
  );
}
