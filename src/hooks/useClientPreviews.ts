import { useEffect, useState } from "react";
import type { AdditionalClient } from "@/types/booking";

export function useClientPreviews(
  clients: AdditionalClient[],
): Record<string, string[]> {
  const [previews, setPreviews] = useState<Record<string, string[]>>({});

  useEffect(() => {
    const urls: Record<string, string[]> = {};
    clients.forEach((c) => {
      if (c.custom_image?.length) {
        urls[c.id] = c.custom_image.map((f) => URL.createObjectURL(f));
      }
    });
    setPreviews(urls);
    return () => Object.values(urls).flat().forEach(URL.revokeObjectURL);
  }, [clients]);

  return previews;
}