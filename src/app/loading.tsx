import { LoadingBootStatus } from "@/app/components/shared/LoadingBootStatus";

export default function RootLoading() {
  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="rounded-lg border border-[var(--color-border-subtle)] bg-[var(--color-surface-base)] text-[var(--color-text-primary)] px-5 py-4">
        <LoadingBootStatus />
      </div>
    </main>
  );
}
