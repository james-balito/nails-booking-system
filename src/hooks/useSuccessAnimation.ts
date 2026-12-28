import { useEffect, useState } from "react";

interface SuccessAnimationProps {
    EXIT_MS: number;
}

export function useSuccessAnimation(open: boolean, { EXIT_MS }: SuccessAnimationProps) {
  const [isVisible, setIsVisible] = useState(open);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    if (open) {
      const delay = setTimeout(() => {
        setIsVisible(true);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => setIsShown(true));
        });
      }, 380);
      return () => clearTimeout(delay);
    }
    // Closing — start the exit animation, unmount after EXIT_MS
    setIsShown(false);
    const t = setTimeout(() => setIsVisible(false), EXIT_MS);
    return () => clearTimeout(t);
  }, [open]);

  return { isVisible, isShown };
}