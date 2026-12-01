type SoldierDialogueBubbleProps = {
  message: string;
  isMobile: boolean;
  isTopCorner: boolean;
  isRightCorner: boolean;
};

export function SoldierDialogueBubble({
  message,
  isMobile,
  isTopCorner,
  isRightCorner,
}: SoldierDialogueBubbleProps) {
  return (
    <div
      style={{
        ...(isTopCorner
          ? { top: `calc(100% + ${isMobile ? 8 : 10}px)` }
          : { bottom: `calc(100% + ${isMobile ? 8 : 10}px)` }),
        ...(isRightCorner ? { right: 0 } : { left: 0 }),
      }}
      className="pointer-events-none absolute z-[2] max-w-[190px] rounded-[var(--radius-md)] border border-military-border bg-military-surface px-3 py-2 text-military-deep shadow-[var(--shadow-sm)] sm:max-w-[230px]"
      aria-live="polite"
    >
      <span
        aria-hidden="true"
        style={{
          ...(isTopCorner ? { top: -6 } : { bottom: -6 }),
          ...(isRightCorner ? { right: 20 } : { left: 20 }),
        }}
        className={`absolute h-3 w-3 rotate-45 border-military-border bg-military-surface ${
          isTopCorner ? "border-l border-t" : "border-b border-r"
        }`}
      />
      <p className="break-words text-ui-aux font-normal">{message}</p>
    </div>
  );
}
