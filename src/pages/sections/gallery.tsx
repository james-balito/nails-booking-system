// src/pages/sections/gallery.tsx
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

import ServiceList from "@/features/booking/service-list";
import BookingSuccessPage, {
  type BookingSuccessDetails,
} from "@/features/booking/booking-success-page";
import { Icon } from "@/components/ui/icon";
import { Portal } from "@/components/ui/portal";
import { ToastUI } from "@/components/toast";
import FilterDesign from "@/components/filter/filter-designs";
import PageHeader from "@/components/page-header";

import DesignDetails from "@/features/design/design-details";
import CustomDesignBanner from "@/features/design/custom-design-banner";
import GalleryGrid from "@/features/design/gallery-grid";
import LoadMore from "@/features/design/load-more";

import BookingForm from "@/features/booking/booking-form";
import TermsAndConditions from "@/features/booking/terms-&-conditions";
import BookingPanelFooter from "@/features/booking/booking-panel-footer";
import BookingPanelHeader from "@/features/booking/booking-panel-header";
import FloatingBanners from "@/features/booking/floating-banner";
import ConfirmDialogs from "@/features/booking/confirm-dialogs";

import { useModalAnimation } from "@/hooks/useModalAnimation";
import { useLockBodyScroll } from "@/hooks/useLockBodyScroll";
import { useLocalToast } from "@/hooks/useLocalToast";
import { useDesigns } from "@/hooks/useDesigns";
import { useServices } from "@/hooks/useServices";
import { useGalleryFilters } from "@/hooks/useGalleryFilters";
import { useObjectUrls } from "@/hooks/useObjectUrls";
import { useClientPreviews } from "@/hooks/useClientPreviews";

import { scrollGuard } from "@/utils/scroll-guard";
import { formatSlot } from "@/utils/date";

import { useBookingFlow } from "@/features/booking/hooks/useBookingFlow";
import { useSubmitBooking } from "@/features/booking/hooks/useSubmitBooking";

import type { NailData, GalleryProps } from "@/interfaces/design";
import type { Service } from "@/interfaces/service";
import type { BookingFlow } from "@/features/booking/hooks/useBookingFlow";

