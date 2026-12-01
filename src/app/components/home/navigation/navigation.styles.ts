export function navButtonClass(active: boolean, collapsed: boolean) {
  return [
    "relative inline-flex min-h-12 w-full min-w-0 shrink-0 items-center rounded-[var(--radius-sm)] border-l-4 text-[1rem] transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-military-accent motion-reduce:transition-none",
    collapsed ? "justify-center px-0" : "justify-start gap-3 px-3 text-left",
    active
      ? "border-military-accent bg-military-deep font-semibold text-white"
      : "border-transparent font-normal text-white hover:bg-military-action",
  ].join(" ");
}

export function inlineSubmenuButtonClass(active: boolean) {
  return [
    "ml-2 inline-flex min-h-12 w-[calc(100%-8px)] min-w-0 items-center justify-start gap-2 rounded-[var(--radius-sm)] border-l-4 px-2 py-2 text-left text-[1rem] leading-normal transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-military-accent motion-reduce:transition-none",
    active
      ? "border-military-accent bg-military-deep font-semibold text-white"
      : "border-transparent font-normal text-white hover:bg-military-action",
  ].join(" ");
}

export const navigationIconClass =
  "inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[var(--radius-sm)] text-white transition-colors duration-150 hover:bg-military-action focus-visible:outline-2 focus-visible:outline-military-accent motion-reduce:transition-none";
