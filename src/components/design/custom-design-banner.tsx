import { btnPrimary } from "@/utils/tokens";

interface CustomDesignBannerProps {
  onBook: () => void;
}


export default function CustomDesignBanner({
  onBook,
}: CustomDesignBannerProps) {
  return (
    <section className="relative overflow-hidden mt-12 sm:mt-16 border border-white/10 bg-[#1A1A1A] rounded-2xl sm:rounded-3xl p-6 sm:p-8 lg:p-10 gloss-border shadow-dark-card">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-[#FF007F]/15 blur-3xl"
      />
      <div className="relative flex flex-col lg:flex-row items-center justify-between gap-6">
        <div className="space-y-2 text-center lg:text-left max-w-2xl">
          <h3 className="text-xl sm:text-2xl xl:text-3xl font-serif font-bold text-white">
            Have a Pinterest board or photo reference?
          </h3>
          <p className="text-sm sm:text-base text-gray-400">
            Send your reference to us on social, or choose the custom set in the
            booking portal and upload it there.
          </p>
        </div>
        <button
          onClick={onBook}
          className={`w-full lg:w-auto lg:whitespace-nowrap px-8 py-4 text-md rounded-full hover:-translate-y-0.5 hover:shadow-[0_0_10px_rgba(255,0,127,0.5)] ${btnPrimary}`}
        >
          Book a custom set
        </button>
      </div>
    </section>
  );
}
