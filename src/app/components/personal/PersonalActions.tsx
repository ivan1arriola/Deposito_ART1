"use client";

import { useId, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  setPendingMenuTrigger,
} from "@/components/ui/DropdownMenu";

type PersonalActionsProps = {
  layout?: "mobile" | "desktop";
  canWrite: boolean;
  editing: boolean;
  tallasOpen: boolean;
  personLabel?: string;
  onToggleEdit: () => void;
  onDelete: () => void;
  onToggleTallas?: () => void;
  onEntrega: () => void;
  onDevolucion: () => void;
  onObservacion: () => void;
  onViewMoves: () => void;
  onOpenProfile: () => void;
  onOpenSheet: () => void;
};

const actionClass =
  "inline-flex min-h-11 shrink-0 items-center whitespace-nowrap rounded-[var(--radius-sm)] px-1.5 text-ui-aux font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-military-deep";

export function PersonalActions({
  layout = "desktop",
  canWrite,
  editing,
  tallasOpen,
  personLabel,
  onToggleEdit,
  onDelete,
  onToggleTallas,
  onEntrega,
  onDevolucion,
  onObservacion,
  onViewMoves,
  onOpenProfile,
  onOpenSheet,
}: PersonalActionsProps) {
  const actions: PersonalAction[] = [
    ...(onToggleTallas
      ? [{ label: tallasOpen ? "Ocultar tallas" : "Ver tallas", onSelect: onToggleTallas }]
      : []),
    { label: "Ver movimientos", onSelect: onViewMoves },
    { label: "Hoja de entrega", onSelect: onOpenSheet },
    ...(canWrite
      ? [
          { label: "Devolución", onSelect: onDevolucion },
          { label: "Observación", onSelect: onObservacion },
          { label: editing ? "Cancelar edición" : "Editar", onSelect: onToggleEdit },
          { label: "Borrar", onSelect: onDelete, danger: true },
        ]
      : []),
  ];

  return (
    <div
      className={
        layout === "mobile"
          ? `grid items-center gap-2 ${canWrite ? "grid-cols-[minmax(0,1fr)_minmax(0,1fr)_44px]" : "grid-cols-[minmax(0,1fr)_44px]"}`
          : "flex flex-wrap items-center gap-1"
      }
    >
      <Button
        variant="secondary"
        className="min-w-0 !px-1.5 !text-ui-aux"
        onClick={onOpenProfile}
        aria-label={personLabel ? "Ver ficha de " + personLabel : undefined}
      >
        Ver ficha
      </Button>
      {canWrite ? (
        <Button
          className="min-w-0 !px-1.5 !text-ui-aux"
          onClick={onEntrega}
          aria-label={personLabel ? "Entrega a " + personLabel : undefined}
        >
          Entrega
        </Button>
      ) : null}
      <PersonalActionsMenu actions={actions} personLabel={personLabel} />
    </div>
  );
}

type PersonalAction = { label: string; onSelect: () => void; danger?: boolean };

function PersonalActionsMenu({
  actions,
  personLabel,
}: {
  actions: PersonalAction[];
  personLabel?: string;
}) {
  const menuId = useId();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const didToggleRef = useRef(false);
  const suppressCloseFocusRef = useRef(false);

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(nextOpen) => {
        didToggleRef.current = true;
        setOpen(nextOpen);
        queueMicrotask(() => {
          didToggleRef.current = false;
        });
      }}
    >
      <DropdownMenuTrigger asChild>
        <button
          ref={triggerRef}
          id={menuId + "-trigger"}
          type="button"
          aria-label={personLabel ? "Más acciones para " + personLabel : "Más acciones"}
          aria-haspopup="menu"
          aria-expanded={open}
          aria-controls={open ? menuId : undefined}
          onClick={() => {
            if (didToggleRef.current) {
              didToggleRef.current = false;
              return;
            }
            setOpen((prev) => !prev);
          }}
          className={
            actionClass +
            " min-w-11 justify-center border border-military-control-border bg-military-surface text-military-deep hover:bg-military-subtle"
          }
        >
          <span aria-hidden="true" className="text-ui-base leading-none">
            ···
          </span>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        id={menuId}
        aria-labelledby={menuId + "-trigger"}
        align="end"
        onCloseAutoFocus={(event) => {
          if (suppressCloseFocusRef.current) {
            event.preventDefault();
            suppressCloseFocusRef.current = false;
          }
        }}
      >
        {actions.map(({ label, onSelect, danger }) => (
          <DropdownMenuItem
            key={label}
            onSelect={() => {
              suppressCloseFocusRef.current = true;
              setPendingMenuTrigger(triggerRef.current);
              setOpen(false);
              onSelect();
            }}
            className={`min-h-[44px] ${
              danger ? "text-status-error data-[highlighted]:text-status-error" : ""
            }`}
          >
            {label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
