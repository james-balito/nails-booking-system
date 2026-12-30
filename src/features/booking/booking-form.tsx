// src/features/booking/booking-form.tsx
import { useRef } from "react";
import type { NailData } from "@/interfaces";
import type { IconName } from "@/types";
import { ring, labelCls, igCls, fieldCls } from "@/utils/tokens";
import { Icon } from "@/components/ui/icon";
import BookingCalendar from "@/components/booking-calendar";
import type { BookingFlow } from "./hooks/useBookingFlow";
import type { Notice } from "@/types";

interface BookingFormProps {
  booking: BookingFlow;
  images: NailData[];
  customPreview: string[] | null;
  clientPreviews: Record<string, string[]>;
  onScrollToGallery?: () => void;
  notify: (n: Notice, ms?: number) => void;
}

/** Find the booking panel's scrollable container */
function getScrollContainer(): HTMLElement | null {
  return document.querySelector(
    ".flex-1.overflow-y-auto.overscroll-contain",
  ) as HTMLElement | null;
}

export default function BookingForm({
  booking,
  images,
  customPreview,
  clientPreviews,
  onScrollToGallery,
  notify,
}: BookingFormProps) {
  const {
    selectedDesign,
    selectedServices,
    removeSelection,
    requestChangeDesign,
    setScreen,
    errors,
    clearError,
    setSelectedDate,
    setSelectedTime,
    needsCustomImage,
    customImage,
    setCustomImage,
    igUsername,
    setIgUsername,
    igConfirmed,
    setIgConfirmed,
    clients,
    addClient,
    removeClient,
    updateClient,
    setPickingForClientId,
    setIsPanelMinimized,
    notes,
    setNotes,
    agreeToTerms,
    setAgreeToTerms,
    setShowTerms,
  } = booking;

  // Saved scroll position — captured when the user clicks an upload label,
  // restored after the file picker closes. Prevents the browser's
  // "scroll focused input into view" behavior from jumping the panel.
  const savedScrollRef = useRef(0);

  const captureScroll = () => {
    savedScrollRef.current = getScrollContainer()?.scrollTop ?? 0;
  };

  const restoreScroll = () => {
    requestAnimationFrame(() => {
      const el = getScrollContainer();
      if (el) el.scrollTop = savedScrollRef.current;
    });
  };

  return (
    <>
      {/* ── Your booking ─────────────────────────────────────────────── */}
      <section className="rounded-2xl border border-white/10 bg-[#1A1A1A] p-3 sm:p-4 space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-white">Your booking</h3>
          <button
            onClick={removeSelection}
            className={`text-sm text-red-400 hover:text-red-300 rounded-md ${ring}`}
          >
            Clear all
          </button>
        </div>

        {selectedDesign &&
          selectedServices.some((s) => s.slug === "gallery-selection") && (
            <div className="flex gap-3 sm:gap-4 items-center">
              <img
                src={selectedDesign.img}
                alt={selectedDesign.title}
                className="w-14 h-[4.5rem] sm:w-16 sm:h-20 object-cover rounded-xl shrink-0 border border-white/10"
              />
              <div className="min-w-0">
                <p className="text-white font-bold truncate text-sm sm:text-base">
                  {selectedDesign.title}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">From the gallery</p>
                <button
                  onClick={requestChangeDesign}
                  className={`mt-2 text-sm text-[#FF007F] hover:text-white transition-colors rounded-md ${ring}`}
                >
                  Change design
                </button>
              </div>
            </div>
          )}

        <ul className="flex flex-wrap gap-2">
          {selectedServices
            .filter((s) =>
              ["gallery-selection", "custom", "removal"].includes(s.slug),
            )
            .map((s) => (
              <li
                key={s.id}
                className="px-3 py-1 rounded-full bg-[#FF007F]/10 border border-[#FF007F]/30 text-[#FF007F] text-xs sm:text-sm font-semibold"
              >
                {s.name}
              </li>
            ))}
        </ul>

        <button
          onClick={() => setScreen("Selection")}
          className={`inline-flex items-center gap-1.5 text-sm text-[#FF007F] hover:text-white transition-colors rounded-md ${ring}`}
        >
          <Icon name="plus" size={14} />
          Add another service
        </button>
      </section>

      {/* ── Date & time ──────────────────────────────────────────────── */}
      <section>
        <h3 className={labelCls}>Choose a date and time</h3>
        <div
          className={`rounded-2xl transition-all ${
            errors.date || errors.time ? "ring-2 ring-red-500/50" : ""
          }`}
        >
          <BookingCalendar
            onDateSelect={(date) => {
              setSelectedDate(date);
              setSelectedTime("");
              clearError("date");
              clearError("time");
            }}
            onTimeSelect={(time) => {
              setSelectedTime(time);
              clearError("time");
            }}
          />
        </div>
        {(errors.date || errors.time) && (
          <p className="text-xs text-red-400 mt-2">
            {errors.date || errors.time}
          </p>
        )}
      </section>

      {/* ── Custom inspiration photos (PRIMARY) ──────────────────────── */}
      {needsCustomImage && (
        <section className="animate-in slide-in-from-top-2 fade-in duration-200">
          <label htmlFor="inspo-upload" className={labelCls}>
            Inspiration photo{" "}
            <span className="text-[#FF007F] font-normal">(required)</span>
          </label>

          <div className="h-[10rem] sm:h-[11rem] flex flex-col">
            {customPreview && customPreview.length > 0 ? (
              <div className="flex-1 overflow-y-auto space-y-2">
                <div className="grid grid-cols-3 gap-2">
                  {customPreview.map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt={`Inspiration ${i + 1}`}
                      className="w-full h-20 sm:h-24 object-cover rounded-xl"
                    />
                  ))}
                </div>
                <p className="text-xs text-gray-400">
                  {customImage?.length ?? 0} of 3 images
                </p>
                <div className="flex gap-4">
                  <label
                    htmlFor="inspo-upload"
                    onClick={captureScroll}
                    className="text-sm text-[#FF007F] hover:text-white cursor-pointer transition-colors"
                  >
                    Replace
                  </label>
                  <button
                    onClick={() => setCustomImage(null)}
                    className={`text-sm text-red-400 hover:text-red-300 rounded-md ${ring}`}
                  >
                    Remove all
                  </button>
                </div>
              </div>
            ) : (
              <label
                htmlFor="inspo-upload"
                onClick={captureScroll}
                className={`flex-1 flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed bg-black/40 px-4 text-center cursor-pointer transition-colors ${
                  errors.customImage
                    ? "border-red-500 hover:border-red-400"
                    : "border-white/20 hover:border-[#FF007F]/60 hover:bg-[#FF007F]/5"
                }`}
              >
                <span className="grid h-11 w-11 place-items-center rounded-full bg-[#FF007F]/10 text-[#FF007F]">
                  <Icon name="upload" />
                </span>
                <span className="text-sm font-semibold text-white">
                  Upload a photo
                </span>
                <span className="text-xs text-gray-500">
                  A screenshot or Pinterest pin works great
                </span>
              </label>
            )}
          </div>

          {errors.customImage && (
            <p className="text-xs text-red-400 mt-1.5 min-h-[1.25rem]">
              {errors.customImage || ""}
            </p>
          )}
          <input
            id="inspo-upload"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => {
              const files = e.target.files ? Array.from(e.target.files) : [];
              if (files.length > 3) {
                notify({
                  tone: "info",
                  title: "Too many images",
                  message: "You can upload up to 3 inspiration photos.",
                });
                return;
              }
              setCustomImage(files.length > 0 ? files : null);
              clearError("customImage");
              restoreScroll();
            }}
            className="hidden"
          />
        </section>
      )}

      {/* ── Instagram + additional clients + notes + agreements ─────── */}
      <section className="space-y-3 sm:space-y-4">
        {/* Primary Instagram username */}
        <div>
          <label htmlFor="ig-username" className={labelCls}>
            Instagram username
          </label>
          <div className="relative">
            <span
              aria-hidden="true"
              className={`pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold transition-colors ${
                igUsername ? "text-[#FF007F]" : "text-gray-500"
              }`}
            >
              @
            </span>
            <input
              id="ig-username"
              value={igUsername}
              onChange={(e) => {
                setIgUsername(e.target.value);
                clearError("igUsername");
              }}
              className={`${igCls} ${
                errors.igUsername
                  ? "border-red-500 focus:border-red-500 focus:ring-red-500/30"
                  : ""
              }`}
              placeholder="yourhandle"
              autoComplete="off"
              autoCapitalize="none"
              spellCheck={false}
              maxLength={31}
              aria-invalid={!!errors.igUsername}
            />
          </div>
          {errors.igUsername && (
            <p className="text-xs text-red-400 mt-1.5">{errors.igUsername}</p>
          )}
        </div>

        {/* Additional clients */}
        <section className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className={`${labelCls} mb-0`}>
              Booking for someone else?{" "}
              <span className="text-gray-600 font-normal">(optional)</span>
            </h3>
            <button
              type="button"
              onClick={addClient}
              disabled={clients.length >= 2}
              className={`inline-flex items-center gap-1 text-sm text-[#FF007F] hover:text-white transition-colors shrink-0 ${ring}`}
            >
              <Icon name="plus" size={14} />
              {clients.length >= 1 && (
                <span className="hidden sm:inline">Add client</span>
              )}
              {clients.length >= 1 && <span className="sm:hidden">Add</span>}
              {clients.length >= 2 && (
                <span className="ml-1 text-xs text-gray-500 hidden sm:inline">
                  (max 3 total)
                </span>
              )}
            </button>
          </div>

          {clients.length > 0 && (
            <div className="space-y-3">
              {clients.map((client, index) => (
                <div
                  key={client.id}
                  className="rounded-xl border border-white/10 bg-[#1A1A1A] p-3 sm:p-4 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-white">
                      Client {index + 1}
                    </p>
                    <button
                      type="button"
                      onClick={() => removeClient(client.id)}
                      className={`text-xs text-red-400 hover:text-red-300 ${ring}`}
                    >
                      Remove
                    </button>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                      Instagram username
                    </label>
                    <div className="relative">
                      <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-semibold text-gray-500">
                        @
                      </span>
                      <input
                        value={client.ig_username}
                        onChange={(e) =>
                          updateClient(client.id, {
                            ig_username: e.target.value,
                          })
                        }
                        placeholder="theirhandle"
                        autoComplete="off"
                        autoCapitalize="none"
                        spellCheck={false}
                        maxLength={31}
                        className={igCls}
                      />
                    </div>
                    {errors[`client_${client.id}_ig`] && (
                      <p className="text-xs text-red-400 mt-1.5">
                        {errors[`client_${client.id}_ig`]}
                      </p>
                    )}
                  </div>

                  {/* ── Service toggle (Collection / Custom / Removal) ── */}
                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                      Service
                    </label>
                    <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
                      {(
                        [
                          {
                            key: "collection",
                            label: "Collection",
                            icon: "gallery",
                          },
                          { key: "custom", label: "Custom", icon: "palette" },
                          { key: "removal", label: "Removal", icon: "eraser" },
                        ] as const
                      ).map((opt) => {
                        const active = client.services.includes(opt.key);

                        const inactive =
                          !active &&
                          ((opt.key === "collection" &&
                            client.services.includes("custom")) ||
                            (opt.key === "custom" &&
                              client.services.includes("collection")));

                        return (
                          <button
                            key={opt.key}
                            type="button"
                            disabled={inactive}
                            onClick={() => {
                              const next = active
                                ? client.services.filter((s) => s !== opt.key)
                                : Array.from(
                                    new Set([...client.services, opt.key]),
                                  );

                              updateClient(client.id, {
                                services: next,
                                design_id:
                                  opt.key === "collection"
                                    ? client.design_id
                                    : null,
                                custom_image:
                                  opt.key === "custom"
                                    ? client.custom_image
                                    : null,
                              });
                            }}
                            className={`flex flex-col items-center gap-1 rounded-xl border px-1.5 sm:px-2 py-2.5 sm:py-3 text-[11px] sm:text-xs font-semibold transition-all ${
                              active
                                ? "border-[#FF007F] bg-[#FF007F]/10 text-[#FF007F]"
                                : inactive
                                  ? "border-white/5 bg-black text-gray-600 opacity-40 cursor-not-allowed"
                                  : "border-white/10 bg-black text-gray-300 hover:border-white/20"
                            }`}
                          >
                            <Icon name={opt.icon as IconName} size={18} />
                            {opt.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {client.services.includes("collection") && (
                    <div className="animate-in slide-in-from-top-2 fade-in duration-200">
                      <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                        Chosen collection set
                      </label>
                      {client.design_id ? (
                        (() => {
                          const chosen = images.find(
                            (i) => i.id === client.design_id,
                          );
                          return chosen ? (
                            <div className="flex items-center gap-3 bg-white/5 p-2 rounded-xl border border-white/10">
                              <img
                                src={chosen.img}
                                alt={chosen.title}
                                className="w-12 h-16 object-cover rounded-lg"
                              />
                              <div className="min-w-0">
                                <p className="text-sm text-white font-semibold truncate">
                                  {chosen.title}
                                </p>
                                <button
                                  type="button"
                                  onClick={() =>
                                    updateClient(client.id, {
                                      design_id: null,
                                    })
                                  }
                                  className="text-xs text-red-400 hover:text-red-300 mt-1"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ) : null;
                        })()
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setPickingForClientId(client.id);
                            setIsPanelMinimized(true);
                            setTimeout(() => onScrollToGallery?.(), 150);
                          }}
                          className={`flex items-center gap-2 rounded-xl border border-dashed border-white/20 hover:border-[#FF007F]/60 px-4 py-3 text-sm text-gray-300 w-full ${ring}`}
                        >
                          <Icon
                            name="gallery"
                            size={18}
                            className="text-[#FF007F]"
                          />
                          Choose from gallery
                        </button>
                      )}
                    </div>
                  )}

                  {client.services.includes("custom") && (
                    <div className="animate-in slide-in-from-top-2 fade-in duration-200">
                      <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                        Inspiration photos
                      </label>

                      <div className="h-[10rem] sm:h-[11rem] flex flex-col">
                        {clientPreviews[client.id] &&
                        clientPreviews[client.id].length > 0 ? (
                          <div className="flex-1 overflow-y-auto space-y-2">
                            <div className="grid grid-cols-3 gap-2">
                              {clientPreviews[client.id].map((url, i) => (
                                <img
                                  key={i}
                                  src={url}
                                  alt={`Client ${index + 1} image ${i + 1}`}
                                  className="w-full h-20 object-cover rounded-lg"
                                />
                              ))}
                            </div>
                            <p className="text-xs text-gray-400">
                              {client.custom_image?.length ?? 0} of 3 images
                            </p>
                            <div className="flex gap-3">
                              <label
                                htmlFor={`client-upload-${client.id}`}
                                onClick={captureScroll}
                                className="text-xs text-[#FF007F] hover:text-white cursor-pointer"
                              >
                                Replace
                              </label>
                              <button
                                type="button"
                                onClick={() =>
                                  updateClient(client.id, {
                                    custom_image: null,
                                  })
                                }
                                className="text-xs text-red-400 hover:text-red-300"
                              >
                                Remove all
                              </button>
                            </div>
                          </div>
                        ) : (
                          <label
                            htmlFor={`client-upload-${client.id}`}
                            onClick={captureScroll}
                            className="flex-1 flex items-center gap-3 rounded-xl border border-dashed border-white/20 hover:border-[#FF007F]/60 px-4 py-3 cursor-pointer transition-colors"
                          >
                            <Icon
                              name="upload"
                              size={18}
                              className="text-[#FF007F]"
                            />
                            <span className="text-sm text-gray-300">
                              Upload inspiration photos
                            </span>
                          </label>
                        )}
                      </div>

                      {errors[`client_${client.id}_img`] && (
                        <p className="text-xs text-red-400 mt-1.5 min-h-[1.25rem]">
                          {errors[`client_${client.id}_img`] || ""}
                        </p>
                      )}
                      <input
                        id={`client-upload-${client.id}`}
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={(e) => {
                          const files = e.target.files
                            ? Array.from(e.target.files)
                            : [];
                          if (files.length > 3) {
                            notify({
                              tone: "info",
                              title: "Too many images",
                              message: `Client ${index + 2}: You can upload up to 3 photos.`,
                            });
                            return;
                          }
                          updateClient(client.id, {
                            custom_image: files.length > 0 ? files : null,
                          });
                          restoreScroll();
                        }}
                        className="hidden"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Special requests */}
        <div>
          <label htmlFor="notes" className={labelCls}>
            Special requests{" "}
            <span className="text-gray-600 font-normal">(optional)</span>
          </label>
          <textarea
            id="notes"
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={`${fieldCls} resize-none`}
            placeholder="Any specific colors or tweaks?"
          />
        </div>

        {/* Agreements — terms + IG legit confirmation */}
        <div className="pt-2 space-y-2">
          <label
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
              errors.terms
                ? "border-red-500 bg-red-500/5"
                : "border-white/10 bg-[#1A1A1A] hover:border-white/20"
            }`}
          >
            <input
              type="checkbox"
              checked={agreeToTerms}
              onChange={(e) => {
                setAgreeToTerms(e.target.checked);
                if (e.target.checked) clearError("terms");
              }}
              className="mt-0.5 accent-[#FF007F] w-4 h-4 shrink-0"
            />
            <span className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              I agree to the{" "}
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setShowTerms(true);
                }}
                className="text-[#FF007F] font-semibold hover:underline"
              >
                terms and conditions
              </button>
              . I understand that this is a booking request and final
              confirmation will be sent via DM or email.
            </span>
          </label>
          {errors.terms && (
            <p className="text-xs text-red-400 mt-1.5">{errors.terms}</p>
          )}

          <label
            className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
              errors.igConfirmed
                ? "border-red-500 bg-red-500/5"
                : "border-white/10 bg-[#1A1A1A] hover:border-white/20"
            }`}
          >
            <input
              type="checkbox"
              checked={igConfirmed}
              onChange={(e) => {
                setIgConfirmed(e.target.checked);
                if (e.target.checked) clearError("igConfirmed");
              }}
              className="mt-0.5 accent-[#FF007F] w-4 h-4 shrink-0"
            />
            <span className="text-xs sm:text-sm text-gray-300 leading-relaxed">
              I confirm all Instagram accounts in this booking are{" "}
              <strong className="text-white">legit and active</strong>.
            </span>
          </label>
          {errors.igConfirmed && (
            <p className="text-xs text-red-400 mt-1.5">{errors.igConfirmed}</p>
          )}
        </div>
      </section>
    </>
  );
}