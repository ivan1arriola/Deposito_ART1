import { Check, Pencil, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/Button";

const variants = {
  edit: "secondary",
  delete: "danger",
  ok: "primary",
  neutral: "secondary",
} as const;

const icons = {
  edit: Pencil,
  trash: Trash2,
  check: Check,
  x: X,
} as const;

const defaultIcons = {
  edit: "edit",
  delete: "trash",
  ok: "check",
  neutral: "x",
} as const;

export function SmallActionButton(props: {
  text: string;
  tone: "edit" | "delete" | "ok" | "neutral";
  onClick: () => void;
  className?: string;
  icon?: "edit" | "trash" | "check" | "x";
}) {
  const Icon = icons[props.icon ?? defaultIcons[props.tone]];

  return (
    <Button variant={variants[props.tone]} onClick={props.onClick} className={props.className}>
      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{props.text}</span>
    </Button>
  );
}
