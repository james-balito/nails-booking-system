import { useState, useEffect } from "react";
import ServiceCard from "../../components/services-card";
import { listServices } from "../../api/services";
import type { Service } from "../../interfaces/interface";
import { Eraser, Sparkles } from "lucide-react";

const iconMap: Record<string, React.ElementType> = {
  removal: Eraser,
  bespoke: Sparkles,
};

interface ServiceProps {
  onBookClick?: (serviceName: string) => void;
}

export default function Services({ onBookClick }: ServiceProps) {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchServices() {
      try {
        const servicesData = await listServices();
        setServices(servicesData);
      } catch (error) {
        console.error("Failed to load services:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchServices();
  }, []);

  // 👈 1. Filter to ONLY show "nail-art" and "nail-removal"
  const filteredServices = services.filter((service) =>
    ["bespoke", "removal"].includes(service.slug),
  );

  return (
    <div className="bg-[#1A1A1A] px-6 sm:px-10 xl:px-24 2xl:px-40 py-16 xl:py-24 border-y-2 border-white/10">
      <div className="flex flex-col items-center">
        <span className="px-2 text-[#FF007F] flex items-center uppercase font-bold text-sm lg:text-lg">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-sparkles preview-icon mr-2"
          >
            <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
            <path d="M20 2v4" />
            <path d="M22 4h-4" />
            <circle cx="4" cy="20" r="2" />
          </svg>
          Services
        </span>
        <h1 className="cormorant-garamond-header text-white font-medium text-2xl md:text-3xl lg:text-5xl py-4">
          Our Expertise
        </h1>
        <p className="leading-tight inter-subcaption text-[#F9FAFB]/60 text-sm md:text-base lg:text-sm text-center">
          We believe in quality over quantity. Two signature services, executed
          to absolute perfection.
        </p>
      </div>

      {loading ? (
        <div className="text-center mt-10 text-gray-400">
          Loading services...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mt-10 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-40 ">
          {/* 👈 2. Map over filteredServices instead of services */}
          {filteredServices.map((service) => {
            const IconComponent = iconMap[service.slug] || iconMap["default"];

            // 👈 3. Assign the specific tagline based on the slug
            const tagline =
              service.slug === "bespoke"
                ? "Build your signature look."
                : "Prioritize your nail health.";

            return (
              <ServiceCard
                key={service.id}
                icon={<IconComponent size={24} strokeWidth={2} />}
                title={service.name}
                slug = {service.slug}
                description={service.service_description}
                tagline={tagline} 
                onBookClick={onBookClick}
              />
            );
        })}
        </div>
      )}
    </div>
  );
}
