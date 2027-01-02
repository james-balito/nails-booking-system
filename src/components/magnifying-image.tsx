import { useState } from "react";
import { Portal } from "@/components/ui/portal";

const LENS_SIZE = 180;
const MIN_MAGNIFICATION = 2.5;

export default function MagnifyingImage({
  src,
  alt,
  className,
  loading,
}: {
  src: string;
  alt: string;
  className: string;
  loading?: "eager" | "lazy";
}) {
  const [lens, setLens] = useState<{
    x: number;
    y: number;
    relativeX: number;
    relativeY: number;
    width: number;
    height: number;
    magnification: number;
  } | null>(null);

  const updateLens = (event: React.PointerEvent<HTMLImageElement>) => {
    if (event.pointerType === "touch") return;

    const image = event.currentTarget;
    const bounds = image.getBoundingClientRect();
    if (
      bounds.width === 0 ||
      bounds.height === 0 ||
      image.naturalWidth === 0 ||
      image.naturalHeight === 0
    ) {
      return;
    }

    const fitScale =
      getComputedStyle(image).objectFit === "cover"
        ? Math.max(
            bounds.width / image.naturalWidth,
            bounds.height / image.naturalHeight,
          )
        : Math.min(
            bounds.width / image.naturalWidth,
            bounds.height / image.naturalHeight,
          );
    const renderedWidth = image.naturalWidth * fitScale;
    const renderedHeight = image.naturalHeight * fitScale;
    const cropX = (renderedWidth - bounds.width) / 2;
    const cropY = (renderedHeight - bounds.height) / 2;
    const relativeX = Math.min(
      1,
      Math.max(
        0,
        (event.clientX - bounds.left + cropX) / renderedWidth,
      ),
    );
    const relativeY = Math.min(
      1,
      Math.max(
        0,
        (event.clientY - bounds.top + cropY) / renderedHeight,
      ),
    );
    const magnification = Math.max(
      MIN_MAGNIFICATION,
      (LENS_SIZE / Math.min(bounds.width, bounds.height)) * 1.4,
    );

    setLens({
      x: event.clientX,
      y: event.clientY,
      relativeX,
      relativeY,
      width: renderedWidth,
      height: renderedHeight,
      magnification,
    });
  };

  return (
    <>
      <img
        src={src}
        alt={alt}
        loading={loading}
        draggable={false}
        onPointerEnter={updateLens}
        onPointerMove={updateLens}
        onPointerLeave={() => setLens(null)}
        className={`${className} cursor-crosshair`}
      />
      {lens && (
        <Portal>
          <div
            aria-hidden="true"
            className="pointer-events-none fixed z-[10021] rounded-full border-2 border-white shadow-[0_0_0_1px_rgba(0,0,0,0.8),0_8px_32px_rgba(0,0,0,0.65)]"
            style={{
              left: lens.x,
              top: lens.y,
              width: LENS_SIZE,
              height: LENS_SIZE,
              transform: "translate(-50%, -50%)",
              backgroundImage: `url("${src}")`,
              backgroundRepeat: "no-repeat",
              backgroundSize: `${lens.width * lens.magnification}px ${lens.height * lens.magnification}px`,
              backgroundPosition: `${LENS_SIZE / 2 - lens.relativeX * lens.width * lens.magnification}px ${LENS_SIZE / 2 - lens.relativeY * lens.height * lens.magnification}px`,
            }}
          />
        </Portal>
      )}
    </>
  );
}
