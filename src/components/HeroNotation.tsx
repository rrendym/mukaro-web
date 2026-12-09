"use client";

import React, { useEffect, useRef } from "react";
import { annotate } from "rough-notation";

interface HeroNotationProps {
  children: React.ReactNode;
}

const LIGHT_HIGHLIGHT = "rgba(37, 99, 235, 0.22)";
const DARK_HIGHLIGHT = "rgba(59, 130, 246, 0.38)";

function getHighlightColor(): string {
  return document.documentElement.classList.contains("dark")
    ? DARK_HIGHLIGHT
    : LIGHT_HIGHLIGHT;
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
      color: getHighlightColor(),
      multiline: true,
      iterations: 1,
      animate: !prefersReducedMotion,
      animationDuration: 900,
    });

    const timer = window.setTimeout(() => {
      annotation.show();
    }, 250);

    const observer = new MutationObserver(() => {
      annotation.color = getHighlightColor();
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
