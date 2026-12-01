// @vitest-environment jsdom

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HomePageNotices } from "@/app/components/home/HomePageNotices";

vi.mock("@/app/components/home/AdminPushNotifications", () => ({
  AdminPushNotifications: ({ compact }: { compact: boolean }) => (
    <div>{compact ? "Avisos compactos" : "Avisos generales"}</div>
  ),
}));

vi.mock("@/app/components/pwa/AppInstallCard", () => ({
  AppInstallCard: ({ compact }: { compact: boolean }) => (
    <div>{compact ? "Instalación compacta" : "Instalación general"}</div>
  ),
}));

afterEach(cleanup);

describe("Avisos de la aplicación", () => {
  it("preserva los avisos administrativos y la instalación según pantalla", () => {
    const admin = { rol: "ADMIN" as const };
    const { rerender } = render(<HomePageNotices activeView="personal" currentUser={admin} />);
    expect(screen.getByText("Avisos compactos")).toBeTruthy();
    expect(screen.getByText("Instalación compacta")).toBeTruthy();

    rerender(<HomePageNotices activeView="dashboard" currentUser={admin} />);
    expect(screen.getByText("Avisos generales")).toBeTruthy();
    expect(screen.queryByText("Instalación general")).toBeNull();

    rerender(<HomePageNotices activeView="personal" currentUser={null} />);
    expect(screen.queryByText("Avisos compactos")).toBeNull();
    expect(screen.getByText("Instalación compacta")).toBeTruthy();
  });
});
