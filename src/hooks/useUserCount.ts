import { useCallback, useEffect, useState } from "react";
import supabase from "@/config/supabaseClient";

export function useUserCount() {
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { count, error } = await supabase
        .from("user_profiles")
        .select("*", { count: "exact", head: true });
      if (error) throw error;
      if (count !== null) setCount(count);
    } catch (err: any) {
      setError(err?.message ?? "Failed to load user count");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { count, loading, error, reload: load };
}