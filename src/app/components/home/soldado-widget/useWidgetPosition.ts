"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useMediaQuery } from "@/app/hooks/useMediaQuery";
import type { WidgetCorner } from "./types";
import { isWidgetCorner, WIDGET_CORNER_STORAGE_KEY } from "./utils";

export function useWidgetPosition(isMobile: boolean) {
  const [corner, setCorner] = useState<WidgetCorner>(() => {
    if (typeof window === "undefined") return "BOTTOM_LEFT";
    const storedCorner = window.localStorage.getItem(WIDGET_CORNER_STORAGE_KEY);
    return isWidgetCorner(storedCorner) ? storedCorner : "BOTTOM_LEFT";
  });
  const reduceMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const positionTransition = reduceMotion
    ? "none"
    : "top 0.2s ease, right 0.2s ease, bottom 0.2s ease, left 0.2s ease";
  const isRightCorner = corner === "TOP_RIGHT" || corner === "BOTTOM_RIGHT";
  const isTopCorner = corner === "TOP_LEFT" || corner === "TOP_RIGHT";

  const resolveLeftBoundary = useCallback(
    (viewportPadding: number) => {
      if (typeof window === "undefined") return viewportPadding;
      const sidebar = document.querySelector<HTMLElement>('[data-home-sidebar="true"]');
      if (!sidebar) return viewportPadding;

      const sidebarStyles = window.getComputedStyle(sidebar);
      if (sidebarStyles.display === "none" || sidebarStyles.visibility === "hidden") {
        return viewportPadding;
      }

      const sidebarRect = sidebar.getBoundingClientRect();
      if (sidebarRect.width <= 0 || sidebarRect.right <= 0) {
        return viewportPadding;
      }

      const gapToSidebar = isMobile ? viewportPadding : 10;
      return Math.max(viewportPadding, Math.ceil(sidebarRect.right + gapToSidebar));
    },
    [isMobile]
  );

  const sideOffset = isMobile ? 10 : 24;
  const verticalOffset = isMobile ? 14 : 24;
  const [leftBoundary, setLeftBoundary] = useState(sideOffset);

  useEffect(() => {
    const syncLeftBoundary = () => {
      setLeftBoundary(resolveLeftBoundary(sideOffset));
    };

    syncLeftBoundary();
    window.addEventListener("resize", syncLeftBoundary);

    const sidebar = document.querySelector<HTMLElement>('[data-home-sidebar="true"]');
    const observer =
      typeof ResizeObserver !== "undefined" && sidebar
        ? new ResizeObserver(syncLeftBoundary)
        : null;
    if (observer && sidebar) {
      observer.observe(sidebar);
    }

    return () => {
      window.removeEventListener("resize", syncLeftBoundary);
      observer?.disconnect();
    };
  }, [sideOffset, resolveLeftBoundary]);

  const widgetPositionStyle = useMemo(
    () => ({
      ...(corner === "TOP_LEFT" || corner === "TOP_RIGHT"
        ? { top: verticalOffset }
        : { bottom: verticalOffset }),
      ...(corner === "TOP_LEFT" || corner === "BOTTOM_LEFT"
        ? { left: leftBoundary }
        : { right: sideOffset }),
    }),
    [corner, leftBoundary, sideOffset, verticalOffset]
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(WIDGET_CORNER_STORAGE_KEY, corner);
  }, [corner]);

  return {
    setCorner,
    isRightCorner,
    isTopCorner,
    resolveLeftBoundary,
    widgetPositionStyle,
    positionTransition,
  };
}
