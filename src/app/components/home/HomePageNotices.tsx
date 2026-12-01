"use client";

import { isAdminRole } from "@/lib/user-role";
import type { Role } from "@/types/entities";
import type { MainView } from "@/types/views";
import { AdminPushNotifications } from "./AdminPushNotifications";
import { AppInstallCard } from "../pwa/AppInstallCard";

type HomePageNoticesProps = {
  activeView: MainView;
  currentUser: { rol: Role } | null;
};

export function HomePageNotices({ activeView, currentUser }: HomePageNoticesProps) {
  return (
    <div
      className={
        activeView === "personal"
          ? "mb-3 flex flex-col gap-2 empty:hidden xl:flex-row"
          : undefined
      }
    >
      {currentUser && isAdminRole(currentUser.rol) ? (
        <div
          className={`relative ${activeView === "personal" ? "empty:hidden xl:flex-1" : ""} ${
            activeView === "dashboard" ? "mt-6 px-6" : ""
          }`}
        >
          <AdminPushNotifications compact={activeView === "personal"} />
        </div>
      ) : null}
      {activeView !== "dashboard" ? (
        <AppInstallCard compact={activeView === "personal"} />
      ) : null}
    </div>
  );
}
