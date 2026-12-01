"use client";

import { ChevronDown, ClipboardCheck, Mail, Plus, Printer, Rows3 } from "lucide-react";
import { Button } from "@/components/ui/Button";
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
      <header className="flex flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-4">
        <h2
          id="personal-title"
          className="text-ui-h3 font-semibold text-military-deep @min-[53rem]:text-ui-h2"
        >
          Personal subalterno
        </h2>
        <p role="status" className="w-full text-ui-aux text-military-muted @min-[53rem]:w-auto">
          {loading && totalPersonal === 0
            ? "Cargando personal…"
            : `${total} subalterno${total === 1 ? "" : "s"}${hasFilters ? " de " + totalPersonal : ""}`}
        </p>
        {canWrite ? (
          <Button type="button" onClick={onCreate} className="w-full @min-[53rem]:w-auto">
            <Plus className="h-5 w-5 shrink-0" aria-hidden="true" />
            Registrar subalterno
          </Button>
        ) : null}
      </header>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-military-border px-3 py-3 sm:px-4">
        <div
          role="group"
          aria-label="Operaciones de personal"
          className="flex w-full flex-wrap gap-2 @min-[53rem]:w-auto"
        >
          {canWrite ? (
            <Button
              type="button"
              onClick={onMassDelivery}
              disabled={loading || total === 0}
              variant="secondary"
              className="min-w-0 flex-1 @min-[53rem]:flex-none"
            >
              <ClipboardCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
              Entrega masiva
            </Button>
          ) : null}
          <PersonalDocumentsMenu
            documentsDisabled={documentsDisabled}
            emailBusy={emailBusy}
            emailDisabledReason={emailDisabledReason}
            onPrintSheets={onPrintSheets}
            onEmailSheets={onEmailSheets}
            onPrintList={onPrintList}
          />
          {emailBusy ? (
            <Button
              type="button"
              onClick={onCancelEmail}
              variant="secondary"
              className="min-w-0 flex-1 @min-[53rem]:flex-none"
            >
              Cancelar envío de hojas
            </Button>
          ) : null}
        </div>
        {emailBusy || emailDisabledReason ? (
          <p role="status" className="w-full text-ui-aux text-military-muted">
            {emailBusy ? "Envío de hojas en curso." : emailDisabledReason}
          </p>
        ) : null}
      </div>
    </>
  );
}

function PersonalDocumentsMenu({
  documentsDisabled,
  emailBusy,
  emailDisabledReason,
  onPrintSheets,
  onEmailSheets,
  onPrintList,
}: Pick<
  PersonalHeaderProps,
  "emailBusy" | "emailDisabledReason" | "onPrintSheets" | "onEmailSheets" | "onPrintList"
> & { documentsDisabled: boolean }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="secondary"
          className="min-w-0 flex-1 @min-[53rem]:flex-none"
        >
          <Printer className="h-5 w-5 shrink-0" aria-hidden="true" />
          Documentos
          <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Button>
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
  );
}
