import { useState } from "react";
import type { RegistroDraft } from "@/types/forms";
import { serializeRegistroDraft } from "./serializeRegistroDraft";

export function useRegistroDraftCloseGuard(
  draft: RegistroDraft,
  saving: boolean,
  onClose: () => void
) {
  const [baseline] = useState(() => serializeRegistroDraft(draft));
  const [confirming, setConfirming] = useState(false);

  function requestClose() {
    if (saving) return;
    if (serializeRegistroDraft(draft) === baseline) {
      onClose();
      return;
    }
    setConfirming(true);
  }

  function cancel() {
    if (!saving) setConfirming(false);
  }

  function discard() {
    if (saving) return;
    setConfirming(false);
    onClose();
  }

  return { confirming, requestClose, cancel, discard };
}
