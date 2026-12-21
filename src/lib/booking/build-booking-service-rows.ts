// src/lib/booking/buildBookingServiceRows.ts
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
    return finalUrls.map((url) => ({
      booking_id: bookingId,
      service_id: service.id,
      design_id: designId,
      custom_image_url: url,
      ig_username: clientIg,
      client_label: label,
    }));
  };

  const galleryChild = services.find((s) => s.slug === "gallery-selection");

  const primaryServices = selectedServices
    .filter((s) => !s.parent_id)
    .flatMap((service) => {
      const rows = buildRows(
        service,
        service.slug === "bespoke" && selectedDesign ? selectedDesign.id : null,
        service.slug === "bespoke" ? uploadedImageUrls.primary : undefined,
        cleanIg(igUsername),
        "Client 1",
      );

      // For primary client's bespoke + design — add the gallery-selection child row
      // (same as additional clients get)
      if (service.slug === "bespoke" && selectedDesign && galleryChild) {
        rows.push({
          booking_id: bookingId,
          service_id: galleryChild.id,
          design_id: selectedDesign.id,
          custom_image_url: null,
          ig_username: cleanIg(igUsername),
          client_label: "Client 1",
        });
      }

      return rows;
    });
  const serviceByKey = (key: ClientServiceChoice): Service | undefined => {
    if (key === "custom") return services.find((s) => s.slug === "custom");
    if (key === "removal") return services.find((s) => s.slug === "removal");
    return services.find((s) => s.slug === "bespoke");
  };

  const additionalServices = clients.flatMap<BookingServiceRow>(
    (client, index) => {
      const label = `Client ${index + 2}`;
      const rows: BookingServiceRow[] = [];

      for (const svcChoice of client.services) {
        const svc = serviceByKey(svcChoice);
        if (!svc) continue;

        if (svcChoice === "collection") {
          rows.push({
            booking_id: bookingId,
            service_id: svc.id,
            design_id: client.design_id,
            custom_image_url: null,
            ig_username: cleanIg(client.ig_username),
            client_label: label,
          });
          if (galleryChild) {
            rows.push({
              booking_id: bookingId,
              service_id: galleryChild.id,
              design_id: client.design_id,
              custom_image_url: null,
              ig_username: cleanIg(client.ig_username),
              client_label: label,
            });
          }
        } else if (svcChoice === "custom") {
          const urls = uploadedImageUrls[client.id] ?? [];
          const finalUrls = urls.length > 0 ? urls : [null];
          for (const url of finalUrls) {
            rows.push({
              booking_id: bookingId,
              service_id: svc.id,
              design_id: null,
              custom_image_url: url,
              ig_username: cleanIg(client.ig_username),
              client_label: label,
            });
          }
        } else if (svcChoice === "removal") {
          rows.push({
            booking_id: bookingId,
            service_id: svc.id,
            design_id: null,
            custom_image_url: null,
            ig_username: cleanIg(client.ig_username),
            client_label: label,
          });
        }
      }

      return rows;
    },
  );

  return [...primaryServices, ...additionalServices];
}