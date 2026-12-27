"use client";

import { useEffect } from "react";

/** Lenis smooth scrolling, for a mouse or trackpad with motion allowed. Touch keeps its own scrolling. */
export function MotionRoot() {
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

  return null;
}
