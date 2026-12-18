import { ICON_BY_NAME } from "@/utils/icons";
import type { IconName } from "@/types/icons";

export function Icon({
  name,
  size = 20,
  strokeWidth = 2,
  className = "",
}: {
  name: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const Comp = ICON_BY_NAME[name];
  return (
    <Comp
      size={size}
      strokeWidth={strokeWidth}
      className={`shrink-0 ${className}`}
    />
  );
}

export const serviceIcon = (slug: string): IconName | null => {
  const s = slug.toLowerCase();
  if (s === "bespoke") return "sparkles";
  if (s === "removal") return "eraser";
  return null;
};