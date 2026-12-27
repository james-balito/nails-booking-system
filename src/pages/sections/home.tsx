import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import Card from "../../components/card";

interface HomeProps {
  onBookClick: () => void;
}

export default function Home({ onBookClick }: HomeProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const [cardsOpen, setCardsOpen] = useState(false);

  const cards = [
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-sparkles preview-icon"
        >
          <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
          <path d="M20 2v4" />
          <path d="M22 4h-4" />
          <circle cx="4" cy="20" r="2" />
        </svg>
      ),
      value: 100,
      prefix: "",
      suffix: "+",
      label: "Bespoke Nail Sets Designed",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-clock-3 preview-icon"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 6v6h4" />
        </svg>
      ),
      value: 60,
      prefix: "< ",
      suffix: " Seconds",
      label: "Seamless Online Booking",
    },
    {
      icon: (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="lucide lucide-sparkles preview-icon"
        >
          <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
          <path d="M20 2v4" />
          <path d="M22 4h-4" />
          <circle cx="4" cy="20" r="2" />
        </svg>
      ),
      value: 100,
      prefix: "",
      suffix: "% Non-Toxic",
      label: "Damage-Free Gel Nails",
    },
  ];

  useEffect(() => {
    const tl = gsap.timeline({
      defaults: { ease: "power4.out", duration: 1.2 },
    });

    tl.fromTo(titleRef.current, { y: 50, opacity: 0 }, { y: 0, opacity: 1 })
      .fromTo(
        subRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1 },
        "-=0.8",
      )
      .fromTo(
        buttonsRef.current,
        { y: 30, opacity: 0, scale: 0.95 },
        { y: 0, opacity: 1, scale: 1 },
        "-=0.8",
      );
  }, []);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power4.out", duration: 1.2 },
      });

      tl.fromTo(titleRef.current, { y: 50, opacity: 0 }, { y: 0, opacity: 1 })
        .fromTo(
          subRef.current,
          { y: 30, opacity: 0 },
          { y: 0, opacity: 1 },
          "-=0.8",
        )
        .fromTo(
          buttonsRef.current,
          { y: 30, opacity: 0, scale: 0.95 },
          { y: 0, opacity: 1, scale: 1 },
          "-=0.8",
        );

      // Card open animation, triggered when the grid scrolls into view
      gsap.fromTo(
        ".service-card",
        { opacity: 0, y: 40, scale: 0.96 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: gridRef.current,
            start: "top 80%",
            once: true,
            onEnter: () => setCardsOpen(true), // ← starts the count-up
          },
        },
      );
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className="relative overflow-hidden min-h-screen bg-[#0A0A0A] flex flex-col justify-center items-center border-y border-white/20 py-16 sm:py-20">
      <div className="absolute top-[30%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-[#FF007F]/40 rounded-full blur-[500px] sm:blur-[250px] pointer-events-none z-0"></div>

      <div className="relative z-10 flex flex-col items-center w-full px-4 sm:px-6 max-w-5xl mx-auto">
        <div className="w-full flex flex-col items-center text-center">
          <h1
            ref={titleRef}
            className="cormorant-garamond-header text-[#F9FAFB] font-semibold text-[2.6rem] leading-[0.92] sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl tracking-tight"
          >
            Flawless Nails,{" "}
            <span className="text-[#FF007F] font-thin italic block mt-0.5">
              Zero Hassle
            </span>
          </h1>

          <p
            ref={subRef}
            className="poppins-caption text-[#F9FAFB]/80 text-[15px] sm:text-base md:text-lg text-center max-w-md sm:max-w-xl mt-4 sm:mt-6 leading-relaxed"
          >
            Slay every detail. Luxurious care and custom art for your signature
            set.
          </p>
        </div>

        <div
          ref={buttonsRef}
          className="flex flex-col sm:flex-row w-full sm:w-auto items-center justify-center gap-3 sm:gap-5 mt-7 sm:mt-12"
        >
          <button
            type="button"
            onClick={() => onBookClick()}
            className="w-full sm:w-auto flex justify-center px-6 py-4 sm:px-9 sm:py-5 items-center uppercase bg-[#FF007F] inter-subcaption text-white tracking-wider font-bold rounded-2xl sm:rounded-3xl shadow-[0_0_30px_rgba(255,0,127,0.45)] hover:shadow-[0_0_50px_rgba(255,0,127,0.8)] active:scale-[0.98] sm:hover:-translate-y-1 transition-all duration-200 cursor-pointer group"
          >
            <span className="mr-2">Book Now</span>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white translate-y-[-1px] group-hover:translate-x-1 transition-all duration-200"
            >
              <path d="M18 8L22 12L18 16" />
              <path d="M2 12H22" />
            </svg>
          </button>

          <a
            href="#gallery"
            className="w-full sm:w-auto flex justify-center px-6 py-3.5 sm:px-8 sm:py-4 items-center uppercase bg-white/[0.04] border border-white/15 text-white/90 montserrat-subcaption font-semibold rounded-2xl sm:rounded-3xl hover:bg-white/10 transition-all duration-200 cursor-pointer group"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-[#FF007F] translate-y-[-1px] group-hover:rotate-12 transition-all duration-300"
            >
              <path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z" />
              <path d="M20 2v4" />
              <path d="M22 4h-4" />
              <circle cx="4" cy="20" r="2" />
            </svg>
            <span className="ml-2">Explore Designs</span>
          </a>
        </div>

        {/* Added services-grid class here */}
        <div
          ref={gridRef}
          className="services-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 mt-16 md:mt-24 w-full"
        >
          {cards.map((card, index) => (
            <Card
              key={index}
              icon={card.icon}
              description={card.label}
              value={card.value}
              prefix={card.prefix}
              suffix={card.suffix}
              active={cardsOpen}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
