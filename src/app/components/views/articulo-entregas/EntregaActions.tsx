"use client";

import { useRef, useState } from "react";
import { MoreVertical, Printer, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  setPendingMenuTrigger,
} from "@/components/ui/DropdownMenu";
import type { EntregaRowProps } from "./EntregaRowProps";

export function EntregaActions({ entrega, isAdmin, onView, onPrint, onDelete }: EntregaRowProps) {
  const id = entrega.articuloEntregaPersonalId;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="primary"
        onClick={() => onView(entrega)}
        aria-label={`Ver detalle de entrega #${id}`}
      >
        Ver detalle
      </Button>
      <Button
        variant="secondary"
        onClick={() => onPrint(entrega)}
        aria-label={`Imprimir constancia de entrega #${id}`}
      >
        <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
        Imprimir
      </Button>
      {isAdmin ? (
        <DropdownMenu open={open} onOpenChange={setOpen}>
          <DropdownMenuTrigger asChild>
            <Button
              ref={triggerRef}
              variant="secondary"
              className="w-11 px-0"
              aria-label={`Más acciones de entrega #${id}`}
            >
              <MoreVertical className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem
              className="text-status-error"
              onSelect={() => {
                setPendingMenuTrigger(triggerRef.current);
                onDelete(entrega);
              }}
            >
              <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Eliminar
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : null}
    </div>
  );
}
