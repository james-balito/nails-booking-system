import type { Service } from "@/interfaces/service";
import type { NailData } from "@/interfaces/design";
import type { AdditionalClient } from "@/types/booking";
import { cleanIg, IG_RE } from "@/utils/instagram";

export interface BookingDraft {
  selectedServices: Service[];
  selectedDesign: NailData | null;
  selectedDate: string;
  selectedTime: string;
  igUsername: string;
  customImage: File[] | null;
  clients: AdditionalClient[];
  igConfirmed: boolean;
  agreeToTerms: boolean;
}

export function validateBooking(draft: BookingDraft): Record<string, string> {
  const {
    selectedServices,
    selectedDate,
    selectedTime,
    igUsername,
    customImage,
    clients,
    igConfirmed,
    agreeToTerms,
  } = draft;

  const errors: Record<string, string> = {};
  const ig = cleanIg(igUsername);
  const wantsCustom = selectedServices.some((s) => s.slug === "custom");

  if (selectedServices.length === 0)
    errors.services = "Please select at least one service.";
  if (!selectedDate) errors.date = "Please select a date.";
  if (!selectedTime) errors.time = "Please select a time.";
  if (wantsCustom && (!customImage || customImage.length === 0))
    errors.customImage = "Please upload an inspiration photo.";
  if (!ig) errors.igUsername = "Please enter your Instagram username.";
  else if (!IG_RE.test(ig))
    errors.igUsername =
      "Use only letters, numbers, periods and underscores (max 30).";
  if (!agreeToTerms)
    errors.terms = "Please agree to the terms and conditions.";
  if (!igConfirmed)
    errors.igConfirmed =
      "Please confirm all Instagram accounts in this booking are legit and active.";
  if (customImage && customImage.length > 3)
    errors.customImage = "You can upload up to 3 inspiration photos.";

  const seen = new Set<string>();
  if (ig) seen.add(ig.toLowerCase());

  clients.forEach((client, index) => {
    const cIg = cleanIg(client.ig_username);
    if (cIg) {
      const key = cIg.toLowerCase();
      if (seen.has(key)) {
        errors[`client_${client.id}_ig`] =
          "This Instagram username is already used.";
      } else {
        seen.add(key);
      }
    }
    if (!cIg) {
      errors[`client_${client.id}_ig`] = `Client ${index + 2}: Instagram username required.`;
    } else if (!IG_RE.test(cIg)) {
      errors[`client_${client.id}_ig`] = `Client ${index + 2}: Invalid Instagram handle.`;
    }

    if (client.services.length === 0) {
      errors[`client_${client.id}_svc`] =
        `Client ${index + 2}: Please select at least one service.`;
    }

    if (client.services.includes("collection") && !client.design_id) {
      errors[`client_${client.id}_design`] =
        `Client ${index + 2}: Please choose a collection set.`;
    }

    if (client.services.includes("custom")) {
      if (!client.custom_image || client.custom_image.length === 0) {
        errors[`client_${client.id}_img`] =
          `Client ${index + 2}: Inspiration photo required.`;
      } else if (client.custom_image.length > 3) {
        errors[`client_${client.id}_img`] =
          `Client ${index + 2}: You can upload up to 3 photos.`;
      }
    }
  });

  if (clients.length > 2) {
    errors.clients = "You can book up to 3 clients in one booking.";
  }

  return errors;
}