export default function Gallery({
  bookingIntent,
  onIntentHandled,
  onScrollToGallery,
}: GalleryProps) {
  // ── Data ──────────────────────────────────────────────────────────────
  const [reloadKey, setReloadKey] = useState(0);
  const {
    designs: images,
    loading: loadingDesigns,
    error: designsError,
  } = useDesigns(reloadKey);
  const { services, loading: loadingServices } = useServices();
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  // ── Filters ───────────────────────────────────────────────────────────
  const filters = useGalleryFilters(images);

  // ── Local UI: toast ───────────────────────────────────────────────────
  const { notice, notify } = useLocalToast();

  // ── Success page state ────────────────────────────────────────────────
  const [successDetails, setSuccessDetails] =
    useState<BookingSuccessDetails | null>(null);

  // ── Details modal ─────────────────────────────────────────────────────
  const [selectedNail, setSelectedNail] = useState<NailData | null>(null);
  const lastNail = useRef<NailData | null>(null);
  useEffect(() => {
    if (selectedNail) lastNail.current = selectedNail;
  }, [selectedNail]);
  const nail = selectedNail ?? lastNail.current;

  const { isVisible: isDetailsVisible, isShown: isDetailsShown } =
    useModalAnimation(!!selectedNail, 220);

  // ── Booking flow ──────────────────────────────────────────────────────
  const booking = useBookingFlow({ services, notify, onScrollToGallery });
  const { isVisible: isBookingVisible, isShown: isBookingShown } =
    useModalAnimation(booking.isOpen, 300);

  const handleConfirmBooking = useSubmitBooking({
    notify,
    resetBooking: booking.resetBooking,
    setErrors: booking.setErrors,
    setSubmitting: booking.setIsSubmitting,
    onSuccess: (details) => setSuccessDetails(details),
  });

  // ── Previews (object URLs) ────────────────────────────────────────────
  const customPreview = useObjectUrls(booking.customImage);
  const clientPreviews = useClientPreviews(booking.clients);

  // ── Body scroll lock ──────────────────────────────────────────────────
  useLockBodyScroll(
    isBookingVisible ||
      isDetailsVisible ||
      booking.showPendingConfirm ||
      !!booking.pendingDesignChange ||
      booking.confirmChangeDesign ||
      !!booking.pendingCustomService ||
      booking.showCancelConfirm ||
      booking.showTerms ||
      successDetails !== null,       // ← lock scroll while success modal open
  );

  // ── Reveal animation ──────────────────────────────────────────────────
  const reveal = (i: number) => ({
    className: `transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none ${
      isDetailsShown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3"
    }`,
    style: { transitionDelay: isDetailsShown ? `${140 + i * 70}ms` : "0ms" },
  });

  // ── External booking intent ───────────────────────────────────────────
  useEffect(() => {
    if (!bookingIntent || loadingServices) return;
    booking.applyIntent(bookingIntent);
    onIntentHandled?.();
  }, [bookingIntent, loadingServices, services]);

  // ── Escape closes whichever modal is open ─────────────────────────────
  useEffect(() => {
    if (!booking.isOpen && !booking.showCancelConfirm) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (
        booking.pendingDesignChange ||
        booking.pendingCustomService ||
        booking.confirmChangeDesign ||
        booking.showPendingConfirm ||
        booking.showTerms
      )
        return;
      booking.handleCloseAttempt();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  useEffect(() => {
    if (!booking.showTerms) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") booking.setShowTerms(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [booking.showTerms]);

  useEffect(() => {
    if (!selectedNail) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedNail(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedNail]);

  // ── GSAP stagger ──────────────────────────────────────────────────────
  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const timer = setTimeout(() => {
      if (!gridRef.current || loadingDesigns) return;
      const cards = gridRef.current.querySelectorAll(".nails-card.opacity-0");
      if (!cards.length) return;

      const reduced = window.matchMedia?.(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      if (reduced) {
        gsap.set(cards, { y: 0, opacity: 1, scale: 1 });
        cards.forEach((c) => c.classList.remove("opacity-0"));
        return;
      }

      gsap.to(cards, {
        y: 0,
        opacity: 1,
        scale: 1,
        duration: 0.6,
        ease: "power3.out",
        stagger: 0.1,
        onComplete: () => cards.forEach((c) => c.classList.remove("opacity-0")),
      });
    }, 50);
    return () => clearTimeout(timer);
  }, [filters.visibleCount, filters.selectedFilters, loadingDesigns]);

  // ── Load more ─────────────────────────────────────────────────────────
  const handleLoadMore = () => {
    if (isLoadingMore) return;
    setIsLoadingMore(true);
    setTimeout(() => {
      filters.loadMore();
      setIsLoadingMore(false);
    }, 2000);
  };

  // ────────────────────────────────────────────────────────────────────────
  // Render
  // ────────────────────────────────────────────────────────────────────────
  return (
    <div className="py-12 sm:py-16 lg:py-24 px-4 sm:px-6 lg:px-10 xl:px-16 max-w-[1600px] mx-auto relative">
      <Portal>
        <ToastUI notice={notice} />
      </Portal>

      <FloatingBanners booking={booking} />

      <ConfirmDialogs booking={booking} onScrollToGallery={onScrollToGallery} />

      {isBookingVisible && (
        <Portal>
          <div
            {...scrollGuard}
            className={`fixed inset-0 z-[9999] flex justify-end overflow-hidden ${
              isBookingShown ? "" : "pointer-events-none"
            }`}
          >
            <div
              className={`absolute inset-0 bg-black/60 backdrop-blur-sm transition-opacity motion-reduce:transition-none ${
                isBookingShown
                  ? "opacity-100 duration-300 ease-out"
                  : "opacity-0 duration-200 ease-in"
              }`}
              onClick={booking.handleCloseAttempt}
            />

            <aside
              role="dialog"
              aria-modal="true"
              aria-label={booking.headerTitle}
              className={`relative w-full sm:max-w-md lg:max-w-lg xl:max-w-xl bg-[#0A0A0A] h-full shadow-2xl border-l border-white/10 flex flex-col transform-gpu will-change-transform transition-transform motion-reduce:transition-none ${
                isBookingShown
                  ? "translate-x-0 duration-[320ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                  : "translate-x-full duration-200 ease-in"
              }`}
            >
              <BookingPanelHeader
                title={booking.headerTitle}
                step={booking.step}
                onClose={booking.handleCloseAttempt}
              />

              <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5">
                {booking.showSelectionScreen && (
                  <ServiceList
                    services={services}
                    selectedServices={booking.selectedServices}
                    matchBy="id"
                    loading={loadingServices}
                    hasCustomSelected={booking.hasCustomSelected}
                    onToggle={booking.toggleService}
                    onPickGallery={booking.handlePickGallery}
                    onPickCustom={booking.requestCustom}
                    onRemoveCustom={booking.handleRemoveCustom}
                  />
                )}

                {booking.showBespokeSelection && (
                  <ServiceList
                    services={services}
                    selectedServices={booking.selectedServices}
                    matchBy="slug"
                    loading={loadingServices}
                    hasCustomSelected={booking.hasCustomSelected}
                    onToggle={booking.toggleService}
                    onPickGallery={booking.handlePickGallery}
                    onPickCustom={booking.requestCustom}
                    onRemoveCustom={booking.handleRemoveCustom}
                  />
                )}

                {booking.showFormScreen && (
                  <BookingForm
                    booking={booking}
                    images={images}
                    customPreview={customPreview}
                    clientPreviews={clientPreviews}
                    onScrollToGallery={onScrollToGallery}
                    notify={notify}
                  />
                )}
              </div>

              <BookingPanelFooter
                booking={booking}
                loadingServices={loadingServices}
                slotText={formatSlot(booking.selectedDate, booking.selectedTime)}
                onSubmit={() =>
                  handleConfirmBooking(buildSubmitInput(booking, services))
                }
              />
            </aside>
          </div>
        </Portal>
      )}

      {booking.showTerms && (
        <Portal>
          <TermsAndConditions
            onAgree={() => {
              booking.setAgreeToTerms(true);
              booking.clearError("terms");
              booking.setShowTerms(false);
            }}
            onClose={() => booking.setShowTerms(false)}
          />
        </Portal>
      )}

      {isDetailsVisible && (
        <Portal>
          <DesignDetails
            nail={nail}
            isDetailShown={isDetailsShown}
            pickingForClientId={booking.pickingForClientId !== null}
            onClose={() => setSelectedNail(null)}
            onBook={() => {
              const chosen = selectedNail;
              requestAnimationFrame(() => setSelectedNail(null));
              if (chosen) booking.handleBookDesign(chosen);
            }}
            reveal={reveal}
          />
        </Portal>
      )}

      {/* 👇 NEW — Booking success page */}
      <BookingSuccessPage
        open={successDetails !== null}
        details={successDetails}
        onClose={() => setSuccessDetails(null)}
      />

      <PageHeader
        icon={<Icon name="sparkles" className="text-[#FF007F]" />}
        header="Nail Design Gallery"
        subHeader="The Glossx.Claw Collections"
        description="Explore our latest handcrafted sets. Tap a look to see its details, or book it straight away."
      />

      <FilterDesign
        itemImages={filters.filteredImages}
        selectedItemFilters={filters.selectedFilters}
        showFilter={filters.showFilters}
        allShapes={filters.allShapes}
        allColors={filters.allColors}
        allDesigns={filters.allDesigns}
        onClickSelectedFilters={filters.clearFilters}
        onClickShowFilters={() => filters.setShowFilters((v) => !v)}
        onClickToggleFilter={filters.toggleFilter}
      />

      <GalleryGrid
        loading={loadingDesigns}
        error={designsError}
        images={filters.visibleImages}
        total={filters.filteredImages.length}
        gridRef={gridRef}
        onRetry={() => setReloadKey((k) => k + 1)}
        onClearFilters={filters.clearFilters}
        onCardClick={setSelectedNail}
        onBookClick={booking.handleBookDesign}
      />

      <LoadMore
        visible={filters.visibleImages.length}
        total={filters.filteredImages.length}
        loading={isLoadingMore}
        onLoadMore={handleLoadMore}
      />

      <CustomDesignBanner onBook={() => booking.handleBookCustom()} />
    </div>
  );
}

function buildSubmitInput(booking: BookingFlow, services: Service[]) {
  return {
    services,
    selectedServices: booking.selectedServices,
    selectedDesign: booking.selectedDesign,
    selectedDate: booking.selectedDate,
    selectedTime: booking.selectedTime,
    notes: booking.notes,
    igUsername: booking.igUsername,
    customImage: booking.customImage,
    clients: booking.clients,
    igConfirmed: booking.igConfirmed,
    agreeToTerms: booking.agreeToTerms,
  };
}