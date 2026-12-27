"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Site-wide motion, all of it optional:
 *   - Lenis smooth scrolling, for a fine pointer with motion allowed only. Touch keeps native scrolling.
 *   - [data-shift]: blocks below the fold settle 20px upward as they scroll in. Position only: they are
 *     fully visible the whole time, so nothing ever waits on an animation to be readable.
 * Under prefers-reduced-motion none of this runs.
 */
export function MotionRoot() {
  const pathname = usePathname();

  // Smooth scrolling
  useEffect(() => {
    const mq = matchMedia("(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)");
    let destroy = () => {};
    let cancelled = false;

    const start = () => {
      void import("lenis").then(({ default: Lenis }) => {
        if (cancelled || !mq.matches) return;
        const lenis = new Lenis({ lerp: 0.12, anchors: true, autoRaf: true });
        destroy = () => lenis.destroy();
      });
    };
    const onChange = () => {
      destroy();
      destroy = () => {};
      if (mq.matches) start();
    };

    if (mq.matches) start();
    mq.addEventListener("change", onChange);
    return () => {
      cancelled = true;
      mq.removeEventListener("change", onChange);
      destroy();
    };
  }, []);

  // Content settle, per page
  useEffect(() => {
    let cancelled = false;
    let teardown = () => {};
    void import("@/lib/gsap").then(({ registerGsap, NO_PREF }) => {
      if (cancelled) return;
      const { gsap } = registerGsap();
      const mm = gsap.matchMedia();
      mm.add(NO_PREF, () => {
        const fold = window.innerHeight;
        gsap.utils
          .toArray<HTMLElement>("[data-shift]")
          .filter((el) => el.getBoundingClientRect().top > fold)
          .forEach((el) => {
            gsap.from(el, {
              y: 20,
              duration: 0.7,
              ease: "power3.out",
              clearProps: "transform",
              scrollTrigger: { trigger: el, start: "top 94%", once: true },
            });
          });
      });
      teardown = () => mm.revert();
    });
    return () => {
      cancelled = true;
      teardown();
    };
  }, [pathname]);

  return null;
}
