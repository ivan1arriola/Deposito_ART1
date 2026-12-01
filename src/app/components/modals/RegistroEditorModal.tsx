"use client";

import { useState } from "react";
import { RegistroEditorSession } from "./RegistroEditorSession";
import type { RegistroEditorModalProps } from "./RegistroEditorModalProps";

export function RegistroEditorModal({ draft, ...props }: RegistroEditorModalProps) {
  const [destinatarioSearch, setDestinatarioSearch] = useState("");

  if (!draft) return null;

  return (
    <RegistroEditorSession
      key={`${draft.modo}:${draft.registroId ?? ""}`}
      {...props}
      draft={draft}
      destinatarioSearch={destinatarioSearch}
      onQueryChange={setDestinatarioSearch}
    />
  );
}
