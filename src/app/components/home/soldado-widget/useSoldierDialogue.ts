"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ActiveSoldierDialogue, SoldierDialogueKind } from "./types";
import { normalizeFirstName, SOLDIER_DIALOGUES } from "./utils";

export function useSoldierDialogue(
  displayName: string | null | undefined,
  pendingCount: number,
  urgentCount: number
) {
  const [activeDialogue, setActiveDialogue] = useState<ActiveSoldierDialogue | null>(null);
  const initialDialogueShownRef = useRef(false);
  const displayFirstName = normalizeFirstName(displayName);

  const triggerDialogue = useCallback(
    (kind: SoldierDialogueKind) => {
      const definition = SOLDIER_DIALOGUES[kind];
      const message = definition.buildMessage({
        displayName: displayFirstName,
        now: new Date(),
        pendingCount,
        urgentCount,
      });
      if (!message) return;

      setActiveDialogue({
        kind,
        message,
      });
    },
    [displayFirstName, pendingCount, urgentCount]
  );

  const dismissDialogue = useCallback(() => {
    setActiveDialogue(null);
  }, []);

  useEffect(() => {
    if (initialDialogueShownRef.current) return;
    initialDialogueShownRef.current = true;
    const greetingTimerId = window.setTimeout(() => {
      triggerDialogue(pendingCount > 0 ? "TASKS_TO_DO" : "TIME_GREETING");
    }, 80);
    return () => window.clearTimeout(greetingTimerId);
  }, [pendingCount, triggerDialogue]);

  useEffect(() => {
    if (!activeDialogue) return;
    const timeout = window.setTimeout(dismissDialogue, 6000);
    return () => window.clearTimeout(timeout);
  }, [activeDialogue, dismissDialogue]);

  return { activeDialogue, dismissDialogue };
}
