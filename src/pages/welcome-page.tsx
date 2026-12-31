import { useState, useRef, useCallback } from "react";
import Navbar from "../components/ui/navbar";
import Footer from "../components/ui/footer";
import LogoutModal from "../components/ui/logout-modal";

import Home from "./sections/home";
import Gallery from "./sections/gallery";
import type { BookingIntent } from "@/types/booking";
import Services from "./sections/services";
import Contact from "./sections/contact";
import Testimonials from "./sections/testimonials";

import { useScrollAnimation } from "../hooks/useScrollAnimation";

export default function WelcomePage() {
  const pageRef = useRef<HTMLDivElement>(null);
  useScrollAnimation(pageRef);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  // Single source of truth for "what should Gallery open, and when"
  const [bookingIntent, setBookingIntent] = useState<BookingIntent | null>(
    null,
  );
  const galleryRef = useRef<HTMLElement>(null);

  const openBooking = useCallback(
    (
      target: BookingIntent["target"],
      serviceSlug?: string,
      serviceName?: string,
    ) => {
      setBookingIntent({ target, serviceSlug, serviceName, nonce: Date.now() });
    },
    [],
  );

  const onScrollToGallery = useCallback(() => {
    if (galleryRef.current)
      galleryRef.current.scrollIntoView({ behavior: "smooth" });
  }, []);

  const handleServiceBookClick = useCallback(
    (slug: string) => {
      if (slug === "bespoke") openBooking("BespokeSelection", "bespoke");
      else if (slug === "removal") openBooking("Removal", "removal");
      else if (slug === "custom") openBooking("Custom", "custom");
    },
    [openBooking],
  );

  return (
    <div ref={pageRef} className="bg-[#0A0A0A] pb-20 md:pb-0 xl:pb-0">
      <section id="nav" className="sticky top-0 z-50">
        <Navbar
          onLogoutClick={() => setIsLogoutModalOpen(true)}
          onBookClick={() => openBooking("Selection")}
        />
      </section>

      <section id="home" className="welcome-scroll-section">
        <Home onBookClick={() => openBooking("Selection")} />
      </section>

      <section
        id="gallery"
        ref={galleryRef}
        className="welcome-scroll-section min-h-screen flex justify-center items-start"
      >
        <Gallery
          bookingIntent={bookingIntent}
          onIntentHandled={() => setBookingIntent(null)}
          onScrollToGallery={onScrollToGallery}
        />
      </section>

       <section id="services" className="welcome-scroll-section">
        <Services onBookClick={handleServiceBookClick} />
      </section>

      <section
        id="testimonials"
        className="welcome-scroll-section"
      >
        <Testimonials onBookClick={() => openBooking("Selection")} />
      </section>

      <section id="contact" className="welcome-scroll-section">
        <Contact />
      </section>

      <div className="welcome-scroll-section welcome-footer-section">
        <Footer />
      </div>
      <LogoutModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
      />
    </div>
  );
}
