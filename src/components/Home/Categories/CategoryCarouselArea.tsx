"use client";

import "../../../app/css/native-carousel.css";
import { ChevronLeftIcon, ChevronRightIcon } from "@/assets/icons";
import type { Category } from "@prisma/client";
import SingleItem from "./SingleItem";
import { nativeCarouselButtonClass, useNativeCarousel } from "../useNativeCarousel";

export default function CategoryCarouselArea({
  categories,
}: {
  categories: Category[];
}) {
  const rootCategories = categories.filter(
    (category) => category.parentId === null
  );
  const { trackRef, isBeginning, isEnd, scrollBySlide } =
    useNativeCarousel(rootCategories.length);

  return (
    <div className="min-w-0">
      <div className="flex items-center justify-between mb-16">
        <h2 className="text-xl font-semibold xl:text-heading-5 text-dark">
          Browse by Category
        </h2>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => scrollBySlide(-1)}
            className={nativeCarouselButtonClass}
            aria-label="Previous category"
            disabled={isBeginning}
          >
            <ChevronLeftIcon />
          </button>
          <button
            type="button"
            onClick={() => scrollBySlide(1)}
            className={nativeCarouselButtonClass}
            aria-label="Next category"
            disabled={isEnd}
          >
            <ChevronRightIcon />
          </button>
        </div>
      </div>
      <div ref={trackRef} className="native-carousel-track native-category-carousel">
        {rootCategories.map((item) => (
          <div key={item.id}>
            <SingleItem item={item} />
          </div>
        ))}
      </div>
    </div>
  );
}
