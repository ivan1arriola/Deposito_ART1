import type { ComponentProps, ReactNode } from "react";
import { AppShellSidebar } from "./AppShellSidebar";
import { GlobalSearchModal } from "./GlobalSearchModal";
import { HomeMobileHeader } from "./HomeMobileHeader";

type HomeNavigationShellProps = {
  sidebar: ComponentProps<typeof AppShellSidebar>;
  search: ComponentProps<typeof GlobalSearchModal>;
  onOpenMobileMenu: ComponentProps<typeof HomeMobileHeader>["onOpenMenu"];
  reminderTasks: ComponentProps<typeof HomeMobileHeader>["reminderTasks"];
  content: ReactNode;
};

/** Compone las dos navegaciones y conserva el buscador fuera del contenido principal. */
export function HomeNavigationShell({
  sidebar,
  search,
  onOpenMobileMenu,
  reminderTasks,
  content,
}: HomeNavigationShellProps) {
  return (
    <div className="flex min-h-screen bg-[var(--color-camo-base)]">
      <AppShellSidebar {...sidebar} />
      <main className="relative min-h-screen min-w-0 flex-1 overflow-y-auto bg-military-canvas">
        <HomeMobileHeader
          mobileMenuOpen={sidebar.mobileMenuOpen}
          onOpenSearch={sidebar.onOpenSearch}
          onOpenMenu={onOpenMobileMenu}
          onOpenReminders={sidebar.onSelectView}
          reminderTasks={reminderTasks}
        />
        {content}
      </main>
      <GlobalSearchModal {...search} />
    </div>
  );
}
