"use client";

import { Move } from "lucide-react";
import { useMemo, useState } from "react";
import { useMediaQuery } from "@/app/hooks/useMediaQuery";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/Dialog";
import { RenderSoldadoAvatar } from "./soldado-avatar/RenderSoldadoAvatar";
import { ReminderTaskComposer } from "./soldado-widget/ReminderTaskComposer";
import { ReminderTaskPanel } from "./soldado-widget/ReminderTaskPanel";
import { useWidgetPosition } from "./soldado-widget/useWidgetPosition";
import { useWidgetDrag } from "./soldado-widget/useWidgetDrag";
import { useSoldierDialogue } from "./soldado-widget/useSoldierDialogue";
import { SoldierQuickActions } from "./soldado-widget/SoldierQuickActions";
import { SoldierDialogueBubble } from "./soldado-widget/SoldierDialogueBubble";
import type { SoldadoRecordatorioWidgetProps, TaskFilter } from "./soldado-widget/types";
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
  const badgeSize = Math.max(20, Math.round(avatarSize * 0.24));
  const badgeFontSize = Math.max(11, Math.round(avatarSize * 0.13));
  const urgentPillHeight = Math.max(18, Math.round(avatarSize * 0.22));
  const urgentPillFontSize = Math.max(9, Math.round(avatarSize * 0.1));
  const urgentPillMinWidth = Math.max(40, Math.round(avatarSize * 0.52));
  const urgentIndicatorLabel = urgentCount > 99 ? "Urg 99+" : `Urg ${urgentCount}`;
  const dragHandleSize = Math.max(20, Math.round(avatarSize * 0.24));
  const dragHandleIconSize = Math.max(14, Math.round(avatarSize * 0.17));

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
        transition: isDragging
          ? "none"
          : "top 0.2s ease, right 0.2s ease, bottom 0.2s ease, left 0.2s ease",
      }}
    >
      <style>{`
        @keyframes soldier-float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }

        @keyframes soldier-shadow-sway {
          0%, 100% { transform: scaleX(1); opacity: 0.78; }
          50% { transform: scaleX(0.9); opacity: 0.52; }
        }

        @keyframes soldier-eye-blink {
          0%, 44%, 47%, 74%, 77%, 100% { transform: scaleY(1); }
          45% { transform: scaleY(0.7); }
          46% { transform: scaleY(0.45); }
          75% { transform: scaleY(0.72); }
          76% { transform: scaleY(0.5); }
        }

        @keyframes soldier-breath {
          0%, 100% { transform: scaleY(1); }
          50% { transform: scaleY(1.02); }
        }

        @keyframes soldier-head-bob {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-0.8px); }
        }

        @keyframes soldier-arm-left {
          0%, 100% { transform: rotate(2deg); }
          50% { transform: rotate(8deg) translateY(-1px); }
        }

        @keyframes soldier-arm-right {
          0%, 100% { transform: rotate(-2deg); }
          50% { transform: rotate(-8deg) translateY(-1px); }
        }

        @keyframes soldier-leg-left {
          0%, 100% { transform: rotate(1deg); }
          50% { transform: rotate(-2deg) translateY(-1px); }
        }

        @keyframes soldier-leg-right {
          0%, 100% { transform: rotate(-1deg); }
          50% { transform: rotate(2deg) translateY(-1px); }
        }

        .soldier-avatar {
          transform-origin: center bottom;
        }

        .soldier-float {
          animation: soldier-float 2.1s ease-in-out infinite;
        }

        .soldier-shadow {
          animation: soldier-shadow-sway 2.1s ease-in-out infinite;
        }

        .soldier-eye {
          transform-box: fill-box;
          transform-origin: center center;
          animation: soldier-eye-blink 4.8s ease-in-out infinite;
        }

        .soldier-body-wrap {
          transform-box: fill-box;
          transform-origin: center center;
          transform: translateY(6px) scale(0.9, 0.99);
        }

        .soldier-body {
          transform-origin: center center;
          animation: soldier-breath 2.3s ease-in-out infinite;
        }

        .soldier-head-wrap {
          transform-box: fill-box;
          transform-origin: center center;
          transform: translateY(-6px) scale(1.02);
        }

        .soldier-head {
          transform-origin: center 110px;
          animation: soldier-head-bob 2.3s ease-in-out infinite;
        }

        .soldier-arm-left {
          transform-box: fill-box;
          transform-origin: top center;
          animation: soldier-arm-left 2.2s ease-in-out infinite;
        }

        .soldier-arm-right {
          transform-box: fill-box;
          transform-origin: top center;
          animation: soldier-arm-right 2.2s ease-in-out infinite;
        }

        .soldier-leg-left {
          transform-box: fill-box;
          transform-origin: top center;
          animation: soldier-leg-left 2.1s ease-in-out infinite;
        }

        .soldier-leg-right {
          transform-box: fill-box;
          transform-origin: top center;
          animation: soldier-leg-right 2.1s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .soldier-float,
          .soldier-shadow,
          .soldier-eye,
          .soldier-body-wrap,
          .soldier-body,
          .soldier-head-wrap,
          .soldier-head,
          .soldier-arm-left,
          .soldier-arm-right,
          .soldier-leg-left,
          .soldier-leg-right {
            animation: none !important;
          }
        }
      `}</style>

      <div
        className={`flex ${isMobile ? "flex-row gap-2" : "flex-col gap-[7px]"} ${
          isRightCorner ? "items-end" : "items-start"
        }`}
      >
        <div className={`relative inline-flex ${isRightCorner ? "self-end" : "self-start"}`}>
          <button
            type="button"
            onClick={handleSoldierClick}
            onPointerDown={handleSoldierPointerDown}
            onPointerMove={handleSoldierPointerMove}
            onPointerUp={handleSoldierPointerUp}
            onPointerCancel={handleSoldierPointerCancel}
            aria-expanded={controlsOpen}
            aria-label="Recordatorios del soldado"
            title="Recordatorios del soldado (toque para acciones, arrastre para mover)"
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
            <span className="relative inline-flex items-end">
              <span className="relative inline-flex">
                <RenderSoldadoAvatar size={avatarSize} variant={variant} />
                {pendingTasks.length > 0 ? (
                  <span
                    style={{
                      fontSize: badgeFontSize,
                      minWidth: badgeSize,
                      height: badgeSize,
                    }}
                    className={`absolute bottom-[6%] right-[6%] inline-flex items-center justify-center rounded-full px-1 font-extrabold leading-none text-white shadow-[0_0_0_2px_rgba(240,244,234,0.97),0_6px_14px_rgba(17,31,20,0.22)] ${
                      urgentCount > 0
                        ? "bg-[var(--color-ejercito-red)]"
                        : "bg-[var(--color-ejercito-blue)]"
                    }`}
                  >
                    {pendingTasks.length}
                  </span>
                ) : null}
              </span>
              {urgentCount > 0 ? (
                <span
                  style={{
                    top: Math.round(-avatarSize * 0.02),
                    right: Math.round(-avatarSize * 0.08),
                    height: urgentPillHeight,
                    minWidth: urgentPillMinWidth,
                    fontSize: urgentPillFontSize,
                    borderRadius: Math.round(urgentPillHeight / 2),
                  }}
                  className="absolute inline-flex items-center justify-center border border-[rgba(153,27,27,0.42)] bg-[rgba(255,245,245,0.96)] px-1.5 font-extrabold leading-none text-[#7f1d1d]"
                >
                  {urgentIndicatorLabel}
                </span>
              ) : null}
              {isDragging || controlsOpen ? (
                <span
                  style={{
                    left: Math.round(-avatarSize * 0.07),
                    bottom: Math.round(-avatarSize * 0.05),
                    width: dragHandleSize,
                    height: dragHandleSize,
                  }}
                  className="absolute inline-flex items-center justify-center rounded-full border border-white/30 bg-[rgba(18,22,16,0.78)] text-white/90"
                  aria-hidden="true"
                >
                  <Move size={dragHandleIconSize} aria-hidden="true" />
                </span>
              ) : null}
            </span>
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
