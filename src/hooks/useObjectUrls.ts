import { useEffect, useState } from "react";

export function useObjectUrls(files: File[] | null): string[] | null {
  const [urls, setUrls] = useState<string[] | null>(null);

  useEffect(() => {
    if (!files || files.length === 0) {
      setUrls(null);
      return;
    }
    const next = files.map((f) => URL.createObjectURL(f));
    setUrls(next);
    return () => next.forEach(URL.revokeObjectURL);
  }, [files]);

  return urls;
}