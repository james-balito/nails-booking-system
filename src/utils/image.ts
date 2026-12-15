/**
 * Converts an image File to a WebP Blob, resizing to fit within maxDim.
 * Returns a Blob (image/webp) + the output dimensions.
 *
 * Uses the browser's canvas encoder — no dependencies, works in all modern
 * browsers that support WebP encoding (Chrome, Edge, Firefox 96+, Safari 16+).
 */
export async function convertToWebp(
  file: File,
  opts: { maxDim?: number; quality?: number } = {},
): Promise<{ blob: Blob; width: number; height: number }> {
  const { maxDim = 1600, quality = 0.82 } = opts;

  // Load into an ImageBitmap (faster + less memory than <img>)
  const bitmap = await createImageBitmap(file);

  // Scale so the longest side is <= maxDim
  const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context unavailable");

  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close?.();

  // toBlob is async and returns image/webp when supported
  const blob = await new Promise<Blob | null>((resolve) =>
    canvas.toBlob(resolve, "image/webp", quality),
  );

  if (!blob) {
    throw new Error("WebP encoding failed in this browser");
  }

  // Some browsers fall back to PNG silently — verify the mime
  if (blob.type !== "image/webp") {
    throw new Error(
      `Browser couldn't encode WebP (got ${blob.type}). Try a different browser.`,
    );
  }

  return { blob, width, height };
}

/** Sanity check: reject huge inputs before decoding */
export const MAX_INPUT_BYTES = 10 * 1024 * 1024; // 15 MB
export const ALLOWED_MIMES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/heic",
  "image/heif",
];