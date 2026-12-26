"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { ModalProvider, useModalContext } from "../context/QuickViewModalContext";
import { ReduxProvider } from "@/redux/provider";
import { PreviewSliderProvider, usePreviewSlider } from "../context/PreviewSliderContext";
import CartProvider from "@/components/Providers/CartProvider";
import CartHydration from "@/components/Providers/CartHydration";
import { SessionProvider } from "next-auth/react";
import WishlistLoader from "@/components/Wishlist/WishlistLoader";
import { useAppSelector } from "@/redux/store";
import { selectShouldDisplayCart } from "@/redux/features/cart-slice";

function LoadingModal() {
  return (
    <div role="status" className="fixed top-20 left-1/2 -translate-x-1/2 z-[1000000] rounded-lg bg-white px-4 py-3 shadow-lg">
      Loading…
    </div>
  );
}

const QuickViewModal = dynamic(
  () => import("@/components/Common/QuickViewModal"),
  { ssr: false, loading: LoadingModal }
);
const CartSidebarModal = dynamic(
  () => import("@/components/Common/CartSidebarModal"),
  { ssr: false, loading: LoadingModal }
);
const PreviewSliderModal = dynamic(
  () => import("@/components/Common/PreviewSlider"),
  { ssr: false, loading: LoadingModal }
);

function DeferredModals() {
  const { isModalOpen } = useModalContext();
  const { isModalPreviewOpen } = usePreviewSlider();
  const isCartOpen = useAppSelector(selectShouldDisplayCart);
  const [cartHasOpened, setCartHasOpened] = useState(false);

  useEffect(() => {
    if (isCartOpen) setCartHasOpened(true);
  }, [isCartOpen]);

  return (
    <>
      {isModalOpen && <QuickViewModal />}
      {/* Keep the cart mounted after its first opening for the closing animation. */}
      {(isCartOpen || cartHasOpened) && <CartSidebarModal />}
      {isModalPreviewOpen && <PreviewSliderModal />}
    </>
  );
}

const Providers = ({ children }: { children: React.ReactNode }) => {
  return (
    <ReduxProvider>
      <CartHydration />
      <SessionProvider>
        <CartProvider>
          <ModalProvider>
            <PreviewSliderProvider>
              {children}
              <WishlistLoader />
              <DeferredModals />
            </PreviewSliderProvider>
          </ModalProvider>
        </CartProvider>
      </SessionProvider>
    </ReduxProvider>
  );
};

export default Providers;
