import { scrollGuard } from "@/utils/scroll-guard";
import { ring, btnPrimary } from "@/utils/tokens";
import { X } from "lucide-react";

interface TermsAndConditionsProps {
  onclickShowTerms: () => void;
  onclickAgreeTerms: () => void;
}

export default function TermsAndConditions({
  onclickAgreeTerms,
  onclickShowTerms,
}: TermsAndConditionsProps) {
  return (
    <div
      {...scrollGuard}
      role="dialog"
      aria-modal="true"
      aria-label="Terms and conditions"
      className="fixed inset-0 z-[10005] flex items-end sm:items-center justify-center sm:p-4"
    >
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-sm"
        onClick={onclickShowTerms}
      />
      <div className="relative w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto bg-[#1A1A1A] border border-white/10 rounded-t-3xl sm:rounded-2xl p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] shadow-2xl animate-in slide-in-from-bottom-8 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg sm:text-xl font-bold text-white">
            Terms & Conditions
          </h2>
          <button
            onClick={onclickShowTerms}
            aria-label="Close terms"
            className={`p-2 text-gray-400 hover:text-white rounded-full hover:bg-white/5 ${ring}`}
          >
            <X />
          </button>
        </div>

        <div className="space-y-4 text-sm text-gray-300 leading-relaxed">
          <section>
            <h3 className="font-bold text-white mb-1">1. Booking requests</h3>
            <p>
              Submitting this form does not guarantee an appointment. All
              bookings are requests and must be confirmed by our team via DM or
              email.
            </p>
          </section>
          <section>
            <h3 className="font-bold text-white mb-1">2. Deposits</h3>
            <p>
              A non-refundable deposit may be required to secure your slot. This
              will be communicated upon confirmation.
            </p>
          </section>
          <section>
            <h3 className="font-bold text-white mb-1">3. Cancellations</h3>
            <p>
              Please notify us at least 48 hours before your appointment if you
              need to cancel or reschedule. Late cancellations may forfeit your
              deposit.
            </p>
          </section>
          <section>
            <h3 className="font-bold text-white mb-1">4. Arrival</h3>
            <p>
              Please arrive on time. A grace period of 15 minutes applies; after
              that, your appointment may need to be rescheduled.
            </p>
          </section>
          <section>
            <h3 className="font-bold text-white mb-1">5. Custom designs</h3>
            <p>
              For custom sets, please upload your reference at least 24 hours
              before your appointment so we can prepare.
            </p>
          </section>
          <section>
            <h3 className="font-bold text-white mb-1">6. Health & safety</h3>
            <p>
              Please inform us of any allergies, skin conditions, or
              sensitivities before your appointment.
            </p>
          </section>
        </div>

        <button
          onClick={onclickAgreeTerms}
          className={`mt-6 w-full py-3 text-sm ${btnPrimary}`}
        >
          Agree & close
        </button>
      </div>
    </div>
  );
}
