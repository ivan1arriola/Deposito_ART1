// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppInstallCard } from "@/app/components/pwa/AppInstallCard";

const dismissal = "pwa-install-card-dismissed";

function setDisplayMode(matches: boolean) {
  const matchMedia = vi.fn((query: string) => ({ matches, media: query }));
  vi.stubGlobal("matchMedia", matchMedia);
  return matchMedia;
}

function installPrompt() {
  let decide: (choice: { outcome: "accepted" | "dismissed" }) => void = () => {
    throw new Error("No se preparó la respuesta del navegador.");
  };
  const userChoice = new Promise<{ outcome: "accepted" | "dismissed" }>((resolve) => {
    decide = resolve;
  });
  const prompt = vi.fn().mockResolvedValue(undefined);
  const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
    prompt,
    userChoice,
  });
  act(() => {
    window.dispatchEvent(event);
  });
  return { event, prompt, decide };
}

describe("Tarjeta de instalación de la aplicación", () => {
  beforeEach(() => {
    window.localStorage.removeItem(dismissal);
    setDisplayMode(false);
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Navegador de escritorio");
  });

  afterEach(() => {
    cleanup();
    Reflect.deleteProperty(navigator, "standalone");
    window.localStorage.removeItem(dismissal);
    vi.useRealTimers();
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("hidrata el texto neutro del servidor y muestra la ayuda móvil sin cambiar los controles", () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Android");
    const container = document.createElement("div");
    container.innerHTML = renderToString(<AppInstallCard compact />);
    expect(container.textContent).toContain("Chrome: menú (tres puntos) o ícono de instalación.");
    const onRecoverableError = vi.fn();
    render(<AppInstallCard compact />, { container, hydrate: true, onRecoverableError });
    expect(container.textContent).toContain(
      "Chrome mobile: menú (tres puntos) > Instalar aplicación."
    );
    expect(container.querySelector("button")?.textContent).toBe("Cómo instalar");
    expect(onRecoverableError).not.toHaveBeenCalled();
  });

  it("conserva la ayuda de escritorio y recuerda Ocultar al montar de nuevo", () => {
    const primero = render(<AppInstallCard />);
    expect(screen.getByText(/Chrome escritorio, usa el ícono/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ocultar" }));
    expect(window.localStorage.getItem(dismissal)).toBe("1");
    expect(screen.queryByRole("heading")).toBeNull();
    primero.unmount();
    render(<AppInstallCard compact />);
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it.each(["display-mode", "iOS"])("no registra el aviso cuando ya está instalada: %s", (mode) => {
    if (mode === "display-mode") setDisplayMode(true);
    else Object.defineProperty(navigator, "standalone", { value: true, configurable: true });
    const subscribe = vi.spyOn(window, "addEventListener");
    render(<AppInstallCard />);
    expect(screen.queryByRole("heading")).toBeNull();
    expect(subscribe.mock.calls.map(([event]) => event)).not.toContain("beforeinstallprompt");
    expect(subscribe.mock.calls.map(([event]) => event)).not.toContain("appinstalled");
  });

  it.each(["accepted", "dismissed"] as const)(
    "respeta la decisión del navegador: %s",
    async (choice) => {
      vi.useFakeTimers();
      render(<AppInstallCard compact />);
      const { event, prompt, decide } = installPrompt();
      expect(event.defaultPrevented).toBe(true);
      act(() => {
        vi.advanceTimersByTime(1800);
      });
      fireEvent.click(screen.getByRole("button", { name: "Instalar app" }));
      expect(screen.getByRole("button", { name: "Abriendo..." })).toHaveProperty("disabled", true);
      expect(prompt).toHaveBeenCalledTimes(1);
      await act(async () => decide({ outcome: choice }));
      if (choice === "accepted") {
        expect(screen.queryByRole("heading")).toBeNull();
      } else {
        expect(screen.getByRole("button", { name: "Cómo instalar" })).toHaveProperty(
          "disabled",
          false
        );
        expect(screen.getByText(/Chrome escritorio:/)).toBeTruthy();
      }
    }
  );

  it("recibe appinstalled aun si el aviso llega después de la ayuda manual", () => {
    vi.useFakeTimers();
    render(<AppInstallCard />);
    act(() => {
      vi.advanceTimersByTime(1800);
    });
    expect(screen.getByRole("button", { name: "Ver cómo descargar app" })).toBeTruthy();
    installPrompt();
    expect(screen.getByRole("button", { name: "Descargar app" })).toHaveProperty("disabled", false);
    fireEvent(window, new Event("appinstalled"));
    expect(screen.queryByRole("heading")).toBeNull();
  });

  it("limpia los listeners y el temporizador en Strict Mode", () => {
    vi.useFakeTimers();
    const subscribe = vi.spyOn(window, "addEventListener");
    const schedule = vi.spyOn(window, "setTimeout");
    const unsubscribe = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<AppInstallCard />, { reactStrictMode: true });
    const aplica = ([name]: readonly unknown[]) =>
      name === "beforeinstallprompt" || name === "appinstalled";
    const added = subscribe.mock.calls.filter(aplica);
    expect(added).toHaveLength(4);
    expect(unsubscribe.mock.calls.filter(aplica)).toEqual(added.slice(0, 2));
    expect(schedule).toHaveBeenCalledWith(expect.any(Function), 1800);
    expect(vi.getTimerCount()).toBe(1);
    unmount();
    expect(unsubscribe.mock.calls.filter(aplica)).toEqual(added);
    expect(vi.getTimerCount()).toBe(0);
  });
});
