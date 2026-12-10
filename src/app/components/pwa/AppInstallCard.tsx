"use client";

import { useCallback, useMemo, useState, useSyncExternalStore } from "react";

type InstallState = "loading" | "available" | "installed" | "manual";

const DISMISS_KEY = "pwa-install-card-dismissed";

type InstallEnvironment = Readonly<{
  mobile: boolean | null;
  dismissed: boolean;
  standalone: boolean;
}>;

const SERVER_ENVIRONMENT: InstallEnvironment = {
  mobile: null,
  dismissed: false,
  standalone: false,
};

const getServerEnvironment = () => SERVER_ENVIRONMENT;

function createInstallEnvironment() {
  let snapshot = SERVER_ENVIRONMENT;
  return {
    getSnapshot: () => snapshot,
    refresh(browser: Window) {
      const navigator = browser.navigator;
      const wasDismissed = browser.localStorage.getItem(DISMISS_KEY) === "1";
      const next: InstallEnvironment = {
        mobile: /android|iphone|ipad|ipod/i.test(navigator.userAgent),
        dismissed: snapshot.dismissed || wasDismissed,
        standalone:
          browser.matchMedia("(display-mode: standalone)").matches ||
          ("standalone" in navigator && Boolean(navigator.standalone)),
      };
      if (
        next.mobile !== snapshot.mobile ||
        next.dismissed !== snapshot.dismissed ||
        next.standalone !== snapshot.standalone
      ) {
        snapshot = next;
      }
      return snapshot;
    },
  };
}

function shouldHideInstallCard(
  environment: InstallEnvironment,
  dismissed: boolean,
  state: InstallState
) {
  return environment.dismissed || environment.standalone || dismissed || state === "installed";
}

type AppInstallCardProps = {
  compact?: boolean;
};

export function AppInstallCard({ compact = false }: AppInstallCardProps) {
  const [installEvent, setInstallEvent] = useState<BeforeInstallPromptEvent | null>(null);
  const [installState, setInstallState] = useState<InstallState>("loading");
  const [installing, setInstalling] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [environment] = useState(createInstallEnvironment);

  const subscribeToInstall = useCallback(
    (notify: () => void) => {
      if (environment.refresh(window).standalone) {
        notify();
        return () => undefined;
      }

      const handleBeforeInstallPrompt = (event: Event) => {
        event.preventDefault();
        setInstallEvent(event as BeforeInstallPromptEvent);
        setInstallState("available");
      };

      const handleAppInstalled = () => {
        setInstallState("installed");
        setInstallEvent(null);
      };

      window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.addEventListener("appinstalled", handleAppInstalled);

      const timeout = window.setTimeout(() => {
        setInstallState((current) => (current === "loading" ? "manual" : current));
      }, 1800);
      notify();

      return () => {
        window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
        window.removeEventListener("appinstalled", handleAppInstalled);
        window.clearTimeout(timeout);
      };
    },
    [environment]
  );
  const browserEnvironment = useSyncExternalStore(
    subscribeToInstall,
    environment.getSnapshot,
    getServerEnvironment
  );
  const isMobileClient = browserEnvironment.mobile;

  const manualMessages = useMemo(() => {
    if (isMobileClient === null) {
      return {
        full: "En Chrome, abre el menú (tres puntos) o usa el ícono de instalación de la barra.",
        compact: "Chrome: menú (tres puntos) o ícono de instalación.",
      };
    }

    if (isMobileClient) {
      return {
        full: "En Chrome mobile, abre el menú (tres puntos) y toca 'Instalar aplicación'.",
        compact: "Chrome mobile: menú (tres puntos) > Instalar aplicación.",
      };
    }

    return {
      full: "En Chrome escritorio, usa el ícono de instalación en la barra de direcciones (a la derecha).",
      compact: "Chrome escritorio: usa el ícono de instalación de la barra.",
    };
  }, [isMobileClient]);

  if (shouldHideInstallCard(browserEnvironment, dismissed, installState)) {
    return null;
  }

  const install = async () => {
    if (installing) return;
    if (!installEvent) {
      setInstallState("manual");
      return;
    }

    setInstalling(true);
    try {
      await installEvent.prompt();
      const choice = await installEvent.userChoice;
      if (choice.outcome === "accepted") {
        setInstallState("installed");
      } else {
        setInstallState("manual");
      }
    } finally {
      setInstalling(false);
      setInstallEvent(null);
    }
  };

  const dismiss = () => {
    setDismissed(true);
    if (typeof window !== "undefined") {
      window.localStorage.setItem(DISMISS_KEY, "1");
    }
  };

  const summaryText =
    installState === "available"
      ? compact
        ? "Instálala para abrir rápido desde Inicio."
        : "Instálala para abrir rápido desde el inicio y usarla como app en escritorio o mobile."
      : compact
        ? manualMessages.compact
        : manualMessages.full;

  const primaryLabel = installing
    ? "Abriendo..."
    : installState === "available"
      ? compact
        ? "Instalar app"
        : "Descargar app"
      : compact
        ? "Cómo instalar"
        : "Ver cómo descargar app";

  return (
    <section
      className={
        compact
          ? "rounded-xl border border-stone-200 bg-white px-3 py-2 xl:flex-1"
          : "border border-[var(--color-border-subtle)] bg-linear-to-b from-[rgb(248_246_238/96%)] to-[rgb(232_228_214/98%)] shadow-[var(--shadow-xs)] mt-4 rounded-2xl border border-stone-300/70 bg-white/85 p-4 sm:p-5"
      }
      aria-live="polite"
    >
      <div
        className={
          compact
            ? "flex h-full flex-wrap items-center justify-between gap-2"
            : "flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
        }
      >
        <div className={compact ? "min-w-0 flex-1 basis-36" : "min-w-0"}>
          {compact ? null : (
            <p className="text-xs font-semibold uppercase tracking-wide text-stone-600">
              Aplicación instalable
            </p>
          )}
          <h2
            className={`${compact ? "text-sm font-semibold" : "text-base font-bold sm:text-lg"} text-stone-900`}
          >
            {compact
              ? "Instalar la aplicación"
              : "Instala el Sistema de Depósito General - Artillería 1 en Chrome"}
          </h2>
          <p className={`${compact ? "text-xs" : "mt-1 text-sm"} text-stone-700`}>{summaryText}</p>
        </div>

        <div className={compact ? "flex shrink-0 items-center gap-1.5" : "flex gap-2 sm:shrink-0"}>
          <button
            type="button"
            onClick={() => void install()}
            disabled={installing}
            className={`${compact ? "min-h-11 rounded-lg border border-stone-300 px-2.5 text-xs text-[var(--color-ejercito-blue)] hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800" : "min-h-[38px] rounded-md border border-transparent bg-[var(--color-ejercito-blue)] font-semibold text-[var(--color-text-inverse)] transition-colors duration-150 enabled:hover:bg-[#002f70] disabled:cursor-not-allowed disabled:opacity-60 rounded-xl px-4 py-2 text-sm"} font-semibold disabled:opacity-60`}
          >
            {primaryLabel}
          </button>
          <button
            type="button"
            onClick={dismiss}
            className={`${compact ? "min-h-11 rounded-lg px-2 text-xs focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800" : "rounded-xl border border-stone-300 px-4 py-2 text-sm"} bg-white font-semibold text-stone-700 transition hover:bg-stone-100`}
          >
            Ocultar
          </button>
        </div>
      </div>
    </section>
  );
}
