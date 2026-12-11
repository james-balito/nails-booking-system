import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type React from "react";

gsap.registerPlugin(ScrollTrigger);

interface CardProps {
  icon: React.ReactNode;
  title: string;
  slug: string;
  description: string;
  tagline: string;
  onClick?: () => void;
  onBookClick?: (serviceName: string) => void;
}

export default function ServiceCard({
  icon,
  title,
  slug,
  description,
  tagline,
  onClick,
  onBookClick,
}: CardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!cardRef.current) return;

    const animation = gsap.fromTo(
      cardRef.current,
      { y: 50, opacity: 0, scale: 0.95 },
      {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: cardRef.current,
          start: "top 90%",
          toggleActions: "play none none none",
        },
      },
    );

    return () => {
      animation.kill();
    };
  }, []);

  return (
    <div
      ref={cardRef}
      onClick={onClick}
      className="service-card flex flex-col h-full bg-black p-6 sm:p-8 lg:p-10 rounded-2xl border border-white/20 hover:border-[#FF007F]/50 hover:shadow-[0_0_40px_-8px_rgba(255,0,127,0.35)] transition-colors duration-300 cursor-pointer"
    >
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#FF007F]/20 text-[#FF007F] flex items-center justify-center mb-4 sm:mb-5 shrink-0">
        {icon}
      </div>
      <h3 className="text-xl sm:text-2xl font-serif font-bold text-white mb-2">
        {title}
      </h3>
      <p className="text-sm text-gray-400/80 leading-relaxed font-medium">
        {description}
      </p>
      <span className="text-xs text-gray-400/80 leading-relaxed font-medium mt-auto pt-4 block">
        {tagline}
      </span>
      <div className="flex justify-end mt-4 sm:mt-6 border-t border-white/20">
        <button
          onClick={() => {
            // alert(slug);
            onBookClick?.(slug);
          }}
          className="flex items-center text-base sm:text-lg text-[#FF007F] font-bold pt-4 cursor-pointer group hover:text-white transition-colors duration-200"
        >
          Book
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="ml-1 mt-1 transition-transform duration-300 group-hover:translate-x-1"
          >
            <path d="m9 18 6-6-6-6" />
          </svg>
        </button>
      </div>
    </div>
  );
}
