"use client";

import "../../../app/css/native-carousel.css";
import { ChevronLeftIcon, ChevronRightIcon } from "@/assets/icons";
import ProductItem from "@/components/Common/ProductItem";
import type { Product } from "@/types/product";
import { diagnosticCollections, type DiagnosticCollectionSlug } from "@/lib/diagnostic-collections";
import GeneralDiagnosticsTitle from "./GeneralDiagnosticsTitle";
import { nativeCarouselButtonClass, useNativeCarousel } from "../useNativeCarousel";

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
  const { trackRef, isBeginning, isEnd, scrollBySlide } =
    useNativeCarousel(products.length);

  const navigation = products.length > 0 ? (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => scrollBySlide(-1)}
        className={nativeCarouselButtonClass}
        aria-label={`Previous ${title} product`}
        disabled={isBeginning}
      >
        <ChevronLeftIcon />
      </button>
      <button
        type="button"
        onClick={() => scrollBySlide(1)}
        className={nativeCarouselButtonClass}
        aria-label={`Next ${title} product`}
        disabled={isEnd}
      >
        <ChevronRightIcon />
      </button>
    </div>
  ) : undefined;

  return (
    <div className="min-w-0">
      <GeneralDiagnosticsTitle categories={categories} navigation={navigation} collection={collection} />
      {products.length > 0 && (
        <div ref={trackRef} className="native-carousel-track native-product-carousel">
          {products.map((item) => (
            <div key={item.id}>
              <ProductItem item={item} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
