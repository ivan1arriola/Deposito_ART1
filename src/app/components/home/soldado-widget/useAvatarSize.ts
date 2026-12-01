"use client";

import { useMediaQuery } from "@/app/hooks/useMediaQuery";

export function useAvatarSize(isMobile: boolean) {
  const isDesktop = useMediaQuery("(min-width: 900px)");
  const isLargeDesktop = useMediaQuery("(min-width: 1200px)");
  const isExtraLargeDesktop = useMediaQuery("(min-width: 1536px)");
  if (isMobile) return 82;
  if (isExtraLargeDesktop) return 132;
  if (isLargeDesktop) return 120;
  return isDesktop ? 108 : 96;
}
