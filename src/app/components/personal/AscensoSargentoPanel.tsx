"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

type AscensoSargentoPanelProps = {
  ci: string;
  busy: boolean;
  onContinue: (ci: string, adminPassword: string) => void;
  onPrintDeliverySheet: (ci: string) => boolean;
};

export function AscensoSargentoPanel({
  ci,
  busy,
  onContinue,
  onPrintDeliverySheet,
}: AscensoSargentoPanelProps) {
  const [adminPassword, setAdminPassword] = useState("");
  const [printedOnce, setPrintedOnce] = useState(false);

  return (
    <section className="mt-4 rounded-[var(--radius-md)] border border-status-warning bg-status-warning-soft p-3">
      <h4 className="text-ui-h4 font-semibold text-status-warning">Ascenso a Sargento Primero</h4>
      <p className="mt-1 text-ui-base text-military-deep">
        La impresión de hoja es opcional antes del ascenso.
      </p>
      <p className="mt-1 text-ui-base font-semibold text-status-warning">
        Importante: cuando el ascenso finalice, ya no podrás imprimir esta hoja previa.
      </p>
      <form
        className="mt-3 grid min-w-0 gap-3"
        onSubmit={(event) => {
          event.preventDefault();
          const trimmed = adminPassword.trim();
          if (busy || !trimmed) return;
          onContinue(ci, trimmed);
        }}
      >
        <label className="block min-w-0">
          <span className="block text-ui-base font-semibold text-military-deep">
            Contraseña de administrador
          </span>
          <Input
            name="adminPassword"
            type="password"
            autoComplete="current-password"
            value={adminPassword}
            onChange={(event) => setAdminPassword(event.target.value)}
            disabled={busy}
            required
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              const opened = onPrintDeliverySheet(ci);
              if (opened) setPrintedOnce(true);
            }}
            disabled={busy}
          >
            {printedOnce ? "Reimprimir hoja" : "Imprimir hoja"}
          </Button>
          <Button type="submit" variant="danger" busy={busy} disabled={!adminPassword.trim()}>
            Continuar ascenso
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setAdminPassword("");
              setPrintedOnce(false);
            }}
            disabled={busy}
          >
            Reiniciar
          </Button>
        </div>
      </form>
    </section>
  );
}
