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

  let bitmap: ImageBitmap | null = null;
  let objectUrl: string | null = null;
  let imageElement: HTMLImageElement | null = null;

  try {
    // ImageBitmap is the fastest decode path and avoids loading the image twice.
    try {
      bitmap = await createImageBitmap(file);
    } catch {
      // HTMLImageElement is a compatible fallback for browsers with limited
      // createImageBitmap support.
      objectUrl = URL.createObjectURL(file);
      const image = await new Promise<HTMLImageElement>((resolve, reject) => {
        const element = new Image();
        element.onload = () => resolve(element);
        element.onerror = () =>
          reject(new Error("This image could not be decoded."));
        element.src = objectUrl as string;
      });
      imageElement = image;

      if (!image.naturalWidth || !image.naturalHeight) {
        throw new Error("This image has invalid dimensions.");
      }
    }

    const sourceWidth = bitmap?.width ?? imageElement?.naturalWidth ?? 0;
    const sourceHeight = bitmap?.height ?? imageElement?.naturalHeight ?? 0;
    if (!sourceWidth || !sourceHeight) {
      throw new Error("This image has invalid dimensions.");
    }

    const scale = Math.min(1, maxDim / Math.max(sourceWidth, sourceHeight));
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D context unavailable");

    ctx.clearRect(0, 0, width, height);
    if (bitmap) {
      ctx.drawImage(bitmap, 0, 0, width, height);
    } else if (imageElement) {
      ctx.drawImage(imageElement, 0, 0, width, height);
    } else {
      throw new Error("This image could not be decoded.");
    }

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, "image/webp", quality),
    );

    if (!blob) {
      throw new Error("WebP encoding failed in this browser.");
    }
    if (blob.type !== "image/webp") {
      throw new Error(
        `Browser couldn't encode WebP (got ${blob.type}). Try a different browser.`,
      );
    }

    return { blob, width, height };
  } catch (error) {
    if (error instanceof Error) throw error;
    throw new Error("The image could not be converted to WebP.", {
      cause: error,
    });
  } finally {
    bitmap?.close?.();
    if (objectUrl) URL.revokeObjectURL(objectUrl);
  }
}

/** Sanity check: reject huge inputs before decoding */
export const MAX_INPUT_BYTES = 10 * 1024 * 1024;
export const ALLOWED_MIMES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
];