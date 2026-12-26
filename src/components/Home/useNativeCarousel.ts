"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export function useNativeCarousel(itemCount: number) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);

  const syncNavigation = useCallback(() => {
    const track = trackRef.current;
    if (!track) return;

    const max = Math.max(0, track.scrollWidth - track.clientWidth);
    setIsBeginning(track.scrollLeft <= 2);
    setIsEnd(track.scrollLeft >= max - 2);

    const left = track.getBoundingClientRect().left;
    let nearest = 0;
    let distance = Infinity;
    Array.from(track.children).forEach((slide, index) => {
      const current = Math.abs(slide.getBoundingClientRect().left - left);
      if (current < distance) {
        nearest = index;
        distance = current;
      }
    });
    setActiveIndex(nearest);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    syncNavigation();
    track.addEventListener("scroll", syncNavigation, { passive: true });
    const observer = new ResizeObserver(syncNavigation);
    observer.observe(track);

    return () => {
      track.removeEventListener("scroll", syncNavigation);
      observer.disconnect();
    };
  }, [itemCount, syncNavigation]);

  const scrollToSlide = useCallback((index: number) => {
    const track = trackRef.current;
    const slide = track?.children[index];
    if (!track || !slide) return;

    const left =
      track.scrollLeft +
      slide.getBoundingClientRect().left -
      track.getBoundingClientRect().left;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollTo({ left, behavior: reducedMotion ? "auto" : "smooth" });
  }, []);

  const scrollBySlide = useCallback((direction: -1 | 1) => {
    const track = trackRef.current;
    if (!track || track.children.length < 2) return;

    const step =
      track.children[1].getBoundingClientRect().left -
      track.children[0].getBoundingClientRect().left;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    track.scrollBy({
      left: direction * step,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, []);

  return { trackRef, isBeginning, isEnd, activeIndex, scrollToSlide, scrollBySlide };
}

export const nativeCarouselButtonClass =
  "flex h-9 w-9 items-center justify-center rounded-lg border border-gray-3 bg-white text-dark m-0 ease-out duration-200 hover:bg-blue hover:text-white hover:border-blue disabled:opacity-50 disabled:pointer-events-none";
