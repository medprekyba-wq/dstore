import { getActiveProductSlugs } from "@/get-api-data/product";
import LargePromoBanner from "./LargePromoBanner";
import SmallPromoBanner from "./SmallPromoBanner";



const PromoBanner = async () => {
  const slugs = ["vivadiag-lipid-cholesterol-testing-system", "portable-ecg-monitor-pc-80b", "wrist-pulse-oximeter-choicemmed-md300w628"];
  const active = new Set(await getActiveProductSlugs(slugs));
  const [lipid, ecg, oximeter] = slugs.map((slug) => active.has(slug));
  if (!lipid && !ecg && !oximeter) return null;
  return (
    <section className="pt-8 pb-8 last-of-type:pb-24 overflow-hidden">
      <div className="w-full px-4 mx-auto max-w-7xl sm:px-8 xl:px-0">
        {lipid && <LargePromoBanner
          imageUrl="/images/promo/cholesterol-testing-device.png"
          subtitle="VivaDiag Cholesterol Testing Device"
          title="UP TO 25% OFF"
          description="Clinically validated accuracy. Only 25 μL of blood sample is required to measure complete lipid profile."
          link="vivadiag-lipid-cholesterol-testing-system"
          buttonText="Purchase Now"
        />}
        {(ecg || oximeter) && <div className="grid gap-7.5 grid-cols-1 xl:grid-cols-2">
          {ecg && <SmallPromoBanner
            imageUrl="/images/promo/pc-ecg-80b.png"
            subtitle="Portable ECG Monitor"
            title="PC-80B"
            discount="Flat 20% off"
            link="/products/portable-ecg-monitor-pc-80b"
            buttonText="Grab the deal"
          />}

          {oximeter && <SmallPromoBanner
            imageUrl="/images/promo/pulse-oximeter-W628.png"
            subtitle="Wrist Pulse Oximeter"
            title="Up to 30% off"
            description="Gather information for identifying abnormal breathing patterns during sleep."
            link="/products/wrist-pulse-oximeter-choicemmed-md300w628"
            buttonText="Grab the deal"
          />}
        </div>}
      </div>
    </section>
  );
};

export default PromoBanner;
