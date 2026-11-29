import { Button } from "@/components/ui/Button";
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
        <h3 className="text-base font-semibold text-military-deep">Alta inmediata</h3>
        <p className="mt-3 text-base text-military-muted">{actionDescription}</p>
        <div className="mt-5">{action}</div>
      </aside>
    </>
  );
  const gridClass = "grid gap-4 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_320px]";
  return (
    <section className="mt-6">
      <article className="overflow-hidden rounded-[var(--radius-md)] border border-military-border bg-military-surface">
        <header className="flex flex-col gap-3 border-b border-military-border p-4 sm:p-6 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <h2 className="text-2xl leading-tight font-semibold text-military-deep">{title}</h2>
            <p className="mt-2 max-w-2xl text-base text-military-muted">{description}</p>
          </div>
          <Button variant="secondary" onClick={onBack} disabled={saving}>
            Volver
          </Button>
        </header>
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
