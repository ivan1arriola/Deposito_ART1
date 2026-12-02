// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppInstallCard } from "@/app/components/pwa/AppInstallCard";

const addListener = vi.fn();
const removeListener = vi.fn();

function setMedia(standalone: boolean) {
  vi.stubGlobal(
    "matchMedia",
    vi.fn(() => ({
      matches: standalone,
      addEventListener: addListener,
      removeEventListener: removeListener,
    }))
  );
}

beforeEach(() => {
  localStorage.clear();
  setMedia(false);
});

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("AppInstallCard", () => {
  it("muestra las instrucciones de escritorio y persiste la decisión de ocultar", () => {
    const { unmount } = render(<AppInstallCard />);
    expect(screen.getByText(/Chrome escritorio/)).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Ocultar" }));
    expect(localStorage.getItem("pwa-install-card-dismissed")).toBe("1");
    expect(screen.queryByRole("button", { name: "Ocultar" })).toBeNull();
    unmount();
    expect(removeListener).toHaveBeenCalled();
    render(<AppInstallCard />);
    expect(screen.queryByRole("button", { name: "Ocultar" })).toBeNull();
  });

  it("muestra instrucciones móviles y no muestra la tarjeta si ya está instalada", () => {
    vi.spyOn(navigator, "userAgent", "get").mockReturnValue("Android");
    const { unmount } = render(<AppInstallCard compact />);
    expect(screen.getByText(/Chrome mobile/)).toBeTruthy();
    unmount();
    setMedia(true);
    render(<AppInstallCard />);
    expect(screen.queryByRole("button", { name: "Ocultar" })).toBeNull();
  });

  it("responde al evento de instalación y oculta la tarjeta al instalar", async () => {
    render(<AppInstallCard compact />);
    const event = Object.assign(new Event("beforeinstallprompt", { cancelable: true }), {
      prompt: vi.fn().mockResolvedValue(undefined),
      userChoice: Promise.resolve({ outcome: "accepted", platform: "web" }),
    });
    act(() => window.dispatchEvent(event));
    expect(event.defaultPrevented).toBe(true);
    await act(async () => fireEvent.click(screen.getByRole("button", { name: "Instalar app" })));
    expect(event.prompt).toHaveBeenCalled();
    expect(screen.queryByRole("button", { name: "Ocultar" })).toBeNull();
  });
});
