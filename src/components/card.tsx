import type React from "react";
import { useCountUp } from "@/hooks/useCountUp";

interface CardProps {
  icon: React.ReactNode;
  description: string;
  value?: number;
  prefix?: string;
  suffix?: string;
  active?: boolean;     
}

export default function Card({
  icon,
  description,
  value,
  prefix = "",
  suffix = "",
  active = false,
}: CardProps) {
  const count = useCountUp(value ?? 0, active && value !== undefined, 1200);

  return (
    <div className="service-card inter-caption opacity-0 bg-[#1A1A1A] p-6 sm:p-8 lg:p-10 rounded-2xl border border-white/20 text-center hover:border-[#FF007F]/50 transition-colors duration-300 cursor-pointer flex flex-col items-center h-full">
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#FF007F]/20 text-[#FF007F] flex items-center justify-center mb-4 shrink-0">
        {icon}
      </div>

      {value !== undefined && (
        <h3 className="text-xl sm:text-2xl font-sans font-bold text-white mb-1 tabular-nums">
          {prefix}
          {count}
          {suffix}
        </h3>
      )}

      <p className="text-xs sm:text-sm text-gray-400/80 leading-relaxed font-medium">
        {description}
      </p>
    </div>
  );
}