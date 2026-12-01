"use client";

import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { StateMessage } from "@/components/ui/StateMessage";
import { CatalogoSieCurrent } from "./catalogo-sie/CatalogoSieCurrent";
import { CatalogoSieUpload } from "./catalogo-sie/CatalogoSieUpload";
import { useCatalogoSie } from "./catalogo-sie/useCatalogoSie";

export function CatalogoSieView({ isAdmin }: { isAdmin: boolean }) {
  const {
    metadata,
    vista,
    loading,
    uploading,
    hasLoaded,
    error,
    notice,
    setError,
    refresh,
    publish,
  } = useCatalogoSie();
  return (
    <div className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
      <ScreenHeader
        title="CATÁLOGO DEL SIE"
        description="Consulta el catálogo de referencia del depósito. Sus cantidades no se incorporan a las existencias ni modifican operaciones de inventario."
        actions={
          <Button
            variant="secondary"
            onClick={() => void refresh()}
            busy={loading}
            disabled={uploading}
          >
            <RefreshCw aria-hidden="true" className="h-4 w-4" />
            Actualizar
          </Button>
        }
      />

      {error ? (
        <div className="space-y-2">
          <StateMessage kind="error">{error}</StateMessage>
          {metadata && !vista ? (
            <p className="text-ui-aux text-military-muted">
              Puedes descargar el original aunque no se haya podido cargar la vista previa.
            </p>
          ) : null}
        </div>
      ) : null}

      {notice ? (
        <p
          role="status"
          className="rounded-[var(--radius-sm)] border border-status-success bg-status-success-soft px-3 py-2 text-ui-base text-status-success"
        >
          {notice}
        </p>
      ) : null}

      {isAdmin ? (
        <CatalogoSieUpload
          disabled={loading || !hasLoaded}
          uploading={uploading}
          publish={publish}
        />
      ) : null}

      {metadata ? (
        <CatalogoSieCurrent metadata={metadata} vista={vista} onError={setError} />
      ) : hasLoaded ? (
        <StateMessage>
          Todavía no hay un catálogo del SIE publicado.{" "}
          {isAdmin
            ? "Puedes subirlo desde «Subir o reemplazar catálogo»."
            : "Solicita a un administrador que lo publique."}
        </StateMessage>
      ) : loading ? (
        <p role="status" className="text-ui-base text-military-muted">
          Cargando catálogo del SIE...
        </p>
      ) : null}
    </div>
  );
}
