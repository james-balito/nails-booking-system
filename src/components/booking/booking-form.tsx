import type { NailData } from "@/interfaces/design";
import type { Service } from "@/interfaces/service";
import type { AdditionalClient, BookingScreen, Notice } from "@/types/booking";
import type { IconName } from "@/types/icons";
import { ring, labelCls, igCls, fieldCls } from "@/utils/tokens";
import { Icon } from "@/components/ui/icon";
import BookingCalendar from "@/components/booking-calendar";

interface BookingFormProps {
  // The current selection
  selectedDesign: NailData | null;
  selectedServices: Service[];
  removeSelection: () => void;
  requestChangeDesign: () => void;

  // Screen
  setBookingScreen: (screen: BookingScreen) => void;

  // Date/time + validation
  errors: Record<string, string>;
  clearError: (field: string) => void;
  setSelectedDate: (date: string) => void;
  setSelectedTime: (time: string) => void;

  // Custom image (primary)
  needsCustomImage: boolean;
  customImage: File[] | null;
  customPreview: string[] | null;
  setCustomImage: (files: File[] | null) => void;

  // IG
  igUsername: string;
  setIgUsername: (v: string) => void;

  // Clients
  clients: AdditionalClient[];
  clientPreviews: Record<string, string[]>;
  images: NailData[];
  addClient: () => void;
  removeClient: (id: string) => void;
  updateClient: (id: string, patch: Partial<AdditionalClient>) => void;
  setPickingForClientId: (id: string | null) => void;
  setIsPanelMinimized: (v: boolean) => void;
  onScrollToGallery?: () => void;

  // Notes + terms
  notes: string;
  setNotes: (v: string) => void;
  agreeToTerms: boolean;
  setAgreeToTerms: (v: boolean) => void;
  setShowTerms: (v: boolean) => void;

  // Toast
  notify: (n: Notice, ms?: number) => void;
}

