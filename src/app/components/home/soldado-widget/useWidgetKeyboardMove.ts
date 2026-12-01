"use client";

import type { KeyboardEvent } from "react";
import type { WidgetCorner } from "./types";

type Position = {
  isTopCorner: boolean;
  isRightCorner: boolean;
  setCorner: (corner: WidgetCorner) => void;
};

// WCAG 2.5.7: alternativa al arrastre; las flechas mueven entre las esquinas ya permitidas.
export function useWidgetKeyboardMove(
  { isTopCorner, isRightCorner, setCorner }: Position,
  onMove: () => void
) {
  return (event: KeyboardEvent<HTMLButtonElement>) => {
    const horizontal =
      event.key === "ArrowLeft" ? "LEFT" : event.key === "ArrowRight" ? "RIGHT" : null;
    const vertical = event.key === "ArrowUp" ? "TOP" : event.key === "ArrowDown" ? "BOTTOM" : null;
    if (!horizontal && !vertical) return;
    event.preventDefault();
    const row = vertical ?? (isTopCorner ? "TOP" : "BOTTOM");
    const column = horizontal ?? (isRightCorner ? "RIGHT" : "LEFT");
    setCorner(`${row}_${column}` as WidgetCorner);
    onMove();
  };
}
