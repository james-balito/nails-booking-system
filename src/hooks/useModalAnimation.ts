import { useState, useEffect } from "react";

export function useModalAnimation(isOpen: boolean, exitMs = 300) {
  const [isVisible, setIsVisible] = useState(isOpen);
  const [isShown, setIsShown] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      let raf2 = 0;
      const raf1 = requestAnimationFrame(() => {
        raf2 = requestAnimationFrame(() => setIsShown(true));
      });
      return () => {
        cancelAnimationFrame(raf1);
        cancelAnimationFrame(raf2);
        setIsShown(false);
      };
    }
    setIsShown(false);
    const t = setTimeout(() => setIsVisible(false), exitMs);
    return () => {
      clearTimeout(t);
      setIsShown(false);
    };
  }, [isOpen, exitMs]);

  return { isVisible, isShown };
}