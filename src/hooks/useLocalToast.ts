import { useEffect, useRef, useState } from "react";
import type { Notice } from "@/types/booking";

export function useLocalToast() {
  const [notice, setNotice] = useState<Notice | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  const notify = (n: Notice, ms = 3000) => {
    if (timer.current) clearTimeout(timer.current);
    setNotice(n);
    timer.current = setTimeout(() => setNotice(null), ms);
  };

  return { notice, notify };
}