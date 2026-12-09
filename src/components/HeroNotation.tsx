"use client";

import React, { useEffect, useRef } from "react";
import { annotate } from "rough-notation";

interface HeroNotationProps {
  children: React.ReactNode;
}

export function HeroNotation({ children }: HeroNotationProps) {
  const spanRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    const el = spanRef.current;
    if (!el || typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const annotation = annotate(el, {
      type: "highlight",
      color: "rgba(59, 130, 246, 0.22)",
      multiline: true,
      iterations: 1,
      animate: !prefersReducedMotion,
      animationDuration: 900,
    });

    const timer = window.setTimeout(() => {
      annotation.show();
    }, 250);

    return () => {
      window.clearTimeout(timer);
      annotation.remove();
    };
  }, []);

  return (
    <span ref={spanRef} className="inline">
      {children}
    </span>
  );
}
