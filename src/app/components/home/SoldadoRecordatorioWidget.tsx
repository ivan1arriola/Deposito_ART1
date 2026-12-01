"use client";

import { useMemo, useState } from "react";
import { useMediaQuery } from "@/app/hooks/useMediaQuery";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/Dialog";
import { SoldierAvatarIndicators } from "./soldado-widget/SoldierAvatarIndicators";
import { SoldierAvatarAnimationStyles } from "./soldado-widget/SoldierAvatarAnimationStyles";
import { ReminderTaskComposer } from "./soldado-widget/ReminderTaskComposer";
import { ReminderTaskPanel } from "./soldado-widget/ReminderTaskPanel";
import { useWidgetPosition } from "./soldado-widget/useWidgetPosition";
import { useWidgetDrag } from "./soldado-widget/useWidgetDrag";
import { useSoldierDialogue } from "./soldado-widget/useSoldierDialogue";
import { SoldierQuickActions } from "./soldado-widget/SoldierQuickActions";
import { SoldierDialogueBubble } from "./soldado-widget/SoldierDialogueBubble";
import type {
  SoldadoRecordatorioWidgetProps,
  TaskFilter,
  WidgetCorner,
} from "./soldado-widget/types";
import {
  isTaskUrgent,
  sortCompletedTasks,
  sortPendingTasks,
  todayIsoDate,
} from "./soldado-widget/utils";

