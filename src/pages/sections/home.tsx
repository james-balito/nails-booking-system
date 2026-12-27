import { useLayoutEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight, Clock3, Sparkles } from "lucide-react";
import Card from "../../components/card";

gsap.registerPlugin(ScrollTrigger);

interface HomeProps {
  onBookClick: () => void;
}

const cards = [
  {
    icon: <Sparkles className="preview-icon" />,
    value: 100,
    prefix: "",
    suffix: "+",
    label: "Bespoke Nail Sets Designed",
  },
  {
    icon: <Clock3 className="preview-icon" />,
    value: 60,
    prefix: "< ",
    suffix: " Seconds",
    label: "Seamless Online Booking",
  },
  {
    icon: <Sparkles className="preview-icon" />,
    value: 100,
    prefix: "",
    suffix: "% Non-Toxic",
    label: "Damage-Free Gel Nails",
  },
];

export default function Home({ onBookClick }: HomeProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const buttonsRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);

  const [cardsOpen, setCardsOpen] = useState(false);

  useLayoutEffect(() => {
    const mm = gsap.matchMedia();

    mm.add("(prefers-reduced-motion: no-preference)", () => {
      // Hero intro
      gsap
        .timeline({ defaults: { ease: "expo.out", duration: 1.1 } })
        .fromTo(
          titleRef.current,
          { y: 40, autoAlpha: 0, filter: "blur(10px)" },
          { y: 0, autoAlpha: 1, filter: "blur(0px)", clearProps: "filter" },
        )
        .fromTo(subRef.current, { y: 24, autoAlpha: 0 }, { y: 0, autoAlpha: 1 }, "-=0.85")
        .fromTo(
          buttonsRef.current,
          { y: 24, autoAlpha: 0, scale: 0.96 },
          { y: 0, autoAlpha: 1, scale: 1 },
          "-=0.85",
        );

      // Cards open one by one when the grid scrolls into view
      gsap.fromTo(
        gridRef.current!.children,
        { y: 56, autoAlpha: 0, scale: 0.94 },
        {
          y: 0,
          autoAlpha: 1,
          scale: 1,
          duration: 0.9,
          delay: 0.2,
          stagger: 0.22,
          ease: "back.out(1.4)",
          clearProps: "transform",
          onStart: () => setCardsOpen(true), // starts the count-up
          scrollTrigger: { trigger: gridRef.current, start: "top 85%", once: true },
        },
      );
    });

    // No motion for people who turn it off
    mm.add("(prefers-reduced-motion: reduce)", () => setCardsOpen(true));

    return () => mm.revert();
  }, []);

  return (
    <div className="relative overflow-hidden min-h-screen bg-[#0A0A0A] flex flex-col justify-center items-center border-y border-white/20 py-16 sm:py-20">
      <div
        aria-hidden="true"
        className="absolute top-[30%] left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] sm:w-[600px] h-[300px] sm:h-[600px] bg-[#FF007F]/40 rounded-full blur-[500px] sm:blur-[250px] pointer-events-none z-0"
      />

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
            onClick={onBookClick}
            className="w-full sm:w-auto flex justify-center px-6 py-4 sm:px-9 sm:py-5 items-center gap-2 uppercase bg-[#FF007F] inter-subcaption text-white tracking-wider font-bold rounded-2xl sm:rounded-3xl shadow-[0_0_30px_rgba(255,0,127,0.45)] active:scale-[0.98] sm:hover:-translate-y-1 transition-all duration-200 cursor-pointer group"
          >
            Book Now
            <ArrowRight
              aria-hidden="true"
              className="h-5 w-5 group-hover:translate-x-1 transition-transform duration-200"
            />
          </button>

          <a
            href="#gallery"
            className="w-full sm:w-auto flex justify-center px-6 py-3.5 sm:px-8 sm:py-4 items-center gap-2 uppercase bg-white/[0.04] border border-white/15 text-white/90 montserrat-subcaption font-semibold rounded-2xl sm:rounded-3xl hover:bg-white/10 transition-all duration-200 cursor-pointer group"
          >
            <Sparkles
              aria-hidden="true"
              className="h-5 w-5 text-[#FF007F] group-hover:rotate-12 transition-transform duration-300"
            />
            Explore Designs
          </a>
        </div>

        <div
          ref={gridRef}
          className="services-grid grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-5 mt-16 md:mt-24 w-full"
        >
          {cards.map((card) => (
            <Card
              key={card.label}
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