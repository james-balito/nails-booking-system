import { useEffect, useState } from "react";
import { listServices } from "@/api/services";
import type { Service } from "@/interfaces/service";

export function useServices() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    listServices()
      .then(setServices)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);
  return { services, loading };
}