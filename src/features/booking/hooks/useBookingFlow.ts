// src/features/booking/hooks/useBookingFlow.ts
import { useState } from "react";
import type { Service } from "@/interfaces/service";
import type { NailData } from "@/interfaces/design";
import type {
  AdditionalClient,
  BookingIntent,
  BookingScreen,
  Notice,
} from "@/types/booking";

// ── Input options ────────────────────────────────────────────────────────
export interface BookingFlowOptions {
  services: Service[];
  notify: (n: Notice, ms?: number) => void;
  onScrollToGallery?: () => void;
}

export function useBookingFlow({
  services,
  notify,
  onScrollToGallery,
}: BookingFlowOptions) {
  // ── Screen ────────────────────────────────────────────────────────────
  const [screen, setScreen] = useState<BookingScreen>(null);

  // ── Selection ─────────────────────────────────────────────────────────
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [selectedDesign, setSelectedDesign] = useState<NailData | null>(null);
  const [pendingServices, setPendingServices] = useState<Service[]>([]);

  // ── Panel ─────────────────────────────────────────────────────────────
  const [isPanelMinimized, setIsPanelMinimized] = useState(false);
  const [pendingCustomService, setPendingCustomService] = useState<{
    service: Service;
    stay?: boolean;
  } | null>(null);
  const [pendingDesignChange, setPendingDesignChange] =
    useState<NailData | null>(null);
  const [pickingForClientId, setPickingForClientId] = useState<string | null>(
    null,
  );

  // ── Confirmation dialogs ──────────────────────────────────────────────
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [showPendingConfirm, setShowPendingConfirm] = useState(false);
  const [confirmChangeDesign, setConfirmChangeDesign] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  // ── Form ──────────────────────────────────────────────────────────────
  const [selectedDate, setSelectedDate] = useState("");
  const [selectedTime, setSelectedTime] = useState("");
  const [notes, setNotes] = useState("");
  const [igUsername, setIgUsername] = useState("");
  const [customImage, setCustomImage] = useState<File[] | null>(null);
  const [clients, setClients] = useState<AdditionalClient[]>([]);
  const [igConfirmed, setIgConfirmed] = useState(false);
  const [agreeToTerms, setAgreeToTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // ── Derived ───────────────────────────────────────────────────────────
  const hasCustomSelected = selectedServices.some((s) => s.slug === "custom");
  const needsCustomImage = hasCustomSelected;
  const hasTypedData = !!(
    selectedDate ||
    selectedTime ||
    notes ||
    (customImage && customImage.length > 0) ||
    clients.length > 0
  );
  const hasDraft =
    selectedDesign !== null || selectedServices.length > 0 || hasTypedData;
  const isOpen =
    !isPanelMinimized && (screen !== null || selectedDesign !== null);

  const selectedTopLevelSlugs = selectedServices
    .filter((s) => !s.parent_id)
    .map((s) => s.slug);

  let headerTitle = "Choose a service to book";
  if (
    selectedTopLevelSlugs.includes("bespoke") &&
    selectedTopLevelSlugs.includes("removal")
  ) {
    headerTitle = "Combo booking";
  } else if (selectedTopLevelSlugs.includes("bespoke")) {
    headerTitle = "Bespoke Nails";
  } else if (selectedTopLevelSlugs.includes("removal")) {
    headerTitle = "Nail Removal";
  }

  const showFormScreen = screen === "Form";
  const showSelectionScreen = screen === "Selection";
  const showBespokeSelection = screen === "BespokeSelection";
  const step: 1 | 2 = showSelectionScreen || showBespokeSelection ? 1 : 2;
  const servicesCount = services.length;

  // ── Helpers ───────────────────────────────────────────────────────────
  const clearError = (field: string) => {
    setErrors((prev) => {
      if (!(field in prev)) return prev;
      const { [field]: _removed, ...rest } = prev;
      return rest;
    });
  };

  const showValidationError = (msg: string) =>
    notify({ tone: "info", title: "Missing information", message: msg });

  const withGalleryServices = (base: Service[]) => {
    const gallery = services.find((s) => s.slug === "gallery-selection");
    if (!gallery) return base;
    const parent = gallery.parent_id
      ? services.find((s) => s.id === gallery.parent_id)
      : undefined;
    const merged = [...base];
    [parent, gallery].forEach((s) => {
      if (s && !merged.some((x) => x.id === s.id)) merged.push(s);
    });
    return merged;
  };

  const minimizeAndScrollToGallery = () => {
    setIsPanelMinimized(true);
    setTimeout(() => onScrollToGallery?.(), 150);
  };

  // ── Client list ───────────────────────────────────────────────────────
  const addClient = () => {
    setClients((prev) => {
      if (prev.length >= 2) {
        notify({
          tone: "info",
          title: "Maximum clients reached",
          message: "You can book up to 3 clients in one booking.",
        });
        return prev;
      }
      return [
        ...prev,
        {
          id: crypto.randomUUID(),
          ig_username: "",
          custom_image: null,
          design_id: null,
          services: ["collection"],
          ig_confirmed: false
        },
      ];
    });
  };

  const removeClient = (id: string) =>
    setClients((prev) => prev.filter((c) => c.id !== id));

  const updateClient = (id: string, patch: Partial<AdditionalClient>) =>
    setClients((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...patch } : c)),
    );

  // ── Design / custom application ───────────────────────────────────────
  const applyDesign = (design: NailData, opts?: { stay?: boolean }) => {
    const base = (
      pendingServices.length > 0 ? pendingServices : selectedServices
    ).filter((s) => s.slug !== "custom");
    setSelectedServices(withGalleryServices(base));
    setCustomImage(null);
    setSelectedDesign(design);
    setPendingServices([]);
    setIsPanelMinimized(false);
    if (!opts?.stay) setScreen("Form");
    notify({
      tone: "success",
      title: "Nail Collection Set chosen",
      message: `"${design.title}" added to your booking.`,
    });
  };

  const applyCustom = (customService: Service, opts?: { stay?: boolean }) => {
    setSelectedDesign(null);
    setPendingServices([]);
    setSelectedServices((prev) => {
      const withoutGallery = prev.filter((s) => s.slug !== "gallery-selection");
      return withoutGallery.some((s) => s.id === customService.id)
        ? withoutGallery
        : [...withoutGallery, customService];
    });
    setIsPanelMinimized(false);
    if (!opts?.stay) setScreen("Form");
    notify({
      tone: "success",
      title: "Custom set chosen",
      message: "Upload your inspiration photo on the next step.",
    });
  };

  const handleBookDesign = (newDesign: NailData) => {
    if (pickingForClientId) {
      updateClient(pickingForClientId, { design_id: newDesign.id });
      setPickingForClientId(null);
      setIsPanelMinimized(false);
      notify({
        tone: "success",
        title: "Collection set chosen",
        message: `"${newDesign.title}" assigned to the client.`,
      });
      return;
    }
    if (
      (selectedDesign && selectedDesign.id !== newDesign.id) ||
      (!selectedDesign && hasCustomSelected)
    ) {
      setPendingDesignChange(newDesign);
      return;
    }
    applyDesign(newDesign);
  };

  const handleBookCustom = (stay = false) => {
    const customService = services.find((s) => s.slug === "custom");
    if (!customService) {
      showValidationError("Custom service not found.");
      return;
    }
    applyCustom(customService, { stay });
  };

  const requestCustom = (customService: Service, stay = false) => {
    if (hasCustomSelected) {
      if (!stay) setScreen("Form");
      setIsPanelMinimized(false);
      return;
    }
    setPendingCustomService({ service: customService, stay });
  };

  const requestChangeDesign = () => {
    if (selectedDesign) {
      setConfirmChangeDesign(true);
      return;
    }
    minimizeAndScrollToGallery();
  };

  const handlePickGallery = (child: Service) => {
    // Snapshot the current selection, reset everything (so any stale state
    // is gone), then restore the snapshot into pendingServices — which
    // applyDesign will read when the user picks a design.
    const snapshot = [...selectedServices];
    if (!snapshot.some((s) => s.id === child.id)) snapshot.push(child);

    resetBooking();
    setPendingServices(snapshot);
    if (onScrollToGallery) setTimeout(() => onScrollToGallery(), 150);
  };

  const handleRemoveCustom = () => {
    setSelectedServices((prev) => prev.filter((s) => s.slug !== "custom"));
    setCustomImage(null);
  };

  const toggleService = (service: Service) => {
    const isRemoving = selectedServices.some((s) => s.id === service.id);
    const children = services.filter((c) => c.parent_id === service.id);
    if (isRemoving) {
      if (children.some((c) => c.slug === "gallery-selection"))
        setSelectedDesign(null);
      if (children.some((c) => c.slug === "custom")) setCustomImage(null);
    }
    setSelectedServices((prev) =>
      isRemoving
        ? prev.filter(
            (s) => s.id !== service.id && !children.some((c) => c.id === s.id),
          )
        : [...prev, service],
    );
  };

  // ── Reset ─────────────────────────────────────────────────────────────
  const resetBooking = () => {
    setScreen(null);
    setSelectedServices([]);
    setSelectedDesign(null);
    setPendingServices([]);
    setSelectedDate("");
    setSelectedTime("");
    setNotes("");
    setIgUsername("");
    setCustomImage(null);
    setClients([]);
    setShowCancelConfirm(false);
    setShowPendingConfirm(false);
    setConfirmChangeDesign(false);
    setIsPanelMinimized(false);
    setAgreeToTerms(false);
    setShowTerms(false);
    setErrors({});
    setPickingForClientId(null);
    setIgConfirmed(false);
  };

  const removeSelection = () => {
    setScreen("Selection");
    setSelectedServices([]);
    setSelectedDesign(null);
    setPendingServices([]);
    setSelectedDate("");
    setSelectedTime("");
    setNotes("");
    setCustomImage(null);
    setClients([]);
    setErrors({});
    setPickingForClientId(null);
    setIgConfirmed(false);
  };

  // ── Close / cancel ────────────────────────────────────────────────────
  const handleCloseAttempt = () => {
    if (showCancelConfirm) {
      setShowCancelConfirm(false);
      return;
    }
    if (hasDraft) setShowCancelConfirm(true);
    else resetBooking();
  };

  const handleDiscardDraft = () => {
    if (hasDraft) setShowCancelConfirm(true);
    else resetBooking();
  };

  const handlePendingCancel = () => {
    if (showPendingConfirm) {
      setShowPendingConfirm(false);
      return;
    }
    if (pendingServices.length > 0) {
      setShowPendingConfirm(true);
      return;
    }
    resetBooking();
  };

  // ── External intent (service section → gallery) ───────────────────────
  // Called from the gallery page when another section (Services, Home, etc.)
  // sends a booking intent. `resetBooking()` at the top clears all transient
  // UI state — dialogs, pending services, minimized flag, etc. — so the
  // switch below starts from a clean slate. The cases that set
  // `selectedServices` (e.g., Custom) set the *initial* selection, not merge
  // with anything pre-existing. If you change the reset behavior, revisit
  // those branches.
  const applyIntent = (intent: BookingIntent) => {
    resetBooking();

    const slug = intent.serviceSlug ?? intent.serviceName;
    const service = slug ? services.find((s) => s.slug === slug) : undefined;

    switch (intent.target) {
      case "Selection":
        setSelectedServices([]);
        setScreen("Selection");
        notify({
          tone: "info",
          title: "Selection selected",
          message: "Choose a service to start your booking.",
        });
        break;

      case "Removal": {
        const removal =
          service ?? services.find((s) => s.slug === "removal") ?? null;
        if (!removal) {
          notify({
            tone: "error",
            title: "Nail removal unavailable",
            message: "Please try again.",
          });
          setScreen("Selection");
          break;
        }
        setSelectedServices([removal]);
        setScreen("Form");
        notify({
          tone: "success",
          title: "Nail removal selected",
          message: "Complete your booking to reserve this service.",
        });
        break;
      }

      case "BespokeSelection": {
        const bespoke =
          service ?? services.find((s) => s.slug === "bespoke") ?? null;
        if (!bespoke) {
          notify({
            tone: "error",
            title: "Bespoke unavailable",
            message: "Please try again.",
          });
          setScreen("Selection");
          break;
        }
        setSelectedServices([bespoke]);
        setScreen("BespokeSelection");
        notify({
          tone: "success",
          title: "Bespoke Nails chosen",
          message:
            "Choose your preference set or upload your inspiration set to complete your booking.",
        });
        break;
      }

      case "Custom": {
        const custom = services.find((s) => s.slug === "custom");
        if (!custom) {
          notify({
            tone: "error",
            title: "Custom unavailable",
            message: "Please try again.",
          });
          setScreen("Selection");
          break;
        }
        const parent = custom.parent_id
          ? services.find((s) => s.id === custom.parent_id)
          : services.find((s) => s.slug === "bespoke");
        setSelectedServices(parent ? [parent, custom] : [custom]);
        setScreen("Form");
        notify({
          tone: "success",
          title: "Custom set chosen",
          message: "Upload your inspiration photo on the next step.",
        });
        break;
      }

      default:
        setSelectedServices([]);
        setScreen("Selection");
    }
  };

  // ── Return ────────────────────────────────────────────────────────────
  return {
    // state
    screen, setScreen,
    selectedServices, selectedDesign, pendingServices,
    isPanelMinimized, setIsPanelMinimized,
    pendingCustomService, setPendingCustomService,
    pendingDesignChange, setPendingDesignChange,
    pickingForClientId, setPickingForClientId,
    showCancelConfirm, setShowCancelConfirm,
    showPendingConfirm, setShowPendingConfirm,
    confirmChangeDesign, setConfirmChangeDesign,
    showTerms, setShowTerms,
    selectedDate, setSelectedDate,
    selectedTime, setSelectedTime,
    notes, setNotes,
    igUsername, setIgUsername,
    customImage, setCustomImage,
    clients,
    igConfirmed, setIgConfirmed,
    agreeToTerms, setAgreeToTerms,
    errors, setErrors, clearError,
    isSubmitting, setIsSubmitting,

    // derived
    hasCustomSelected,
    needsCustomImage,
    hasDraft,
    isOpen,
    headerTitle,
    showFormScreen,
    showSelectionScreen,
    showBespokeSelection,
    step,
    servicesCount,

    // handlers
    addClient, removeClient, updateClient,
    handleBookDesign, handleBookCustom,
    requestCustom, requestChangeDesign,
    handlePickGallery, handleRemoveCustom,
    toggleService,
    applyDesign, applyCustom,
    resetBooking, removeSelection,
    handleCloseAttempt, handleDiscardDraft, handlePendingCancel,
    applyIntent,
    showValidationError,
    minimizeAndScrollToGallery,

    // utilities
    notify,
  };
}

export type BookingFlow = ReturnType<typeof useBookingFlow>;