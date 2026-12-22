import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Icon } from "@/components/ui/icon";
import { Portal } from "@/components/ui/portal";
import { scrollGuard } from "@/utils/scroll-guard";
import { btnPrimary, btnGhost, ring } from "@/utils/tokens";
import { formatSlot } from "@/utils/date";
import type { Service } from "@/interfaces/service";

export interface BookingSuccessDetails {
  date: string;
  time: string;
  services: Service[];
  clientCount: number;
  igUsername: string;
}

interface BookingSuccessPageProps {
  open: boolean;
  details: BookingSuccessDetails | null;
  onClose: () => void;
}

const EXIT_MS = 450;

function useSuccessAnimation(open: boolean) {
  const [isVisible, setIsVisible] = useState(open);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    if (open) {
      const delay = setTimeout(() => {
        setIsVisible(true);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => setIsShown(true));
        });
      }, 380);
      return () => clearTimeout(delay);
    }
    // Closing — start the exit animation, unmount after EXIT_MS
    setIsShown(false);
    const t = setTimeout(() => setIsVisible(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [open]);

  return { isVisible, isShown };
}

export default function BookingSuccessPage({
  open,
  details,
  onClose,
}: BookingSuccessPageProps) {
  const navigate = useNavigate();
  const { isVisible, isShown } = useSuccessAnimation(open);
  const panelRef = useRef<HTMLDivElement>(null);

  // Escape closes
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!isVisible || !details) return null;

  const slotText = formatSlot(details.date, details.time);

  const serviceNames = Array.from(
    new Set(
      details.services
        .filter((s) => !s.parent_id)
        .map((s) => s.name),
    ),
  );

  // Content reveal — staggered on OPEN, no stagger on CLOSE
  // (so the whole panel fades out as one block)
  const reveal = (i: number) => ({
    className: `transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
      isShown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
    }`,
    style: {
      transitionDelay: isShown ? `${120 + i * 80}ms` : "0ms",
    },
  });

  // Close handlers — exit animation plays, THEN navigate if needed
  const handleBackToHome = () => {
    onClose();
    // Delay navigation so the exit animation plays
    setTimeout(() => navigate("/"), EXIT_MS);
  };

  const handleBookAnother = () => {
    onClose();
    // No navigation — just close. The gallery is already there.
  };

  return (
    <Portal>
      <div
        {...scrollGuard}
        role="dialog"
        aria-modal="true"
        aria-label="Booking successful"
        className="fixed inset-0 z-[10001] flex items-center justify-center p-4 sm:p-6"
      >
        {/* Backdrop — 450ms fade in on open, 400ms fade out on close */}
        <div
          className={`absolute inset-0 bg-black/85 backdrop-blur-md transition-opacity motion-reduce:transition-none ${
            isShown
              ? "opacity-100 duration-[600ms] ease-out"
              : "opacity-0 duration-[400ms] ease-in"
          }`}
          onClick={onClose}
        />

        {/* Panel — slow zoom in, slow zoom out */}
        <div
          ref={panelRef}
          role="document"
          className={`relative w-full max-w-md max-h-[92dvh] overflow-y-auto bg-[#0A0A0A] border border-white/10 rounded-3xl shadow-2xl transform-gpu will-change-transform transition-all motion-reduce:transition-none ${
            isShown
              ? "opacity-100 scale-100 translate-y-0 duration-[800ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
              : "opacity-0 scale-90 translate-y-6 duration-[400ms] ease-in"
          }`}
        >
          {/* Top gradient bar */}
          <div className="h-1.5 bg-gradient-to-r from-[#FF007F] via-emerald-400 to-[#FF007F]" />

          <div className="p-6 sm:p-8">
            {/* Success icon — no glow, no pulse */}
            <div className="flex justify-center mb-5">
              <div
                className={`relative w-20 h-20 rounded-full bg-emerald-500/15 border-2 border-emerald-500/40 flex items-center justify-center transition-all duration-[700ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
                  isShown ? "scale-100 opacity-100" : "scale-50 opacity-0"
                }`}
                style={{
                  transitionDelay: isShown ? "140ms" : "0ms",
                }}
              >
                <Icon
                  name="success"
                  size={40}
                  className={`text-emerald-400 transition-transform duration-[600ms] ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none ${
                    isShown ? "scale-100 rotate-0" : "scale-0 -rotate-90"
                  }`}
                />
              </div>
            </div>

            <div {...reveal(0)} className="flex justify-center text-center">
              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                Booking successful!
              </h2>
            </div>

            <div {...reveal(1)} className="flex justify-center text-center">
              <p className="text-sm text-gray-400 leading-relaxed mb-6 max-w-xs mx-auto">
                Your appointment has been requested. We'll confirm your booking
                and final pricing via Instagram DM or email within 24 hours.
              </p>
            </div>

            {/* Booking details card */}
            <div
              className={`bg-[#1A1A1A] border border-white/10 rounded-2xl p-4 text-left space-y-3 mb-6 ${reveal(2).className}`}
              style={reveal(2).style}
            >
              {slotText && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#FF007F]/15 text-[#FF007F] flex items-center justify-center shrink-0">
                    <Icon name="calendar" size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">
                      Appointment
                    </p>
                    <p className="text-sm text-white font-semibold">
                      {slotText}
                    </p>
                  </div>
                </div>
              )}

              {serviceNames.length > 0 && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#FF007F]/15 text-[#FF007F] flex items-center justify-center shrink-0">
                    <Icon name="sparkles" size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">
                      Services
                    </p>
                    <p className="text-sm text-white font-semibold">
                      {serviceNames.join(", ")}
                    </p>
                  </div>
                </div>
              )}

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-[#FF007F]/15 text-[#FF007F] flex items-center justify-center shrink-0">
                  <Icon name="gallery" size={16} />
                </div>
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">
                    Clients
                  </p>
                  <p className="text-sm text-white font-semibold">
                    {details.clientCount === 1
                      ? "1 client"
                      : `${details.clientCount} clients`}
                  </p>
                </div>
              </div>

              {details.igUsername && (
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-[#FF007F]/15 text-[#FF007F] flex items-center justify-center shrink-0">
                    <Icon name="info" size={16} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-wider text-gray-500 font-bold">
                      Confirmation via
                    </p>
                    <p className="text-sm text-white font-semibold">
                      @{details.igUsername}
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div
              className={`flex flex-col gap-2 ${reveal(3).className}`}
              style={reveal(3).style}
            >
              <button
                onClick={handleBackToHome}
                className={`w-full py-3 text-sm ${btnPrimary} ${ring}`}
              >
                Back to home
              </button>
              <button
                onClick={handleBookAnother}
                className={`w-full py-3 text-sm ${btnGhost}`}
              >
                Book another appointment
              </button>
            </div>
          </div>
        </div>
      </div>
    </Portal>
  );
}