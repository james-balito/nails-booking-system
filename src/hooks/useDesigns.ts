import { useEffect, useState } from "react";
import { listDesigns } from "@/api/designs";
import { mapDesign } from "@/utils/design";
import type { NailData } from "@/interfaces/design";

export function useDesigns(reloadKey: number) {
  const [designs, setDesigns] = useState<NailData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    listDesigns({ includeInactive: false, pageSize: 100 })
      .then(({ data }) => {
        if (!cancelled) setDesigns(data.map(mapDesign));
      })
      .catch((err: any) => {
        if (!cancelled) setError(err.message ?? "Failed to load designs");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => { cancelled = true; };
  }, [reloadKey]);

  useEffect(() => {
    const onFocus = () => {
      if (!loading) {
        listDesigns({ includeInactive: false, pageSize: 100 })
          .then(({ data }) => setDesigns(data.map(mapDesign)))
          .catch(() => {});
      }
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [loading]);

  return { designs, loading, error };
}