import { getHeroBanners, getHeroSliders } from "@/get-api-data/hero";
import { Suspense } from "react";
import HeroBannerItem from "./HeroBannerItem";
import HeroCarousel from "./HeroCarousel";

const Hero = async () => {
  const data = await getHeroBanners(true);
  const sliders = await getHeroSliders(true);

  if (!data.length && !sliders.length) return null;

  return (
    <section className="overflow-hidden pb-8 pt-40 bg-[#F7F7F7] ">
      <div className="w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
          {sliders.length > 0 && <div className={data.length ? "w-full xl:col-span-2" : "w-full xl:col-span-3"}>
            <div className="relative overflow-hidden bg-white border z-1 border-gray-2 rounded-2xl">
              <Suspense>
                <HeroCarousel sliders={sliders} />
              </Suspense>
            </div>
          </div>}

          {data.length > 0 && <div className={`flex flex-col justify-between w-full gap-5 sm:flex-row ${sliders.length ? "xl:col-span-1 xl:flex-col" : "xl:col-span-3"}`}>
            {data.map((bannerItem, key: number) => (
              <HeroBannerItem key={key} bannerItem={bannerItem} />
            ))}
          </div>}
        </div>
      </div>
    </section>
  );
};

export default Hero;
