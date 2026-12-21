// src/lib/booking/build-booking-rows.ts
import type { Service } from "@/interfaces/service";
import type { NailData } from "@/interfaces/design";
import type { AdditionalClient, ClientServiceChoice } from "@/types/booking";
import { cleanIg } from "@/utils/instagram";

export interface BuildRowsInput {
  bookingId: string;
  services: Service[];
  selectedServices: Service[];
  selectedDesign: NailData | null;
  igUsername: string;
  clients: AdditionalClient[];
  uploadedImageUrls: Record<string, string[]>;
}

export interface BookingServiceRow {
  booking_id: string;
  service_id: string;
  design_id: string | null;
  custom_image_url: string | null;
  ig_username: string;
  client_label: string;
}

export function buildBookingServiceRows({
  bookingId,
  services,
  selectedServices,
  selectedDesign,
  igUsername,
  clients,
  uploadedImageUrls,
}: BuildRowsInput): BookingServiceRow[] {
  const hasCustomSelected = selectedServices.some((s) => s.slug === "custom");

  // Lookups shared by primary + additional clients
  const galleryChild = services.find((s) => s.slug === "gallery-selection");

  const serviceByKey = (key: ClientServiceChoice): Service | undefined => {
    if (key === "custom") return services.find((s) => s.slug === "custom");
    if (key === "removal") return services.find((s) => s.slug === "removal");
    return services.find((s) => s.slug === "bespoke");
  };

  // ── Helpers ─────────────────────────────────────────────────────────────

  const row = (
    serviceId: string,
    designId: string | null,
    customUrl: string | null,
    clientIg: string,
    label: string,
  ): BookingServiceRow => ({
    booking_id: bookingId,
    service_id: serviceId,
    design_id: designId,
    custom_image_url: customUrl,
    ig_username: clientIg,
    client_label: label,
  });

  const buildRows = (
    service: Service,
    designId: string | null,
    urls: string[] | undefined,
    clientIg: string,
    label: string,
  ): BookingServiceRow[] => {
    const finalUrls =
      service.slug === "bespoke" &&
      hasCustomSelected &&
      urls &&
      urls.length > 0
        ? urls
        : [null];

    return finalUrls.map((url) =>
      row(service.id, designId, url, clientIg, label),
    );
  };

  // ── Primary client ──────────────────────────────────────────────────────

  const primaryIg = cleanIg(igUsername);

  const primaryServices = selectedServices
    .filter((s) => !s.parent_id)
    .flatMap((service) => {
      const designId =
        service.slug === "bespoke" && selectedDesign
          ? selectedDesign.id
          : null;
      const urls =
        service.slug === "bespoke" ? uploadedImageUrls.primary : undefined;

      const rows = buildRows(service, designId, urls, primaryIg, "Client 1");

      // Primary client's bespoke + design → also insert the
      // gallery-selection child row (same as additional clients get).
      if (service.slug === "bespoke" && selectedDesign && galleryChild) {
        rows.push(
          row(galleryChild.id, selectedDesign.id, null, primaryIg, "Client 1"),
        );
      }

      return rows;
    });

  // ── Additional clients ─────────────────────────────────────────────────

  const additionalServices = clients.flatMap<BookingServiceRow>(
    (client, index) => {
      const label = `Client ${index + 2}`;
      const clientIg = cleanIg(client.ig_username);
      const rows: BookingServiceRow[] = [];

      // Dedupe — `client.services` may contain duplicate keys if the
      // toggle was clicked twice before a re-render, or state drifted.
      for (const svcChoice of new Set(client.services)) {
        const svc = serviceByKey(svcChoice);
        if (!svc) continue;

        if (svcChoice === "collection") {
          rows.push(row(svc.id, client.design_id, null, clientIg, label));
          if (galleryChild) {
            rows.push(
              row(galleryChild.id, client.design_id, null, clientIg, label),
            );
          }
        } else if (svcChoice === "custom") {
          const urls = uploadedImageUrls[client.id] ?? [];
          const finalUrls = urls.length > 0 ? urls : [null];
          for (const url of finalUrls) {
            rows.push(row(svc.id, null, url, clientIg, label));
          }
        } else if (svcChoice === "removal") {
          rows.push(row(svc.id, null, null, clientIg, label));
        }
      }

      return rows;
    },
  );

  return [...primaryServices, ...additionalServices];
}