"use client";

import { useMemo, useRef, useState } from "react";
import { ChevronRight, IdCard, Search, User, X } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/Dialog";
import type { Personal, OficialSuboficial } from "@/types/entities";
import { formatUruguayanCi, normalizeCi } from "@/lib/ci";
import { stripDiacritics } from "@/lib/spanish-text";

type GlobalSearchModalProps = {
  open: boolean;
  onClose: () => void;
  personal: Personal[];
  oficialesSuboficiales: OficialSuboficial[];
  onSelectPersona: (ci: string) => void;
};

type SearchResult = {
  ci: string;
  nombreCompleto: string;
  tipo: "OFICIAL" | "SUBOFICIAL" | "SOLDADO";
  rango: string;
};

export function GlobalSearchModal({
  open,
  onClose,
  personal,
  oficialesSuboficiales,
  onSelectPersona,
}: GlobalSearchModalProps) {
  const [query, setQuery] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return [];

    // Normalización: quitar tildes y pasar a minúsculas
    const normalize = (str: string) => stripDiacritics(str).toLowerCase();

    const qNormalized = normalize(q);
    const qNum = q.replace(/[^0-9]/g, "");

    const matches: SearchResult[] = [];

    // Search in Oficiales & Suboficiales
    for (const p of oficialesSuboficiales) {
      const fullName = `${p.nombre1} ${p.nombre2 || ""} ${p.apellido1} ${p.apellido2 || ""}`
        .replace(/\s+/g, " ")
        .trim();
      const fullNameNormalized = normalize(fullName);
      const numCi = normalizeCi(p.ci);

      if (fullNameNormalized.includes(qNormalized) || (qNum && numCi.includes(qNum))) {
        matches.push({
          ci: p.ci,
          nombreCompleto: `${p.nombre1} ${p.apellido1}`,
          tipo: p.tipo,
          rango: p.gradoMando?.abreviacion || p.tipo,
        });
      }
    }

    // Search in Soldados (Personal)
    for (const p of personal) {
      const fullName = `${p.nombre1} ${p.nombre2 || ""} ${p.apellido1} ${p.apellido2 || ""}`
        .replace(/\s+/g, " ")
        .trim();
      const fullNameNormalized = normalize(fullName);
      const numCi = normalizeCi(p.ci);

      if (fullNameNormalized.includes(qNormalized) || (qNum && numCi.includes(qNum))) {
        matches.push({
          ci: p.ci,
          nombreCompleto: `${p.nombre1} ${p.apellido1}`,
          tipo: "SOLDADO",
          rango: p.rango?.abreviacion || "Soldado",
        });
      }
    }

    return matches.slice(0, 8);
  }, [query, personal, oficialesSuboficiales]);

  const handleClose = () => {
    setQuery("");
    onClose();
  };

  const handleSelect = (ci: string) => {
    onSelectPersona(ci);
    handleClose();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleClose();
        }
      }}
    >
      <DialogContent
        variant="search"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          inputRef.current?.focus();
        }}
      >
        <DialogTitle className="sr-only">Buscador de personal</DialogTitle>
        <DialogDescription className="sr-only">
          Busca personal por cédula de identidad o nombre completo para abrir su ficha.
        </DialogDescription>

        <div className="flex flex-col">
          {/* Search Input Bar */}
          <div className="flex items-center gap-2 border-b border-military-border bg-military-surface p-3 sm:gap-3 sm:p-4">
            <Search
              className="h-5 w-5 shrink-0 text-military-muted"
              aria-hidden="true"
            />
            <input
              ref={inputRef}
              type="text"
              aria-label="Buscar por cédula o nombre"
              className="min-h-11 min-w-0 flex-1 rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface px-3 py-2 text-ui-base font-normal text-military-deep placeholder:text-military-muted focus-visible:outline-2 focus-visible:outline-military-focus"
              placeholder="Buscar por cédula o nombre..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="button"
              aria-label="Cerrar buscador"
              onClick={handleClose}
              className="inline-flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-military-muted transition-colors hover:bg-military-subtle focus-visible:outline-2 focus-visible:outline-military-focus motion-reduce:transition-none"
            >
              <X className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* Results Body */}
          <div className="p-3">
            {query.length > 0 && results.length === 0 ? (
              <div className="py-8 text-center text-military-muted break-words">
                <p className="text-ui-base font-normal">
                  No se encontraron resultados para &quot;{query}&quot;
                </p>
              </div>
            ) : results.length > 0 ? (
              <ul className="m-0 flex list-none flex-col gap-1 p-0">
                {results.map((result) => (
                  <li key={result.ci}>
                    <button
                      type="button"
                      onClick={() => handleSelect(result.ci)}
                      className="group flex min-h-11 w-full items-center gap-2 rounded-[var(--radius-sm)] p-3 text-left transition-colors duration-150 hover:bg-military-subtle active:bg-military-canvas focus-visible:outline-2 focus-visible:outline-military-focus motion-reduce:transition-none sm:gap-3"
                    >
                      <span
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] ${
                          result.tipo === "SOLDADO"
                            ? "bg-military-subtle text-military-muted"
                            : "bg-military-deep text-military-accent"
                        }`}
                      >
                        {result.tipo === "SOLDADO" ? (
                          <User className="h-5 w-5 shrink-0" aria-hidden="true" />
                        ) : (
                          <IdCard className="h-5 w-5 shrink-0" aria-hidden="true" />
                        )}
                      </span>

                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center justify-between gap-1">
                          <p className="min-w-0 break-words text-ui-base font-semibold text-military-deep">
                            {result.nombreCompleto}
                          </p>
                          <span className="max-w-full break-words rounded-[var(--radius-xs)] bg-military-subtle px-2 py-1 text-ui-aux font-semibold text-military-muted">
                            {result.rango}
                          </span>
                        </div>
                        <p className="text-ui-aux font-normal tabular-nums text-military-muted">
                          {formatUruguayanCi(result.ci)}
                        </p>
                      </div>

                      <ChevronRight
                        className="h-5 w-5 shrink-0 text-military-muted"
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <div className="text-ui-base font-semibold text-military-deep">
                  Buscador Inteligente
                </div>
                <p className="text-ui-aux font-normal text-military-muted">
                  Empieza a escribir para buscar personal...
                </p>
              </div>
            )}
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-military-border bg-military-subtle px-4 py-3">
            <div className="flex flex-wrap gap-3">
              <div className="flex items-center gap-1.5">
                <span className="text-ui-aux font-semibold text-military-deep">TAB</span>
                <span className="text-ui-aux font-normal text-military-muted">
                  Navegar
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-ui-aux font-semibold text-military-deep">ESC</span>
                <span className="text-ui-aux font-normal text-military-muted">
                  Cerrar
                </span>
              </div>
            </div>
            <div className="text-ui-aux font-semibold text-military-muted">
              G.A. 105mm No. 1
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
