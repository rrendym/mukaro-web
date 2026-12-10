"use client";

import React, { useEffect, useRef } from "react";
import { annotate } from "rough-notation";

interface HeroNotationProps {
  children: React.ReactNode;
}

const LIGHT_STROKE = "#2563EB";
const DARK_STROKE = "#60A5FA";

function getStrokeColor(): string {
  return document.documentElement.classList.contains("dark")
    ? DARK_STROKE
    : LIGHT_STROKE;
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
      type: "underline",
      color: getStrokeColor(),
      strokeWidth: 3.5,
      padding: 3,
      multiline: true,
      iterations: 2,
      animate: !prefersReducedMotion,
      animationDuration: 900,
    });

    const timer = window.setTimeout(() => {
      annotation.show();
    }, 250);

    const observer = new MutationObserver(() => {
      annotation.color = getStrokeColor();
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });

    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
      annotation.remove();
    };
  }, []);

  return (
    <span ref={spanRef} className="relative z-10 inline">
      {children}
    </span>
  );
}
