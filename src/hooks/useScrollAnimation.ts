import { useLayoutEffect, type RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function useScrollAnimation(
  rootRef: RefObject<HTMLElement | null>,
) {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const context = gsap.context(() => {
      const matchMedia = gsap.matchMedia();

      matchMedia.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.utils
          .toArray<HTMLElement>(".welcome-scroll-section", root)
          .forEach((section) => {
            gsap.fromTo(
              section,
              { autoAlpha: 0, y: 48 },
              {
                autoAlpha: 1,
                y: 0,
                duration: 0.9,
                ease: "power3.out",
                clearProps: "transform",
                scrollTrigger: {
                  trigger: section,
                  start: "top 88%",
                  once: true,
                },
              },
            );
          });

        const footer = root.querySelector<HTMLElement>(
          ".welcome-footer-section",
        );
        const footerContent = footer?.querySelector<HTMLElement>(
          ".welcome-footer-content",
        );

        if (footer && footerContent) {
          gsap.fromTo(
            footerContent,
            { autoAlpha: 0 },
            {
              autoAlpha: 1,
              duration: 0.9,
              ease: "power3.out",
              clearProps: "opacity,visibility",
              scrollTrigger: {
                trigger: footer,
                start: "top bottom",
                once: true,
              },
            },
          );
        }

        const socialGrid = root.querySelector<HTMLElement>(".socmed-grid");
        const socialCards =
          socialGrid?.querySelectorAll<HTMLElement>(".socmed-card");

        if (socialGrid && socialCards?.length) {
          gsap.fromTo(
            socialCards,
            { y: 50, autoAlpha: 0, scale: 0.95 },
            {
              y: 0,
              autoAlpha: 1,
              scale: 1,
              duration: 0.8,
              ease: "power3.out",
              stagger: 0.15,
              scrollTrigger: {
                trigger: socialGrid,
                start: "top 85%",
                once: true,
              },
            },
          );
        }
      });

      matchMedia.add("(prefers-reduced-motion: reduce)", () => {
        root
          .querySelectorAll<HTMLElement>(".welcome-scroll-section")
          .forEach((section) => gsap.set(section, { clearProps: "all" }));
        root
          .querySelectorAll<HTMLElement>(".socmed-card")
          .forEach((card) => card.classList.remove("opacity-0"));
      });
    }, root);

    const resizeObserver = new ResizeObserver(() => ScrollTrigger.refresh());
    resizeObserver.observe(root);

    return () => {
      resizeObserver.disconnect();
      context.revert();
    };
  }, [rootRef]);
}