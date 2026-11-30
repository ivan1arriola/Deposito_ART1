"use client";

import { useRef, useState } from "react";
import type { PointerEvent } from "react";
import type { WidgetCorner } from "./types";
import { clampWidgetPosition, resolveCornerFromPoint, WIDGET_DRAG_THRESHOLD_PX } from "./utils";

type WidgetPointer = Pick<
  PointerEvent<HTMLButtonElement>,
  "button" | "pointerId" | "clientX" | "clientY" | "currentTarget"
>;

type DragState = {
  pointerId: number;
  startX: number;
  startY: number;
  moved: boolean;
  offsetX: number;
  offsetY: number;
  widgetWidth: number;
  widgetHeight: number;
};

type WidgetDragOptions = {
  isMobile: boolean;
  resolveLeftBoundary: (padding: number) => number;
  onStart: () => void;
  onTap: () => void;
  onDrop: (corner: WidgetCorner) => void;
};

function boundedPosition(event: WidgetPointer, state: DragState, padding: number, minLeft: number) {
  return clampWidgetPosition(
    { left: event.clientX - state.offsetX, top: event.clientY - state.offsetY },
    { width: state.widgetWidth, height: state.widgetHeight },
    { width: window.innerWidth, height: window.innerHeight },
    padding,
    { minLeft }
  );
}

export function useWidgetDrag({
  isMobile,
  resolveLeftBoundary,
  onStart,
  onTap,
  onDrop,
}: WidgetDragOptions) {
  const widgetContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<DragState | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragPreview, setDragPreview] = useState<{ left: number; top: number } | null>(null);

  const padding = isMobile ? 8 : 12;
  const position = (event: WidgetPointer, state: DragState) =>
    boundedPosition(event, state, padding, resolveLeftBoundary(padding));

  const reset = (event: WidgetPointer) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDragPreview(null);
    setIsDragging(false);
    dragStateRef.current = null;
  };

  const handleSoldierPointerDown = (event: WidgetPointer) => {
    if (event.button !== 0) return;
    onStart();
    const rect = widgetContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragStateRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      moved: false,
      offsetX: event.clientX - rect.left,
      offsetY: event.clientY - rect.top,
      widgetWidth: rect.width,
      widgetHeight: rect.height,
    };
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handleSoldierPointerMove = (event: WidgetPointer) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;
    const distance = Math.hypot(event.clientX - state.startX, event.clientY - state.startY);
    if (distance < WIDGET_DRAG_THRESHOLD_PX) return;
    state.moved = true;
    setIsDragging(true);
    setDragPreview(position(event, state));
  };

  const handleSoldierPointerUp = (event: WidgetPointer) => {
    const state = dragStateRef.current;
    if (!state || state.pointerId !== event.pointerId) return;
    if (state.moved) {
      const dropped = position(event, state);
      onDrop(
        resolveCornerFromPoint(
          dropped.left + state.widgetWidth / 2,
          dropped.top + state.widgetHeight / 2,
          window.innerWidth,
          window.innerHeight
        )
      );
    } else {
      onTap();
    }
    reset(event);
  };

  return {
    widgetContainerRef,
    isDragging,
    dragPreview,
    handleSoldierPointerDown,
    handleSoldierPointerMove,
    handleSoldierPointerUp,
    handleSoldierPointerCancel: reset,
  };
}
