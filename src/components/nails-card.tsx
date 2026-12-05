import { useEffect, useRef, useState } from "react";

interface NailsCardProps {
  title: string;
  description: string;
  img: string;
  shape: string;
  colors: string[];
  designs: string[];
  onClick?: () => void;
  onBookClick?: () => void;
}

const MAX_TECHNIQUES = 2;
const MAX_NAILCOLORS = 3;

// ─────────────────────────────────────────────────────────────────────────────
// Card
// ─────────────────────────────────────────────────────────────────────────────

export default function NailsCard({
  title,
  img,
  description,
  shape,
  colors,
  designs,
  onClick,
  onBookClick,
}: NailsCardProps) {
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const imgRef = useRef<HTMLImageElement>(null);

  // Reset when the image changes; cached images may already be loaded
  useEffect(() => {
    setFailed(false);
    const el = imgRef.current;
    setLoaded(!!el && el.complete && el.naturalWidth > 0);
  }, [img]);

  const techniques = designs.slice(0, MAX_TECHNIQUES);
  const moreTechniques = designs.length - techniques.length;

  const nailColors = colors.slice(0, MAX_NAILCOLORS);
  const moreNailColors = colors.length - nailColors.length;

  return (
    <article className="nails-card group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-gradient-to-b from-[#141414] to-[#0A0A0A] opacity-0 transition-[border-color,box-shadow] duration-300 hover:border-[#FF007F]/40 hover:shadow-[0_0_40px_-8px_rgba(255,0,127,0.35)]">
      {/* Image */}
      <div className="relative aspect-[3/4] w-full overflow-hidden bg-[#161616]">
        {!loaded && !failed && (
          <div
            aria-hidden="true"
            className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#1c1c1c] to-[#121212]"
          />
        )}

        {failed ? (
          <div
            role="img"
            aria-label={title}
            className="absolute inset-0 grid place-items-center text-white/20"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="40"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect width="18" height="18" x="3" y="3" rx="2" />
              <circle cx="9" cy="9" r="2" />
              <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
            </svg>
          </div>
        ) : (
          <img
            ref={imgRef}
            src={img}
            alt={title}
            loading="lazy"
            decoding="async"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover transition duration-500 ease-out group-hover:scale-105 motion-reduce:transform-none motion-reduce:transition-none ${
              loaded ? "opacity-100" : "opacity-0"
            }`}
          />
        )}

        {/* Bottom fade so the quick-view pill stays readable */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/70 to-transparent"
        />

        <span className="absolute left-3 top-3 rounded-full border border-white/15 bg-black/50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white backdrop-blur-md">
          {shape}
        </span>

        {onClick && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-3 mx-auto flex w-fit translate-y-2 items-center gap-1.5 rounded-full bg-white/90 px-3.5 py-1.5 text-xs font-bold text-black opacity-0 transition duration-300 group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none"
          >
            Quick view
          </span>
        )}
      </div>

      {/* Details */}
      <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
        <h3 className="cormorant-garamond-header text-xl font-semibold leading-tight text-white transition-colors duration-200 group-hover:text-[#FF007F] sm:text-2xl">
          {onClick ? (
            // The ::after covers the whole card, so the entire card is one
            // real, keyboard-focusable button, without nesting buttons.
            <button
              type="button"
              onClick={onClick}
              aria-label={`View details for ${title}`}
              className="line-clamp-2 block w-full text-left outline-none after:absolute after:inset-0 after:z-[1] after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-[#FF007F]"
            >
              {title}
            </button>
          ) : (
            <span className="line-clamp-2 block">{title}</span>
          )}
        </h3>

        <p className="line-clamp-2 text-sm leading-relaxed text-white/60">
          {description}
        </p>

        {nailColors.length > 0 && (
          <>
            <span className={`text-white/50 text-xs -mb-2`}>Colors</span>
            <ul className="flex flex-wrap gap-1.5">
              {nailColors.map((color) => (
                <li
                  key={color}
                  className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-white/70"
                >
                  {color}
                </li>
              ))}
              {moreNailColors > 0 && (
                <li className="px-1.5 py-1 text-[11px] font-semibold text-white/40">
                  +{moreNailColors}
                </li>
              )}
            </ul>
          </>
        )}

        {techniques.length > 0 && (
          <>
            <span className={`text-white/50 text-xs -mb-2`}>Designs</span>
            <ul className="flex flex-wrap gap-1.5">
              {techniques.map((technique) => (
                <li
                  key={technique}
                  className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] font-medium text-white/70"
                >
                  {technique}
                </li>
              ))}
              {moreTechniques > 0 && (
                <li className="px-1.5 py-1 text-[11px] font-semibold text-white/40">
                  +{moreTechniques}
                </li>
              )}
            </ul>
          </>
        )}

        {/* Footer */}
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-white/10 pt-4">
          {onClick && (
            <span
              aria-hidden="true"
              className="text-xs font-semibold text-white/50 transition-colors group-hover:text-white sm:text-sm"
            >
              View details
            </span>
          )}

          {onBookClick && (
            <button
              type="button"
              onClick={onBookClick}
              // z-10 keeps it clickable above the card-wide title button
              className="group/btn relative z-10 ml-auto inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#FF007F] px-4 py-2 text-xs font-bold text-white transition-all duration-300 hover:bg-[#ff1a8c] hover:shadow-[0_0_20px_rgba(255,0,127,0.5)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70 active:scale-95 sm:px-5 sm:text-sm"
            >
              Book look
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
                className="transition-transform duration-300 group-hover/btn:translate-x-0.5"
              >
                <path d="M5 12h14" />
                <path d="m12 5 7 7-7 7" />
              </svg>
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
