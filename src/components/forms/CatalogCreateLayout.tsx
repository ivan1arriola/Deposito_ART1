import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import type { CatalogCreateLayoutProps } from "./CatalogCreateLayoutProps";

export function CatalogCreateLayout({
  title,
  description,
  saving,
  onBack,
  onSubmit,
  children,
  actionDescription,
  action,
}: CatalogCreateLayoutProps) {
  const content = (
    <>
      <div className="space-y-4 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4">
        {children}
      </div>
      <aside className="rounded-[var(--radius-md)] border border-military-border bg-military-subtle p-4">
        <h3 className="text-ui-h4 font-semibold text-military-deep">Alta inmediata</h3>
        <p className="mt-3 text-ui-base text-military-muted">{actionDescription}</p>
        <div className="mt-5">{action}</div>
      </aside>
    </>
  );
  const gridClass = "grid gap-4 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_320px]";
  return (
    <section className="mt-6">
      <article className="overflow-hidden rounded-[var(--radius-md)] border border-military-border bg-military-surface">
        <ScreenHeader
          title={title}
          description={description}
          className="border-b border-military-border p-4 sm:p-6"
          actions={
            <Button variant="secondary" onClick={onBack} disabled={saving}>
              Volver
            </Button>
          }
        />
        {onSubmit ? (
          <form className={gridClass} onSubmit={onSubmit}>
            {content}
          </form>
        ) : (
          <div className={gridClass}>{content}</div>
        )}
      </article>
    </section>
  );
}
