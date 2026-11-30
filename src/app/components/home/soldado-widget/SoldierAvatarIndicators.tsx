import { Move } from "lucide-react";
import type { SoldadoWidgetVariant } from "@/types/entities";
import { RenderSoldadoAvatar } from "../soldado-avatar/RenderSoldadoAvatar";

type SoldierAvatarIndicatorsProps = {
  avatarSize: number;
  variant: SoldadoWidgetVariant;
  pendingCount: number;
  urgentCount: number;
  showDragHandle: boolean;
};

export function SoldierAvatarIndicators({
  avatarSize,
  variant,
  pendingCount,
  urgentCount,
  showDragHandle,
}: SoldierAvatarIndicatorsProps) {
  const badgeSize = Math.max(20, Math.round(avatarSize * 0.24));
  const badgeFontSize = Math.max(11, Math.round(avatarSize * 0.13));
  const urgentPillHeight = Math.max(18, Math.round(avatarSize * 0.22));
  const urgentPillFontSize = Math.max(9, Math.round(avatarSize * 0.1));
  const urgentPillMinWidth = Math.max(40, Math.round(avatarSize * 0.52));
  const urgentIndicatorLabel = urgentCount > 99 ? "Urg 99+" : `Urg ${urgentCount}`;
  const dragHandleSize = Math.max(20, Math.round(avatarSize * 0.24));
  const dragHandleIconSize = Math.max(14, Math.round(avatarSize * 0.17));

  return (
    <span className="relative inline-flex items-end">
      <span className="relative inline-flex">
        <RenderSoldadoAvatar size={avatarSize} variant={variant} />
        {pendingCount > 0 ? (
          <span
            style={{
              fontSize: badgeFontSize,
              minWidth: badgeSize,
              height: badgeSize,
            }}
            className={`absolute bottom-[6%] right-[6%] inline-flex items-center justify-center rounded-full px-1 font-extrabold leading-none text-white shadow-[0_0_0_2px_rgba(240,244,234,0.97),0_6px_14px_rgba(17,31,20,0.22)] ${
              urgentCount > 0
                ? "bg-[var(--color-ejercito-red)]"
                : "bg-[var(--color-ejercito-blue)]"
            }`}
          >
            {pendingCount}
          </span>
        ) : null}
      </span>
      {urgentCount > 0 ? (
        <span
          style={{
            top: Math.round(-avatarSize * 0.02),
            right: Math.round(-avatarSize * 0.08),
            height: urgentPillHeight,
            minWidth: urgentPillMinWidth,
            fontSize: urgentPillFontSize,
            borderRadius: Math.round(urgentPillHeight / 2),
          }}
          className="absolute inline-flex items-center justify-center border border-[rgba(153,27,27,0.42)] bg-[rgba(255,245,245,0.96)] px-1.5 font-extrabold leading-none text-[#7f1d1d]"
        >
          {urgentIndicatorLabel}
        </span>
      ) : null}
      {showDragHandle ? (
        <span
          style={{
            left: Math.round(-avatarSize * 0.07),
            bottom: Math.round(-avatarSize * 0.05),
            width: dragHandleSize,
            height: dragHandleSize,
          }}
          className="absolute inline-flex items-center justify-center rounded-full border border-white/30 bg-[rgba(18,22,16,0.78)] text-white/90"
          aria-hidden="true"
        >
          <Move size={dragHandleIconSize} aria-hidden="true" />
        </span>
      ) : null}
    </span>
  );
}
