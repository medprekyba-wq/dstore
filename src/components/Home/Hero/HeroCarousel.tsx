"use client";
import "../../../app/css/native-carousel.css";
import { useEffect, useState } from "react";
import { useNativeCarousel } from "../useNativeCarousel";

import type { IHeroSlider } from "@/types/hero";
import Image from "next/image";
import Link from "next/link";

const HeroCarousal = ({ sliders }: { sliders: any }) => {
  const count = sliders?.length ?? 0;
  const { trackRef, activeIndex, scrollToSlide } = useNativeCarousel(count);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (count < 2 || hovered || focused) return;
    const timer = window.setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        scrollToSlide((activeIndex + 1) % count);
      }
    }, 2500);
    return () => window.clearInterval(timer);
  }, [count, activeIndex, hovered, focused, scrollToSlide]);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div ref={trackRef} className="native-carousel-track native-hero-carousel">
      {sliders?.map((slider: IHeroSlider, key: number) => (
        <div key={key}>
          <div className="flex flex-col-reverse items-center pt-6 sm:pt-0 sm:flex-row">
            <div className="max-w-[394px] py-10 sm:py-15 lg:py-24.5 pl-4 sm:pl-7.5 lg:pl-12.5">
              <div className="flex items-center gap-4 mb-5">
                <span className="block font-semibold text-heading-3 sm:text-[58px] text-blue">
                  {slider?.discountRate}%
                </span>
                <span className="block text-sm uppercase text-dark sm:text-xl sm:leading-6">
                  Sale
                  <br />
                  Off
                </span>
              </div>

              {key === 0 ? (
                <h1 className="mb-3 text-xl font-semibold text-dark sm:text-3xl">
                  <Link href={`/products/${slider?.product?.slug}`}>
                    {slider?.product?.title}
                  </Link>
                </h1>
              ) : (
                <h2 className="mb-3 text-xl font-semibold text-dark sm:text-3xl">
                  <Link href={`/products/${slider?.product?.slug}`}>
                    {slider?.product?.title}
                  </Link>
                </h2>
              )}

              <p className="text-base text-meta-3">
                {slider?.product?.shortDescription?.slice(0, 100)}
              </p>

              <Link
                href={`/products/${slider?.product?.slug}`}
                className="inline-flex py-3 mt-10 font-medium text-white duration-200 ease-out rounded-lg text-custom-sm bg-dark px-9 hover:bg-darkLight"
              >
                Shop Now
              </Link>
            </div>

            <div>
              <Image
                src={slider?.sliderImage ? slider?.sliderImage! : "/no image"}
                alt={slider?.product?.title || "Featured product"}
                width={400}
                height={400}
                sizes="(max-width: 431px) calc(100vw - 32px), 400px"
                loading={key === 0 ? "eager" : "lazy"}
                fetchPriority={key === 0 ? "high" : "low"}
                style={{ width: "auto", height: "auto" }}
              />
            </div>
          </div>
        </div>
      ))}
      </div>
      {count > 1 && (
        <div className="absolute bottom-2 xl:bottom-5 inset-x-0 z-10 flex items-center justify-center gap-2">
          {sliders.map((_: IHeroSlider, index: number) => (
            <button
              type="button"
              key={index}
              onClick={() => scrollToSlide(index)}
              aria-label={`Go to banner ${index + 1}`}
              aria-current={activeIndex === index ? "true" : undefined}
              className="flex h-6 items-center"
            >
              <span className={`block h-1 rounded-[11px] ${activeIndex === index ? "w-5.5 bg-blue" : "w-4 bg-dark-5"}`} />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default HeroCarousal;