export default function BookingForm({
  selectedDesign,
  selectedServices,
  removeSelection,
  requestChangeDesign,
  setBookingScreen,
  errors,
  clearError,
  setSelectedDate,
  setSelectedTime,
  needsCustomImage,
  customImage,
  customPreview,
  setCustomImage,
  igUsername,
  setIgUsername,
  clients,
  clientPreviews,
  images,
  addClient,
  removeClient,
  updateClient,
  setPickingForClientId,
  setIsPanelMinimized,
  onScrollToGallery,
  notes,
  setNotes,
  agreeToTerms,
  setAgreeToTerms,
  setShowTerms,
  notify,
}: BookingFormProps) {
  return (
    <>
      <section className="rounded-2xl border border-white/10 bg-[#1A1A1A] p-4 space-y-4">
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
            <div className="flex gap-4 items-center">
              <img
                src={selectedDesign.img}
                alt={selectedDesign.title}
                className="w-16 h-20 object-cover rounded-xl shrink-0 border border-white/10"
              />
              <div className="min-w-0">
                <p className="text-white font-bold truncate">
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
          onClick={() => setBookingScreen("Selection")}
          className={`inline-flex items-center gap-1.5 text-sm text-[#FF007F] hover:text-white transition-colors rounded-md ${ring}`}
        >
          <Icon name="plus" size={14} />
          Add another service
        </button>
      </section>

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

      {needsCustomImage && (
        <section>
          <label htmlFor="inspo-upload" className={labelCls}>
            Inspiration photo{" "}
            <span className="text-[#FF007F] font-normal">(required)</span>
          </label>
          {customPreview && customPreview.length > 0 ? (
            <div className="space-y-2">
              <div className="grid grid-cols-3 gap-2">
                {customPreview.map((url, i) => (
                  <img
                    key={i}
                    src={url}
                    alt={`Inspiration ${i + 1}`}
                    className="w-full h-24 object-cover rounded-xl"
                  />
                ))}
              </div>
              <p className="text-xs text-gray-400">
                {customImage?.length ?? 0} of 3 images
              </p>
              <div className="flex gap-4">
                <label
                  htmlFor="inspo-upload"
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
              className={`flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed bg-black/40 px-4 py-8 text-center cursor-pointer transition-colors ${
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
          {errors.customImage && (
            <p className="text-xs text-red-400 mt-1.5">{errors.customImage}</p>
          )}
          <input
            id="inspo-upload"
            type="file"
            accept="image/*"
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
            }}
            className="sr-only"
          />
        </section>
      )}

      <section className="space-y-4">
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
          <div className="flex items-center justify-between">
            <h3 className={labelCls}>
              Booking for someone else?{" "}
              <span className="text-gray-600 font-normal">(optional)</span>
            </h3>
            <button
              type="button"
              onClick={addClient}
              disabled={clients.length >= 2}
              className={`inline-flex items-center gap-1 text-sm text-[#FF007F] hover:text-white transition-colors ${ring}`}
            >
              <Icon name="plus" size={14} />
              {clients.length >= 1 && <span>Add client</span>}
              {clients.length >= 2 && (
                <span className="ml-1 text-xs text-gray-500">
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
                  className="rounded-xl border border-white/10 bg-[#1A1A1A] p-4 space-y-3"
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
                    <div className="relative">
                      <label
                        className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-colors mt-2 ${
                          errors[`client_${client.id}_igConfirmed`]
                            ? "border-red-500 bg-red-500/5"
                            : "border-white/10 bg-[#1A1A1A] hover:border-white/20"
                        }`}
                      >
                        <input
                          type="checkbox"
                          checked={client.ig_confirmed}
                          onChange={(e) =>
                            updateClient(client.id, {
                              ig_confirmed: e.target.checked,
                            })
                          }
                          className="mt-0.5 accent-[#FF007F] w-4 h-4 shrink-0"
                        />
                        <span className="text-xs sm:text-sm text-gray-300 leading-relaxed">
                          I confirm this is a{" "}
                          <strong className="text-white">
                            legit and active
                          </strong>{" "}
                          Instagram account.
                        </span>
                      </label>
                      {errors[`client_${client.id}_igConfirmed`] && (
                        <p className="text-xs text-red-400 mt-1.5">
                          {errors[`client_${client.id}_igConfirmed`]}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                      Service
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {(
                        [
                          {
                            key: "collection",
                            label: "Collection",
                            icon: "gallery",
                          },
                          {
                            key: "custom",
                            label: "Custom",
                            icon: "palette",
                          },
                          {
                            key: "removal",
                            label: "Removal",
                            icon: "eraser",
                          },
                        ] as const
                      ).map((opt) => {
                        const active = client.services.includes(opt.key);
                        return (
                          <button
                            key={opt.key}
                            type="button"
                            onClick={() => {
                              const next = active
                                ? client.services.filter((s) => s !== opt.key)
                                : [...client.services, opt.key];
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
                            className={`flex flex-col items-center gap-1 rounded-xl border px-2 py-3 text-xs font-semibold transition-all ${
                              active
                                ? "border-[#FF007F] bg-[#FF007F]/10 text-[#FF007F]"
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
                    <div>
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
                    <div>
                      <label className="block text-xs font-semibold text-gray-400 mb-1.5">
                        Inspiration photos
                      </label>
                      {clientPreviews[client.id] &&
                      clientPreviews[client.id].length > 0 ? (
                        <div className="space-y-2">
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
                          className="flex items-center gap-3 rounded-xl border border-dashed border-white/20 hover:border-[#FF007F]/60 px-4 py-3 cursor-pointer transition-colors"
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
                      {errors[`client_${client.id}_img`] && (
                        <p className="text-xs text-red-400 mt-1.5">
                          {errors[`client_${client.id}_img`]}
                        </p>
                      )}
                      <input
                        id={`client-upload-${client.id}`}
                        type="file"
                        accept="image/*"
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
                        }}
                        className="sr-only"
                      />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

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

        <div className="pt-2">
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
        </div>
      </section>
    </>
  );
}