export function SoldadoRecordatorioWidget({
  tasks,
  loading,
  saving,
  displayName,
  variant = "CLASICO",
  onCreateTask,
  onToggleTask,
  onOpenConfig,
}: SoldadoRecordatorioWidgetProps) {
  const isMobile = useMediaQuery("(max-width: 599.95px)");
  const isDesktop = useMediaQuery("(min-width: 900px)");
  const isLargeDesktop = useMediaQuery("(min-width: 1200px)");
  const isExtraLargeDesktop = useMediaQuery("(min-width: 1536px)");
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const { setCorner, isRightCorner, isTopCorner, resolveLeftBoundary, widgetPositionStyle } =
    useWidgetPosition(isMobile);

  const [open, setOpen] = useState(false);
  const [controlsOpen, setControlsOpen] = useState(false);
  const [showComposer, setShowComposer] = useState(false);
  const [filter, setFilter] = useState<TaskFilter>("PENDIENTES");
  const [titulo, setTitulo] = useState("");
  const [nota, setNota] = useState("");
  const [fechaLimite, setFechaLimite] = useState("");
  const [prioridad, setPrioridad] = useState<"NORMAL" | "URGENTE">("NORMAL");
  const todayKey = todayIsoDate();

  const pendingTasks = useMemo(
    () => tasks.filter((task) => !task.completada).sort(sortPendingTasks),
    [tasks]
  );
  const completedTasks = useMemo(
    () => tasks.filter((task) => task.completada).sort(sortCompletedTasks),
    [tasks]
  );
  const urgentPendingTasks = useMemo(
    () => pendingTasks.filter((task) => isTaskUrgent(task, todayKey)),
    [pendingTasks, todayKey]
  );

  const urgentCount = urgentPendingTasks.length;
  const { activeDialogue, dismissDialogue } = useSoldierDialogue(
    displayName,
    pendingTasks.length,
    urgentCount
  );
  const avatarSize = isMobile
    ? 82
    : isExtraLargeDesktop
      ? 132
      : isLargeDesktop
        ? 120
        : isDesktop
          ? 108
          : 96;

  const canSubmit = !saving && titulo.trim().length >= 2;

  const closePanel = () => {
    setOpen(false);
    setShowComposer(false);
    setFilter("PENDIENTES");
  };

  const openPanel = (initialComposer: boolean) => {
    setOpen(true);
    setShowComposer(initialComposer);
    setControlsOpen(false);
  };

  const openComposer = () => {
    openPanel(true);
  };

  const submit = async () => {
    const titleTrimmed = titulo.trim();
    if (titleTrimmed.length < 2) return;

    await onCreateTask({
      titulo: titleTrimmed,
      nota: nota.trim(),
      fechaLimite: fechaLimite.trim() === "" ? null : fechaLimite.trim(),
      prioridad,
    });

    setTitulo("");
    setNota("");
    setFechaLimite("");
    setPrioridad("NORMAL");
    setShowComposer(false);
    setFilter("PENDIENTES");
  };

  const toggleControls = () => {
    if (open) {
      closePanel();
      setControlsOpen(false);
    } else {
      setControlsOpen((current) => !current);
    }
  };

  const {
    widgetContainerRef,
    isDragging,
    dragPreview,
    handleSoldierPointerDown,
    handleSoldierPointerMove,
    handleSoldierPointerUp,
    handleSoldierPointerCancel,
  } = useWidgetDrag({
    isMobile,
    resolveLeftBoundary,
    onStart: dismissDialogue,
    onTap: toggleControls,
    onDrop: (corner) => {
      setCorner(corner);
      setControlsOpen(false);
    },
  });

  const widgetRuntimePositionStyle = dragPreview
    ? {
        top: dragPreview.top,
        left: dragPreview.left,
        right: "auto" as const,
        bottom: "auto" as const,
      }
    : widgetPositionStyle;

  // WCAG 2.5.7: alternativa al arrastre; las flechas mueven entre las esquinas ya permitidas.
  const handleSoldierKeyDown = (event: React.KeyboardEvent<HTMLButtonElement>) => {
    const horizontal =
      event.key === "ArrowLeft" ? "LEFT" : event.key === "ArrowRight" ? "RIGHT" : null;
    const vertical = event.key === "ArrowUp" ? "TOP" : event.key === "ArrowDown" ? "BOTTOM" : null;
    if (!horizontal && !vertical) return;
    event.preventDefault();
    dismissDialogue();
    setCorner(
      `${vertical ?? (isTopCorner ? "TOP" : "BOTTOM")}_${horizontal ?? (isRightCorner ? "RIGHT" : "LEFT")}` as WidgetCorner
    );
    setControlsOpen(false);
  };

  const handleSoldierClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    dismissDialogue();
    // Accesibilidad por teclado: Space/Enter generan click con detail=0.
    if (event.detail === 0) toggleControls();
  };

  const panelContent = (
    <ReminderTaskPanel
      pendingTasks={pendingTasks}
      completedTasks={completedTasks}
      urgentPendingTasks={urgentPendingTasks}
      filter={filter}
      todayKey={todayKey}
      loading={loading}
      isMobile={isMobile}
      setFilter={setFilter}
      onToggleTask={onToggleTask}
      onOpenConfig={onOpenConfig}
      onOpenComposer={() => setShowComposer(true)}
      closePanel={closePanel}
      composer={
        showComposer ? (
          <ReminderTaskComposer
            titulo={titulo}
            nota={nota}
            fechaLimite={fechaLimite}
            prioridad={prioridad}
            saving={saving}
            canSubmit={canSubmit}
            setTitulo={setTitulo}
            setNota={setNota}
            setFechaLimite={setFechaLimite}
            setPrioridad={setPrioridad}
            onSubmit={submit}
            onCancel={() => setShowComposer(false)}
          />
        ) : null
      }
    />
  );

  return (
    <div
      ref={widgetContainerRef}
      style={{
        position: "fixed",
        zIndex: 360,
        ...widgetRuntimePositionStyle,
        transition:
          isDragging || reduceMotion
            ? "none"
            : "top 0.2s ease, right 0.2s ease, bottom 0.2s ease, left 0.2s ease",
      }}
    >
      <SoldierAvatarAnimationStyles />

      <div
        className={`flex ${isMobile ? "flex-row gap-2" : "flex-col gap-[7px]"} ${
          isRightCorner ? "items-end" : "items-start"
        }`}
      >
        <div className={`relative inline-flex ${isRightCorner ? "self-end" : "self-start"}`}>
          <button
            type="button"
            onClick={handleSoldierClick}
            onKeyDown={handleSoldierKeyDown}
            onPointerDown={handleSoldierPointerDown}
            onPointerMove={handleSoldierPointerMove}
            onPointerUp={handleSoldierPointerUp}
            onPointerCancel={handleSoldierPointerCancel}
            aria-expanded={controlsOpen}
            aria-label="Recordatorios del soldado"
            aria-keyshortcuts="ArrowUp ArrowDown ArrowLeft ArrowRight"
            title="Recordatorios del soldado (toque para acciones, arrastre o flechas del teclado para mover)"
            style={{
              touchAction: "none",
              ...(isDragging
                ? {
                    transform: "scale(1.03)",
                    filter: "drop-shadow(0 0 10px rgba(16, 94, 255, 0.35))",
                  }
                : {}),
            }}
            className="inline-flex cursor-grab items-center justify-center rounded-xl bg-transparent p-0 active:cursor-grabbing focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-ejercito-blue)]"
          >
            <SoldierAvatarIndicators
              avatarSize={avatarSize}
              variant={variant}
              pendingCount={pendingTasks.length}
              urgentCount={urgentCount}
              showDragHandle={isDragging || controlsOpen}
            />
          </button>

          {activeDialogue && !isDragging ? (
            <SoldierDialogueBubble
              message={activeDialogue.message}
              isMobile={isMobile}
              isTopCorner={isTopCorner}
              isRightCorner={isRightCorner}
            />
          ) : null}
        </div>

        {isDragging ? (
          <span className="inline-flex h-6 items-center rounded-full bg-[var(--color-ejercito-blue)] px-2.5 text-xs font-bold text-white shadow-[0_8px_20px_rgba(0,56,133,0.25)]">
            Arrastra a una esquina
          </span>
        ) : null}

        {controlsOpen ? (
          <SoldierQuickActions
            pendingCount={pendingTasks.length}
            urgentCount={urgentCount}
            isMobile={isMobile}
            onOpenTasks={() => openPanel(false)}
            onOpenComposer={openComposer}
          />
        ) : null}
      </div>

      {!isMobile && open ? (
        <div className="relative mt-2 max-h-[72vh] w-[min(26rem,calc(100vw-1.4rem))] overflow-y-auto overscroll-contain rounded-[var(--radius-md)] border border-military-border bg-military-surface shadow-[var(--shadow-sm)]">
          {panelContent}
        </div>
      ) : null}

      {isMobile ? (
        <Dialog
          open={open}
          onOpenChange={(nextOpen) => {
            if (!nextOpen) closePanel();
          }}
        >
          <DialogContent variant="drawer-bottom" aria-label="Recordatorios">
            <DialogTitle className="sr-only">Recordatorios</DialogTitle>
            <DialogDescription className="sr-only">
              Panel de tareas pendientes, urgentes y carga rápida
            </DialogDescription>
            <div className="flex justify-center py-1.5" aria-hidden="true">
              <div className="h-1 w-11 rounded-[var(--radius-xs)] bg-military-control-border" />
            </div>
            {panelContent}
          </DialogContent>
        </Dialog>
      ) : null}
    </div>
  );
}
