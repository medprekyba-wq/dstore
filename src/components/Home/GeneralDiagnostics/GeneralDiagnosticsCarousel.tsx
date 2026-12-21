"use client";

import { useCallback, useRef, useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import type { SwiperRef } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import { ChevronLeftIcon, ChevronRightIcon } from "@/assets/icons";
import ProductItem from "@/components/Common/ProductItem";
import type { Product } from "@/types/product";
import { diagnosticCollections, type DiagnosticCollectionSlug } from "@/lib/diagnostic-collections";
import GeneralDiagnosticsTitle from "./GeneralDiagnosticsTitle";

import "swiper/css";
import "swiper/css/navigation";

type CategoryLink = {
  id: number;
  title: string;
  slug: string;
};

export default function GeneralDiagnosticsCarousel({
  categories,
  products,
  collection = "general-diagnostics",
}: {
  categories: CategoryLink[];
  products: Product[];
  collection?: DiagnosticCollectionSlug;
}) {
  const { title } = diagnosticCollections[collection];
  const sliderRef = useRef<SwiperRef>(null);
  const [isBeginning, setIsBeginning] = useState(true);
  const [isEnd, setIsEnd] = useState(true);

  const syncNavigation = useCallback((swiper: SwiperInstance) => {
    setIsBeginning(swiper.isBeginning || swiper.isLocked);
    setIsEnd(swiper.isEnd || swiper.isLocked);
  }, []);

  const navigation = products.length > 0 ? (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => sliderRef.current?.swiper.slidePrev()}
        className={`swiper-button-prev ${isBeginning ? "opacity-50 pointer-events-none" : ""}`}
        aria-label={`Previous ${title} product`}
        disabled={isBeginning}
      >
        <ChevronLeftIcon />
      </button>
      <button
        type="button"
        onClick={() => sliderRef.current?.swiper.slideNext()}
        className={`swiper-button-next ${isEnd ? "opacity-50 pointer-events-none" : ""}`}
        aria-label={`Next ${title} product`}
        disabled={isEnd}
      >
        <ChevronRightIcon />
      </button>
    </div>
  ) : undefined;

  return (
    <div className="common-carousel min-w-0">
      <GeneralDiagnosticsTitle categories={categories} navigation={navigation} collection={collection} />

      {products.length > 0 && (
        <Swiper
          ref={sliderRef}
          slidesPerView={1}
          slidesPerGroup={1}
          spaceBetween={30}
          watchOverflow={true}
          onSwiper={syncNavigation}
          onSlideChange={syncNavigation}
          onResize={syncNavigation}
          onSlidesUpdated={syncNavigation}
          onLock={syncNavigation}
          onUnlock={syncNavigation}
          onToEdge={syncNavigation}
          onFromEdge={syncNavigation}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}
        >
          {products.map((item) => (
            <SwiperSlide key={item.id}>
              <ProductItem item={item} />
            </SwiperSlide>
          ))}
        </Swiper>
      )}
    </div>
  );
}
