import supabase from "@/config/supabaseClient";
import type { AdditionalClient } from "@/types";
import { ALLOWED_MIMES, convertToWebp, MAX_INPUT_BYTES } from "@/utils/image";

export interface UploadInput {
  userId: string;
  primaryCustomImage: File[] | null;
  primaryWantsCustom: boolean;
  clients: AdditionalClient[];
}

/**
 * Returns a map of client-id (or "primary") → signed image URLs.
 * Empty for anyone who didn't pick custom.
 */
export async function uploadInspirationImages({
  userId,
  primaryCustomImage,
  primaryWantsCustom,
  clients,
}: UploadInput): Promise<Record<string, string[]>> {
  const urls: Record<string, string[]> = {};

  const uploadOne = async (file: File) => {
    if (file.size > MAX_INPUT_BYTES) {
      throw new Error("Image is too large (max 10 MB).");
    }
    if (!ALLOWED_MIMES.includes(file.type)) {
      throw new Error("Unsupported image type. Choose a JPEG, PNG, or WebP image.");
    }

    const { blob } = await convertToWebp(file);
    const path = `${userId}/${crypto.randomUUID()}.webp`;
    const { error: uploadError } = await supabase.storage
      .from("custom-inspirations")
      .upload(path, blob, {
        cacheControl: "3600",
        upsert: false,
        contentType: blob.type,
      });
    if (uploadError) throw uploadError;

    const { data: signed, error: signErr } = await supabase.storage
      .from("custom-inspirations")
      .createSignedUrl(path, 60 * 60 * 24 * 30);
    if (signErr) throw signErr;

    return signed.signedUrl;
  };

  if (primaryWantsCustom && primaryCustomImage?.length) {
    urls.primary = [];
    for (const file of primaryCustomImage) {
      urls.primary.push(await uploadOne(file));
    }
  }

  for (const client of clients) {
    if (
      client.services.includes("custom") &&
      client.custom_image &&
      client.custom_image.length > 0
    ) {
      urls[client.id] = [];
      for (const file of client.custom_image) {
        urls[client.id].push(await uploadOne(file));
      }
    }
  }

  return urls;
}