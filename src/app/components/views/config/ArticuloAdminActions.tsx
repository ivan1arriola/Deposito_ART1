import { MoreVertical, Pencil, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  setPendingMenuTrigger,
} from "@/components/ui/DropdownMenu";
import type { Articulo } from "@/types/entities";
import type { ArticuloEditingProps } from "./ArticuloEditingProps";

type ArticuloAdminActionsProps = Pick<
  ArticuloEditingProps,
  | "isAdmin"
  | "onEditArticuloIdChange"
  | "onEditArticuloNombreChange"
  | "onEditArticuloTipoChange"
  | "onDeleteArticulo"
> & { articulo: Articulo };

export function ArticuloAdminActions(props: ArticuloAdminActionsProps) {
  const { articulo } = props;
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const suppressCloseFocusRef = useRef(false);
  const didToggleRef = useRef(false);
  const [open, setOpen] = useState(false);
  if (!props.isAdmin) return null;

  const run = (action: () => void) => () => {
    suppressCloseFocusRef.current = true;
    setPendingMenuTrigger(triggerRef.current);
    setOpen(false);
    action();
  };

  return (
    <DropdownMenu
      open={open}
      onOpenChange={(next) => {
        // Radix emite pointerdown y click: el indicador evita reabrir/cerrar dos veces.
        didToggleRef.current = true;
        setOpen(next);
        queueMicrotask(() => {
          didToggleRef.current = false;
        });
      }}
    >
      <DropdownMenuTrigger asChild>
        <Button
          variant="secondary"
          ref={triggerRef}
          type="button"
          aria-haspopup="menu"
          aria-expanded={open}
          onClick={() => {
            if (didToggleRef.current) {
              didToggleRef.current = false;
              return;
            }
            setOpen((prev) => !prev);
          }}
          aria-label={`Más acciones para ${articulo.nombre}`}
          className="min-w-11 px-0"
        >
          <MoreVertical className="h-5 w-5" aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        onCloseAutoFocus={(event) => {
          if (suppressCloseFocusRef.current) {
            event.preventDefault();
            suppressCloseFocusRef.current = false;
          }
        }}
      >
        <DropdownMenuItem
          onSelect={run(() => {
            props.onEditArticuloIdChange(articulo.articuloId);
            props.onEditArticuloNombreChange(articulo.nombre);
            props.onEditArticuloTipoChange(articulo.tipo);
          })}
        >
          <Pencil className="h-4 w-4 shrink-0" aria-hidden="true" />
          Editar
        </DropdownMenuItem>
        <DropdownMenuItem
          className="text-status-error data-[highlighted]:text-status-error"
          onSelect={run(() => props.onDeleteArticulo(articulo.articuloId))}
        >
          <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
          Eliminar
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
